# Math Assistant

pull request workflow test - second change

An accessible mathematics worksheet for the web, operated with a single switch, a keyboard, a mouse or touch. Developed for the STEM Games Hackathon.

## Team Details

- **Team Name:** Team 201
- **Institution:** *To be added by the team*
- **Team Members:** *To be added by the team*
- **Faculty Mentor (if applicable):** *To be added by the team*

## 1. Problem Statement

Column arithmetic is normally practised with pencil and paper. Learners who cannot hold a pencil or use a standard keyboard, and learners who need large print, are often unable to work a sum through step by step for themselves.

Math Assistant provides that worksheet on a screen. The learner fills in each digit, carry and borrow using as little as one switch.

## 2. Target Learners

- **Target Class / Grade:** *To be added by the team*
- **Mathematics Competency:** Whole-number addition, subtraction, multiplication, long division and LCM
- **NCERT Textbook / Chapter:** *To be added by the team*
- **Intended Learners:** Children with motor disabilities who use switch access, and children with low vision who need large print and speech

## 3. Learning Objectives

- Add with carrying and subtract with borrowing.
- Multiply using partial products.
- Carry out long division step by step and state the remainder.
- Find the LCM of two numbers with a division ladder.

## 4. Proposed Solution

- **Activity:** the learner chooses a chapter, enters two numbers and completes the worksheet.
- **Interaction:** a highlight moves over the choices and speaks them. One press selects.
- **Difficulty:** set by the numbers entered, up to 10 digits each. There are no automatic levels.
- **Feedback:** *Check* confirms a correct sheet, or moves the cursor to the first mistake and names the row and column, without giving the answer.

## 5. Accessibility Features

| Feature | Supported | Description |
|---|---|---|
| One-switch automatic scanning | Yes | The highlight moves by itself; Space, Enter or a click anywhere selects. |
| Two-switch step scanning | Yes | Tab, Right or Down arrow moves on; Space or Enter selects. Automatic scanning keeps running alongside unless a slow speed is chosen. |
| Keyboard-only operation | Yes | Every function is available from the keyboard. Digit keys type directly. |
| Keyboard and mouse operation | Yes | A click selects the highlighted button. In touch mode, a click chooses the button under the pointer. |
| Text-to-speech / Audio feedback | Yes | Buttons, digits, cursor position and results are spoken by the browser. |
| Tamil language support | No | English only at present. |
| Adjustable font size | Yes | Large, Extra large and Huge. |
| High contrast | Yes | White and yellow on black. The contrast is fixed, not adjustable. |
| Pause / Resume / Restart | Partly | Escape or P pauses and resumes scanning. There is no restart button for a worksheet. |
| Other accessibility features | Yes | Very close double presses are ignored, Exit asks for confirmation, and the highlight waits for speech to finish. |

See [ACCESSIBILITY.md](ACCESSIBILITY.md) for details.

## 6. Technology Used

- **Programming Language:** HTML, CSS and JavaScript
- **Frameworks / Libraries:** None
- **Platform:** Web
- **Assistive Hardware Supported:** Switch adapters that send Space, Enter or a mouse click (not yet tested with a physical switch)
- **Other Dependencies:** A browser with speech synthesis and at least one voice

## 7. Installation and Execution

Nothing needs to be installed.

1. Download or clone this repository.
2. Open `src/index.html` in Chrome, Edge or Firefox.
3. Press Space or click anywhere to start.

To serve it locally instead, run `python3 -m http.server` inside `src/` and open <http://localhost:8000>.

**Offline use:** the app itself works offline. Speech works offline only if the computer has an offline voice; Chrome's Google voices need internet.

## 8. Demonstration

- **Application Demo URL:** *To be added by the team*
- **Demo Video URL:** *To be added by the team*
- **Screenshots:** *To be added by the team*

## 9. Testing

Arithmetic checking has automated tests, and the main screens were run in Chrome with simulated key presses. It has not yet been tested with a physical switch, by ear, or with learners. See [tests/README.md](tests/README.md).

## 10. Repository Structure

```text
src/      the application (open src/index.html)
tests/    automated tests and test notes
docs/     curriculum mapping
assets/   asset inventory (the files are in src/assets/)
```

## 11. Licence and Acknowledgements

This project is released under the [MIT License](LICENSE), copyright 2026 Team 201.

It is a web version of **Math Assistant 2.0** (Anna University, 2008), a Python program whose About screen states that it was released under the GNU General Public License. The logo comes from that program.

- **Original mentors:** Ranjini Parthasarathi, T. V. Geetha, Bama S
- **Original developers:** Venkatanathan Varadarajan, VenkataKrishnan G, Sanath Kumar R

No third-party libraries are used.

## 12. Future Enhancements

- A voice menu, with samples, that can be operated by switch
- Tamil language support
- Pause and restart buttons that can be reached by switch
- Practice problems with graded difficulty

---

*This project is developed as part of the STEM Games Hackathon to promote accessible, inclusive, and engaging mathematics learning.*
