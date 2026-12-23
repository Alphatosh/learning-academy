/* Safe Online content (no page code here, so tests/safe.js can check it in Node).
   Every question and every story scene has the same shape: three choices, one right.
     {id, ask, q, of:[right, wrong, wrong], why, say?, scr?, then?}
     of     the right answer is always written FIRST here; the page shuffles them (view()).
     ask    what kind of question it is, so the check knows which facts to use:
            'strong' the password that is hardest to guess · 'weak' the one that is too easy · 'who' who can know a password
            'private' the thing to keep private · 'fine' the thing that is fine to tell · 'do' what Bolt should do or say
            'spot' the message to stop and ask about · 'look' an answer that is written in the scene · 'sign' which sign it is · 'fault' whose fault
     say    the story line, scr:{icon, who, text} what Bolt's tablet shows, then: how the story goes on after the answer.
   Rules for anything added: Bolt is the one online, never the child. Never ask a child to type anything or to tell us anything
   about themselves. Calm words only. If a message is fine, never mark "ask a grown-up" wrong: asking is always OK, so the
   questions ask which ONE to stop for, not whether to ask. Skill IDs: code.safe.<level>. */
(function(root){
const q=(ask,id,text,of,why)=>({id,ask,q:text,of,why});
const s=(ask,say,scr,text,of,why,then)=>({ask,say,scr:{icon:scr[0],who:scr[1],text:scr[2]},q:text,of,why,then});

/* The password builder in Learn: pretend words to tap, and what the bar says for 0 to 4 words. */
const WORDS=['mango','rocket','sock','piano','cloud','button','tiger','ladder'];
const BUILD=['Tap a word to start.','One word is too easy to guess.','Two words are better, but still too easy.','Three words are good. Add one more!','Four words that don’t go together. That’s long and hard to guess!'];

const LEVELS=[
{n:1,name:'Secret passwords',sub:'Strong passwords, and who can know them',icon:'🔑',skill:'code.safe.1',mix:{strong:2,weak:1,who:1,do:1},
 learn:[
  {id:'key',title:'A password is like a key',kind:'cards',text:'Bolt’s password opens Bolt’s games and drawings. It’s like the key to a front door.',
   cards:[['🔑','Make it strong','Long and hard to guess.'],['🤫','Keep it secret','Only you and your grown-up know it.']],end:'Your grown-up is the grown-up who looks after you. Bolt’s grown-up is Ms. Cog.'},
  {id:'build',title:'Long and hard to guess',kind:'build',text:'Tap four words to make a pretend password. Words that don’t go together are the hardest to guess!',
   note:'This one is just for play. Your grown-up will help you make your real one.'},
  {id:'who',title:'Who can know it?',kind:'tap',text:'Tap each one to see if Bolt can tell them the password.',yes:'Yes',no:'No',cards:[
   ['👩‍🔧','Ms. Cog',true,'She is Bolt’s grown-up. She helps make the password and keeps it safe.'],
   ['🤖','Zip, Bolt’s best friend',false,'Friends share games and jokes. They don’t need to share passwords.'],
   ['🎮','A player in a game',false,'Other players never need Bolt’s password.'],
   ['💬','A message that asks for it',false,'Bolt doesn’t answer. Bolt shows the message to Ms. Cog.']]}],
 practice:[
  q('strong','S1-1','Which password is the hardest to guess?',['spoon-tiger-cloud-bike','my-name-is-bolt-the-robot','1234'],'Names are easy to guess, even in a long password. Pick words that don’t go together.'),
  q('strong','S1-2','Which password is the hardest to guess?',['lamp-pickle-river-drum','bolt-bolt-bolt-bolt','password'],'Bolt’s name and the word “password” are easy guesses. Pick words that don’t go together.'),
  q('strong','S1-3','Which password is the hardest to guess?',['mango-rocket-sock-piano','one-two-three-four-five','11111111'],'Numbers in order, or the same number again and again, are easy to guess.'),
  q('weak','S1-4','Which password is too easy to guess?',['123456','kite-soup-marble-zebra','pencil-moon-taco-boot'],'Numbers in order are one of the first guesses.'),
  q('weak','S1-5','Bolt has a robot dog called Sprocket. Which password is too easy to guess?',['sprocket','cactus-bell-wagon-soup','train-pancake-owl-button'],'Lots of people know a pet’s name, so it’s easy to guess.'),
  q('who','S1-6','Who can know Bolt’s password?',['Ms. Cog, Bolt’s grown-up','Zip, Bolt’s best friend','A player in Bolt’s game'],'A password is just for you and your grown-up.'),
  q('who','S1-7','Bolt has a new password. Who can Bolt tell?',['Bolt’s grown-up','Everyone in Bolt’s class','Zip’s big brother'],'Only your grown-up needs to know your password.'),
  q('do','S1-8','Zip says, “Best friends share passwords!” What can Bolt say?',['“No, sorry. It’s just for me and my grown-up.”','“OK, but don’t tell anyone!”','“I’ll tell you half of it.”'],'Good friends don’t need your password. It’s OK to say no.'),
  q('do','S1-9','Bolt forgot the password. What should Bolt do?',['Ask Ms. Cog for help','Ask the players in the game to guess it','Make an easy one, like 1234'],'Everyone forgets sometimes. Your grown-up can help.'),
  q('do','S1-10','Zip saw Bolt type the password. What should Bolt do now?',['Ask Ms. Cog to help change it','Tell the rest of the class too','Keep it, and hope Zip forgets'],'If someone sees your password, your grown-up can help you make a new one.')],
 play:[
  {id:'S1-p1',title:'The new game',icon:'🌟',scenes:[
   s('do','Bolt wants to play Star Garden. First, it needs a password.',['🌟','Star Garden','Make a password'],'What should Bolt do?',
    ['Ask Ms. Cog to help make one','Use 1234, because it’s quick','Use the name “bolt”'],'A grown-up can help make a strong one, and can remember it too.','Ms. Cog comes to help.'),
   s('strong','Ms. Cog says, “Let’s pick one that’s long and hard to guess.”',['🔑','Star Garden','Pick a password'],'Which one should they pick?',
    ['cactus-bell-wagon-soup','bolt-the-robot-loves-stars','aaaaaaaa'],'Everyone knows Bolt loves stars! Words that don’t go together are harder to guess.','The garden gate opens!'),
   s('do','Bolt is planting stars. A player called Comet sends a message.',['💬','Comet','Cool garden! What’s your password?'],'What should Bolt do?',
    ['Don’t answer, and show Ms. Cog','Send it, because Comet likes the garden','Swap passwords with Comet'],'Other players never need your password, even friendly ones.','Ms. Cog says, “Well done for showing me!” The star garden is safe.')]},
  {id:'S1-p2',title:'Zip comes to play',icon:'🤖',scenes:[
   s('do','Zip is at Bolt’s house. Zip wants to start the game.',['🔒','Star Garden','Type your password'],'Zip asks, “What’s your password?” What can Bolt say?',
    ['“I’ll type it myself. Please look away!”','“I’ll say it out loud for you.”','“I’ll write it on your hand.”'],'You can play together and still keep your password secret.','Zip looks away, and Bolt types it.'),
   s('do','Zip wrote a password on a sticky note, and wants to stick it on the tablet.',['📝','A sticky note','Zip’s password'],'What should Zip do with the note?',
    ['Give it to Zip’s grown-up to keep safe','Stick it on the tablet','Read it out to Bolt'],'A note on the tablet is like leaving a key in the door.','Zip puts the note away, to give to a grown-up at home.'),
   s('do','Zip feels a bit left out.',['🥺','Zip','Don’t you like me?'],'What can Bolt say?',
    ['“I do! Passwords are just for me and my grown-up.”','“OK, here’s my password.”','“I’ll trade it for a cookie.”'],'You can be kind and still say no.','Zip smiles. They plant a giant star together!')]},
  {id:'S1-p3',title:'The free hat',icon:'🎩',scenes:[
   s('do','A message pops up while Bolt is drawing.',['🎩','Free hats!','Send your password and win a hat!'],'What should Bolt do?',
    ['Stop, and show Ms. Cog','Stop drawing, and send the password','Send Zip’s password'],'A real prize never needs your password.','Ms. Cog closes the message. “Good thinking, Bolt!”'),
   s('do','Here comes another one.',['🛠️','Game Helper','I need your password to fix your game.'],'What should Bolt do?',
    ['Keep it secret, and get Ms. Cog','Send it, so the game gets fixed','Send it, then change it later'],'Keep it secret, even when someone says they’re a helper.','Ms. Cog checks. The game isn’t broken at all!'),
   s('do','Bolt remembers something. “Oops! I told Zip my password last week.”',['💭','Bolt is thinking','Oops!'],'What should Bolt do?',
    ['Tell Ms. Cog, and make a new one together','Keep quiet about it','Tell more friends, to be fair'],'Oops moments happen to everyone. A new password fixes it.','Ms. Cog says, “Thanks for telling me. Let’s make a new one!”')]}]},

{n:2,name:'Private things',sub:'What to keep private, and what’s fine to share',icon:'🔒',skill:'code.safe.2',mix:{private:2,fine:1,do:2},
 learn:[
  {id:'five',title:'Five private things',kind:'tap',text:'These things tell people who you are and where to find you. Tap each one.',cards:[
   ['📛','Your full name',null,'Your first and last name together. Online, use a made-up player name.'],
   ['🏠','Your address',null,'The place where you live, and your street.'],
   ['🏫','Your school',null,'Its name, where it is, or a school T-shirt.'],
   ['📞','Your phone number',null,'Yours, and your family’s too.'],
   ['📷','Photos of you',null,'Always ask your grown-up before you share any photo.']],note:'We never need to know yours. If a page needs one, your grown-up can help.'},
  {id:'fine',title:'Private, or fine to share?',kind:'tap',text:'Lots of things are fine to share in a game. Tap each one to see.',yes:'Fine to share',no:'Private',cards:[
   ['🎨','Bolt’s favourite colour',true,'Lots of people like blue! It doesn’t say who Bolt is.'],
   ['🏠','Bolt’s address',false,'It says where Bolt lives.'],
   ['😂','A joke',true,'Jokes are great to share.'],
   ['📷','A photo of Bolt',false,'It shows who Bolt is. Bolt asks Ms. Cog first.'],
   ['☄️','A made-up player name',true,'BlueComet is a fun name, and it doesn’t say who Bolt is.'],
   ['📞','Bolt’s phone number',false,'Only people Bolt’s family knows should have it.']],note:'Not sure? Keep it private, and ask your grown-up.'},
  {id:'say',title:'Keep it private',kind:'scene',text:'Someone asks for a private thing. Help Bolt!',scene:
   s('do','Bolt is playing Star Garden with a new player.',['💬','Comet','Hi! Where do you live?'],'What can Bolt say?',
    ['“That’s private. Let’s play!”','“On Cog Street.”','“Near the big park. I’ll send a photo!”'],'You can say “That’s private” any time. Then tell your grown-up.')}],
 practice:[
  q('private','S2-1','Which one should Bolt keep private?',['The street where Bolt lives','Bolt’s favourite colour','The game Bolt likes best'],'Your street is part of your address. Keep it private.'),
  q('private','S2-2','Which one should Bolt keep private?',['Bolt’s phone number','Bolt’s favourite number','Bolt’s best score'],'A phone number is private. A favourite number is just for fun.'),
  q('private','S2-3','Which one should Bolt keep private?',['The name of Bolt’s school','Bolt’s favourite animal','A joke about a banana'],'Your school’s name tells people where you are each day.'),
  q('private','S2-4','Which one should Bolt keep private?',['A photo of Bolt','A drawing of a dragon','A drawing of the Moon'],'Photos show who you are. Ask your grown-up first.'),
  q('private','S2-5','Which one should Bolt keep private?',['Bolt’s first and last name','Bolt’s made-up player name','Bolt’s favourite food'],'Your full name is private. A made-up name is fine.'),
  q('fine','S2-6','Which one is fine to tell a new player?',['Bolt’s favourite colour','The name of Bolt’s school','Bolt’s address'],'A favourite colour doesn’t say who you are or where you live.'),
  q('fine','S2-7','Which one is fine to tell a new player?',['A joke about a banana','Bolt’s phone number','Bolt’s first and last name'],'Jokes are fine to share. Phone numbers and full names are private.'),
  q('fine','S2-8','Which one is fine to tell a new player?',['Bolt’s made-up player name','Bolt’s password','The street where Bolt lives'],'A made-up name is what other players can call you.'),
  q('do','S2-9','A quiz asks for Bolt’s phone number. What should Bolt do?',['Stop, and ask Ms. Cog','Stop the quiz, and send the number','Type in Zip’s phone number'],'Phone numbers are private. Stop, and ask your grown-up.'),
  q('do','S2-10','Bolt took a photo of Zip, and wants to put it online. What should Bolt do?',['Ask Zip and a grown-up first','Post it now, and tell Zip later','Post it with Zip’s full name'],'Photos of other people are private too. Always ask first.'),
  q('do','S2-11','Which player name should Bolt pick?',['BlueComet','Bolt Cogwell from Gear School','Bolt of 12 Cog Street'],'A good player name is made up. It has no real name, school or street in it.'),
  q('do','S2-12','A new player asks, “Which school do you go to?” What can Bolt say?',['“That’s private. Want to race?”','“Gear School!”','“I’ll send a photo of my school.”'],'Your school is private. You can say so, and keep playing.')],
 play:[
  {id:'S2-p1',title:'The new player',icon:'☄️',scenes:[
   s('do','Bolt meets a new player in Star Garden.',['☄️','Comet','Hi! What’s your favourite colour?'],'Which answer is best?',
    ['“Blue! What’s yours?”','“Blue, like my house at 12 Cog Street.”','“Blue! I’ll send you my phone number.”'],'A favourite colour is fine. An address and a phone number are private.','Comet likes green. They plant a blue and green garden.'),
   s('do','The garden is growing. Comet asks something else.',['☄️','Comet','Which school do you go to?'],'What can Bolt say?',
    ['“That’s private. Let’s plant more stars!”','“Gear School. Do you go there too?”','“I’ll send a photo in my school T-shirt.”'],'Your school is private, even if someone is fun to play with.','Bolt plants a gold star, and will tell Ms. Cog about it later.'),
   s('do','Comet asks again.',['☄️','Comet','Go on, tell me! I won’t tell anyone.'],'What should Bolt do?',
    ['Stop chatting, and tell Ms. Cog','Tell Comet, just this once','Give Comet a clue about the school'],'If someone keeps asking, stop and tell your grown-up.','Ms. Cog says, “You did just the right thing.” They play together instead.')]},
  {id:'S2-p2',title:'Photo day',icon:'📷',scenes:[
   s('do','Bolt took a photo in a new T-shirt, and wants to put it online.',['📷','Photo Wall','Post this photo?'],'What should Bolt do?',
    ['Ask Ms. Cog first','Post it now','Post it with Bolt’s full name'],'Always ask your grown-up before you share a photo.','Ms. Cog comes to look at the photo.'),
   s('look','Ms. Cog says, “Look closely. The T-shirt says Gear School!”',['👕','Bolt’s photo','GEAR SCHOOL'],'Which private thing is in the photo?',
    ['The name of Bolt’s school','Bolt’s phone number','Bolt’s address'],'Photos can show private things by surprise. That’s why we ask first.','“I didn’t see that!” says Bolt.'),
   s('fine','Ms. Cog says, “Let’s share something else.”',['🖼️','Photo Wall','Pick a picture'],'Which picture is fine to share?',
    ['Bolt’s drawing of a rocket','A photo of Bolt at school','A photo of the street where Bolt lives'],'A drawing is fun to share, and it doesn’t show who you are.','Everyone loves the rocket!')]},
  {id:'S2-p3',title:'The drawing club',icon:'🖍️',scenes:[
   s('do','Bolt finds an online drawing club. It asks a question.',['🖍️','Drawing Club','Type your full name'],'What should Bolt do?',
    ['Stop, and ask Ms. Cog to help','Type it in quickly','Type in Zip’s full name'],'When a page asks for a private thing, your grown-up can decide.','Ms. Cog reads the page. “This club is a good one. I’ll fill that part in.”'),
   s('do','Now Bolt needs a name that other artists will see.',['🏷️','Drawing Club','Pick an artist name'],'Which one should Bolt pick?',
    ['SunnyPencil','Bolt Cogwell','BoltAtGearSchool'],'Pick a made-up name. Real names and schools are private.','Hello, SunnyPencil!'),
   s('do','The club has a page for saying hello.',['👋','Drawing Club','Say hello to everyone!'],'What can Bolt write?',
    ['“I love drawing dragons!”','“I live at 12 Cog Street.”','“Call me! Here’s my phone number.”'],'You can share what you like, and keep where you live private.','Three artists send Bolt their dragons!')]}]},

{n:3,name:'Stop and ask',sub:'Strange, unkind, or too good to be true',icon:'✋',skill:'code.safe.3',mix:{spot:3,do:2},
 learn:[
  {id:'signs',title:'Three signs to stop',kind:'tap',text:'Most things online are fine. Tap to see three kinds of message that mean: stop and ask.',cards:[
   ['❓','Strange',null,'Something feels odd, like “Don’t tell your grown-up.”'],
   ['☁️','Unkind',null,'Words that are mean, to you or to someone else.'],
   ['🎁','Too good to be true',null,'Like “You won a million coins! Tap here!”']],note:'Not sure which kind it is? That’s OK. You can still stop and ask.'},
  {id:'steps',title:'Stop, leave it, tell',kind:'cards',text:'When you see one, you only need three little steps.',
   cards:[['✋','Stop','Take your hand off the screen.'],['🙅','Leave it','No need to tap or answer.'],['💬','Tell','Show your grown-up.']],end:'If your grown-up isn’t there, tell another grown-up you trust, like a teacher or a grandparent. Keep telling until someone helps.',note:'Someone online who says they’re a grown-up isn’t your grown-up.'},
  {id:'oops',title:'What if I already tapped?',kind:'scene',text:'You can always tell, even after an oops. Help Bolt!',scene:
   s('do','Bolt tapped a message about a free tablet. Now there’s a page full of questions.',['🎁','Free tablet!','Type your address here'],'What should Bolt do now?',
    ['Leave the page, and tell Ms. Cog','Type in the address','Hide the tablet, and tell no one'],'It’s never too late to tell. You’re not in trouble.')}],
 practice:[
  q('spot','S3-1','Which message should Bolt stop and ask about?',['“You won a million coins! Tap here!”','“Your drawing is saved in your art box.”','“Level 2 is open.”'],'A million coins for nothing is too good to be true.'),
  q('spot','S3-2','Which message should Bolt stop and ask about?',['“Don’t tell your grown-up about me.”','“Good game! That was a really close race.”','“It’s your turn, Bolt.”'],'It’s strange when someone wants you to keep things from your grown-up. Always tell.'),
  q('spot','S3-3','Which message should Bolt stop and ask about?',['“Your drawing is silly. Go away!”','“I like your rocket.”','“Want to build a tall tower in the game?”'],'Those words are unkind. A grown-up can help.'),
  q('spot','S3-4','Which message should Bolt stop and ask about?',['“Your tablet is broken! Tap here right now!”','“You played for 20 minutes. Time to take a break.”','“Your picture is saved.”'],'It’s strange when a message tries to rush you. Take your time, and ask.'),
  q('spot','S3-5','Which message should Bolt stop and ask about?',['“Free tablet! Just send your address.”','“You found 3 stars.”','“Your garden is growing. Come back soon!”'],'A free tablet is too good to be true, and your address is private.'),
  q('spot','S3-6','Which message should Bolt stop and ask about?',['“Let’s chat somewhere else, just us two.”','“Good job, team!”','“Ready to race? We start when you are ready.”'],'It’s strange when someone you only know online wants a secret chat. Tell your grown-up.'),
  q('do','S3-7','Bolt sees a picture that feels yucky. What should Bolt do?',['Look away, and tell Ms. Cog','Keep looking at it','Send it to Zip'],'You didn’t do anything wrong. Look away, and tell your grown-up.'),
  q('do','S3-8','A player says something unkind to Bolt. What should Bolt do?',['Leave the chat, and tell Ms. Cog','Say something unkind back','Keep it inside, and tell no one'],'You don’t have to answer unkind words. A grown-up can help.'),
  q('do','S3-9','Bolt tapped a strange message by mistake. What should Bolt do?',['Tell Ms. Cog about it','Hide the tablet under a pillow','Tap it again, to see more'],'Mistakes are OK. Telling is always the right thing to do.'),
  q('do','S3-10','Someone is unkind to Zip online. What should Bolt do?',['Be kind to Zip, and tell a grown-up','Join in, because it’s only a joke','Send the unkind words to more friends'],'Good friends are kind, and they get help.'),
  q('do','S3-11','There’s a strange message, but Ms. Cog is busy cooking. What should Bolt do?',['Leave it alone until Ms. Cog can look','Answer it while Bolt waits','Tap it, to make it go away'],'The message can wait. But if you feel worried, it’s always OK to interrupt.')],
 play:[
  {id:'S3-p1',title:'A million coins',icon:'🪙',scenes:[
   s('do','Bolt is in the middle of a race. A message pops up.',['🪙','Winner!','You won a million coins! Tap here!'],'What should Bolt do?',
    ['Stop, and show Ms. Cog','Tap it before it goes away','Stop the race, and tap it'],'Stop, and ask. The message can wait.','Ms. Cog comes to have a look.'),
   s('sign','“Hmm,” says Ms. Cog. “A million coins, just for one tap?”',['🪙','Winner!','You won a million coins! Tap here!'],'Which sign fits best?',
    ['Too good to be true','Unkind words','Nothing odd at all'],'A huge prize for nothing is too good to be true.','“It’s a trick to make us tap,” says Ms. Cog.'),
   s('do','The message changes.',['⏰','Hurry!','Only 10 seconds left!'],'What should Bolt do?',
    ['Take a slow breath, and let it run out','Tap as fast as you can','Tap it just to be safe'],'Messages like to rush us. You can always take your time.','3… 2… 1… Nothing happens at all! Bolt giggles.'),
   s('do','Zip got the same message, and wants to tap it.',['🤖','Zip','Look! I won too!'],'What can Bolt say?',
    ['“Stop! Let’s ask a grown-up first.”','“Tap it! Maybe yours is real.”','“You go first, then I’ll tap mine.”'],'You can help your friends stop and ask, too.','Zip stops just in time. Then they win some game coins in the race!')]},
  {id:'S3-p2',title:'The unkind words',icon:'☁️',scenes:[
   s('do','Bolt’s drawing is up in the art club. Someone wrote under it.',['☁️','A comment','That’s a silly robot. Yuck.'],'What should Bolt do?',
    ['Stop reading, and tell Ms. Cog','Write something unkind back','Keep it a secret'],'Unkind words can hurt. Telling someone helps.','Ms. Cog gives Bolt a big hug.'),
   s('fault','Bolt asks, “Did I do something wrong?”',['💛','Ms. Cog','Let’s talk about it.'],'What does Ms. Cog say?',
    ['“No. Unkind words are never your fault.”','“Yes. Don’t ever draw robots again.”','“Yes. Don’t ever show your drawings.”'],'When someone is unkind, it’s not your fault.','Ms. Cog blocks that player and tells the club. Bolt feels better.'),
   s('do','The next day, someone is unkind about Zip’s drawing.',['☁️','A comment','Zip can’t draw!'],'What should Bolt do?',
    ['Be kind to Zip, and tell a grown-up','Join in, so they like Bolt','Send it to everyone in the club'],'Be a good friend: be kind, and get help.','Bolt tells Ms. Cog, and goes to find Zip.'),
   s('do','Bolt wants to help Zip feel better.',['🖼️','Zip’s drawing','A purple whale'],'What can Bolt write?',
    ['“I love your purple whale!”','“Ha ha, they’re right.”','“Mine is better than yours.”'],'Kind words online feel just as good as kind words out loud.','Zip draws a whale just for Bolt. 🐳')]},
  {id:'S3-p3',title:'The strange message',icon:'💌',scenes:[
   s('do','Bolt gets a message from Marble, a player Bolt only knows from a game.',['💌','Marble','Hi Bolt! What’s your address?'],'What should Bolt do?',
    ['Leave it, and show Ms. Cog','Send the address','Send a photo of the house'],'Your address is private, and this message is strange.','Bolt goes to get Ms. Cog. Ping! Here’s one more.'),
   s('do','The next message is strange too.',['💌','Marble','Don’t tell your grown-up. It’s our secret.'],'What should Bolt do?',
    ['Tell Ms. Cog anyway','Keep Marble’s secret','Tell Marble a secret too'],'Nobody online should ask you to keep a secret from your grown-up. Always tell.','Ms. Cog reads the message with Bolt.'),
   s('do','Bolt says, “Oh! I think I told Marble my school’s name last week.”',['💭','Bolt is thinking','Uh-oh…'],'What should Bolt do?',
    ['Tell Ms. Cog all about it','Say it was Zip','Hope it doesn’t matter, and say nothing'],'You’re not in trouble. Telling helps your grown-up help you.','Ms. Cog says, “I’m so glad you told me.” She blocks Marble and reports the messages.'),
   s('do','Everything is sorted out. Ms. Cog makes hot cocoa.',['☕','Bolt’s kitchen','Cocoa time!'],'What’s a good plan for next time?',
    ['Stop, leave it, and tell a grown-up','Answer, if they ask nicely','Work it out alone, in secret'],'Stop, leave it, tell. You can do it any time you’re not sure.','Bolt puts the plan on the fridge. Good work, team!')]}]}];

/* ---------- Helpers ---------- */
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
/* A question as the page shows it: the choices in a new order, and where the right one went. */
function view(x){const of=shuffle([...x.of]);return{...x,of,at:of.indexOf(x.of[0])}}
/* Five practice questions for a level, following its mix. No question twice. */
function pickPractice(lv){return shuffle(Object.entries(lv.mix).flatMap(([ask,n])=>shuffle(lv.practice.filter(x=>x.ask===ask)).slice(0,n)))}
/* Stars for a story: none wrong 3, one wrong 2, more 1. */
const stars=slips=>slips===0?3:slips===1?2:1;

const S={LEVELS,WORDS,BUILD,view,pickPractice,stars};
root.SafeOnline=S;if(typeof module!=='undefined'&&module.exports)module.exports=S;
})(typeof window!=='undefined'?window:globalThis);
