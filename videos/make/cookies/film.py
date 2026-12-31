"""The Cookie Trade, in the hollow: the script, the pauses, and when things happen.
Each line: id, who speaks, the caption, and the sentences it is said in: (sentence, pause after it). | is a small breath."""
W, H = 'wick', 'hop'
PHRASE = .22
LINES = [
('tower', H, "Thirteen cookies! And I can carry them all.", [("Thirteen cookies!", .6), "And I can carry them all."]),
('uhoh',  H, "Oh no!", ["Oh no!"]),
('offer', W, "Do you want to trade? Ten of your cookies for one of my packs.", [("Do you want to trade?", .75), "Ten of your cookies | for one of my packs."]),
('noway', H, "Ten for one? No way! One is way less than ten!", [("Ten for one?", .55), ("No way!", .6), "One is way less than ten!"]),
('think', W, "Look at the pack. What do you think?", [("Look at the pack.", .75), "What do you think?"]),
('match', W, "Let's match them up. Count with us!", [("Let's match them up.", .7), "Count with us!"]),
] + [(f'n{i+1}', H, w, [w]) for i, w in enumerate("One. Two. Three. Four. Five. Six. Seven. Eight. Nine. Ten!".split())] + [
('oh',    H, "Oh! There are ten in there!", [("Oh!", .5), "There are ten in there!"]),
('deal',  H, "Okay. Let's trade!", [("Okay.", .6), "Let's trade!"]),
('many',  W, "One pack, and three left over. How many cookies now?", [("One pack,", .35), ("and three left over.", .75), "How many cookies now?"]),
('still', H, "Still thirteen!", ["Still thirteen!"]),
('write', W, "And look how we write it. One ten, three ones.", [("And look how we write it.", .75), ("One ten.", .55), "three ones."]),
('mine',  H, "So that one is my whole pack!", ["So that one is my whole pack!"]),
('mmm',   W, "Yum! Now I have nine.", [("Yum!", .55), "Now I have nine."]),
('nope',  H, "Then that's not a ten any more!", ["Then that's not a ten any more!"]),
('moral', H, "Ten ones make one ten.", ["Ten ones | make one ten."]),
('turn',  W, "Your turn! Hoppy has two packs and fourteen loose cookies. What if he trades again?", [("Your turn!", .7), ("Hoppy has two packs | and fourteen loose cookies.", .8), "What if he trades again?"]),
]
SAD = {'uhoh', 'nope'}; EATEN = {'mmm'}
NOCAP = {'moral'} | {f'n{i}' for i in range(1, 11)}
CLEAN = 1
LEAD = 2.2
GAP = dict(tower=1.0, uhoh=1.5, offer=1.0, noway=1.1, think=5.2, match=1.0, n10=1.0, oh=1.0, deal=2.3, many=2.2, still=1.4, write=1.4, mine=2.4, mmm=1.0, nope=1.3, moral=1.9, turn=4.2, **{f'n{i}': .4 for i in range(1, 10)})
BEAT = .44
CHORDS = [[50, 66, 69, 74], [47, 66, 69, 74], [43, 67, 71, 74], [45, 64, 69, 73]]
def events(C, dur):
    a = lambda k, n=0: C[k]['p'][n]
    b = lambda k, n=-1: C[k]['q'][n]
    return dict(fall=b('tower')+.1, look=a('think')-.2, ask=b('think')+.1, askEnd=a('match')-.35, board=a('match')+.1, row=a('match')+.7,
        swap=b('deal')+.15, mat=b('deal')+.9, d1=a('write', 1)+.1, d3=a('write', 2)+.05, munch=b('mine')+.55, end=a('turn')-.6, q=b('turn')-.5)
def fx(E):
    return ([('tock', E['fall']+.35+i*.075) for i in range(13)] + [('slide', E[k]) for k in ('board', 'row', 'swap', 'mat', 'end')]
        + [('pop', E[k]) for k in ('ask', 'd1', 'd3', 'q')] + [('munch', E['munch']+.45+k*.28) for k in range(3)])
