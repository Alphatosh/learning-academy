"""The Cookie Trade: the script, the pauses, and when things happen.
Each line: id, who speaks, the caption, and how to say it (Kokoro phonemes)."""
P,H='pip','hop'
LINES=[
('tower',H,"Thirteen cookies! And I can carry them all.","θɜɹtˈin kˈʊkiz! ænd ˈI kæn kˈæɹi ðəm ˈɔl."),
('uhoh',H,"Uh-oh.","ˈʌ ˌO."),
('offer',P,"Do you want to trade? Ten of your cookies for one of my packs.","dˌu ju wˈɑnt tə tɹˈAd? tˈɛn ʌv jʊɹ kˈʊkiz fɔɹ wˈʌn ʌv mI pˈæks."),
('noway',H,"Ten for one? No way! One is way less than ten!","tˈɛn fɔɹ wˈʌn? nˈO wˈA! wˈʌn ɪz wˈA lˈɛs ðæn tˈɛn!"),
('think',P,"Look at the pack. What do you think?","lˈʊk æt ðə pˈæk. wˌʌt du jˈu θˈɪŋk?"),
('match',P,"Let's match them up. Count with us!","lˌɛts mˈæʧ ðəm ˈʌp. kˈWnt wɪð ˌʌs!"),
('n1',H,"One.","wˈʌn."),('n2',H,"Two.","tˈu."),('n3',H,"Three.","θɹˈi."),('n4',H,"Four.","fˈɔɹ."),('n5',H,"Five.","fˈIv."),
('n6',H,"Six.","ssˈɪks."),('n7',H,"Seven.","sˈɛvən."),('n8',H,"Eight.","ˈAt."),('n9',H,"Nine.","nˈIn."),('n10',H,"Ten!","tˈɛn!"),
('oh',H,"Oh! There are ten in there!","ˈO! ðɛɹ ɑɹ tˈɛn ɪn ðˈɛɹ!"),
('deal',H,"Okay. Let's trade!","ˌOkˈA. lˌɛts tɹˈAd!"),
('many',P,"One pack, and three left over. How many cookies now?","wˈʌn pˈæk, ænd θɹˈi lˈɛft ˈOvəɹ. hˌW mˈɛni kˈʊkiz nˈW?"),
('still',H,"Still thirteen!","stˈɪl θɜɹtˈin!"),
('write',P,"And look how we write it. One ten, three ones.","ænd lˈʊk hˌW wi ɹˈIt ɪt. wˈʌn tˈɛn, θɹˈi wˈʌnz."),
('mine',H,"So that one is my whole pack!","sˌO ðˈæt wˈʌn ɪz mI hˈOl pˈæk!"),
('mmm',P,"Mmm. Now I have nine.","ˈʌm. nˈW ˌI hæv nˈIn."),
('nope',H,"Then that's not a ten any more!","ðˈɛn ðˌæts nˈɑt ɐ tˈɛn ˌɛni mˈɔɹ!"),
('moral',H,"Ten ones make one ten.","tˈɛn wˈʌnz mˌAk wˈʌn tˈɛn."),
('turn',P,"Your turn! Hoppy has two packs and fourteen loose cookies. What if he trades again?","jˈʊɹ tˈɜɹn! hˈɑpi hæz tˈu pˈæks ænd fɔɹtˈin lˈus kˈʊkiz. wˌʌt ˈɪf hi tɹˈAdz əɡˈɛn?"),
]
NOCAP={'moral'}|{f'n{i}' for i in range(1,11)}
SLOW=dict(n6=1.2,noway=.86,oh=.82,mine=.84,nope=.86,moral=.9,offer=.95,think=.92)   # below 1 is slower
LEAD=2.0
GAP=dict(tower=.9,uhoh=1.3,offer=.8,noway=.9,think=5.2,match=.9,n10=.7,oh=.8,deal=2.2,many=2.0,still=1.2,write=1.2,mine=2.2,mmm=.7,nope=1.1,moral=1.8,turn=4.0,**{f'n{i}':.22 for i in range(1,10)})
BEAT=.42
CHORDS=[[50,66,69,74],[47,66,69,74],[43,67,71,74],[45,64,69,73]]
def events(C,dur):
    a=lambda k,f=0:C[k]['a']+f*(C[k]['b']-C[k]['a']);b=lambda k:C[k]['b']
    return dict(fall=b('tower')+.1,look=a('think')-.2,ask=b('think')+.1,askEnd=a('match')-.35,board=a('match')+.1,row=a('match')+.7,
     swap=b('deal')+.15,mat=b('deal')+.9,d1=a('write',.55),d3=a('write',.82),munch=b('mine')+.55,end=a('turn')-.6,q=b('turn')-.5)
def fx(E):
    return [('tock',E['fall']+.35+i*.075) for i in range(13)]+[('slide',E[k]) for k in('board','row','swap','mat','end')]+[('pop',E[k]) for k in('ask','d1','d3','q')]+[('munch',E['munch']+.45+k*.28) for k in range(3)]
