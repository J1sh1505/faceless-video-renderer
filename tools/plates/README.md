# Plate ingest

Josh generates plates (ChatGPT or the free Gemini app) from the paste-ready prompt list and sends them back.
Name each file as in the list (`reef_far.png`, `whale_body.png` ...), then:

    python3 tools/plates/ingest.py <dropped_dir> out/plates

This keys out the #00FF00 background, removes green spill, trims, checks size and fringe, writes transparent PNGs,
`report.json` and `contact_sheet.jpg` (magenta shows transparency). Show the contact sheet to Josh before any plate is used.
