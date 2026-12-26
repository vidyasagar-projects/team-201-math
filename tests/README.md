# Testing

## Mathematics Correctness

`worksheets.test.js` fills in worksheets for all five chapters and checks that correct working is accepted and mistakes are reported. It covers 10-digit numbers, zeros and remainders. It needs Node.js 18 or later:

```sh
node --test tests/worksheets.test.js
```

## Functional Testing

Run in headless Chrome 154 on Ubuntu 22.04 with simulated key presses.

| Test Case | Expected Result | Actual Result | Status |
|---|---|---|---|
| Complete 12 x 3 and check it | "Correct" is shown and spoken text is sent | As expected | Pass |
| Divide 8 by 0 | Message, then numbers are asked for again | As expected | Pass |
| Exit from number entry, then "No, go back" | The typed number is kept | As expected | Pass |

## Accessibility Testing

| Test Case | Expected Result | Actual Result | Status |
|---|---|---|---|
| One-switch access | Highlight advances by itself and a press selects | As expected with simulated keys | Physical switch not tested |
| Two-switch access | Tab moves on, Space selects | As expected with simulated keys | Physical switch not tested |
| Keyboard navigation | Digit keys type into the sheet | As expected | Pass |
| Audio feedback | Speech is heard clearly | Only the text sent to speech was checked | Not tested by ear |
| Visual accessibility | Layout is readable at large sizes | Checked at Extra large only | Partly tested |

## Known Issues

See the limitations in [ACCESSIBILITY.md](../ACCESSIBILITY.md).
