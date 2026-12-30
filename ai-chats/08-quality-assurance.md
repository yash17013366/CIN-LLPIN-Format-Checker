# Prompt 8 — Fix line alignment and redesign the responsive layout

## User prompt

Functionality works. Change the layout and UI only; do not touch `src/core`.

**Fix the line-number bug first.** Line numbers are out of sync with the text. Numbers and lines must share line height and padding and scroll together, including blank lines, long unwrapped lines and after resizing.

**Desktop layout at 1024px and wider**
- Two panes filling the screen height.
- Input on the left, about 40%; results on the right, about 60%.
- Wider page, up to about 1440px.
- Compact header and intro.
- Independent pane scrolling.
- Filter chips, search, Copy and Export fixed at the top of the results pane.

**Results**
- Replace the six-column table with compact rows.
- Show line number, identifier and status on top; details/errors below.
- Avoid horizontal scrolling.
- Show plain-English errors, highlighted wrong characters and Apply fix.

**Pane linking**
- Clicking a result selects and scrolls to the matching input entry.
- Moving the cursor to an input line highlights its result.
- For comma-separated input, select the exact entry, not the whole line.
- Editing should preserve cursor position and update results.

**Smaller screens**
- Below 1024px, stack input above results.
- At 360px, use cards without sideways scrolling.

Use only existing design tokens and `.fs-*` classes. Run tests and build, check 1440px, 1024px and 360px with sample and 5,000 lines, and check bottom-scroll alignment. Commit and stop for review.

## Assistant response

Updated the layout and UI without changing `src/core`, `tokens.css` or `components.css`.

Changes included:
1. **Gutter synchronisation:** Matched textarea and gutter font, line height, letter spacing, padding and box sizing. Added scroll synchronisation and resize handling, plus dynamic gutter width for larger line counts.
2. **Desktop layout:** Created a wider, viewport-height layout with an approximately 40/60 input/results split and independent pane scrolling.
3. **Compact result rows:** Replaced the wide table with compact rows containing line number, identifier, type, status and correction action, with decoded details or errors below.
4. **Pane linking:** Selecting a result selects the exact source entry and scrolls the textarea. Cursor movement identifies the matching result, including entries within comma-separated input.
5. **Responsive layout:** Stacked panes below 1024px and compact cards on small screens.

The reported test suite still passed 44 tests, and typecheck and production build passed.

The requested screenshot verification at 1440px, 1024px and 360px remained blocked by the unavailable Chrome remote-debugging endpoint. The response explicitly recorded this limitation.
