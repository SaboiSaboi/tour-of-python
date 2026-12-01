# Drill F3: what the bugs were

**SyntaxError: expected ':'.** `def`, `if`, `for`, `while`, `class`, `else` and `elif` lines all end with a colon. Fix: add it.

**SyntaxError: '[' was never closed.** An open bracket, parenthesis or quote with no partner. Python may report it on a later line. Fix: close the list comprehension.
*Habit:* when the error line looks fine, look one line up.

**IndentationError: expected an indented block after 'if' statement.** The body of an `if` must be indented further than the `if`. Fix: indent `counts[row] += 1`. (A close relative is "unindent does not match any outer indentation level", usually from mixing tabs and spaces.)

**SyntaxError: invalid syntax. Maybe you meant '==' or ':=' instead of '='?** `=` assigns and `==` compares. Fix: `==`.

*Habit for all of these:* syntax errors are fixed one at a time. Fix, rerun, read the next message.
