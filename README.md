# kevin-website

## Video player mapping

- `video-player-2.html` — universal video player for all site sections. Loads videos from admin uploads and static libraries using `?video=<id>` or `?type=<category>&video=<id>` query.

All site sections now use the universal `video-player-2.html` player.

To test locally, run a simple static server (examples below) and place MP4s in the `videos/` folder matching the keys used in the HTML.

Start a quick local server (Python 3):

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000/hack%20videos.html` (or the other pages) in your browser.