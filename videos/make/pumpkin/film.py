"""The Pumpkin and the Pebble, in the hollow: the script, the pauses, and when things happen.
Each line: id, who speaks, the caption, and the sentences it is said in: (sentence, pause after it). | is a small breath."""
W, H = 'wick', 'hop'
PHRASE = .22
LINES = [
('open', W, 'The tub is full. What shall we drop in?', [('The tub is full.', 0.7), 'What shall we drop in?']),
('two', H, 'A big pumpkin! And a little pebble!', [('A big pumpkin!', 0.5), 'And a little pebble!']),
('sure', H, 'The pumpkin is big. So it will sink!', [('The pumpkin is big.', 0.7), 'So it will sink!']),
('peb', W, 'And the pebble?', ['And the pebble?']),
('tiny', H, "It's tiny. So it will float!", [("It's tiny.", 0.6), 'So it will float!']),
('think', W, 'Which one will sink? What do you think?', [('Which one will sink?', 0.75), 'What do you think?']),
('drop', W, "Let's find out. One. Two. Three!", [("Let's find out.", 0.7), ('One.', 0.5), ('Two.', 0.5), 'Three!']),
('what', H, 'What? The pumpkin is floating!', [('What?', 0.6), 'The pumpkin is floating!']),
('sank', H, 'And the pebble sank!', ['And the pebble sank!']),
('size', W, "So it isn't about how big they are. It's what is inside.", [("So it isn't about how big they are.", 0.75), "It's what is inside."]),
('air', W, "A pumpkin has lots of air inside. It's light for its size.", [('A pumpkin has lots of air inside.', 0.75), "It's light for its size."]),
('stone', W, "A pebble is stone all the way through. It's heavy for its size.", [('A pebble is stone | all the way through.', 0.75), "It's heavy for its size."]),
('me', H, 'Then what about me?', [('Then what about me?', 0.6)]),
('float', H, 'I float too!', ['I float too!']),
('moral', H, "Big doesn't mean it sinks.", ["Big doesn't mean | it sinks."]),
('turn', W, 'Your turn! A big log, and a little key. Which one will sink?', [('Your turn!', 0.7), ('A big log, | and a little key.', 0.75), 'Which one will sink?']),
]
SAD = {}; EATEN = set()
NOCAP = {'moral'}
CLEAN = 1
LEAD = 2.2
GAP = dict(open=.9, two=1.0, sure=.9, peb=.6, tiny=1.0, think=5.2, drop=1.7, what=.9, sank=1.2, size=1.3, air=1.4, stone=1.5, me=2.1, float=1.8, moral=1.9, turn=4.2)
BEAT = .46
CHORDS = [[50, 66, 69, 74], [47, 66, 69, 74], [43, 67, 71, 74], [45, 64, 69, 73]]
def events(C, dur):
    a = lambda k, n=0: C[k]['p'][n]
    b = lambda k, n=-1: C[k]['q'][n]
    return dict(ask=b('think')+.1, askEnd=a('drop')-.35, end=a('turn')-.6, q=b('turn')-.5,
        bigin=a('two')+.2, pebin=a('two', 1)+.2, drop=a('drop', 3)+.15, inside=a('size', 1), cutP=a('air')+.3, cutS=a('stone')+.3, jump=b('me')+.35, tagP=a('air', 1)+.2, tagS=a('stone', 1)+.2)
def fx(E):
    return ([('pop', E[k]) for k in ('ask', 'cutP', 'cutS', 'tagP', 'tagS', 'q')] + [('slide', E[k]) for k in ('bigin', 'pebin', 'end')] + [('splash', E['drop']+.45), ('splash', E['drop']+.5), ('splash', E['jump']+.55), ('tock', E['drop']+1.35)])
