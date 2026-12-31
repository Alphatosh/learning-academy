"""Who Drank My Puddle?, in the hollow: the script, the pauses, and when things happen.
Each line: id, who speaks, the caption, and the sentences it is said in: (sentence, pause after it). | is a small breath."""
W, H = 'wick', 'hop'
PHRASE = .22
LINES = [
('open', H, 'Hey! Somebody is drinking my puddle!', [('Hey!', 0.55), 'Somebody is drinking my puddle!']),
('morn', H, 'This morning it was this big. Now look at it.', [('This morning it was this big.', 0.8), 'Now look at it.']),
('who', W, 'Nobody has been here.', ['Nobody has been here.']),
('think', W, 'So where did the water go? What do you think?', [('So where did the water go?', 0.75), 'What do you think?']),
('close', W, "Let's look very, very closely.", [("Let's look very,", 0.28), 'very closely.']),
('tiny', W, 'Water is made of tiny particles. They never stop moving.', [('Water is made of tiny particles.', 0.8), 'They never stop moving.']),
('fast', W, 'The fastest ones get away into the air.', ['The fastest ones | get away into the air.']),
('up', H, 'So my puddle went up?', ['So my puddle went up?']),
('evap', W, 'Yes. It evaporated.', [('Yes.', 0.6), 'It evaporated.']),
('warm', W, 'The warmer it is, the faster that happens.', ['The warmer it is, | the faster that happens.']),
('back', H, 'Will it ever come back?', ['Will it ever come back?']),
('cloud', W, 'High up, the air is cold. The water turns into tiny drops, and makes a cloud.', [('High up, | the air is cold.', 0.8), 'The water turns into tiny drops, | and makes a cloud.']),
('rain', H, 'Rain! My puddle is back!', [('Rain!', 0.6), 'My puddle is back!']),
('moral', H, "It didn't go away. It went up.", [("It didn't go away.", 0.6), 'It went up.']),
('turn', W, 'Your turn! One puddle is in the sun, and one is in the shade. Which one dries up first?', [('Your turn!', 0.7), ('One puddle is in the sun, | and one is in the shade.', 0.8), 'Which one dries up first?']),
]
SAD = {}; EATEN = set()
NOCAP = {'moral'}
CLEAN = 1
LEAD = 2.2
GAP = dict(open=1.0, morn=1.2, who=1.0, think=5.2, close=1.6, tiny=1.3, fast=1.5, up=.9, evap=1.3, warm=1.3, back=.9, cloud=2.2, rain=1.8, moral=1.9, turn=4.2)
BEAT = .48
CHORDS = [[53, 65, 69, 72], [50, 65, 69, 74], [46, 65, 70, 74], [48, 64, 67, 72]]
def events(C, dur):
    a = lambda k, n=0: C[k]['p'][n]
    b = lambda k, n=-1: C[k]['q'][n]
    return dict(ask=b('think')+.1, askEnd=a('close')-.35, end=a('turn')-.6, q=b('turn')-.5,
        mark=a('morn')+.3, zoom=b('close')-.5, parts=a('tiny')+.2, esc=a('fast')+.3, out=a('up')-.6, word=a('evap', 1)+.2, sun=a('warm')+.3, cloud=a('cloud', 1)+.2, rain=b('cloud')+.6)
def fx(E):
    return ([('pop', E[k]) for k in ('ask', 'mark', 'word', 'sun', 'cloud', 'q')] + [('slide', E[k]) for k in ('zoom', 'out', 'end')] + [('drop', E['rain']+i*.11) for i in range(34)])
