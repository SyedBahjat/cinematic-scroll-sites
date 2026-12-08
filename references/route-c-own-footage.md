# Route C — the user's own footage

Works with drone shots, phone video, 3D renders (Blender, Cinema 4D, Spline exports), product
turntables and screen recordings.

## What to ask for
- The **longest continuous take** they have of each place. One 20 s take beats five 4 s takes.
- Highest resolution available. Stabilised if possible. No music needed (frames are silent).
- For a product: a turntable (360° rotation, constant speed) on a plain background.

## Clean-up recipes (ffmpeg)
```bash
# trim to the good part
ffmpeg -ss 00:00:03 -to 00:00:17 -i raw.mp4 -c:v libx264 -crf 16 clip.mp4
# stabilise handheld footage (two passes, needs ffmpeg built with vidstab)
ffmpeg -i raw.mp4 -vf vidstabdetect=shakiness=6 -f null - && \
ffmpeg -i raw.mp4 -vf vidstabtransform=smoothing=30,unsharp=5:5:0.6 clip.mp4
# make speed constant / slow a fast drone pass
ffmpeg -i clip.mp4 -vf "setpts=1.6*PTS" slow.mp4
# grade toward the reel look: darker, contrastier, warmer highlights
ffmpeg -i clip.mp4 -vf "eq=contrast=1.15:brightness=-0.06:saturation=1.1,colorbalance=rh=.05:bh=-.04" graded.mp4
# portrait phone video → 16:9 (centre crop)
ffmpeg -i tall.mp4 -vf "crop=iw:iw*9/16" wide.mp4
# stills → motion (Ken Burns push-in, ~8 s; d = frames)
ffmpeg -i still.jpg -vf "scale=3840:-1,zoompan=z='min(zoom+0.0009,1.25)':d=192:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1600x900,fps=24" -c:v libx264 -pix_fmt yuv420p still.mp4
```

Then join and extract as usual (`scripts/join-clips.sh`, `scripts/extract-frames.sh`).

## Screen recordings of a product (SaaS)
Record a single slow scroll or pan through the real product at 60 fps, then extract at 12 fps.
Dim and blur it slightly (`eq=brightness=-0.1,gblur=sigma=1.2`) so the headline type stays the hero.
