# Route A — AI-generated footage

## Two ways to run it
1. **The user generates** (default, and the cheapest for you to get wrong): give them the journey
   table plus one prompt per clip (`story-and-prompts.md`), the settings, and the chaining
   instruction. They paste the prompts into Gemini (Veo / Omni), Kling, Runway, Seedance, Sora or
   PixVerse and drop the MP4s into a folder. Then you take over with the frame pipeline.
2. **You generate through the Gemini API** with the user's key, only after they've approved an
   exact number of clips:
   ```bash
   # free: confirm the key can see a video model
   curl -s "https://generativelanguage.googleapis.com/v1beta/models" -H "x-goog-api-key: $GEMINI_API_KEY" | grep -iE "omni|veo"
   # one paid attempt per clip, enforced by <name>.lock
   python3 scripts/generate-video.py --name clip4 --prompt-file clip4.txt --image clip3-last.jpg --out footage/
   python3 scripts/generate-video.py --name clip5 --prompt-file clip5.txt --out footage/
   ```
   Clips with no dependency between them can run in parallel. A clip that continues another needs
   that clip's last frame first. Read the raw `*.response.json` if no video comes back. Don't
   re-run.

## Budget discipline (tell the user this up front)
- State the exact number of paid calls before making any. Get a yes.
- A clip that's "a bit off" is usually still usable: trim it (`ffmpeg -ss 1 -t 7`), crop it, or
  hold one chapter on its good seconds. Only ask for a retry when it's unusable (a cut, morphing,
  text on screen), and get a fresh yes each time.
- Prefer 720p: frames are downscaled for the web anyway, and 1080p costs more.

## Quality checklist for a returned clip (contact sheet first)
- [ ] One continuous move, no cut (a cut can be hidden with a chapter boundary; morphs can't)
- [ ] Constant speed (a speed ramp makes scrolling feel sticky; fix with ffmpeg `setpts`)
- [ ] Negative space where the copy goes
- [ ] No text, watermarks or logos (watermarked tiers such as free PixVerse are unusable)
- [ ] Dark/contrasty enough for white type, or bright enough for dark type, not both
- [ ] The first frame of a chained clip matches the previous clip's last frame

## Watermarks, aspect, speed
```bash
ffmpeg -i in.mp4 -vf "crop=iw:ih*0.92:0:0" out.mp4                      # crop off a bottom-edge mark
ffmpeg -i in.mp4 -vf "setpts=1.25*PTS" out.mp4                          # slow down 25%
ffmpeg -i in.mp4 -vf "minterpolate=fps=24:mi_mode=mci" out.mp4          # smooth a juddery clip
ffmpeg -i in.mp4 -vf "reverse" out.mp4                                  # reverse a pull-back into a push-in
```
Reversing is a superpower: generate "pull back from the chip to the phone" and play it reversed
to get "dive into the phone".

## Mobile-portrait sites
Either generate a 9:16 set (more cost), or keep 16:9 and let `cover` crop the centre. Compose
prompts with the subject centred ("centred subject, symmetrical composition") so the crop survives.
