/* The Labs of the Hands-on Lab, in the order they appear, with Pip's story and each Lab's mini-game.
   The story: Pip the owl is getting the Forest Fair ready, and every Lab helps a friend with one job.
   After each lesson, Pip tells the next bit of that Lab's story (the beat for that lesson). Finish every lesson in
   a Lab and its chapter ends; finish every Lab and the whole fair is ready.
   To add a Lab: add an entry here (id, title, sub, story {title, icon, intro, beats by lesson id, end}, game id),
   use its id as the lessons' `group`, and add its mini-game in game.js. */
Lab.GROUPS=[
 {id:'groups',title:'Grouping Lab',sub:'Groups, sharing and leftovers, with counters and rings. About ages 5 to 9.',game:'groups',
  story:{title:'The Fish Parade',icon:'🐟',intro:'The pond fish are swimming in the Forest Fair parade, and they want to swim in neat groups.',
   beats:{'equal-groups':'The fish lined up in equal groups. Now the crowd can count them group by group!',
     'groups-of':'Each parade float holds the same number of fish. You worked out how many floats the parade needs.',
     'leftovers':'A few fish didn’t fill a whole float. They’ll ride together at the back. Everyone gets to swim!',
     'fair-share':'Every float got the same number of fish. That’s fair!'},
   end:'The Fish Parade is ready to swim! Thank you for helping.'}},
 {id:'line',title:'Number Line Lab',sub:'Hop forward to add, hop back to take away, skip count, and see groups as jumps. About ages 5 to 9.',game:'line',
  story:{title:'Hoppy’s Big Race',icon:'🐸',intro:'Hoppy the frog has entered the lily-pad race at the fair. Let’s help Hoppy train!',
   beats:{'line-add':'Hoppy practised hopping forward, one pad at a time, all the way to the finish.',
     'line-take':'Oops, Hoppy hopped past the finish pad! Hopping back fixed it.',
     'skip-count':'Big jumps are faster. Now Hoppy can jump by 2s, 5s and 10s.',
     'groups-jumps':'Hoppy’s fish friends cheer in groups of 5, one cheer for every jump of 5.'},
   end:'Hoppy is ready for race day! Thank you for helping.'}},
 {id:'tens',title:'Tens and Ones Lab',sub:'Build numbers with ten rods and one cubes, then carry and borrow. About ages 6 to 9.',game:'tens',
  story:{title:'Building the Stage',icon:'🦫',intro:'Bea the beaver is building the fair’s stage out of long planks and little blocks.',
   beats:{'build-numbers':'Bea orders her wood in tens and ones. Now you can read her orders!',
     'trade-tens':'Ten little blocks glued together make one long plank. Bea’s stage is getting tidy.',
     'carry':'A new load of wood arrived. You added it up and traded 10 ones for a ten.',
     'borrow':'Bea needed little blocks for the steps, so you broke a plank into ones.'},
   end:'The stage is built! Thank you for helping.'}},
 {id:'bars',title:'Fraction Bars Lab',sub:'Cut bars into equal parts, line them up to compare, and find equal fractions. About ages 7 to 11.',game:'bars',
  story:{title:'The Long Cake',icon:'🦡',intro:'Bix the badger baked a very long cake for the fair. It has to be shared fairly.',
   beats:{'bars-split':'You cut the cake into equal parts, so nobody gets a tiny piece.',
     'bars-compare':'Two friends argued about who had more cake. Lining the pieces up showed the answer.',
     'bars-equal':'2 quarters or 1 half? It’s the same amount of cake, so nobody needs to argue.'},
   end:'The cake is cut and everyone is happy! Thank you for helping.'}},
 {id:'array',title:'Array Lab',sub:'Build rows and columns of dots, turn an array, and break big times facts into easy pieces. About ages 7 to 10.',game:'array',
  story:{title:'The Flower Garden',icon:'🌻',intro:'Pip is planting a flower garden at the fair gate, in straight rows and columns.',
   beats:{'array-build':'You planted the flowers in neat rows, so they’re easy to count by the row.',
     'array-turn':'Walk round to the other side of the garden and it looks turned, but it has the same flowers.',
     'array-break':'The big flower bed was hard to count, so you split it into two easy parts.'},
   end:'The garden is in bloom! Thank you for helping.'}},
 {id:'scale',title:'Balance Lab',sub:'What the = sign really means, balancing both sides, and missing numbers in a mystery box. About ages 6 to 11.',game:'scale',
  story:{title:'The Pumpkin Weigh-In',icon:'🎃',intro:'Farmer Moss brought a giant balance scale to weigh the pumpkins at the fair.',
   beats:{'scale-equals':'The scale sits level when both sides weigh the same. That’s what = means.',
     'scale-balance':'Farmer Moss put pumpkins on both sides. You made the scale balance.',
     'scale-missing':'One pumpkin came in a mystery box. You worked out how heavy it was without opening it.'},
   end:'The pumpkins are weighed! Thank you for helping.'}}];
/* the last words, once every Lab's story is finished */
Lab.FINALE='Everything is ready for the Forest Fair: the parade, the race, the stage, the cake, the garden and the pumpkins. Thank you for helping, friend! 🎉';
Lab.groupOf=l=>Lab.GROUPS.find(g=>g.id===(l.group||'groups'));
