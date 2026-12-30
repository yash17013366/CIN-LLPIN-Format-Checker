# Prompt 6 — Add line numbers to the input

## User prompt

To the left-hand side, add something that shows the line numbers 1, 2, 3, 4, 5 and so on, so the input looks clean and users can identify each line easily.

## Assistant response

Added a line-number gutter alongside the input textarea.

Implementation details:
- Generated line numbers from the current input.
- Synchronized gutter scrolling with textarea scrolling.
- Disabled wrapping so physical input lines correspond to displayed line numbers.
- Used matching typography, line height and padding to keep numbers aligned with text.
- Preserved the existing design-token system.

The reported tests, typecheck and production build passed.
