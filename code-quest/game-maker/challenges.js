/* Game Maker levels and challenges (data only). The engine and the program format are in game.js.
   A challenge = {id, title, goal (shown and read aloud), sprites:[{id,x,y,dir,hidden}], score (at the start, if not 0),
     start: the program the child starts with ({spriteId:[scripts]}; scripts given here are never counted against them),
     sol: a working program (Watch me / Show me, and what the check script runs),
     hint: {sprite, text} for 🔎 Which part?,
     tests: [{name, run:[actions], expect:{…}, fail:'kid words'}] (see game.js: checking a challenge)}.
   The page's 🧪 Test it runs the same tests on the child's program, so any program that passes counts.
   Check: node code-quest/tests/game.js (from the repo root). It runs every solution with several seeds, checks
   that the starting program fails, that every block of the solution is needed (take any one away and a test fails),
   that solutions only use the level's blocks, that the stage and sprites are sound, and the Learn demos.
   Level `blocks` lists what the toolbox offers: hats start, key, click, tick; commands move, turn, point, jump, hide,
   show, say, set, change, win, lose; ifs touch, edge, score. */
(function(root){
const S=(id,x,y,dir='right',o={})=>({id,x,y,dir,...o});
const ST=(...d)=>({when:'start',do:d}),K=(key,...d)=>({when:'key',key,do:d}),CL=(...d)=>({when:'click',do:d}),TK=(every,...d)=>({when:'tick',every,do:d});
const mv=n=>({c:'move',n}),pt=d=>({c:'point',d}),tn=d=>({c:'turn',d}),jump={c:'jump'},hide={c:'hide'},show={c:'show'},say=t=>({c:'say',t}),
  set=n=>({c:'set',n}),chg=n=>({c:'change',n}),win={c:'win'},lose={c:'lose'},
  IFT=(who,...d)=>({c:'if',test:'touch',who,do:d}),IFE=(...d)=>({c:'if',test:'edge',do:d}),IFS=(n,...d)=>({c:'if',test:'score',n,do:d});
const ARROWS=()=>[K('up',pt('up'),mv(1)),K('right',pt('right'),mv(1)),K('down',pt('down'),mv(1)),K('left',pt('left'),mv(1))];
const CATCH=(n=1)=>TK(0.5,IFT('bolt',chg(n),jump));
const PATROL=()=>TK(1,IFE(tn('around')),mv(1));

const B1=['start','key','move','turn','point'],B2=[...B1,'click','jump','say','hide','show'],B3=[...B2,'tick','touch','set','change'],B4=[...B3,'edge','score','win','lose'];

const LEVELS=[
{n:1,name:'Keys move Bolt',sub:'Events: when ▶ and when a key is pressed',skill:'code.game.1',icon:'🕹️',blocks:B1,
 learn:[
  {id:'event',title:'Events start scripts',sprites:[S('bolt',1,3),S('flag',4,3)],progs:{bolt:[ST(mv(3))]},
   text:'A script starts with a hat block, like “when ▶ is pressed”. Pressing ▶ is an event: something that happens. When it happens, the blocks under the hat run, top to bottom. Press ▶ Start and watch Bolt.',
   say:'A script starts with a hat block, like when start is pressed. Pressing start is an event: something that happens. When it happens, the blocks under the hat run, top to bottom. Press start and watch Bolt.'},
  {id:'keys',title:'When a key is pressed',sprites:[S('bolt',4,3)],progs:{bolt:[K('right',pt('right'),mv(1)),K('left',pt('left'),mv(1))]},
   text:'Games listen for keys. Each script waits for its own key. Every time → is pressed, Bolt points right and moves 1 step. Press ▶ Start, then use the → and ← buttons (or the arrow keys).',
   say:'Games listen for keys. Each script waits for its own key. Every time the right arrow is pressed, Bolt points right and moves 1 step. Press start, then use the arrow buttons or the arrow keys.'},
  {id:'turn',title:'Point or turn?',sprites:[S('bolt',4,3)],progs:{bolt:[K('space',tn('right')),K('up',mv(1))]},
   text:'“point right” always faces right. “turn right” turns a quarter of the way round from wherever Bolt faces now. Here space turns Bolt and ↑ walks forward. Press space, then ↑, a few times.',
   say:'Point right always faces right. Turn right turns a quarter of the way round from wherever Bolt faces now. Here space turns Bolt and up walks forward. Press space, then up, a few times.'}],
 practice:[
  {id:'G1-1',title:'Walk to the flag',goal:'When ▶ is pressed, Bolt walks to the 🚩 flag.',sprites:[S('bolt',1,3),S('flag',4,3)],
   start:{bolt:[ST()]},sol:{bolt:[ST(mv(3))]},hint:{sprite:'bolt',text:'Snap a “move” block under “when ▶ is pressed”. Count the squares from Bolt to the flag: that’s the number of steps.'},
   tests:[{name:'Press ▶',run:[],expect:{at:{bolt:[4,3]}},fail:'When ▶ was pressed, Bolt didn’t stop on the 🚩 flag. Count the squares: how many steps away is it?'}]},
  {id:'G1-2',title:'The → key',goal:'Every time the → key is pressed, Bolt moves 1 step right. Bolt stays still until then.',sprites:[S('bolt',1,3),S('flag',6,3)],
   start:{},sol:{bolt:[K('right',mv(1))]},hint:{sprite:'bolt',text:'Drag in a “when [→ right arrow] key is pressed” hat and put “move 1 step” under it.'},
   tests:[{name:'Press nothing',run:[],expect:{at:{bolt:[1,3]}},fail:'Bolt moved before any key was pressed. Use “when → key is pressed”, not “when ▶ is pressed”.'},
    {name:'Press → once',run:[{key:'right'}],expect:{at:{bolt:[2,3]}},fail:'When we pressed → once, Bolt should move 1 step right.'},
    {name:'Press → 3 times',run:[{key:'right',times:3}],expect:{at:{bolt:[4,3]}},fail:'When we pressed → 3 times, Bolt should move 3 steps, 1 each time.'}]},
  {id:'G1-3',title:'Left and right',goal:'→ makes Bolt face right and step right. ← makes Bolt face left and step left.',sprites:[S('bolt',4,3)],
   start:{},sol:{bolt:[K('right',pt('right'),mv(1)),K('left',pt('left'),mv(1))]},hint:{sprite:'bolt',text:'You need two scripts, one for each key. Bolt walks the way it faces, so “point” first, then “move”.'},
   tests:[{name:'Press → once',run:[{key:'right'}],expect:{at:{bolt:[5,3]}},fail:'When we pressed →, Bolt should step 1 square right.'},
    {name:'Press ← twice',run:[{key:'left',times:2}],expect:{at:{bolt:[2,3]},facing:{bolt:'left'}},fail:'When we pressed ← twice, Bolt should face left and walk 2 steps left.'},
    {name:'Press ← ← then →',run:[{key:'left',times:2},{key:'right'}],expect:{at:{bolt:[3,3]}},fail:'After ← ←, we pressed →. Bolt was facing left, so “when → key” has to point Bolt right before it moves.'}]},
  {id:'G1-4',title:'All four arrows',goal:'Make all four arrow keys work: each one points Bolt that way and moves 1 step.',sprites:[S('bolt',4,3)],
   start:{bolt:[K('up',pt('up'),mv(1))]},sol:{bolt:ARROWS()},hint:{sprite:'bolt',text:'↑ already works. Make the same script for →, ↓ and ←, and point the matching way in each.'},
   tests:[{name:'Press ↑',run:[{key:'up'}],expect:{at:{bolt:[4,2]},facing:{bolt:'up'}},fail:'When we pressed ↑, Bolt should face up and move 1 step up.'},
    {name:'Press ↑ →',run:[{key:'up'},{key:'right'}],expect:{at:{bolt:[5,2]}},fail:'After ↑ we pressed →: Bolt should turn to face right and step right.'},
    {name:'Press ↑ → ↓',run:[{key:'up'},{key:'right'},{key:'down'}],expect:{at:{bolt:[5,3]}},fail:'After ↑ → we pressed ↓: Bolt should face down and step down.'},
    {name:'Press ↑ → ↓ ←',run:[{key:'up'},{key:'right'},{key:'down'},{key:'left'}],expect:{at:{bolt:[4,3]},facing:{bolt:'left'}},fail:'After ↑ → ↓ we pressed ←: Bolt should face left and step left.'}]}],
 play:[
  {id:'J1-1',title:'Drive to the flag',goal:'When ▶ is pressed, Bolt faces up. Then all four arrow keys drive Bolt. We’ll test it by driving to the 🚩.',sprites:[S('bolt',1,5),S('flag',7,1)],
   start:{bolt:[K('up',pt('up'),mv(1))]},sol:{bolt:[ST(pt('up')),...ARROWS()]},hint:{sprite:'bolt',text:'One script for ▶ (point up) and one for each arrow key (point that way, move 1).'},
   tests:[{name:'Press ▶',run:[],expect:{facing:{bolt:'up'},at:{bolt:[1,5]}},fail:'When ▶ is pressed, Bolt should face up and stay on its square.'},
    {name:'Drive to the flag',run:[{seek:'flag',max:20}],expect:{at:{bolt:[7,1]}},fail:'Our tester pressed arrow keys to drive Bolt to the 🚩 but couldn’t get there. Do → and ↑ point the right way and move 1 step?'},
    {name:'Press ↓ ↓ then ← ← ←',run:[{key:'down',times:2},{key:'left',times:3}],expect:{at:{bolt:[0,6]},facing:{bolt:'left'}},fail:'We pressed ↓ twice (Bolt stops at the bottom edge) and ← three times (it stops at the left edge). Bolt should end in the bottom-left corner, facing left.'}]},
  {id:'J1-2',title:'Turn and go',goal:'A different way to drive: → and ← turn Bolt on the spot (no moving). ↑ walks 1 step the way Bolt faces.',sprites:[S('bolt',4,4,'up')],
   start:{},sol:{bolt:[K('right',tn('right')),K('left',tn('left')),K('up',mv(1))]},hint:{sprite:'bolt',text:'Use “turn”, not “point”: turn turns from wherever Bolt faces now. Only ↑ has a move block.'},
   tests:[{name:'Press ↑',run:[{key:'up'}],expect:{at:{bolt:[4,3]}},fail:'Bolt faces up at the start, so ↑ should walk it 1 step up.'},
    {name:'Press → then ↑',run:[{key:'right'},{key:'up'}],expect:{at:{bolt:[5,4]},facing:{bolt:'right'}},fail:'→ should turn Bolt to face right without moving; then ↑ walks it 1 step right.'},
    {name:'Press ← ← then ↑',run:[{key:'left',times:2},{key:'up'}],expect:{at:{bolt:[4,5]},facing:{bolt:'down'}},fail:'Two lefts turn Bolt all the way round to face down; then ↑ walks it 1 step down.'}]}]},

{n:2,name:'Click the sprites',sub:'More sprites: clicks, jump, say, hide and show',skill:'code.game.2',icon:'👆',blocks:B2,
 learn:[
  {id:'sprites',title:'Every sprite has scripts',sprites:[S('bolt',2,3),S('cat',6,3)],progs:{bolt:[CL(say('Hi!'))],cat:[CL(say('Yay!'),tn('around'))]},
   text:'A game has sprites: the characters and things on the stage. Each sprite has its own scripts. The buttons above the blocks pick whose scripts you see. Press ▶ Start, then click Bolt and the cat.',
   say:'A game has sprites: the characters and things on the stage. Each sprite has its own scripts. The buttons above the blocks pick whose scripts you see. Press start, then click Bolt and the cat.'},
  {id:'click',title:'When this sprite is clicked',sprites:[S('bolt',1,5),S('star',6,2)],progs:{star:[CL(jump)]},
   text:'“when this sprite is clicked” runs when you click (or tap) that sprite. This star jumps to a random spot each time. Press ▶ Start, then try to click it.',
   say:'When this sprite is clicked runs when you click or tap that sprite. This star jumps to a random spot each time. Press start, then try to click it.'},
  {id:'hide',title:'Hide and show',sprites:[S('bolt',1,1),S('gem',5,4,'right',{hidden:true})],progs:{gem:[ST(show),CL(say('Yay!'),hide)]},
   text:'The gem starts hidden. “when ▶ is pressed” shows it, and clicking it hides it again. A hidden sprite can’t be clicked or touched.',
   say:'The gem starts hidden. When start is pressed shows it, and clicking it hides it again. A hidden sprite can’t be clicked or touched.'}],
 practice:[
  {id:'G2-1',title:'Say hi',goal:'When Bolt is clicked, Bolt says “Hi!”.',sprites:[S('bolt',4,3)],
   start:{},sol:{bolt:[CL(say('Hi!'))]},hint:{sprite:'bolt',text:'Use the “when this sprite is clicked” hat with a “say” block under it. Pick Hi! from its menu.'},
   tests:[{name:'Press ▶ only',run:[],expect:{said:{bolt:''}},fail:'Bolt spoke before anyone clicked it. Use “when this sprite is clicked”.'},
    {name:'Click Bolt',run:[{click:'bolt'}],expect:{said:{bolt:'Hi!'}},fail:'When we clicked Bolt, it should say Hi!'}]},
  {id:'G2-2',title:'The jumpy star',goal:'Click the ⭐ star and it jumps to a random spot. (Tap ⭐ Star above the blocks to give the star its scripts.)',sprites:[S('bolt',1,3),S('star',6,2)],
   start:{},sol:{star:[CL(jump)]},hint:{sprite:'star',text:'Open the Star’s scripts (the ⭐ button above the blocks). Its “when this sprite is clicked” makes it jump.'},
   tests:[{name:'Press ▶ only',run:[],expect:{at:{star:[6,2]}},fail:'The star moved before it was clicked.'},
    {name:'Click the star',run:[{click:'star'}],expect:{moved:['star']},fail:'When we clicked the star, it stayed where it was. Is the script on the Star (not on Bolt)?'}]},
  {id:'G2-3',title:'Peek-a-gem',goal:'The 💎 gem starts hidden. When ▶ is pressed it shows. When it’s clicked it hides.',sprites:[S('bolt',2,3),S('gem',5,4,'right',{hidden:true})],
   start:{},sol:{gem:[ST(show),CL(hide)]},hint:{sprite:'gem',text:'The Gem needs two scripts: one for ▶ (show) and one for being clicked (hide).'},
   tests:[{name:'Press ▶',run:[],expect:{hidden:{gem:false}},fail:'When ▶ was pressed, the gem stayed hidden. Give the Gem a “when ▶ is pressed” with “show”.'},
    {name:'Press ▶, click the gem',run:[{click:'gem'}],expect:{hidden:{gem:true}},fail:'When we clicked the gem, it should hide.'}]},
  {id:'G2-4',title:'Rocket launch',goal:'Each time the 🚀 rocket is clicked, it points up and flies 2 steps.',sprites:[S('bolt',1,1),S('rocket',4,6)],
   start:{},sol:{rocket:[CL(pt('up'),mv(2))]},hint:{sprite:'rocket',text:'The rocket faces right at the start. Point it up first, then move 2 steps.'},
   tests:[{name:'Click once',run:[{click:'rocket'}],expect:{at:{rocket:[4,4]}},fail:'One click should fly the rocket 2 squares up.'},
    {name:'Click 3 times',run:[{click:'rocket',times:3}],expect:{at:{rocket:[4,0]}},fail:'Three clicks should fly it 6 squares up, to the top row.'}]}],
 play:[
  {id:'J2-1',title:'Catch-me star',goal:'When ▶ is pressed, Bolt says “Hi!”. When the ⭐ star is clicked, it says “Got it!” and jumps away.',sprites:[S('bolt',1,3),S('star',6,3)],
   start:{},sol:{bolt:[ST(say('Hi!'))],star:[CL(say('Got it!'),jump)]},hint:{sprite:'star',text:'Bolt needs one script (▶). The Star needs one script too: when clicked, say, then jump.'},
   tests:[{name:'Press ▶',run:[],expect:{said:{bolt:'Hi!'},at:{star:[6,3]}},fail:'When ▶ is pressed, Bolt should say Hi! (and the star stays put).'},
    {name:'Click the star',run:[{click:'star'}],expect:{said:{star:'Got it!'},moved:['star']},fail:'When the star is clicked, it should say Got it! and jump to a new spot.'}]},
  {id:'J2-2',title:'Peekaboo ghost',goal:'The 👻 ghost hides when ▶ is pressed. Space makes it appear. Click it and it says “Boo!” and hides again.',sprites:[S('bolt',2,4),S('ghost',5,2)],
   start:{},sol:{ghost:[ST(hide),K('space',show),CL(say('Boo!'),hide)]},hint:{sprite:'ghost',text:'The Ghost needs three scripts: ▶ (hide), space key (show) and clicked (say Boo!, then hide).'},
   tests:[{name:'Press ▶',run:[],expect:{hidden:{ghost:true}},fail:'When ▶ is pressed, the ghost should hide.'},
    {name:'Press ▶, then space',run:[{key:'space'}],expect:{hidden:{ghost:false}},fail:'Pressing space should make the ghost appear.'},
    {name:'Space, then click the ghost',run:[{key:'space'},{click:'ghost'}],expect:{said:{ghost:'Boo!'},hidden:{ghost:true}},fail:'Clicking the ghost should make it say Boo! and hide again.'}]}]},

{n:3,name:'Catch the star',sub:'Keep score: if touching, and a score variable',skill:'code.game.3',icon:'⭐',blocks:B3,
 learn:[
  {id:'score',title:'A score is a variable',sprites:[S('bolt',4,3)],score:7,progs:{bolt:[ST(set(0)),K('space',chg(1))]},
   text:'A variable is a box with a name that holds a number. The score is a variable: “set score to 0” puts 0 in the box, and “change score by 1” adds 1. Press ▶ Start, then space a few times.',
   say:'A variable is a box with a name that holds a number. The score is a variable. Set score to 0 puts 0 in the box, and change score by 1 adds 1. Press start, then space a few times.'},
  {id:'touch',title:'If touching',sprites:[S('bolt',2,3),S('star',5,3)],progs:{bolt:ARROWS(),star:[TK(0.5,IFT('bolt',say('Got it!')))]},
   text:'“if touching Bolt” asks a question: are we on the same square? Only if the answer is yes do the blocks inside it run. Drive Bolt onto the star with the arrows.',
   say:'If touching Bolt asks a question: are we on the same square? Only if the answer is yes do the blocks inside it run. Drive Bolt onto the star with the arrows.'},
  {id:'catch',title:'Check again and again',sprites:[S('bolt',1,5),S('star',6,2)],progs:{bolt:ARROWS(),star:[CATCH()]},
   text:'“🕒 every ½ second” runs its blocks again and again while the game plays. So the star keeps checking: touching Bolt? Then add 1 to the score and jump away. Catch it!',
   say:'Every half second runs its blocks again and again while the game plays. So the star keeps checking: touching Bolt? Then add 1 to the score and jump away. Catch it!'}],
 practice:[
  {id:'G3-1',title:'Start from zero',goal:'The score still says 5 from the last game. When ▶ is pressed, set it to 0. Each time space is pressed, add 1.',sprites:[S('bolt',4,3)],score:5,
   start:{},sol:{bolt:[ST(set(0)),K('space',chg(1))]},hint:{sprite:'bolt',text:'“set score to 0” goes under “when ▶ is pressed”. “change score by 1” goes under “when space key is pressed”.'},
   tests:[{name:'Press ▶',run:[],expect:{score:0},fail:'When ▶ is pressed, the score should go back to 0.'},
    {name:'Press ▶, then space 3 times',run:[{key:'space',times:3}],expect:{score:3},fail:'After ▶ and three spaces, the score should be 3.'}]},
  {id:'G3-2',title:'Coin clicker',goal:'Each click on the 🪙 coin adds 1 to the score, and the coin jumps to a new spot.',sprites:[S('bolt',2,4),S('coin',6,2)],
   start:{},sol:{coin:[CL(chg(1),jump)]},hint:{sprite:'coin',text:'Give the Coin a “when this sprite is clicked” script: change score by 1, then jump.'},
   tests:[{name:'Click the coin',run:[{click:'coin'}],expect:{score:1,moved:['coin']},fail:'One click should add 1 to the score and make the coin jump.'},
    {name:'Click it 3 times',run:[{click:'coin',times:3}],expect:{score:3},fail:'Three clicks should make the score 3.'}]},
  {id:'G3-3',title:'Catch the star',goal:'Bolt already drives with the arrows. Make the ⭐ star check, every ½ second, if it’s touching Bolt. If it is: add 1 to the score and jump away.',sprites:[S('bolt',1,5),S('star',6,2)],
   start:{bolt:ARROWS()},sol:{bolt:ARROWS(),star:[CATCH()]},hint:{sprite:'star',text:'On the Star: “🕒 every ½ second”, and inside it “if touching Bolt” holding “change score by 1” and “jump”.'},
   tests:[{name:'Catch it once',run:[{seek:'star',until:{score:1},max:30},{wait:1}],expect:{score:1,apart:['bolt','star']},fail:'When Bolt reached the star, the score should go up by 1, once, and the star should jump away. Is the “jump” inside the “if”?'},
    {name:'Catch it 3 times',run:[{seek:'star',until:{score:3},max:90}],expect:{score:3},fail:'Our tester chased the star but the score didn’t reach 3. Does the star check “if touching Bolt” every ½ second?'}]},
  {id:'G3-4',title:'Gem bonus',goal:'When space is pressed, IF Bolt is touching the 💎 gem, add 5 to the score. Anywhere else, space does nothing.',sprites:[S('bolt',2,3),S('gem',6,3)],
   start:{bolt:ARROWS()},sol:{bolt:[...ARROWS(),K('space',IFT('gem',chg(5)))]},hint:{sprite:'bolt',text:'Bolt’s “when space key is pressed” needs an “if touching Gem”, with “change score by 5” inside the if.'},
   tests:[{name:'Space away from the gem',run:[{key:'space'}],expect:{score:0},fail:'Bolt wasn’t touching the gem, but the score changed. Put “change score” inside “if touching Gem”.'},
    {name:'Space on the gem',run:[{key:'right',times:4},{key:'space'}],expect:{score:5},fail:'We drove Bolt onto the gem and pressed space: the score should be 5.'}]}],
 play:[
  {id:'J3-1',title:'Star catcher',goal:'A whole game! The score starts at 0 when ▶ is pressed (it says 3 now). The ⭐ star adds 1 and jumps away each time Bolt touches it.',sprites:[S('bolt',1,5),S('star',6,2)],score:3,
   start:{bolt:ARROWS()},sol:{bolt:[...ARROWS(),ST(set(0))],star:[CATCH()]},hint:{sprite:'star',text:'Two jobs: a ▶ script that sets the score to 0, and the Star’s “every ½ second, if touching Bolt” script.'},
   tests:[{name:'Press ▶',run:[],expect:{score:0},fail:'When ▶ is pressed, the score should start at 0.'},
    {name:'Catch it once',run:[{seek:'star',until:{score:1},max:30},{wait:1}],expect:{score:1,apart:['bolt','star']},fail:'When Bolt reached the star, the score should go up by 1, once, and the star should jump away.'},
    {name:'Catch it 4 times',run:[{seek:'star',until:{score:4},max:120}],expect:{score:4},fail:'Our tester chased the star but the score didn’t reach 4.'}]},
  {id:'J3-2',title:'Apples and coins',goal:'An 🍎 apple is worth 1 point and a 🪙 coin is worth 2. Each one jumps away when Bolt touches it.',sprites:[S('bolt',4,3),S('apple',2,1),S('coin',7,5)],
   start:{bolt:ARROWS()},sol:{bolt:ARROWS(),apple:[CATCH(1)],coin:[CATCH(2)]},hint:{sprite:'coin',text:'The Apple and the Coin each need their own “every ½ second, if touching Bolt” script. Only the number is different.'},
   tests:[{name:'Drive to the apple',run:[{seek:'apple',until:{score:1},max:20},{wait:1}],expect:{score:1,moved:['apple']},fail:'When Bolt reached the apple, the score should go up by 1 and the apple should jump away.'},
    {name:'Drive to the coin',run:[{seek:'coin',avoid:'apple',until:{score:1},max:20},{wait:1}],expect:{score:2,moved:['coin']},fail:'When Bolt reached the coin, the score should go up by 2 and the coin should jump away.'}]}]},

{n:4,name:'Win the game',sub:'A way to win, a way to lose, and a ghost on patrol',skill:'code.game.4',icon:'🏆',blocks:B4,
 learn:[
  {id:'win',title:'A way to win',sprites:[S('bolt',1,1),S('coin',4,3)],progs:{coin:[CL(chg(1),jump,IFS(3,win))]},
   text:'“if score is at least 3” checks the score variable. When it’s 3 or more, “🏆 win the game” ends the game with a win. Press ▶ Start and click the coin 3 times.',
   say:'If score is at least 3 checks the score variable. When it’s 3 or more, win the game ends the game with a win. Press start and click the coin 3 times.'},
  {id:'patrol',title:'A ghost on patrol',sprites:[S('bolt',4,0),S('ghost',0,3)],progs:{ghost:[PATROL()]},
   text:'Every second the ghost asks “am I at the edge?”. If it is, it turns around. Then it moves 1 step. So it walks back and forth for ever. Press ▶ Start and watch.',
   say:'Every second the ghost asks: am I at the edge? If it is, it turns around. Then it moves 1 step. So it walks back and forth for ever. Press start and watch.'},
  {id:'over',title:'Game over',sprites:[S('bolt',4,6),S('ghost',0,3)],progs:{bolt:ARROWS(),ghost:[PATROL(),TK(0.5,IFT('bolt',lose))]},
   text:'The ghost has a second script: every ½ second, if it’s touching Bolt, “💥 game over”. Try to get Bolt to the top without being caught.',
   say:'The ghost has a second script: every half second, if it’s touching Bolt, game over. Try to get Bolt to the top without being caught.'}],
 practice:[
  {id:'G4-1',title:'Three to win',goal:'Clicking the 🪙 coin adds 1 and makes it jump. When the score is at least 3, you win.',sprites:[S('bolt',1,1),S('coin',4,3)],
   start:{coin:[CL(chg(1),jump)]},sol:{coin:[CL(chg(1),jump,IFS(3,win))]},hint:{sprite:'coin',text:'At the end of the Coin’s script, add “if score is at least 3” with “🏆 win the game” inside it.'},
   tests:[{name:'Click twice',run:[{click:'coin',times:2},{wait:1}],expect:{score:2,won:false,moved:['coin']},fail:'After 2 clicks the score is 2: the game shouldn’t be won yet.'},
    {name:'Click 3 times',run:[{click:'coin',times:3},{wait:1}],expect:{won:true},fail:'After 3 clicks the score is 3, so you should win.'}]},
  {id:'G4-2',title:'Ghost patrol',goal:'Every second, the 👻 ghost turns around if it’s at the edge, then moves 1 step. It should walk back and forth across the stage.',sprites:[S('bolt',4,0),S('ghost',0,3)],
   start:{},sol:{ghost:[PATROL()]},hint:{sprite:'ghost',text:'One “🕒 every 1 second” script: first “if at the edge” with “turn around” inside, then “move 1 step” (outside the if).'},
   tests:[{name:'Wait 4 seconds',run:[{wait:4}],expect:{at:{ghost:[4,3]}},fail:'After 4 seconds the ghost should have walked 4 steps right.'},
    {name:'Wait 10 seconds',run:[{wait:10}],expect:{at:{ghost:[6,3]},facing:{ghost:'left'}},fail:'After 10 seconds the ghost should have reached the right edge, turned around and walked 2 steps back.'}]},
  {id:'G4-3',title:'Caught!',goal:'Every ½ second, if the 👻 ghost is touching Bolt: game over.',sprites:[S('bolt',2,3),S('ghost',6,3,'left')],
   start:{bolt:ARROWS()},sol:{bolt:ARROWS(),ghost:[TK(0.5,IFT('bolt',lose))]},hint:{sprite:'ghost',text:'On the Ghost: “🕒 every ½ second”, “if touching Bolt”, and “💥 game over” inside.'},
   tests:[{name:'Bolt stays away',run:[{wait:3}],expect:{lost:false},fail:'Bolt was nowhere near the ghost, but the game ended. Is “game over” inside the “if touching”?'},
    {name:'Bolt walks into the ghost',run:[{key:'right',times:4},{wait:1}],expect:{lost:true},fail:'Bolt walked onto the ghost, but the game kept going.'}]},
  {id:'G4-4',title:'Five to win',goal:'The star already counts catches. Now make it a game: when the score is at least 5, you win.',sprites:[S('bolt',1,5),S('star',6,2)],
   start:{bolt:ARROWS(),star:[CATCH()]},sol:{bolt:ARROWS(),star:[TK(0.5,IFT('bolt',chg(1),jump,IFS(5,win)))]},hint:{sprite:'star',text:'After the score changes, check it: “if score is at least 5” with “🏆 win the game” inside.'},
   tests:[{name:'Catch 4 stars',run:[{seek:'star',until:{score:4},max:120},{wait:1}],expect:{score:4,won:false},fail:'After 4 catches the game shouldn’t be won yet.'},
    {name:'Catch 5 stars',run:[{seek:'star',until:{won:true},max:150}],expect:{won:true,score:5},fail:'Our tester caught 5 stars but didn’t win. Is there an “if score is at least 5” with “win” inside?'}]}],
 play:[
  {id:'J4-1',title:'Star chase',goal:'The full game: score 0 at ▶ (it says 2 now), the ⭐ star adds 1 and jumps, 5 points wins, and every ½ second the 👻 ghost checks if it’s touching Bolt: game over. Bolt and the ghost’s walk are ready.',sprites:[S('bolt',1,5),S('star',6,1),S('ghost',0,3)],score:2,
   start:{bolt:ARROWS(),ghost:[PATROL()]},sol:{bolt:[...ARROWS(),ST(set(0))],star:[TK(0.5,IFT('bolt',chg(1),jump,IFS(5,win)))],ghost:[PATROL(),TK(0.5,IFT('bolt',lose))]},
   hint:{sprite:'ghost',text:'Three jobs: ▶ sets the score to 0; the Star catches and checks for 5; the Ghost gets a second script, every ½ second “if touching Bolt” → game over.'},
   tests:[{name:'Press ▶',run:[],expect:{score:0},fail:'When ▶ is pressed, the score should start at 0.'},
    {name:'Catch it once',run:[{seek:'star',avoid:'ghost',until:{score:1},max:40},{wait:1}],expect:{score:1,apart:['bolt','star']},fail:'When Bolt reached the star, the score should go up by 1, once, and the star should jump away.'},
    {name:'Bump into the ghost',run:[{put:'bolt',at:[0,3]},{wait:1}],expect:{lost:true},fail:'Our tester put Bolt on the ghost’s square, but the game kept going. The ghost should check “if touching Bolt” every ½ second.'},
    {name:'Catch 5, dodge the ghost',run:[{seek:'star',avoid:'ghost',until:{won:true},max:200}],expect:{won:true,score:5},fail:'Our tester caught stars (and kept away from the ghost) but didn’t win at 5.'}]},
  {id:'J4-2',title:'Bat bash',goal:'A clicking game: the 🦇 bat jumps to a random spot every second. Click it to add 1 and make it say “Ouch!”. 5 points wins.',sprites:[S('bolt',0,0),S('bat',4,3)],
   start:{},sol:{bat:[TK(1,jump),CL(chg(1),say('Ouch!'),IFS(5,win))]},hint:{sprite:'bat',text:'The Bat needs two scripts: “🕒 every 1 second” → jump, and “when this sprite is clicked” → change score by 1, say Ouch!, if score is at least 5 → win.'},
   tests:[{name:'Wait 1 second',run:[{wait:1}],expect:{moved:['bat']},fail:'After a second, the bat should have jumped somewhere new.'},
    {name:'Click it 4 times',run:[{click:'bat',times:4},{wait:1}],expect:{score:4,said:{bat:'Ouch!'},won:false},fail:'Four clicks: the score should be 4, the bat says Ouch!, and you haven’t won yet.'},
    {name:'Click it 5 times',run:[{click:'bat',times:5},{wait:1}],expect:{won:true},fail:'Five clicks should win the game.'}]}]},

{n:5,name:'Make your own game',sub:'Your sprites, your rules',skill:'code.game.5',icon:'🎨',blocks:B4,own:true,
 learn:[
  {id:'plan',title:'Plan your game',text:'Every game needs a few things: a player you move with keys, something to catch or click, a score that changes, and a way to win. A way to lose (like a ghost) makes it exciting. Think about your game first: what does the player do?',
   say:'Every game needs a few things: a player you move with keys, something to catch or click, a score that changes, and a way to win. A way to lose, like a ghost, makes it exciting. Think about your game first: what does the player do?',
   list:['🕹️ A key moves a sprite','➕ Something changes the score','🤝 An “if touching” checks when two sprites meet','🏆 A way to win','💥 Extra: a way to lose']},
  {id:'ideas',title:'Game ideas',text:'Copy one of these, or make up your own. Start small and test often: press ▶ Start after every few blocks.',
   say:'Copy one of these, or make up your own. Start small and test often: press start after every few blocks.',
   list:['🐸 Frog and flies: the frog catches 5 fish… or bats! Each one jumps away when caught.','🍰 Cake hunt: three cakes hide when touched; win when the score is 3.','🚀 Space dodge: a rocket patrols, a cat catches coins, touching the rocket is game over.','👆 Click frenzy: three things jump every second; click them for points.']}],
 practice:[],play:[{id:'mine'}]}];

/* Your own game starts with Bolt and a star. */
const MINE={sprites:[S('bolt',1,5),S('star',6,2)],progs:{bolt:[],star:[]}};
root.GameLevels=LEVELS;root.GameMine=MINE;
if(typeof module!=='undefined')module.exports={LEVELS,MINE};
})(typeof window!=='undefined'?window:globalThis);
