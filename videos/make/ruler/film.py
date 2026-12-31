"""The Worm Who Grew, in the hollow: the script, the pauses, and when things happen.
Each line: id, who speaks, the caption, and the sentences it is said in: (sentence, pause after it). | is a small breath."""
W, H = 'wick', 'hop'
PHRASE = .22
LINES = [
('open', H, 'Wick! My worm grew in the night!', [('Wick!', 0.55), 'My worm grew in the night!']),
('how', W, 'How long is it now?', ['How long is it now?']),
('seven', H, "It ends at the seven. So it's seven centimetres long!", [('It ends at the seven.', 0.75), "So it's seven centimetres long!"]),
('yest', W, "Yesterday it was six. Let's look again.", [('Yesterday it was six.', 0.8), "Let's look again."]),
('think', W, 'How long is it, really? What do you think?', [('How long is it, | really?', 0.75), 'What do you think?']),
('start', W, 'Look at the tail. It starts at the one, not at the zero.', [('Look at the tail.', 0.75), 'It starts at the one, | not at the zero.']),
('count', W, "Let's count the spaces. Count with us!", [("Let's count the spaces.", 0.7), 'Count with us!']),
('n1', H, 'One.', ['One.']),
('n2', H, 'Two.', ['Two.']),
('n3', H, 'Three.', ['Three.']),
('n4', H, 'Four.', ['Four.']),
('n5', H, 'Five.', ['Five.']),
('n6', H, 'Six!', ['Six!']),
('six', H, 'Six? But it ends at the seven!', [('Six?', 0.6), 'But it ends at the seven!']),
('slide', W, 'Slide the ruler. Now zero is at the tail.', [('Slide the ruler.', 0.7), 'Now zero is at the tail.']),
('now', H, 'Now it ends at the six!', ['Now it ends at the six!']),
('same', W, "Your worm didn't grow. The ruler was in the wrong place.", [("Your worm didn't grow.", 0.75), 'The ruler was in the wrong place.']),
('sorry', H, 'Sorry, worm.', ['Sorry, | worm.']),
('moral', H, 'Start at zero.', ['Start at zero.']),
('turn', W, 'Your turn! This leaf goes from the three to the eight. How long is it?', [('Your turn!', 0.7), ('This leaf goes from the three | to the eight.', 0.8), 'How long is it?']),
]
SAD = {'sorry'}; EATEN = set()
NOCAP = {'moral'} | {f'n{i}' for i in range(1, 7)}
CLEAN = 1
LEAD = 2.2
GAP = dict(open=1.0, how=.9, seven=1.2, yest=1.2, think=5.2, start=1.5, count=1.0, n6=1.0, six=1.0, slide=1.6, now=1.1, same=1.2, sorry=1.6, moral=1.9, turn=4.2, **{f'n{i}': .45 for i in range(1, 6)})
BEAT = .44
CHORDS = [[50, 66, 69, 74], [47, 66, 69, 74], [43, 67, 71, 74], [45, 64, 69, 73]]
def events(C, dur):
    a = lambda k, n=0: C[k]['p'][n]
    b = lambda k, n=-1: C[k]['q'][n]
    return dict(ask=b('think')+.1, askEnd=a('start')-.35, end=a('turn')-.6, q=b('turn')-.5,
        board=.4, mark7=a('seven')+.5, tail=a('start')+.4, one=a('start', 1)+.5, slide=a('slide')+.35, mark6=a('now')+.4)
def fx(E):
    return ([('pop', E[k]) for k in ('ask', 'mark7', 'tail', 'one', 'mark6', 'q')] + [('slide', E[k]) for k in ('slide', 'end')])
