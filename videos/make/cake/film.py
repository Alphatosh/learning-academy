"""The Cake Problem: the script, the pauses, and when things happen.
Each line: id, who speaks, the caption, and how to say it (Kokoro phonemes).
python3 film.py writes a planned timeline.js (each line's length guessed from its phonemes), so film.html
can be checked before any voice is made. ../shared/sound.py replaces it with the real one."""
P,H='pip','hop'
LINES=[
('open',P,"Two cakes, the same size. This one's cut in three, this one in four.","tˈu kˈAks, ðə sˈAm sˈIz. ðˈɪs wˌʌnz kˈʌt ɪn θɹˈi, ðˈɪs wˌʌn ɪn fˈɔɹ."),
('want',H,"Ooh! Can I have a piece?","ˈuː! kˈæn ˈI hæv ɐ pˈis?"),
('pick',P,"One piece. You pick the cake.","wˈʌn pˈis. jˈu pˈɪk ðə kˈAk."),
('four',H,"That one! Four is more than three, so I get more!","ðˈæt wˌʌn! fˈɔɹ ɪz mˈɔɹ ðən θɹˈi, sˌO ˌI ɡɛt mˈɔɹ!"),
('mine',P,"Then I'll take one from the three.","ðˈɛn ˌIl tˈAk wˈʌn fɹʌm ðə θɹˈi."),
('think',P,"Whose piece is bigger? What do you think?","hˈuz pˈis ɪz bˈɪɡəɹ? wˌʌt du jˈu θˈɪŋk?"),
('line',P,"Let's line them up.","lˌɛts lˈIn ðəm ˈʌp."),
('ends',P,"Look where they end. Mine goes further!","lˈʊk wˌɛɹ ðA ˈɛnd. mˈIn ɡˌOz fˈɜɹðəɹ!"),
('but',H,"But four is more than three!","bˈʌt… fˈɔɹ ɪz mˈɔɹ ðən θɹˈi!"),
('whole',P,"It takes four of yours to make a whole cake. Only three of mine.","ɪt tˈAks fˈɔɹ ʌv jˈʊɹz tə mˌAk ɐ hˈOl kˈAk. ˈOnli θɹˈi ʌv mˈIn."),
('third',P,"So mine is one third, and yours is one quarter.","sˌO mˈIn ɪz wˈʌn θˈɜɹd, ænd jˈʊɹz ɪz wˈʌn kwˈɔɹɾəɹ."),
('bigger',P,"A third is bigger.","ɐ θˈɜɹd ɪz bˈɪɡəɹ."),
('again',H,"Fine! Then cut one into eight for me!","fˈIn! ðˈɛn kˈʌt wˌʌn ˌɪntu ˈAt fɔɹ mˈi!"),
('eighth',P,"One eighth. Even smaller!","wˈʌn ˈAtθ. ˈivən smˈɔləɹ!"),
('nibble',H,"That's just a nibble!","ðˈæts ʤˈʌst ɐ nˈɪbᵊl!"),
('yum',P,"Yum. Mine was lovely.","jˈʌm. mˈIn wʌz lˈʌvli."),
('moral',H,"More pieces, smaller pieces.","mˈɔɹ pˈisᵻz, smˈɔləɹ pˈisᵻz."),
('turn',P,"Your turn! Which is more cake: two thirds, or two quarters?","jˈʊɹ tˈɜɹn! wˈɪʧ ɪz mˈɔɹ kˈAk: tˈu θˈɜɹdz, ɔɹ tˈu kwˈɔɹɾəɹz?"),
]
NOCAP={'moral'}            # the words are already on two cards
SLOW=dict(think=.92,moral=.9,want=.72,line=.9,four=.86,mine=.92,but=.88,again=.88)   # below 1 is slower; Hoppy's quick lines brought under 185 words a minute
LEAD=2.0                   # the title, before anyone speaks
GAP=dict(open=.8,want=.6,pick=.6,four=.9,mine=.5,think=5.2,line=1.5,ends=1.0,but=.6,whole=1.0,third=.6,bigger=1.4,again=1.8,eighth=.6,nibble=2.0,yum=.9,moral=1.7,turn=4.0)
BEAT=.46
CHORDS=[[48,64,67,72],[45,64,69,72],[41,65,69,72],[43,62,67,71]]
def events(C,dur):
    a=lambda k,f=0:C[k]['a']+f*(C[k]['b']-C[k]['a']);b=lambda k:C[k]['b']
    return dict(cA1=a('open',.5),cA2=a('open',.5)+.32,cB1=a('open',.84),cB2=a('open',.84)+.3,cB3=a('open',.84)+.6,
     grabH=a('four',.15),grabP=a('mine',.32),ask=b('think')+.1,askEnd=a('line')-.35,line=a('line')+.35,
     mark=a('ends',.25),endP=a('ends',.45),endH=a('ends',.65),ghostH=a('whole',.22),ghostP=a('whole',.68),
     tP=a('third',.3),tH=a('third',.85),big=a('bigger',.2),cake8=a('again')+.45,chop8=b('again')+.1,e8=a('eighth',.12),t8=a('eighth',.3),
     gulp=b('nibble')+.15,munch=b('nibble')+.7,end=a('turn')-.6,q=b('turn')-.6)
def fx(E):
    return [('chop',E[k]) for k in('cA1','cA2','cB1','cB2','cB3')]+[('chop',E['chop8']+j*.17) for j in range(7)]+[('slide',E[k]) for k in('grabH','grabP','line','cake8','e8','end')]+\
     [('pop',E[k]) for k in('ask','mark','endP','endH','tP','tH','big','t8','q')]+[('pop',E['ghostH']+j*.3) for j in range(4)]+[('pop',E['ghostP']+j*.3) for j in range(3)]+\
     [('munch',E['gulp']+.3)]+[('munch',E['munch']+k*.38) for k in range(3)]

if __name__=='__main__':   # the plan: lengths guessed from the phonemes (fitted to the voiced Cookie Trade and Sandwich)
    import json,math
    guess=lambda id,who,ph:round((.068*len(ph)+.24 if who==P else .054*len(ph)+.37)/SLOW.get(id,1),3)
    t=LEAD;cues=[]
    for id,who,txt,ph in LINES:
        d=guess(id,who,ph);cues.append(dict(id=id,who=who,text=txt,a=round(t,3),b=round(t+d,3),**({'nocap':1} if id in NOCAP else {})));t+=d+GAP[id]
    DUR=round(t*12)/12;E=events({c['id']:c for c in cues},DUR)
    amp=[round(.05+.12*abs(math.sin(i*1.3)),3) if any(c['a']<=i/12<c['b'] for c in cues) else 0 for i in range(int(DUR*12))]   # a pretend mouth
    open('timeline.js','w').write('const TL='+json.dumps(dict(dur=DUR,cues=cues,ev={k:round(v,3) for k,v in E.items()},amp=amp,plan=True))+';')
    print('planned length',DUR,'  pauseAt',round(E['ask']+1.4,1),' resumeAt',round(E['askEnd'],1))
