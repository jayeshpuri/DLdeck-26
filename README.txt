DEEP LEARNING DECK - COPS / SNTC
================================

What this is
A 31-slide, 16:9 Reveal.js workshop deck: "Introduction to Deep Learning".
Built for beginners. 14 interactive demos. Local fonts, local KaTeX, no network needed.

NOTE FOR THE NEXT AGENT
Edit copy in index.html, visuals in styles.css, charts and interactions in deck.js.
Slides are fixed at 1440x810; after any edit open at 1440x900 and check every slide for overflow.
Keep vendor/, assets/fonts/, and assets/logos/ local. Do not add remote CDN links.

Run it
1. cd deep-learning-cops
2. python3 -m http.server 8000
3. Open http://localhost:8000

Controls
- Right arrow or Space: next slide
- Left arrow: previous slide
- Esc: slide overview
- Click the slide number (bottom left): jump menu
- Dark instrument panels are interactive: buttons, sliders, grids, tokens

Files
index.html         31 slides and copy
styles.css         visual system: paper, ink, cobalt, lime, signal red
deck.js            Reveal setup, slide menu, 14 demos, custom SVG charts
assets/fonts/      Bricolage Grotesque, Instrument Sans, Instrument Serif, JetBrains Mono
assets/logos/      COPS and SNTC logos
vendor/            local reveal.js and KaTeX
README.txt         this file

Editing pointers
- Cover: top of index.html; logos use assets/logos/cops.png and assets/logos/sntc.png
- Part openers: class="opener blue|ink|teal|lime"
- Code snippets use tok-* spans for manual syntax highlighting
- KaTeX uses \( ... \) delimiters only
- Slide count: 31. Interactive demos: 14

Skills used
frontend-design, html-slides, humanizer, i-have-adhd.
Reference deck for HTML PPT structure: reccon/presentation/team2259_ppt.
