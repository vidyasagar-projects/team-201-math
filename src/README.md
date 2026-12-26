# Source Code

A static HTML/CSS/JavaScript port of the 2008 wxPython Math Assistant. It needs no installation and no server.
It is built for switch access first, then large print. Every choice and result is spoken with the
browser's speech synthesizer.

## Running

- Open `index.html` in Chrome, Edge or Firefox.
- Or serve the folder: `python3 -m http.server` inside `src/`, then open http://localhost:8000.

## Controls

| Input | What it does |
|---|---|
| One switch (Space, Enter, or a click/tap anywhere) | Choose the highlighted row or button |
| Second switch (Tab or Right/Down arrow) | Move the highlight on now, without waiting |
| Escape or P | Pause or resume scanning |
| Digit keys 0–9 | Type straight into the worksheet |
| Touch mode (chapter menu) | Tapping a button chooses that button |

Scanning has two levels on worksheets: rows (Digits, Move, Actions), then the buttons inside the chosen row.
If nothing is chosen after two passes, the highlight goes back to the rows. The highlight waits for speech
to finish before it moves. Presses closer together than 0.4 s are ignored, to filter out tremor.

## Flow

Text size (Large / Extra large / Huge) → speed (2, 3, 6 or 9 s) → chapter → number 1 → number 2 → worksheet.
Size, speed, touch mode and the last chapter are saved in `localStorage`.

## Worksheets

- Addition: carry row and answer. Check marks the first wrong carry or digit, right to left.
- Subtraction: a borrow box over each column (up to 2 digits, e.g. 13). Borrowed digits are struck through. Check marks the answer.
- Multiplication: carry row (scratch space), one partial product per multiplier digit, then the answer. Trailing placeholder zeros may be left blank.
- Division: quotient, then multiply and subtract-and-bring-down rows for each step, then the remainder. Every step is checked.
- LCM: division ladder (prime divisor | number 1 | number 2) and the final LCM. Any valid order of primes is accepted.

Every screen has an Exit button, and it always asks first. "No, go back" returns to the same screen with any typing kept. On a worksheet, Exit offers: No, go back / Chapters / Exit Math Assistant. Division by zero and LCM with zero are refused with a spoken message.

## Files

```
index.html
css/style.css        high-contrast large-print styles (--fs, --ui set from the size menu)
js/speech.js         speech synthesizer wrapper (prefers an en-IN voice) + aria-live text
js/scanner.js        switch-scanning engine
js/math.js           BigInt arithmetic: digits, long-division steps, primes, LCM
js/sheet.js          worksheet grid: cursor, typing, moving, reading aloud, rendering
js/worksheets.js     one builder + checker per chapter
js/main.js           screens, settings, input handling
assets/math.png      logo from the original program
```
