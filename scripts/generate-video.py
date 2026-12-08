#!/usr/bin/env python3
"""
Generate ONE clip with Google's Gemini Omni video model (Gemini API, Interactions endpoint).

Every call costs the user money, so this script is built to never spend twice by accident:
  * one attempt per clip name: a <name>.lock file is written BEFORE the request and the script
    refuses to run again while it exists (delete the lock only when the user approves a retry)
  * the raw response is saved before anything is parsed, so a parse bug never loses a paid video
  * nothing retries automatically

Usage:
  GEMINI_API_KEY=... python3 generate-video.py --name clip4 --prompt-file clip4.txt \
      [--image last-frame.jpg] [--duration 10] [--resolution 720p] [--aspect 16:9] [--out footage/]

--image turns it into image-to-video: pass the previous clip's last frame (scripts/last-frame.sh)
to continue the same shot without a cut. The key may also sit alone in a file given by --key-file.

Check the model list first (free):  curl -s "https://generativelanguage.googleapis.com/v1beta/models" \
  -H "x-goog-api-key: $GEMINI_API_KEY" | grep -i -E "omni|veo"
"""
import argparse
import base64
import json
import os
import sys
import urllib.error
import urllib.request

API = "https://generativelanguage.googleapis.com/v1beta/interactions"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--name", required=True, help="clip name; output is <out>/<name>.mp4")
    ap.add_argument("--prompt-file", required=True)
    ap.add_argument("--image", help="start frame (jpg/png) for image-to-video")
    ap.add_argument("--model", default="gemini-omni-1.2-flash")
    ap.add_argument("--duration", type=int, default=10, help="3–15 s (3–10 with an image)")
    ap.add_argument("--resolution", default="720p", choices=["360p", "720p", "1080p", "4k"])
    ap.add_argument("--aspect", default="16:9", choices=["16:9", "9:16"])
    ap.add_argument("--out", default=".")
    ap.add_argument("--key-file", help="file containing only the API key (else $GEMINI_API_KEY)")
    a = ap.parse_args()

    key = open(a.key_file).read().strip() if a.key_file else os.environ.get("GEMINI_API_KEY", "").strip()
    if not key:
        sys.exit("No API key: set GEMINI_API_KEY or pass --key-file.")
    if not 3 <= a.duration <= 15:
        sys.exit("--duration must be 3–15 seconds.")

    os.makedirs(a.out, exist_ok=True)
    lock = os.path.join(a.out, f"{a.name}.lock")

    prompt = open(a.prompt_file).read().strip()
    if a.image:
        mime = "image/png" if a.image.lower().endswith(".png") else "image/jpeg"
        data = base64.b64encode(open(a.image, "rb").read()).decode()
        model_input = [{"type": "image", "data": data, "mime_type": mime}, {"type": "text", "text": prompt}]
    else:
        model_input = prompt

    body = {
        "model": a.model,
        "input": model_input,
        "store": True,  # required for uri delivery
        "response_format": {
            "type": "video",
            "duration": f"{a.duration}s",
            "resolution": a.resolution,
            "aspect_ratio": a.aspect,
            "delivery": "uri",
        },
    }
    try:  # atomic: two parallel runs of the same --name cannot both get past this line
        with open(lock, "x") as fh:
            fh.write("attempted")
    except FileExistsError:
        sys.exit(f"REFUSING: '{a.name}' was already attempted ({lock}). Delete the lock only if the user approves another paid try.")
    req = urllib.request.Request(API, data=json.dumps(body).encode(),
                                 headers={"x-goog-api-key": key, "Content-Type": "application/json"})
    print(f"generating '{a.name}' ({a.duration}s {a.resolution}) — this call is billed, usually 1–3 min…")
    try:
        raw = urllib.request.urlopen(req, timeout=900).read()
    except urllib.error.HTTPError as e:
        raw = e.read()
        print(f"HTTP {e.code} — see {a.name}.response.json (4xx validation errors are usually not billed)")
    except (urllib.error.URLError, TimeoutError) as e:
        sys.exit(f"Request failed ({e}). The call MAY have been billed; the lock stays so nothing re-runs. "
                 "Check usage in Google AI Studio before asking the user about a retry.")

    resp_path = os.path.join(a.out, f"{a.name}.response.json")
    open(resp_path, "wb").write(raw)
    try:
        resp = json.loads(raw)
    except json.JSONDecodeError:
        sys.exit(f"Response was not JSON; saved to {resp_path}. Lock kept; do not re-run without the user's OK.")
    if isinstance(resp, list):  # error payloads can arrive as a one-element list
        resp = resp[0] if resp and isinstance(resp[0], dict) else {"error": resp}
    summary = {k: v for k, v in resp.items() if k in ("id", "status", "error", "usage")}
    print(json.dumps(summary)[:600])

    for step in resp.get("steps", []):
        for part in step.get("content") or []:
            if part.get("type") != "video":
                continue
            dest = os.path.join(a.out, f"{a.name}.mp4")
            if part.get("uri"):
                dl = urllib.request.Request(part["uri"], headers={"x-goog-api-key": key})  # key in a header, not the URL
                open(dest, "wb").write(urllib.request.urlopen(dl, timeout=300).read())
            elif part.get("data"):
                open(dest, "wb").write(base64.b64decode(part["data"]))
            print(f"saved {dest}")
            return 0
    print(f"No video in the response. Inspect {resp_path} before deciding anything.")
    return 1


if __name__ == "__main__":
    sys.exit(main())
