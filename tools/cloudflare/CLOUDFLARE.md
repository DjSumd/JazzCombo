# Class audio server (Cloudflare R2 + Worker)

Streams the full recordings to students at home, protected by a class
password, so the app's players (loop, speed) work everywhere. Free tier:
10 GB storage, no download charges, 100k requests a day.

## How it fits together

- Audio files live in a private R2 bucket called `combo2-audio`.
- `worker.js` serves them at `https://combo2-audio.<account>.workers.dev/<file>?k=<password>`
  and refuses anything without the right `?k=`.
- `js/data.js` has `window.AUDIO_REMOTE` set to the worker address.
- On the published site, when a local audio file is missing, the app quietly
  retries the class server (if the student has entered the password once via
  the "Unlock class audio" button), and falls back to the YouTube link if not.

## One-time setup (teacher + Claude)

1. Teacher: create a free account at dash.cloudflare.com, then in the left
   menu open "R2 Object Storage" and click through the enable step (it asks
   for a payment card even on the free plan; nothing is charged within the
   free allowances).
2. Claude runs, from the repo root (a browser sign-in window appears):
       npx wrangler login
       npx wrangler r2 bucket create combo2-audio
       (upload every file in audio\ with: npx wrangler r2 object put ...)
       cd tools/cloudflare
       npx wrangler deploy
       npx wrangler secret put CLASS_KEY     (paste the class password)
3. Put the worker URL into `window.AUDIO_REMOTE` in `js/data.js`, publish.

## After adding a tune

Double-click `tools\Upload Audio.bat` to push any new audio files up,
then Publish as usual.

## The class password

Choose something easy to say in class ("swing2026"). Students tap
"Unlock class audio" on any recording and type it once per device.
To change it later: `npx wrangler secret put CLASS_KEY` again, tell the
class the new one. This is honest, teacher-grade protection: it keeps the
recordings off the open web and inside the class, which is the point.
