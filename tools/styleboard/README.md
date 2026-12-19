# Style board generator

Draws the educational-channel style board (presenter sheet, creature sheet, three zone scenes with adaptive UI, UI components)
as plain SVG in code and screenshots it with Playwright. Reference authority: `docs/VISUAL_STYLE_GUIDE.md`.

    npm install            # Fredoka + Nunito (SIL OFL) from @fontsource
    node build.js ../../out/styleboard

`lib.js` holds the reusable drawing functions (stickman, creatures, UI panels). Draft: not approved or locked yet.

## 20 s UI demo

    node clip.js ../../out/clip 30 && python3 clip_audio.py ../../out/clip/blips.json ../../out/clip/amb.wav
    ffmpeg -framerate 30 -i ../../out/clip/frames/%05d.jpg -i ../../out/clip/amb.wav -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -shortest demo.mp4
