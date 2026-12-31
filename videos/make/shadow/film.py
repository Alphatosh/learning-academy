"""The Giant on the Wall, in the hollow: the script, the pauses, and when things happen.
Each line: id, who speaks, the caption, and the sentences it is said in: (sentence, pause after it). | is a small breath."""
W, H = 'wick', 'hop'
PHRASE = .22
LINES = [
('giant', H, "Wick! There's a giant on the wall!", [('Wick!', 0.55), "There's a giant on the wall!"]),
('wave', W, 'Is there? Wave at it.', [('Is there?', 0.6), 'Wave at it.']),
('back', H, 'It waved back!', ['It waved back!']),
('you', W, "That's your shadow! You are standing in my light.", [("That's your shadow!", 0.7), 'You are standing in my light.']),
('want', H, "I want it even bigger! I'll go right up to the wall.", [('I want it even bigger!', 0.7), "I'll go right up to the wall."]),
('think', W, 'Will it get bigger, or smaller? What do you think?', [('Will it get bigger, | or smaller?', 0.75), 'What do you think?']),
('go', H, 'Here I go!', ['Here I go!']),
('shrank', H, 'Hey! My giant shrank!', [('Hey!', 0.55), 'My giant shrank!']),
('line', W, 'My light goes out in straight lines. By the wall, you only stop a little of it.', [('My light goes out in straight lines.', 0.8), 'By the wall, | you only stop a little of it.']),
('come', W, 'Now come close to my light.', ['Now come close to my light.']),
('huge', H, "Wow! It's huge!", [('Wow!', 0.55), "It's huge!"]),
('lots', W, 'Now you stop lots of the light. So the shadow is big.', [('Now you stop lots of the light.', 0.75), 'So the shadow is big.']),
('roar', H, 'Look out! I am a giant!', [('Look out!', 0.5), 'I am a giant!']),
('moral', H, 'Closer to the light, bigger shadow.', [('Closer to the light,', 0.45), 'bigger shadow.']),
('turn', W, 'Your turn! This time, Hoppy stays still. What if I walk closer to him?', [('Your turn!', 0.7), ('This time, | Hoppy stays still.', 0.7), 'What if I walk closer to him?']),
]
SAD = {}; EATEN = set()
NOCAP = {'moral'}
CLEAN = 1
LEAD = 2.2
GAP = dict(giant=1.0, wave=1.5, back=.9, you=1.1, want=1.2, think=5.2, go=2.4, shrank=1.3, line=1.4, come=2.2, huge=1.2, lots=1.2, roar=1.6, moral=1.8, turn=4.2)
BEAT = .46
CHORDS = [[53, 65, 69, 72], [50, 65, 69, 74], [46, 65, 70, 74], [48, 64, 67, 72]]
def events(C, dur):
    a = lambda k, n=0: C[k]['p'][n]
    b = lambda k, n=-1: C[k]['q'][n]
    return dict(ask=b('think')+.1, askEnd=a('go')-.35, end=a('turn')-.6, q=b('turn')-.5,
        see=a('giant', 1), wave=b('wave')+.15, walk=a('want', 1)+.1, go=b('go')-.1, rays=a('line')+.2, few=a('line', 1)+.3, come=b('come')-.3, many=a('lots')+.2, roar=a('roar'), step=b('turn')-.2)
def fx(E):
    return ([('slide', E[k]) for k in ('go', 'come', 'end')] + [('pop', E[k]) for k in ('ask', 'rays', 'few', 'many', 'q')] + [('tock', E[k]+i*.26) for k in ('go', 'come') for i in range(5)])
