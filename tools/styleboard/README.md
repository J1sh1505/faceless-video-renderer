# Style board generator

Draws the educational-channel style board (presenter sheet, creature sheet, three zone scenes with adaptive UI, UI components)
as plain SVG in code and screenshots it with Playwright. Reference authority: `docs/VISUAL_STYLE_GUIDE.md`.

    npm install            # Fredoka + Nunito (SIL OFL) from @fontsource
    node build.js ../../out/styleboard

`lib.js` holds the reusable drawing functions (stickman, creatures, UI panels). Draft: not approved or locked yet.
