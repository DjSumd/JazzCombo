# Publishing to the web (one-time setup, about 5 minutes)

The project is already a git repository with everything committed, and
audio is kept out automatically. After this setup, publishing any change
is one double-click on `tools\Publish.bat`.

## 1. Create a free GitHub account (if you do not have one)

Go to github.com, Sign up, use your school or personal email.

## 2. Install GitHub Desktop and sign in

Download from desktop.github.com, install, and sign in with your account.
This handles all the passwords and credentials so the Publish button works.

## 3. Add this folder and publish it

In GitHub Desktop: File, Add local repository, choose `C:\Users\dijon\combo`.
Then click "Publish repository". Name it `combo2`, UNTICK "Keep this code
private" (the free website needs a public repository), and publish.

## 4. Turn on the website

On github.com, open the `combo2` repository, then: Settings, Pages,
under "Branch" choose `main` and `/ (root)`, Save.

After a minute the site is live at:

    https://<your-username>.github.io/combo2/

That is the link students bookmark. On a phone, they can use the browser
menu's "Add to Home Screen" and it installs like an app, with the Combo 2
icon, and works offline after the first visit (except audio).

## From then on

Any time you change anything (add a tune, edit words), double-click
`tools\Publish.bat`. It commits and pushes; the site updates in about a
minute.

## Remember about audio

The repository deliberately excludes `audio\` (commercial recordings,
copyright, and size). On the public site every player shows a friendly
"not included in this online copy" note. Students get the full experience
on school computers running the local copy, or you can host audio
somewhere school-restricted later and point `js\data.js` at those links.
