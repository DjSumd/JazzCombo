# Publishing to the web

SETUP IS DONE. The site is live at:

    https://djsumd.github.io/JazzCombo/

That is the link students bookmark. On a phone, the browser menu's
"Add to Home Screen" installs it like an app, with the Combo 2 icon,
and it works offline after the first visit (except audio).

## Publishing changes

Any time anything changes (a new tune, edited words), double-click
`tools\Publish.bat`. It checks the site first (a typo or a missing file
blocks publishing instead of blanking the live site), bumps the cache
version so students get the fresh files, pushes, and then watches the
live site until the update is actually being served. After adding a
tune, `tools\Finish Tune.bat` does the audio upload and the publish in
one go. The repository is github.com/DjSumd/JazzCombo.

The full how-to for everything is MANUAL.html in this folder
(double-click it).

## Audio

The repository excludes `audio\` (commercial recordings, copyright, size).
Online, the recordings stream from the class audio server instead
(Cloudflare, see `tools\cloudflare\CLOUDFLARE.md`): students tap
"Unlock class audio" on any recording and enter the class password once
per device. Tell them the password in class; it is deliberately not
written anywhere in this repository. Anyone without it still gets the
YouTube links.

After adding a tune, double-click `tools\Upload Audio.bat` to put its
audio on the class server, then Publish as usual.
