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

## Remember about audio

The repository deliberately excludes `audio\` (commercial recordings,
copyright, and size). On the public site every player shows a friendly
"not included in this online copy" note. Students get full audio on a
computer running the local copy, or you can host audio somewhere
school-restricted later and point `js\data.js` at those links.
