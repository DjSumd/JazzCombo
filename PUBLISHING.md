# Publishing to the web

SETUP IS DONE. The site is live at:

    https://djsumd.github.io/JazzCombo/

That is the link students bookmark. On a phone, the browser menu's
"Add to Home Screen" installs it like an app, with the Combo 2 icon,
and it works offline after the first visit (except audio).

## Publishing changes

Any time anything changes (a new tune, edited words), double-click
`tools\Publish.bat`. It commits and pushes; the site updates in about
a minute. The repository is github.com/DjSumd/JazzCombo.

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
