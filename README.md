# Lawn — لون

A desktop colour tool. One colour goes in, a full strip of shades comes out, and any two colours get an honest contrast reading instead of a vague "looks fine".

## What it does

- Type a hex code or pick a colour, and get a strip of eleven steps of it: lighter on one side, darker on the other, the colour itself in the middle.
- Click any step to copy its hex code.
- Put a text colour and a background colour side by side and see the contrast ratio as a number, not a feeling, with the four WCAG 2.1 levels marked pass or fail: AA and AAA, for normal and large text.
- The sample block under the reading uses your two colours, at two text sizes, so you see it rather than imagine it.
- When the pairing is too weak for normal text, it names the text colour that would read better on that background.
- Bad input is refused plainly instead of being guessed at.

## Built with

Electron and plain JavaScript. The colour rules (hex handling, relative luminance, contrast ratio, WCAG levels, mixing and the strip) live in `lib/lawn.js` with no Electron in them, so they run under `node --test`, and the same file loads into the page for the published preview.

```
package.json              electron app, npm start, npm test
main.js                   the window, and the screenshot hook
index.html                the two panels, the strip and the contrast reading
lib/lawn.js               the colour rules
test/lawn.test.js         tests for the rules
```

## Running it

```
npm install
npm start
npm test
```

To save a picture of the window:

```
SHOT=/tmp/lawn.png npm start
```
