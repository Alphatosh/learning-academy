/* Made from python/kidpy.py by  node code-quest/tests/python.js --write  (don't edit this copy). The page runs it in Pyodide. */
(function(root){const KIDPY=String.raw`"""Python Path's engine: runs a child's Python safely and kindly. Runs in Pyodide (in the browser) and in CPython
(tests/python.js runs every puzzle's solution with it). Edit THIS file, then run  node code-quest/tests/python.js --write
so python/kidpy.js (the copy the page loads) is made again. Keep it free of backticks and dollar-brace, because the copy
lives inside a JavaScript String.raw.

What a run gives back (kid_run(src, puzzle_json) -> JSON text):
  ok      True when Python ran to the end, or Bolt stopped (bumped or reached the charger); False on an error
  trace   what Bolt did, in order. Bolt puzzles: {c:'fwd'|'turnL'|'turnR', line} and {c:'check', yes, line} for each
          bolt.rock_ahead(). Turtle puzzles: {c:'move', n, line}, {c:'right'|'left', n, line}, {c:'up'|'down', line}.
          line is the line of the child's code that did it (inside a function, the line in the function).
  stop    'bump' (Bolt bumped: the run stops there), 'goal' (on the charger with every gem), 'long' (too many steps)
  out     what print() printed
  err     {line, title, text, py}: a kind, kid-sized explanation, and py = what Python itself said
  stmts   how many lines of code (statements, not counting import lines, blank lines or # notes)
  uses    {'for','while','if','var','def','nest'}: which ideas the code uses (a def only counts if it is used)
  warn    [{line, text}]: things that aren't errors but may be why it didn't work (a function never used)
The child's code can import only bolt (Bolt puzzles), turtle (drawing puzzles), math and random. It can't open files,
ask for input or reach the page. Loops that never end stop after a while with a kind message. """
import sys, ast, json, difflib, types, builtins, math, random

KID = '<your code>'
MAX_LINES = 100000      # line events before "your program ran a very long time"
MAX_BOLT = 300          # Bolt's moves, turns and looks in one run
MAX_TURTLE = 3000       # the turtle's commands in one run (the same as Turtle Art's MAXSTEPS)
MAX_OUT = 4000          # characters print() may print
MAX_RANGE = 100000

BOLT_WORDS = ['forward', 'left', 'right', 'rock_ahead']
TURTLE_WORDS = ['forward', 'right', 'left', 'penup', 'pendown', 'back']


class KidError(Exception):
    """An error our modules raise, already in kid words."""
    def __init__(self, text, title='Hmm, not quite'):
        Exception.__init__(self, text)
        self.text = text
        self.title = title


class Stop(BaseException):
    """Bolt bumped, reached the charger, or the program ran too long. BaseException, so a child's
    "except Exception" can't catch it."""
    def __init__(self, kind):
        BaseException.__init__(self, kind)
        self.kind = kind


def kid_line():
    """The line of the child's code running now (the innermost frame that is the child's)."""
    f = sys._getframe(1)
    while f is not None:
        if f.f_code.co_filename == KID:
            return f.f_lineno
        f = f.f_back
    return 0


def is_num(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v)


def nice_num(v):
    if isinstance(v, float) and v == int(v) and abs(v) < 1e9:
        return int(v)
    return round(v, 6) if isinstance(v, float) else v


def shown(v):
    if isinstance(v, str):
        return '"' + v + '"'
    return repr(v)


# ---------------------------------------------------------------- Bolt (grid puzzles)
DIRS = {'up': (0, -1), 'right': (1, 0), 'down': (0, 1), 'left': (-1, 0)}
TURN = ['up', 'right', 'down', 'left']


class Board:
    """The same rules as shared/runner.js: a step into a rock or off the board is a bump and stops the run; stepping on
    a gem collects it; the run is solved as soon as Bolt is on the charger with every gem. Only a rock counts as a
    rock ahead, never the edge."""
    def __init__(self, pz):
        rows = pz['map']
        self.h, self.w = len(rows), len(rows[0])
        self.walls, self.gems = set(), []
        for y, r in enumerate(rows):
            for x, c in enumerate(r):
                if c == '#':
                    self.walls.add((x, y))
                elif c == '*':
                    self.gems.append((x, y))
                elif c == 'B':
                    self.x, self.y = x, y
                elif c == 'G':
                    self.goal = (x, y)
        self.dir = pz.get('dir', 'right')
        self.got = set()

    def done(self):
        return (self.x, self.y) == self.goal and len(self.got) == len(self.gems)


def make_bolt(run):
    board = run.board
    m = types.ModuleType('bolt')
    m.__doc__ = 'Bolt the robot. bolt.forward(), bolt.left(), bolt.right(), bolt.rock_ahead()'

    def act(c, **kw):
        if len(run.trace) >= MAX_BOLT:
            raise Stop('long')
        kw['c'] = c
        kw['line'] = kid_line()
        run.trace.append(kw)

    def no_args(name, a, k):
        if a or k:
            if name == 'forward':
                raise KidError('bolt.forward() moves Bolt one square, so its brackets stay empty. To go 3 squares, '
                               'use a loop:  for i in range(3):  and put bolt.forward() inside it.')
            raise KidError('bolt.' + name + '() needs nothing inside its brackets. Write bolt.' + name + '()')

    def forward(*a, **k):
        no_args('forward', a, k)
        dx, dy = DIRS[board.dir]
        nx, ny = board.x + dx, board.y + dy
        if nx < 0 or ny < 0 or nx >= board.w or ny >= board.h or (nx, ny) in board.walls:
            act('fwd', bump=True)
            raise Stop('bump')
        board.x, board.y = nx, ny
        act('fwd')
        if (nx, ny) in board.gems:
            board.got.add((nx, ny))
        if board.done():
            raise Stop('goal')

    def turn(c, step):
        board.dir = TURN[(TURN.index(board.dir) + step) % 4]
        act(c)

    def left(*a, **k):
        no_args('left', a, k)
        turn('turnL', 3)

    def right(*a, **k):
        no_args('right', a, k)
        turn('turnR', 1)

    def rock_ahead(*a, **k):
        no_args('rock_ahead', a, k)
        dx, dy = DIRS[board.dir]
        yes = (board.x + dx, board.y + dy) in board.walls
        act('check', yes=yes)
        return yes

    m.forward, m.left, m.right, m.rock_ahead = forward, left, right, rock_ahead
    return m


# ---------------------------------------------------------------- the turtle (drawing puzzles)
def make_turtle(run):
    m = types.ModuleType('turtle')
    m.__doc__ = 'Bolt with a pen. turtle.forward(3), turtle.right(90), turtle.left(90), turtle.penup(), turtle.pendown()'

    def act(c, **kw):
        if len(run.trace) >= MAX_TURTLE:
            raise Stop('long')
        kw['c'] = c
        kw['line'] = kid_line()
        run.trace.append(kw)

    def number(name, a, k, example):
        if k or len(a) != 1:
            if not a and not k:
                raise KidError('turtle.' + name + '() needs a number inside its brackets, like turtle.' + name + '(' + example + ').')
            raise KidError('turtle.' + name + '() takes one number, like turtle.' + name + '(' + example + ').')
        v = a[0]
        if not is_num(v):
            if isinstance(v, str) and v.strip().replace('.', '', 1).isdigit():
                raise KidError('turtle.' + name + '(' + shown(v) + ') has quote marks round the number, so Python sees words, '
                               'not a number. Take the quote marks away: turtle.' + name + '(' + v.strip() + ').')
            raise KidError('turtle.' + name + '() needs a number, like turtle.' + name + '(' + example + '). It got ' + shown(v) + '.')
        return nice_num(v)

    def forward(*a, **k):
        n = number('forward', a, k, '3')
        if n < 0:
            back(-n)
        else:
            act('move', n=n)

    def back(*a, **k):
        n = number('back', a, k, '3')
        act('right', n=180)
        act('move', n=n)
        act('right', n=180)

    def right(*a, **k):
        act('right', n=number('right', a, k, '90'))

    def left(*a, **k):
        act('left', n=number('left', a, k, '90'))

    def penup(*a, **k):
        if a or k:
            raise KidError('turtle.penup() needs nothing inside its brackets.')
        act('up')

    def pendown(*a, **k):
        if a or k:
            raise KidError('turtle.pendown() needs nothing inside its brackets.')
        act('down')

    def nothing(*a, **k):
        """Real Python's turtle has these too (speed, colour, done…). Here they do nothing, so code from a book still runs."""
        return None

    fns = {'forward': forward, 'fd': forward, 'back': back, 'backward': back, 'bk': back, 'right': right, 'rt': right,
           'left': left, 'lt': left, 'penup': penup, 'pu': penup, 'up': penup, 'pendown': pendown, 'pd': pendown,
           'down': pendown}
    for w in ['speed', 'shape', 'color', 'pencolor', 'fillcolor', 'pensize', 'width', 'hideturtle', 'ht', 'showturtle',
              'st', 'done', 'mainloop', 'exitonclick', 'bgcolor', 'begin_fill', 'end_fill', 'title', 'bye']:
        fns[w] = nothing

    class Turtle(object):
        """t = turtle.Turtle() works too. There is only one Bolt, so every Turtle() is the same Bolt."""
        def __init__(self, *a, **k):
            pass
    for name, fn in fns.items():
        setattr(Turtle, name, staticmethod(fn))
        setattr(m, name, fn)

    class Screen(object):
        def __init__(self, *a, **k):
            pass
    for w in ['bgcolor', 'title', 'exitonclick', 'mainloop', 'setup', 'tracer', 'update', 'bye']:
        setattr(Screen, w, staticmethod(nothing))
    m.Turtle, m.Pen, m.Screen = Turtle, Turtle, Screen
    m.__all__ = sorted(fns) + ['Turtle', 'Pen', 'Screen']
    return m


# ---------------------------------------------------------------- reading code (no running)
def count_stmts(tree):
    n = 0
    for node in ast.walk(tree):
        if isinstance(node, ast.stmt) and not isinstance(node, (ast.Import, ast.ImportFrom, ast.Pass)):
            if isinstance(node, ast.Expr) and isinstance(node.value, ast.Constant) and isinstance(node.value.value, str):
                continue
            n += 1
    return n


def uses(tree):
    u = {'for': False, 'while': False, 'if': False, 'var': False, 'def': False, 'nest': False}
    defs, called, stored, loaded = set(), set(), set(), set()
    for node in ast.walk(tree):
        if isinstance(node, ast.For):
            u['for'] = True
            for inner in ast.walk(node):
                if inner is not node and isinstance(inner, (ast.For, ast.While)):
                    u['nest'] = True
        elif isinstance(node, ast.While):
            u['while'] = True
        elif isinstance(node, ast.If):
            u['if'] = True
        elif isinstance(node, ast.FunctionDef):
            defs.add(node.name)
        elif isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
            called.add(node.func.id)
        elif isinstance(node, (ast.Assign, ast.AugAssign, ast.AnnAssign)):
            targets = node.targets if isinstance(node, ast.Assign) else [node.target]
            for t in targets:
                for x in ast.walk(t):
                    if isinstance(x, ast.Name):
                        stored.add(x.id)
                        if isinstance(node, ast.AugAssign):
                            loaded.add(x.id)
        elif isinstance(node, ast.Name) and isinstance(node.ctx, ast.Load):
            loaded.add(node.id)
    u['def'] = bool(defs & called)
    u['var'] = bool(stored & loaded)
    return u


# Names that would let code reach past Bolt and the turtle (into the page): a kids' page, not a strong sandbox, but
# pasted code from the internet shouldn't wipe progress or leave the page.
HIDDEN_ATTRS = set(['f_back', 'f_globals', 'f_locals', 'f_builtins', 'f_code', 'gi_frame', 'gi_code', 'cr_frame', 'cr_code',
                    'ag_frame', 'ag_code', 'tb_frame', 'tb_next', 'co_consts', 'mro', 'format_map'])


def problem(node, title, text):
    return {'line': node.lineno, 'title': title, 'text': 'Line ' + str(node.lineno) + ': ' + text, 'py': ''}


def const_val(n):
    """The value of a number written only with numbers (like 10 ** 8), or None."""
    if isinstance(n, ast.Constant) and isinstance(n.value, (int, float)) and not isinstance(n.value, bool):
        return n.value
    if isinstance(n, ast.BinOp) and isinstance(n.op, (ast.Add, ast.Sub, ast.Mult, ast.Pow)):
        a, b = const_val(n.left), const_val(n.right)
        if a is None or b is None or (isinstance(n.op, ast.Pow) and not (0 <= b <= 100)):
            return None
        try:
            return {ast.Add: lambda: a + b, ast.Sub: lambda: a - b, ast.Mult: lambda: a * b, ast.Pow: lambda: a ** b}[type(n.op)]()
        except (OverflowError, ValueError):
            return float('inf')
    return None


def big_const(n, limit):
    v = const_val(n)
    return v is not None and abs(v) > limit


def lint(tree, kind):
    """Things that are real Python but can't be what the child meant, or that would freeze the page (Python runs in
    the page, so one enormous sum can't be stopped). Found before running."""
    for node in ast.walk(tree):
        if isinstance(node, ast.Name) and node.id.startswith('_') and node.id != '_':
            return problem(node, 'Not here', 'names that start with _ aren’t used on this page. Pick a name that starts with a letter.')
        if isinstance(node, ast.Attribute) and (node.attr.startswith('_') or node.attr in HIDDEN_ATTRS):
            return problem(node, 'Not here', '.' + node.attr + ' isn’t used on this page. Bolt, the turtle, math and random are all you need.')
        if isinstance(node, (ast.Try, ast.Raise, ast.Global, ast.Nonlocal, ast.With, ast.AsyncFunctionDef, ast.ClassDef, ast.Lambda)) or \
                (hasattr(ast, 'TryStar') and isinstance(node, ast.TryStar)):
            word = {ast.Try: 'try', ast.Raise: 'raise', ast.Global: 'global', ast.Nonlocal: 'nonlocal', ast.With: 'with',
                    ast.AsyncFunctionDef: 'async', ast.ClassDef: 'class', ast.Lambda: 'lambda'}.get(type(node), 'try')
            return problem(node, 'Not here', word + ' isn’t used on this page. You can solve every puzzle with for, if, variables and def.')
        if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Pow) and not (isinstance(node.right, ast.Constant) and isinstance(node.right.value, int) and 0 <= node.right.value <= 100):
            return problem(node, 'Too big', 'that power is too big for this page. Keep the number after ** small, like 2 ** 8.')
        if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Mult) and (big_const(node.left, 10000) or big_const(node.right, 10000)) and \
                any(isinstance(x, (ast.List, ast.Tuple, ast.JoinedStr)) or (isinstance(x, ast.Constant) and isinstance(x.value, str)) for x in (node.left, node.right)):
            return problem(node, 'Too big', 'that makes a very, very long list or string. Use a smaller number.')
        if isinstance(node, ast.Expr) and isinstance(node.value, ast.Compare) and len(node.value.ops) == 1 and isinstance(node.value.ops[0], ast.Eq) \
                and isinstance(node.value.left, ast.Name):
            n = node.value.left.id
            return problem(node, 'One equals sign', 'to put a value in a variable, use one =, like  ' + n + ' = ' + ast.unparse(node.value.comparators[0]) +
                           '. Two == only asks “is it the same?”, inside an if.')
        if isinstance(node, ast.Expr) and isinstance(node.value, (ast.Attribute, ast.Name)):
            v = node.value
            name = ast.unparse(v)
            if isinstance(v, ast.Attribute) and isinstance(v.value, ast.Name) and v.value.id in ('bolt', 'turtle'):
                return {'line': node.lineno, 'title': 'Add the brackets',
                        'text': 'Line ' + str(node.lineno) + ': ' + name + ' needs brackets to make it happen: ' + name + '(' +
                                (('3' if v.attr in ('forward', 'fd', 'back') else '90' if v.attr in ('right', 'left', 'rt', 'lt') else '')
                                 if v.value.id == 'turtle' else '') + '). Without them, Python only looks at the command and does nothing.',
                        'py': ''}
        if isinstance(node, (ast.If, ast.While)):
            t = node.test.operand if isinstance(node.test, ast.UnaryOp) and isinstance(node.test.op, ast.Not) else node.test
            if isinstance(t, ast.Attribute) and isinstance(t.value, ast.Name) and t.value.id == 'bolt':
                word = 'if' if isinstance(node, ast.If) else 'while'
                return {'line': node.lineno, 'title': 'Add the brackets',
                        'text': 'Line ' + str(node.lineno) + ': write ' + ast.unparse(t) + '() with brackets, so Bolt really looks: ' +
                                word + ' ' + ('not ' if t is not node.test else '') + ast.unparse(t) + '():',
                        'py': ''}
    return None


# ---------------------------------------------------------------- kind error messages
def first_word(src, line):
    lines = src.split('\n')
    if 1 <= line <= len(lines):
        s = lines[line - 1].strip()
        return s.split('(')[0].split(' ')[0].rstrip(':')
    return ''


def line_text(src, line):
    lines = src.split('\n')
    return lines[line - 1].strip() if 1 <= line <= len(lines) else ''


def block_word(src, line):
    """The for/if/def/while that a line belongs to, in words."""
    w = first_word(src, line)
    return {'for': 'for loop', 'if': 'if', 'elif': 'elif', 'else': 'else', 'def': 'function', 'while': 'while loop'}.get(w, w)


def explain_syntax(e, src):
    msg, line = e.msg or '', e.lineno or 1
    py = type(e).__name__ + ': ' + msg
    t = line_text(src, line)
    L = 'Line ' + str(line) + ': '
    if isinstance(e, TabError):
        return dict(line=line, title='Tabs and spaces', py=py, text=L + 'this line mixes tab keys and spaces. Use 4 spaces to push a line in.')
    if msg.startswith('expected an indented block'):
        after = line
        import re
        m = re.search(r"after '(\w+)' statement on line (\d+)", msg)
        what = 'the line above'
        spaces = 4
        if m:
            after = int(m.group(2))
            head = src.split('\n')[after - 1] if after <= len(src.split('\n')) else ''
            spaces = len(head) - len(head.lstrip(' ')) + 4
            what = {'for': 'the for loop', 'if': 'the if', 'def': 'the function', 'while': 'the while loop', 'else': 'the else', 'elif': 'the elif'}.get(m.group(1), 'line ' + str(after))
            what = what + ' on line ' + str(after)
        return dict(line=line, title='Push it in', py=py,
                    text=L + 'the lines that belong inside ' + what + ' must be pushed in 4 spaces more than it, so ' + str(spaces) +
                         ' spaces at the start. Press ⇥ Push in.')
    if msg == 'unexpected indent':
        return dict(line=line, title='Too far in', py=py,
                    text=L + 'this line is pushed in further than it should be. Line it up with the line above it '
                         '(press ⇤ Pull out), unless the line above ends with a colon.')
    if msg.startswith('unindent does not match') or msg.startswith('unindent'):
        return dict(line=line, title='Line up the spaces', py=py,
                    text=L + 'the spaces at the start don’t line up with the lines above. Each step in is 4 spaces, so use 0, 4 or 8.')
    w0 = t.split('(')[0].split(' ')[0].rstrip(':')
    KEYS = ('for', 'if', 'def', 'while', 'else', 'elif', 'import', 'from', 'in', 'return', 'not', 'and', 'or', 'print', 'range')
    if w0 and w0 != w0.lower() and w0.lower() in KEYS:
        return dict(line=line, title='Small letters', py=py,
                    text=L + 'Python cares about capital letters: write ' + w0.lower() + ' with small letters, not ' + w0 + '.')
    if 'Missing parentheses' in msg or (w0 == 'print' and not t.startswith('print(')):
        rest = t[len('print'):].strip()
        return dict(line=line, title='Brackets for print', py=py,
                    text=L + 'print needs brackets round what it prints: print(' + rest + ')')
    import re
    mm = re.match(r'^((?:bolt|turtle)\.\w+)\s+(\S.*)$', t)
    if mm:
        return dict(line=line, title='Brackets round the number', py=py,
                    text=L + 'put brackets round what goes in: ' + mm.group(1) + '(' + mm.group(2) + ')')
    if msg == "expected ':'":
        w = first_word(src, line)
        ex = {'for': 'for i in range(3):', 'if': 'if bolt.rock_ahead():', 'def': 'def square(size):', 'while': 'while True:',
              'else': 'else:', 'elif': 'elif bolt.rock_ahead():'}.get(w)
        return dict(line=line, title='Add a colon', py=py,
                    text=L + 'a ' + (w if w in ('for', 'if', 'def', 'while', 'else', 'elif') else '') + ' line ends with a colon :' +
                         (' like  ' + ex if ex else '') + '. The colon means “here come the lines inside”.')
    if 'was never closed' in msg:
        b = msg[1] if len(msg) > 1 else '('
        close = {'(': ')', '[': ']', '{': '}'}.get(b, ')')
        return dict(line=line, title='Close the bracket', py=py,
                    text=L + 'a bracket ' + b + ' is opened but never closed. Add ' + close + ' at the end of the command.')
    if msg.startswith('unmatched'):
        return dict(line=line, title='One bracket too many', py=py,
                    text=L + 'there is a closing bracket with no opening one. Count the brackets: each ( needs one ).')
    if msg.startswith('closing parenthesis'):
        return dict(line=line, title='Brackets don’t match', py=py, text=L + 'the brackets don’t match. Each ( needs a ), and each [ needs a ].')
    if msg.startswith('unterminated string') or msg.startswith('unterminated triple') or 'EOL while scanning' in msg:
        return dict(line=line, title='Finish the words', py=py,
                    text=L + 'words in quote marks need a quote mark at the end too, like print("hello").')
    if "Maybe you meant '==' or ':=' instead of '='" in msg or ('cannot assign' in msg and (t.startswith('if') or t.startswith('while'))):
        return dict(line=line, title='Use == to compare', py=py,
                    text=L + 'in an if, = puts a number in a variable. To ask “is it the same?”, use two equals signs: ==')
    if msg.startswith('cannot assign to') or msg.startswith("can't assign"):
        return dict(line=line, title='Name on the left', py=py,
                    text=L + 'to make a variable, put its name on the left and the value on the right, like  size = 3')
    if 'Perhaps you forgot a comma' in msg:
        return dict(line=line, title='Something is missing', py=py,
                    text=L + 'Python found two things side by side with nothing between them. Is a comma, a dot or a bracket missing? Check the spelling too.')
    if 'invalid decimal literal' in msg or 'invalid digit' in msg:
        return dict(line=line, title='Numbers and names', py=py,
                    text=L + 'a name can’t start with a number. Try a name like side2 instead of 2side.')
    if 'invalid character' in msg:
        return dict(line=line, title='A strange letter', py=py,
                    text=L + 'there is a character Python can’t read, maybe a curly quote mark or a symbol. Type it again with the keyboard.')
    if 'expected' in msg and "'('" in msg and t.startswith('def'):
        return dict(line=line, title='Brackets after the name', py=py, text=L + 'a function needs brackets after its name, like  def square(size):')
    if t.startswith('for') and ' in ' not in t:
        return dict(line=line, title='How to loop', py=py, text=L + 'a for loop looks like  for i in range(3):  with “in” and range.')
    if t.startswith('else') or t.startswith('elif'):
        return dict(line=line, title='else goes after an if', py=py,
                    text=L + 'an else must line up exactly under its if, with the same spaces at the start.')
    if t.startswith('def') or t.startswith('for') or t.startswith('if') or t.startswith('while'):
        return dict(line=line, title='Check this line', py=py,
                    text=L + 'Python couldn’t read this line. Check the spelling, the brackets and the colon at the end. Compare it with the buttons’ example.')
    return dict(line=line, title='Check this line', py=py,
                text=L + 'Python couldn’t read this line. Check the spelling and the brackets, and that each word is spelled the way the buttons show it.')


def known_names(g, kind):
    names = set(n for n in g if not n.startswith('__'))
    names |= set(['print', 'range', 'len', 'int', 'str', 'abs', 'min', 'max', 'round', 'True', 'False', 'None', 'math', 'random'])
    names.add('bolt' if kind == 'bolt' else 'turtle')
    return names


def explain_runtime(e, src, g, kind, line):
    L = 'Line ' + str(line) + ': '
    py = type(e).__name__ + ': ' + str(e)
    if isinstance(e, KidError):
        return dict(line=line, title=e.title, text=L + e.text, py='')
    if isinstance(e, NameError):
        import re
        m = re.search(r"name '(\w+)' is not defined", str(e))
        name = m.group(1) if m else ''
        mod = 'bolt' if kind == 'bolt' else 'turtle'
        words = BOLT_WORDS if kind == 'bolt' else TURTLE_WORDS
        if name == mod:
            return dict(line=line, title='Say hello first', py=py,
                        text=L + 'Python doesn’t know “' + mod + '” yet. Put  import ' + mod + '  on the first line, so Python fetches it.')
        if name.lower() == mod or name.lower() == 'import':
            return dict(line=line, title='Small letters', py=py,
                        text=L + 'Python cares about capital letters. Write ' + mod + ' with all small letters.')
        if name in words or name in ('fd', 'rt', 'lt', 'penup', 'pendown', 'turn_left', 'turn_right'):
            return dict(line=line, title='Whose command?', py=py,
                        text=L + '“' + name + '” belongs to ' + ('Bolt' if kind == 'bolt' else 'the turtle') + '. Write ' + mod + '.' + name + '(…) with ' + mod + '. in front.')
        if name in ('Print', 'PRINT', 'Range', 'For', 'If', 'Def', 'false', 'true', 'none'):
            fix = {'false': 'False', 'true': 'True', 'none': 'None'}.get(name, name.lower())
            return dict(line=line, title='Capital letters matter', py=py,
                        text=L + 'Python cares about capital letters: write ' + fix + ' instead of ' + name + '.')
        cands = sorted(known_names(g, kind) | set(words))
        near = difflib.get_close_matches(name, cands, n=1, cutoff=0.7)
        if not near:
            near = difflib.get_close_matches(name.lower(), [c.lower() for c in cands], n=1, cutoff=0.7)
            near = [c for c in cands if near and c.lower() == near[0]][:1]
        if near:
            w = near[0]
            if w in words:
                w = mod + '.' + w + '()'
            return dict(line=line, title='Check the spelling', py=py,
                        text=L + 'Python doesn’t know the word “' + name + '”. Did you mean ' + w + '?')
        assigned_later = False
        try:
            for node in ast.walk(ast.parse(src)):
                if isinstance(node, ast.Name) and node.id == name and isinstance(node.ctx, ast.Store):
                    assigned_later = True
                if isinstance(node, ast.FunctionDef) and node.name == name:
                    assigned_later = True
        except SyntaxError:
            pass
        if assigned_later:
            return dict(line=line, title='Too early', py=py,
                        text=L + '“' + name + '” is used before it is made. Python reads from the top down, so make it on a line above this one.')
        return dict(line=line, title='A new word', py=py,
                    text=L + 'Python doesn’t know the word “' + name + '”. To make a variable, give it a value first, like  ' + name + ' = 3' +
                         ('. If it’s words, put them in quote marks: "' + name + '"' if kind != 'bolt' else '') + '.')
    if isinstance(e, AttributeError):
        import re
        m = re.search(r"module '(\w+)' has no attribute '(\w+)'", str(e)) or re.search(r"'(\w+)' object has no attribute '(\w+)'", str(e))
        if m and m.group(1) in ('bolt', 'turtle', 'Turtle'):
            who, word = m.group(1), m.group(2)
            words = BOLT_WORDS if who == 'bolt' else TURTLE_WORDS
            near = difflib.get_close_matches(word, words + (['fd', 'rt', 'lt'] if who != 'bolt' else []), n=1, cutoff=0.6)
            if not near:
                near = difflib.get_close_matches(word.lower(), words, n=1, cutoff=0.6)
            name = 'Bolt' if who == 'bolt' else 'The turtle'
            return dict(line=line, title='Check the spelling', py=py,
                        text=L + name + ' doesn’t know “' + word + '”.' + (' Did you mean ' + ('bolt' if who == 'bolt' else 'turtle') + '.' + near[0] + '()?' if near else '') +
                             ' ' + name + ' knows ' + ', '.join(words[:-1]) + ' and ' + words[-1] + '.')
        return dict(line=line, title='Check the spelling', py=py,
                    text=L + 'Python can’t find that name after the dot. Check the spelling.')
    if isinstance(e, TypeError):
        s = str(e)
        import re
        if 'object is not iterable' in s:
            return dict(line=line, title='Use range', py=py,
                        text=L + 'to repeat something 3 times, write  for i in range(3):  A number on its own can’t be looped over.')
        m = re.search(r"(\w+)\(\) missing (\d+) required positional argument", s)
        if m:
            fn = m.group(1)
            need = int(m.group(2))
            return dict(line=line, title='It needs a number', py=py,
                        text=L + 'your function ' + fn + ' needs ' + ('a number' if need == 1 else str(need) + ' numbers') + ' in its brackets, like ' + fn + '(' + ', '.join(['3'] * need) + ').')
        m = re.search(r"(\w+)\(\) takes (\d+) positional arguments? but (\d+) (?:was|were) given", s)
        if m:
            fn, want, got = m.group(1), int(m.group(2)), int(m.group(3))
            return dict(line=line, title='Too many numbers', py=py,
                        text=L + fn + ' takes ' + (str(want) if want else 'no') + ' number' + ('' if want == 1 else 's') + ', but it was given ' + str(got) + '. Look at its def line to see what it needs.')
        if "can only concatenate str" in s or "unsupported operand" in s and 'str' in s:
            return dict(line=line, title='Words and numbers', py=py,
                        text=L + 'Python can’t add words and numbers together. Is a number in quote marks? "3" is words; 3 is a number.')
        if 'unsupported operand' in s:
            return dict(line=line, title='Can’t do that sum', py=py, text=L + 'Python can’t do that sum with these values. Check each part is a number.')
        if 'not callable' in s:
            return dict(line=line, title='Not a command', py=py,
                        text=L + 'something here has brackets after it, but it isn’t a command. Is a variable called the same as a function?')
        if "'str' object cannot be interpreted as an integer" in s or "'float' object cannot be interpreted as an integer" in s:
            return dict(line=line, title='Whole numbers for range', py=py,
                        text=L + 'range needs a whole number, like range(4). ' + ('Take away the quote marks.' if "'str'" in s else 'Use // to divide and get a whole number.'))
        return dict(line=line, title='Mixed-up values', py=py, text=L + 'Python got a value it can’t use here. Check what goes inside the brackets.')
    if isinstance(e, ZeroDivisionError):
        return dict(line=line, title='Dividing by zero', py=py, text=L + 'this divides by zero. Nothing can be shared out 0 ways! Check the number after the /.')
    if isinstance(e, RecursionError):
        return dict(line=line, title='Round and round', py=py,
                    text=L + 'your function keeps using itself, so it would never finish. Take the call out of its own def.')
    if isinstance(e, (ValueError, OverflowError)):
        return dict(line=line, title='That number won’t work', py=py, text=L + 'Python can’t use that number here. Try a smaller, simpler number.')
    if isinstance(e, ImportError):
        return dict(line=line, title='Not here', py=py, text=L + str(e))
    if isinstance(e, (IndexError, KeyError)):
        return dict(line=line, title='Not in the list', py=py, text=L + 'that place isn’t in the list. Lists start counting at 0.')
    return dict(line=line, title='Python found a problem', py=py, text=L + 'Python stopped here. Read what Python said below, or try Show me.')


# ---------------------------------------------------------------- running
class Run(object):
    pass


def public(mod):
    """A fresh module with only the public parts of math or random, so code can't reach what they import."""
    m = types.ModuleType(mod.__name__)
    for k in dir(mod):
        if not k.startswith('_') and not isinstance(getattr(mod, k), types.ModuleType):
            setattr(m, k, getattr(mod, k))
    return m


def make_builtins(run, kind):
    b = dict(vars(builtins))
    for w in ['getattr', 'setattr', 'delattr', 'type', 'object', 'dir', 'classmethod', 'staticmethod', 'property', 'super', 'issubclass']:
        b.pop(w, None)
    pub = {'math': public(math), 'random': public(random)}

    def kid_import(name, globals=None, locals=None, fromlist=(), level=0):
        if name in pub:
            return pub[name]
        if name in ('bolt', 'turtle'):
            if name != kind:
                raise KidError('this puzzle is ' + ('a drawing, so use  import turtle' if kind == 'turtle' else 'for Bolt on the board, so use  import bolt') + '.',
                               'Wrong helper')
            return run.mod
        raise KidError('this page can only use import ' + kind + ', import math and import random.', 'Not here')

    def kid_print(*a, **k):
        sep = k.get('sep', ' ')
        end = k.get('end', '\n')
        s = (sep if isinstance(sep, str) else ' ').join(str(x) for x in a) + (end if isinstance(end, str) else '\n')
        if len(run.out) < MAX_OUT:
            run.out += s[:MAX_OUT - len(run.out)]

    def kid_range(*a):
        r = range(*a)
        if len(r) > MAX_RANGE:
            raise KidError('range(' + ', '.join(str(x) for x in a) + ') is a very long loop. Use a smaller number.', 'Too many laps')
        return r

    def no(word, why):
        def f(*a, **k):
            raise KidError(why, 'Not here')
        return f
    b['__import__'] = kid_import
    b['print'] = kid_print
    b['range'] = kid_range
    b['input'] = no('input', 'this page can’t ask questions while it runs. Put the value in a variable instead, like  size = 3')
    for w in ['open', 'exec', 'eval', 'compile', 'breakpoint', 'help', 'exit', 'quit', 'globals', 'locals', 'vars', 'memoryview']:
        b[w] = no(w, w + '() isn’t used on this page.')
    return b


def kid_run(src, pz_json):
    pz = json.loads(pz_json) if isinstance(pz_json, str) else pz_json
    kind = pz.get('kind', 'bolt')
    run = Run()
    run.trace, run.out = [], ''
    res = {'ok': False, 'trace': run.trace, 'stop': None, 'out': '', 'err': None, 'stmts': 0, 'uses': {}, 'warn': []}
    src = src.replace('\r\n', '\n').replace('\t', '    ')
    try:
        tree = ast.parse(src, KID)
    except SyntaxError as e:
        res['err'] = explain_syntax(e, src)
        return json.dumps(res)
    res['stmts'] = count_stmts(tree)
    res['uses'] = uses(tree)
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef):
            if not any(isinstance(c, ast.Call) and isinstance(c.func, ast.Name) and c.func.id == node.name for c in ast.walk(tree)):
                res['warn'].append({'line': node.lineno, 'text': 'You made the function ' + node.name + ' but never used it. Use it on a line with no spaces at the start, like ' + node.name + '(' + ', '.join('3' for _ in node.args.args) + ').'})
    pb = lint(tree, kind)
    if pb:
        res['err'] = pb
        return json.dumps(res)
    if kind == 'bolt':
        run.board = Board(pz)
        run.mod = make_bolt(run)
    else:
        run.mod = make_turtle(run)
    g = {'__name__': '__main__', '__builtins__': make_builtins(run, kind)}
    count = [0, 0]

    def local(frame, event, arg):
        if event == 'line':
            count[0] += 1
            count[1] = frame.f_lineno
            if count[0] > MAX_LINES:
                raise Stop('long')
        return local

    def tracer(frame, event, arg):
        if frame.f_code.co_filename == KID:
            return local
        return None
    old = sys.getrecursionlimit()
    try:
        code = compile(tree, KID, 'exec')
        sys.setrecursionlimit(min(old, 400))
        sys.settrace(tracer)
        try:
            exec(code, g)
        finally:
            sys.settrace(None)
            sys.setrecursionlimit(old)
        res['ok'] = True
    except Stop as s:
        res['stop'] = s.kind
        res['ok'] = s.kind != 'long'
        if s.kind == 'long':
            line = run.trace[-1]['line'] if run.trace else count[1]
            res['err'] = dict(line=line, title='On and on', py='',
                              text='Your program ran a very long time' + (', so Python stopped it after ' + str(len(run.trace)) + ' steps. Bolt shows only the start' if run.trace else '') +
                                   '. Does a loop go round too many times, or never stop?')
    except BaseException as e:
        line = 0
        tb = e.__traceback__
        seen = []
        while tb is not None:
            if tb.tb_frame.f_code.co_filename == KID:
                seen.append(tb.tb_lineno)
            tb = tb.tb_next
        if seen:
            line = seen[-1]
            # A function that keeps calling itself: point at the call inside it, not at its def line.
            if isinstance(e, RecursionError) and len(seen) > 1 and line_text(src, line).startswith('def '):
                line = seen[-2]
        if isinstance(e, (KeyboardInterrupt, SystemExit, MemoryError)):
            res['err'] = dict(line=line, title='Stopped', py=type(e).__name__, text='Python had to stop. Try a smaller program.')
        else:
            res['err'] = explain_runtime(e, src, g, kind, line)
    res['out'] = run.out
    return json.dumps(res)


def kid_check(src):
    """Only read the code (no running): lines of code, ideas used, or the first syntax problem. For the live count."""
    src = src.replace('\r\n', '\n').replace('\t', '    ')
    try:
        tree = ast.parse(src, KID)
    except SyntaxError as e:
        return json.dumps({'stmts': None, 'err': explain_syntax(e, src)})
    return json.dumps({'stmts': count_stmts(tree), 'uses': uses(tree), 'err': None})


def kid_hint(sol, budget):
    """The start of an answer, at most budget lines of code and never the whole answer (the Snake Hint).
    Whole statements only, copied line by line from the answer; a loop or function can be cut short inside (its first
    lines)."""
    tree = ast.parse(sol)
    lines = sol.split('\n')
    total = count_stmts(tree)
    picked = []

    def stmts(body):
        return count_stmts(ast.Module(body=body, type_ignores=[]))

    def trim(body, b):
        used = 0
        for st in body:
            if isinstance(st, (ast.Import, ast.ImportFrom)):
                picked.extend(range(st.lineno, st.end_lineno + 1))
                continue
            inner = getattr(st, 'body', None)
            if b - used <= 0:
                return used, False
            if not inner:
                picked.extend(range(st.lineno, st.end_lineno + 1))
                used += 1
                continue
            if b - used < 2:
                return used, False
            mark = len(picked)
            picked.extend(range(st.lineno, inner[0].lineno))
            got, whole = trim(inner, b - used - 1)
            if got == 0:
                del picked[mark:]
                return used, False
            used += 1 + got
            if not whole or getattr(st, 'orelse', None):
                return used, False
        return used, True
    trim(tree.body, budget)
    text = '\n'.join(lines[i - 1] for i in sorted(set(picked)))
    n = count_stmts(ast.parse(text)) if text.strip() else 0
    if n == 0 or n >= total:
        return ''
    return text + '\n'
`;
root.KIDPY=KIDPY;if(typeof module!=='undefined'&&module.exports)module.exports=KIDPY;
})(typeof window!=='undefined'?window:globalThis);
