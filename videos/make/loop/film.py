"""A Hundred Hops, in the hollow: the script, the pauses, and when things happen.
Each line: id, who speaks, the caption, and the sentences it is said in: (sentence, pause after it). | is a small breath."""
W, H = 'wick', 'hop'
PHRASE = .22
LINES = [
('open', H, "I'm writing down how to cross the pond. Hop. Hop. Hop. Hop.", [("I'm writing down how to cross the pond.", 0.8), ('Hop.', 0.4), ('Hop.', 0.4), ('Hop.', 0.4), 'Hop.']),
('many', W, 'How many hops do you need?', ['How many hops do you need?']),
('lots', H, 'A hundred! I need more paper.', [('A hundred!', 0.7), 'I need more paper.']),
('think', W, 'Is there a shorter way to say it? What do you think?', [('Is there a shorter way to say it?', 0.75), 'What do you think?']),
('look', W, "Look at your list. It's the same word, again and again.", [('Look at your list.', 0.75), "It's the same word, | again and again."]),
('once', W, 'So say it once. Then say how many times.', [('So say it once.', 0.7), 'Then say how many times.']),
('five', W, 'Repeat five times. Hop.', [('Repeat five times.', 0.6), 'Hop.']),
('n1', H, 'One.', ['One.']),
('n2', H, 'Two.', ['Two.']),
('n3', H, 'Three.', ['Three.']),
('n4', H, 'Four.', ['Four.']),
('n5', H, 'Five!', ['Five!']),
('wow', H, 'Five hops! And I only wrote it once.', [('Five hops!', 0.7), 'And I only wrote it once.']),
('name', W, "That's called a loop.", ["That's called a loop."]),
('hund', H, 'Then repeat a hundred times. Hop!', [('Then repeat a hundred times.', 0.6), 'Hop!']),
('done', H, 'Ninety-eight. Ninety-nine. A hundred!', [('Ninety-eight.', 0.4), ('Ninety-nine.', 0.4), 'A hundred!']),
('home', H, 'Phew! How do I get home?', [('Phew!', 0.6), 'How do I get home?']),
('moral', H, 'Say it once. Repeat it.', [('Say it once.', 0.6), 'Repeat it.']),
('turn', W, 'Your turn! Repeat three times. Hop, then clap. How many claps is that?', [('Your turn!', 0.7), ('Repeat three times.', 0.6), ('Hop,', 0.4), ('then clap.', 0.8), 'How many claps is that?']),
]
SAD = {}; EATEN = set()
NOCAP = {'moral'} | {f'n{i}' for i in range(1, 6)}
CLEAN = 1
LEAD = 2.2
GAP = dict(open=1.0, many=.8, lots=1.2, think=5.2, look=1.3, once=1.3, five=1.0, n5=1.0, wow=1.2, name=1.4, hund=2.6, done=1.4, home=1.8, moral=1.9, turn=4.2, **{f'n{i}': .55 for i in range(1, 5)})
BEAT = .42
CHORDS = [[48, 64, 67, 72], [45, 64, 69, 72], [41, 65, 69, 72], [43, 62, 67, 71]]
def events(C, dur):
    a = lambda k, n=0: C[k]['p'][n]
    b = lambda k, n=-1: C[k]['q'][n]
    return dict(ask=b('think')+.1, askEnd=a('look')-.35, end=a('turn')-.6, q=b('turn')-.5,
        h1=a('open', 1), h2=a('open', 2), h3=a('open', 3), h4=a('open', 4), roll=a('lots')+.3, same=a('look', 1)+.3, once=a('once')+.2, times=a('once', 1)+.3, card=a('five')+.1, name=a('name')+.3, big=a('hund')+.2, dash=b('hund')+.2, back=a('done')-.2)
def fx(E):
    return ([('pop', E[k]) for k in ('h1', 'h2', 'h3', 'h4', 'ask', 'once', 'times', 'card', 'name', 'big', 'q')] + [('slide', E[k]) for k in ('roll', 'same', 'end')] + [('tock', E['dash']+i*.12) for i in range(18)])
