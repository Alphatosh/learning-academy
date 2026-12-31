"""The Cake Problem, in the hollow: the script, the pauses, and when things happen.
Each line: id, who speaks, the caption, and the sentences it is said in: (sentence, pause after it). | is a small breath."""
W, H = 'wick', 'hop'
PHRASE = .22
LINES = [
('open',  W, "Two cakes, the same size. This one's cut in three, this one in four.", [("Two cakes,", .35), ("the same size.", .8), ("This one's cut in three,", .7), "this one in four."]),
('want',  H, "Oh! Can I have a piece?", [("Oh!", .5), "Can I have a piece?"]),
('pick',  W, "One piece. You pick the cake.", [("One piece.", .65), "You pick the cake."]),
('four',  H, "That one! Four is more than three, so I get more!", [("That one!", .65), ("Four is more than three,", .4), "so I get more!"]),
('mine',  W, "Then I'll take one from the three.", ["Then I'll take one from the three."]),
('think', W, "Whose piece is bigger? What do you think?", [("Whose piece is bigger?", .75), "What do you think?"]),
('line',  W, "Let's line them up.", ["Let's line them up."]),
('ends',  W, "Look where they end. Mine goes further!", [("Look where they end.", .75), "Mine goes further!"]),
('but',   H, "But four is more than three!", ["But four is more than three!"]),
('whole', W, "It takes four of yours to make a whole cake. Only three of mine.", [("It takes four of yours | to make a whole cake.", .8), "Only three of mine."]),
('third', W, "So mine is one third, and yours is one quarter.", [("So mine is one third,", .5), "and yours is one quarter."]),
('bigger',W, "A third is bigger.", ["A third is bigger."]),
('again', H, "Fine! Then I'll cut one into eight!", [("Fine!", .6), "Then I'll cut one into eight!"]),
('eighth',W, "One eighth. Even smaller!", [("One eighth.", .7), "Even smaller!"]),
('nibble',H, "That's just a nibble!", ["That's just a nibble!"]),
('yum',   W, "Yum! Mine was lovely.", [("Yum!", .55), "Mine was lovely."]),
('moral', H, "More pieces, smaller pieces.", [("More pieces,", .45), "smaller pieces."]),
('turn',  W, "Your turn! Which is more cake: two thirds, or two quarters?", [("Your turn!", .7), ("Which is more cake:", .5), ("two thirds,", .45), "or two quarters?"]),
]
SAD = {'nibble', 'but'}; EATEN = {'yum'}
NOCAP = {'moral'}
CLEAN = 1
LEAD = 2.2
GAP = dict(open=1.0, want=.9, pick=.8, four=1.0, mine=.9, think=5.2, line=1.5, ends=1.1, but=.8, whole=1.3, third=.9, bigger=1.5, again=2.2, eighth=.9, nibble=2.0, yum=1.0, moral=1.8, turn=4.2)
BEAT = .48
CHORDS = [[48, 64, 67, 72], [45, 64, 69, 72], [41, 65, 69, 72], [43, 62, 67, 71]]
def events(C, dur):
    a = lambda k, n=0: C[k]['p'][n]
    b = lambda k, n=-1: C[k]['q'][n]
    return dict(cA1=a('open', 2)+.45, cA2=a('open', 2)+.8, cB1=a('open', 3)+.15, cB2=a('open', 3)+.45, cB3=a('open', 3)+.75,
        grabH=a('four')+.3, grabP=a('mine')+.6, ask=b('think')+.1, askEnd=a('line')-.35, line=a('line')+.35,
        mark=a('ends')+.4, endP=a('ends', 1)-.35, endH=a('ends', 1)+.35, ghostH=a('whole')+.4, ghostP=a('whole', 1)-.1,
        tP=a('third')+.45, tH=a('third', 1)+.5, big=a('bigger')+.2, cake8=a('again')+.45, chop8=b('again')+.1, e8=a('eighth')+.1, t8=a('eighth')+.3,
        gulp=b('nibble')+.15, munch=b('nibble')+.7, end=a('turn')-.6, q=b('turn')-.6)
def fx(E):
    return ([('chop', E[k]) for k in ('cA1', 'cA2', 'cB1', 'cB2', 'cB3')] + [('chop', E['chop8']+j*.2) for j in range(7)] + [('slide', E[k]) for k in ('grabH', 'grabP', 'line', 'cake8', 'e8', 'end')]
        + [('pop', E[k]) for k in ('ask', 'mark', 'endP', 'endH', 'tP', 'tH', 'big', 't8', 'q')] + [('pop', E['ghostH']+j*.3) for j in range(4)] + [('pop', E['ghostP']+j*.3) for j in range(3)]
        + [('munch', E['gulp']+.3)] + [('munch', E['munch']+k*.38) for k in range(3)])
