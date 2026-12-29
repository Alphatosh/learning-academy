/* The fixed lines shared/room.js says in every Measure Lab room (praise, the end of practice and of the game, the coach's
   pick), for a room's voice/lines.js. room(X, gameName, out) adds them to the set out. */
module.exports=function(X,game,out,how){
  if(how)out.add(how);
  for(const p of ['Yes!','Great job!','You got it!','Super!'])out.add(p);
  out.add('Practice done! You earned a star and a head start. Tap '+game+' to play.');out.add('Practice done! You earned a star. Tap '+game+' to play.');
  const title={'Clock Race':'You crossed the finish line!',"Milli's Bridge":'The bridge is finished!'}[game]||'The picnic basket is full!';
  for(const L of X.LEVELS)for(const s of [1,2,3])out.add(`${title} You earned ${s} star${s>1?'s':''}.`+(s>=3?` Level ${L.n} is mastered!`:''));
  for(const t of ['Practice time. Here are 5 questions.','Tap your answer.'])out.add(t);
  for(const L of X.LEVELS)for(const c of L.learn)if(c.try)out.add(c.try);
  for(const k of Object.values(X.SKILLS))out.add(`Coach's pick: ${k.name} was tricky last time. Look again.`)};
