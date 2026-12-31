"""The Great Cart Race, in the hollow: the script, the pauses, and when things happen.
Each line: id, who speaks, the caption, and the sentences it is said in: (sentence, pause after it). | is a small breath."""
W, H = 'wick', 'hop'
PHRASE = .22
LINES = [
('open', H, "My cart is full of pumpkins. I'm going to win!", [('My cart is full of pumpkins.', 0.75), "I'm going to win!"]),
('why', W, 'Why will you win?', ['Why will you win?']),
('heavy', H, "It's heavy. Heavy things roll down faster!", [("It's heavy.", 0.65), 'Heavy things roll down faster!']),
('fair', W, 'My cart is empty. Everything else is the same.', [('My cart is empty.', 0.75), 'Everything else is the same.']),
('think', W, 'Which cart gets down first? What do you think?', [('Which cart gets down first?', 0.75), 'What do you think?']),
('go', W, 'Ready? Set? Go!', [('Ready?', 0.6), ('Set?', 0.6), 'Go!']),
('tie', H, "What? It's a tie!", [('What?', 0.6), "It's a tie!"]),
('pull', H, 'But mine is heavier! Gravity pulls it harder.', [('But mine is heavier!', 0.75), 'Gravity pulls it harder.']),
('yes', W, 'That is true. But a heavy cart is also harder to get moving.', [('That is true.', 0.75), 'But a heavy cart is also harder to get moving.']),
('even', W, 'A bigger pull. A bigger load. It evens out.', [('A bigger pull.', 0.55), ('A bigger load.', 0.75), 'It evens out.']),
('how', H, 'Then how can I win?', ['Then how can I win?']),
('steep', W, 'Make your ramp steeper.', ['Make your ramp steeper.']),
('win', H, 'Ha! Now I win!', [('Ha!', 0.55), 'Now I win!']),
('moral', H, 'Heavy and light roll down together.', [('Heavy and light', 0.35), 'roll down together.']),
('turn', W, 'Your turn! The ramps are the same again. What if we double the pumpkins?', [('Your turn!', 0.7), ('The ramps are the same again.', 0.75), 'What if we double the pumpkins?']),
]
SAD = {}; EATEN = set()
NOCAP = {'moral'}
CLEAN = 1
LEAD = 2.2
GAP = dict(open=1.0, why=.8, heavy=1.1, fair=1.1, think=5.2, go=2.6, tie=1.2, pull=1.1, yes=1.4, even=1.6, how=.9, steep=3.2, win=2.4, moral=1.9, turn=4.2)
BEAT = .42
CHORDS = [[50, 66, 69, 74], [47, 66, 69, 74], [43, 67, 71, 74], [45, 64, 69, 73]]
def events(C, dur):
    a = lambda k, n=0: C[k]['p'][n]
    b = lambda k, n=-1: C[k]['q'][n]
    return dict(ask=b('think')+.1, askEnd=a('go')-.35, end=a('turn')-.6, q=b('turn')-.5,
        load=a('heavy')+.2, empty=a('fair')+.2, go=b('go')+.05, pullA=a('pull', 1)+.3, hard=a('yes', 1)+.9, even=a('even', 2), tilt=b('steep')+.1, go2=b('steep')+1.35, dbl=b('turn')-.8)
def fx(E):
    return ([('pop', E[k]) for k in ('ask', 'load', 'empty', 'pullA', 'hard', 'even', 'q')] + [('slide', E[k]) for k in ('go', 'tilt', 'go2', 'end')] + [('tock', E['go']+1.55), ('tock', E['go2']+1.2), ('tock', E['go2']+1.6)])
