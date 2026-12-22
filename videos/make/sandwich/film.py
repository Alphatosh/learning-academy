"""The Sandwich Problem: the script, the pauses, and when things happen.
Each line: id, who speaks, the caption, and how to say it (Kokoro phonemes)."""
P,H='pip','hop'
LINES=[
('open',P,"One sandwich. Half for you, half for me.","wˈʌn sˈændwɪʧ. hˈæf fɔɹ jˈu, hˈæf fɔɹ mˈi."),
('watch',H,"Hmm. Watch this!","hˈʌm… wˈɑʧ ðˈɪs!"),
('two',H,"Ha! I've got two pieces. You've only got one. I win!","hˈɑ! ˌIv ɡɑt tˈu pˈisᵻz. jˌuv ˈOnli ɡɑt wˈʌn. ˌI wˈɪn!"),
('hang',P,"Do two pieces mean more sandwich?","dˌu tˈu pˈisᵻz mˌin mˈɔɹ sˈændwɪʧ?"),
('think',P,"What do you think?","wˌʌt du jˈu θˈɪŋk?"),
('line',P,"Let's line them up.","lˌɛts lˈIn ðəm ˈʌp."),
('same',P,"Look where they end. It's the same place!","lˈʊk wˌɛɹ ðA ˈɛnd. ɪts ðə sˈAm plˈAs!"),
('but',H,"But I've got two!","bˈʌt… ˌIv ɡɑt tˈu!"),
('small',P,"Two smaller ones.","tˈu smˈɔləɹ wˌʌnz."),
('whole',P,"It takes four of those to make a whole sandwich.","ɪt tˈAks fˈɔɹ ʌv ðˌOz tə mˌAk ɐ hˈOl sˈændwɪʧ."),
('quart',P,"So you have two quarters. I have one half.","sˌO jˈu hæv tˈu kwˈɔɹɾəɹz. ˈI hæv wˈʌn hˈæf."),
('amount',P,"It's the same amount.","ɪts ðə sˈAm əmˈWnt."),
('again',H,"Fine. Then I'll cut it again!","fˈIn. ðˈɛn ˌIl kˈʌt ɪt əɡˈɛn!"),
('four',H,"Four pieces! Now do I have more?","fˈɔɹ pˈisᵻz! nˈW dˌu I hæv mˈɔɹ?"),
('eight',P,"Four eighths. Still half a sandwich.","fˈɔɹ ˈAtθs. stˈɪl hˈæf ɐ sˈændwɪʧ."),
('crumb',H,"And a lot of crumbs.","ænd ɐ lˈɑt ʌv kɹˈʌmz."),
('yum',P,"Mine was delicious.","mˈIn wʌz dəlˈɪʃəs."),
('moral',H,"More pieces isn't more sandwich.","mˈɔɹ pˈisᵻz ˈɪzᵊnt mˈɔɹ sˈændwɪʧ."),
('turn',P,"Your turn! What if Hoppy cuts his half into three?","jˈʊɹ tˈɜɹn! wˌʌt ˈɪf hˈɑpi kˈʌts hɪz hˈæf ˌɪntu θɹˈi?"),
]
NOCAP={'moral'}            # the words are already on a sign
LEAD=2.0                   # the title, before anyone speaks
GAP=dict(open=.9,watch=1.4,two=.8,hang=.5,think=5.2,line=1.5,same=1.3,but=.5,small=.5,whole=1.3,quart=.7,amount=1.6,again=2.6,four=.7,eight=1.2,crumb=1.9,yum=.9,moral=1.7,turn=4.0)
BEAT=.46
CHORDS=[[48,64,67,72],[45,64,69,72],[41,65,69,72],[43,62,67,71]]
def events(C,dur):
    a=lambda k,f=0:C[k]['a']+f*(C[k]['b']-C[k]['a']);b=lambda k:C[k]['b']
    return dict(cut1=a('open',.36),part=b('open')-.8,cut2=b('watch')+.5,ask=b('think')+.1,askEnd=a('line')-.35,line=a('line')+.35,mark=a('same',.5),
     ghost=a('whole')+.3,q2=a('quart',.15),h1=a('quart',.68),eq=a('amount')+.35,cut3=b('again')+.5,cut4=b('again')+1.4,close=a('eight')+.05,e8=a('eight')+.4,
     crumb=a('crumb')-.1,munch=b('crumb')+.3,end=a('turn')-.6,third=b('turn')-.6)
def fx(E):
    return [('chop',E[k]) for k in('cut1','cut2','cut3','cut4')]+[('slide',E[k]) for k in('part','line','close','end')]+[('pop',E[k]) for k in('ask','mark','q2','h1','eq','e8','third')]+[('pop',E['ghost']+i*.45) for i in range(4)]+[('munch',E['munch']+k*.3) for k in range(4)]
