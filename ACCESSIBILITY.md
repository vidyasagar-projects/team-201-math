# Accessibility Features

## Project Title
Math Assistant (Team 201)

## Target Learners
Children with motor disabilities who use one or two switches, and children with low vision who need large print and speech.

## Accessibility Support

Document the accessibility features implemented in this application.

| Accessibility Feature | Supported | Implementation Details |
|---|---|---|
| One-switch automatic scanning | Yes | The highlight moves by itself; Space, Enter or a click anywhere selects. |
| Two-switch step scanning | Yes | Tab, Right or Down arrow moves on; Space or Enter selects. Automatic scanning keeps running alongside unless a slow speed is chosen. |
| Keyboard-only operation | Yes | Every function is available from the keyboard. Digit keys type directly. |
| Keyboard and mouse operation | Yes | A click selects the highlighted button. In touch mode, a click chooses the button under the pointer. |
| Text-to-speech | Yes | Uses the browser speech synthesizer. Prefers Indian English, then British English. |
| Audio feedback | Yes | Each digit, cursor move and result is spoken. No sound files are used. |
| Tamil language support | No | English only at present. |
| Adjustable font size | Yes | Large, Extra large and Huge. |
| High contrast | Yes | White and yellow on black. The contrast is fixed, not adjustable. |
| Pause and resume | Yes | Escape or P on a keyboard. A switch press resumes. |
| Restart and repeat | Partly | "Where am I" and "Read all" repeat information. There is no restart button. |

## One-Switch Access

- **Scanning:** on worksheets the highlight moves over three rows (Digits, Move, Actions). A press enters a row, and the highlight then moves over its buttons. After two passes with no choice it returns to the rows. Menus have a single row.
- **Selecting:** Space, Enter, or a click or tap anywhere.
- **Speed:** 2, 3, 6 or 9 seconds per item. The highlight also waits for speech to finish.
- **Highlight:** a yellow button with a white outline, or a yellow outline around a row.
- **Accidental presses:** a press within 0.4 seconds of the last one is ignored.

## Two-Switch Access

- **Move:** Tab, Right arrow or Down arrow.
- **Select:** Space or Enter.
- **Consistency:** the order of buttons never changes, and Exit is always last. Automatic scanning also continues; choose the slowest speed to reduce it.

## Keyboard Navigation

| Key | Function |
|---|---|
| Space / Enter | Select |
| Tab / Right arrow / Down arrow | Move the highlight on |
| 0 to 9 | Type a digit |
| Escape / P | Pause or resume scanning |

## Universal Accessibility Features

- Three text sizes and large buttons.
- High-contrast colours, with results also given in words and symbols.
- Spoken and written feedback for every result.
- No time limit on answers.
- Every screen has an Exit button that asks for confirmation.

## Accessibility Testing

| Test | Result | Remarks |
|---|---|---|
| One-switch operation | Partly tested | Simulated key presses in Chrome; no physical switch yet |
| Two-switch operation | Partly tested | Simulated key presses in Chrome; no physical switch yet |
| Keyboard-only operation | Partly tested | Simulated key presses in Chrome |
| Screen readability | Partly tested | Screenshots checked at 1280 x 900, Extra large size |
| Audio feedback | Partly tested | The text sent to speech was checked; not yet listened to |
| Learner usability | Not tested | |

## Known Limitations

- English only.
- The voice depends on the browser and computer, and cannot be chosen in the app.
- Pausing needs a keyboard.
- Not tested with screen readers such as NVDA or Orca.

## Future Enhancements

- Voice menu, Tamil support, and pause and restart buttons that can be reached by switch.
