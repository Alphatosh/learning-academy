"""The Sandwich Problem, in the hollow: the script, the pauses, and when things happen.
Each line: id, who speaks, the caption, and the pieces it is said in (a piece may be (text, pause after it))."""
W, H = 'wick', 'hop'
# In the pieces, | is a small breath inside a sentence (PHRASE seconds). The number is the pause after a sentence.
PHRASE = .22
LINES = [
('open',  W, "One sandwich. Half for you, half for me.", [("One sandwich.", .75), ("Half for you,", .35), "Half for me."]),
('watch', H, "Oh! Watch this!", [("Oh!", .5), "Watch this!"]),
('two',   H, "Ha! I've got two pieces. You've only got one. I win!", [("Ha!", .55), ("I've got two pieces.", .65), ("You've only got one.", .65), "I win!"]),
('hang',  W, "Do two pieces mean more sandwich?", ["Do two pieces mean more sandwich?"]),
('think', W, "What do you think?", ["What do you think?"]),
('line',  W, "Let's line them up.", ["Let's line them up."]),
('same',  W, "Look where they end. It's the same place!", [("Look where they end.", .75), "It's the same place!"]),
('but',   H, "But I've got two!", ["But I've got two!"]),
('small', W, "Two smaller ones.", ["Two smaller ones."]),
('whole', W, "It takes four of those to make a whole sandwich.", ["It takes four of those | to make a whole sandwich."]),
('quart', W, "So you have two quarters. I have one half.", [("So you have two quarters.", .75), "I have one half."]),
('amount',W, "It's the same amount.", ["It's the same amount."]),
('again', H, "Fine. Then I'll cut it again!", [("Fine.", .6), "Then I'll cut it again!"]),
('four',  H, "Four pieces! Now do I have more?", [("Four pieces!", .65), "Now do I have more?"]),
('eight', W, "Four eighths. Still half a sandwich.", [("Four eighths.", .7), "Still half a sandwich."]),
('crumb', H, "And a lot of crumbs.", ["And a lot of crumbs."]),
('yum',   W, "Mine was delicious.", ["Mine was delicious."]),
('moral', H, "More pieces isn't more sandwich.", ["More pieces | isn't more sandwich."]),
('turn',  W, "Your turn! What if Hoppy cuts his half into three?", [("Your turn!", .7), "What if Hoppy cuts his half into three?"]),
]
NOCAP = {'moral'}          # the words are already on a sign
CLEAN = 1
LEAD = 2.2                 # the title, before anyone speaks
GAP = dict(open=1.1, watch=1.4, two=1.0, hang=.8, think=5.2, line=1.5, same=1.4, but=.8, small=.9, whole=1.4, quart=1.0, amount=1.7, again=2.6, four=1.0, eight=1.3, crumb=1.9, yum=1.0, moral=1.7, turn=4.2)
BEAT = .48
CHORDS = [[48, 64, 67, 72], [45, 64, 69, 72], [41, 65, 69, 72], [43, 62, 67, 71]]
def events(C, dur):
    a = lambda k, n=0: C[k]['p'][n]          # when a piece starts
    b = lambda k, n=-1: C[k]['q'][n]         # when it ends
    return dict(cut1=b('open', 0)+.18, part=a('open', 1)+.35, cut2=b('watch')+.5, ask=b('think')+.1, askEnd=a('line')-.35, line=a('line')+.35, mark=a('same', 1)-.1,
        ghost=a('whole')+.3, q2=a('quart')+.5, h1=a('quart', 1)+.35, eq=a('amount')+.35, cut3=b('again')+.5, cut4=b('again')+1.4, close=a('eight')+.05, e8=a('eight')+.4,
        crumb=a('crumb')-.1, munch=b('crumb')+.3, end=a('turn')-.6, third=b('turn')-.6)
def fx(E):
    return ([('chop', E[k]) for k in ('cut1', 'cut2', 'cut3', 'cut4')] + [('slide', E[k]) for k in ('part', 'line', 'close', 'end')]
        + [('pop', E[k]) for k in ('ask', 'mark', 'q2', 'h1', 'eq', 'e8', 'third')] + [('pop', E['ghost']+i*.45) for i in range(4)] + [('munch', E['munch']+k*.3) for k in range(4)])
