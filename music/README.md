# Music

By default every video gets a **procedurally generated** music bed (`pipeline/fvp/music.py`), made from
sine waves on your machine. It is 100% original, so it can never get a Content ID claim. That matters
because a Short over 1 minute with any copyright claim is blocked worldwide.

Moods: `mystery`, `epic`, `calm`, `tense`. Set in `series.json`:
```json
"music": { "mood": "mystery", "seed": 11 }
```
Change `seed` for a different melody in the same mood.

## Using a real track instead
Put the file in this folder and point the series at it:
```json
"music": { "file": "../../music/my-track.mp3", "db": -18 }
```
Only use tracks where you have a licence that covers monetized YouTube, TikTok and Instagram:
- **YouTube Audio Library** (Studio -> Audio Library): free; tracks marked "no attribution required" are simplest.
- Music you generate yourself with a tool whose paid plan gives you commercial rights.
Never use trending sounds or songs from TikTok/Instagram libraries in these videos: those licences do not
carry over to YouTube.
