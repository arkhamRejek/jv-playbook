/* JV Playbook: the play data, read by both the 2D and the 3D view.

   COURT UNITS: 10 units = 1 foot.
     Half court: 500 x 470 (50 x 47 ft). Basket at the bottom, rim centre (250,417), baseline y=470.
     Full court: 940 x 500 (94 x 50 ft). We inbound / defend at the RIGHT end.

   players: { id: { team:'off'|'def', at:[x,y] } }   our players are '1'-'5', opponents 'A'-'E'
   moves:   { who, act, path:[[x,y],...], t, dur }    act: jog | cut | slide | closeout | screen | dribble
            { who, act:'pass'|'handoff', to, t, dur }
            Anyone with no move in a step stands.
   t / dur: seconds at 1x speed, counted from the start of the step.

   derived:true marks timing (and jog/slide/closeout labels) that were GENERATED from the old
   data, where every move in a step ran at once. Rules used:
     pass 0.45-1.1 s by distance; a passer's own move starts when the pass leaves his hands + lands;
     a pass to a moving receiver lands as he arrives; defenders react 0.15 s after the step starts;
     speeds in ft/s: cut 15, closeout 12, dribble 11, screen 10, jog 9, slide 8 (minimum 0.5 s).
   Change any t / dur by hand and delete its derived flag.
   A path can have several points: the player runs through them in order (Number: 2 goes
   between 4 and 5). The 2D diagram draws one straight arrow to the last point.
   Offense plays list no defenders. The 3D view generates them (a 2-3 for zone:true plays,
   man-to-man for the rest): see "Automatic defense" in timeline.js. autoDefense:false turns it off.
   The 2D view ignores t / dur for now (it still runs each step in one beat). The 3D view uses them.
*/
export const UNITS_PER_FOOT = 10;
export const ZONE23 = [[190,240],[310,240],[150,385],[250,375],[350,385]];
export const PLAYS = [
{ id:'x', name:'X', type:'offense', cat:'Zone offense', court:'half', zone:true, ball:'1',
  players:{ 1:{team:'off',at:[250,195]}, 2:{team:'off',at:[110,277]}, 3:{team:'off',at:[390,277]}, 4:{team:'off',at:[175,390]}, 5:{team:'off',at:[325,390]} },
  steps:[
   { title:'Entry to the wing',
     text:'1 passes to 3 on the wing. The weak-side guards (1 and 2) swap spots, and the opposite big (4) flashes up to the high post.',
     moves:[
       {who:'1',act:'pass',to:'3',t:0,dur:0.45,derived:true},
       {who:'1',act:'cut',path:[[110,277]],t:0.45,dur:1.1,derived:true},
       {who:'2',act:'cut',path:[[250,195]],t:0,dur:1.1,derived:true},
       {who:'4',act:'cut',path:[[215,285]],t:0,dur:0.75,derived:true}
     ],
     roles:{1:'Pass to 3 on the wing, then run down to 2’s spot on the left wing.',2:'When 1 passes, cut up to the top of the key — you and 1 swap.',3:'Catch on the wing. Watch 4 flashing to the high post.',4:'As soon as the ball hits the wing, flash up to the high post (the elbow).',5:'Stay on your block and get ready to seal your defender.'} },
   { title:'Into the high post',
     text:'3 passes to 4 at the high post. 5 seals the bottom defender for the high-low. The wing guards drift to open space.',
     moves:[
       {who:'3',act:'pass',to:'4',t:0,dur:0.45,derived:true},
       {who:'3',act:'jog',path:[[445,430]],t:0.45,dur:1.8,derived:true},
       {who:'1',act:'jog',path:[[60,420]],t:0,dur:1.7,derived:true},
       {who:'5',act:'cut',path:[[318,398]],t:0,dur:0.5,derived:true}
     ],
     roles:{1:'Drift down toward the left corner so you stay open.',2:'Stay at the top — you’re the safety pass.',3:'Pass to 4 at the high post, then drift to the corner.',4:'Catch at the high post. Turn and look at 5 sealing low.',5:'Seal the bottom defender — pin him on your back and show your hands.'} },
   { title:'High-low finish',
     text:'4 drops it to 5 for the score. If 5 isn’t open, 4 can shoot or kick it out to a wing.',
     moves:[
       {who:'4',act:'pass',to:'5',t:0,dur:0.45,derived:true}
     ],
     roles:{1:'Stay spaced in the corner, ready for a kick-out.',2:'Stay at the top, ready for a kick-out.',3:'Stay in the corner, ready to shoot.',4:'Pass to 5 inside — or shoot if you’re open.',5:'Catch and finish at the rim.'} },
  ]},
{ id:'stretch', name:'Stretch', type:'offense', cat:'Zone offense', court:'half', zone:true, ball:'1',
  players:{ 1:{team:'off',at:[250,195]}, 2:{team:'off',at:[340,296]}, 3:{team:'off',at:[110,277]}, 4:{team:'off',at:[335,262]}, 5:{team:'off',at:[345,332]} },
  steps:[
   { title:'Swing it',
     text:'1 swings the ball to 3 on the clear-side wing to make the zone shift.',
     moves:[
       {who:'1',act:'pass',to:'3',t:0,dur:0.45,derived:true}
     ],
     roles:{1:'Pass to 3 on the wing and stay at the top.',2:'Stay in the stack — don’t move yet.',3:'Catch on the wing and hold it. Let the zone shift toward you.',4:'Stay in the stack for now.',5:'Stay in the stack — don’t move yet.'} },
   { title:'Swing back, 4 screens',
     text:'3 swings it back to 1. As the ball comes back, 4 steps up and screens the top defender near the top of the key.',
     moves:[
       {who:'3',act:'pass',to:'1',t:0,dur:0.45,derived:true},
       {who:'4',act:'screen',path:[[290,225]],t:0,dur:0.6,derived:true}
     ],
     roles:{1:'Catch at the top and get ready to dribble off 4’s screen.',2:'Still in the stack — get ready to pop.',3:'Pass it back to 1 at the top.',4:'Step up and screen the top defender near the top of the key.',5:'Still in the stack — get ready to pop.'} },
   { title:'Pop out',
     text:'1 dribbles off 4’s screen. 2 pops to the wing and 5 pops to the corner. 1 finds the open man.',
     moves:[
       {who:'1',act:'dribble',path:[[335,240]],t:0,dur:0.85,derived:true},
       {who:'2',act:'cut',path:[[410,290]],t:0,dur:0.5,derived:true},
       {who:'5',act:'cut',path:[[445,428]],t:0,dur:0.9,derived:true},
       {who:'4',act:'cut',path:[[300,350]],t:0,dur:0.85,derived:true}
     ],
     roles:{1:'Dribble off 4’s screen and find the open man — 2 on the wing or 5 in the corner.',2:'Pop out to the wing for a shot.',3:'Stay on the weak-side wing, ready for a skip pass.',4:'Hold the screen, then roll to the basket.',5:'Pop out to the corner for a shot.'} },
  ]},
{ id:'up', name:'Up', type:'offense', cat:'Zone offense', court:'half', zone:true, ball:'1',
  players:{ 1:{team:'off',at:[250,195]}, 2:{team:'off',at:[55,432]}, 3:{team:'off',at:[110,277]}, 4:{team:'off',at:[175,390]}, 5:{team:'off',at:[325,390]} },
  steps:[
   { title:'5 flashes high',
     text:'The clear-side big (5) flashes to the high post and 1 makes the entry pass.',
     moves:[
       {who:'5',act:'cut',path:[[268,290]],t:0,dur:0.75,derived:true},
       {who:'1',act:'pass',to:'5',t:0.3,dur:0.45,derived:true}
     ],
     roles:{1:'Hit 5 at the high post.',2:'Stay in the corner until 5 catches.',3:'Get ready to screen the top defender.',4:'Hold your spot on the block.',5:'Flash up to the high post and catch the entry pass.'} },
   { title:'3 screens, 2 lifts',
     text:'As 5 catches, 3 screens the top defender of the 2-3 and 2 lifts up from the corner for the shot.',
     moves:[
       {who:'3',act:'screen',path:[[168,262]],t:0,dur:0.6,derived:true},
       {who:'2',act:'cut',path:[[95,300]],t:0,dur:0.9,derived:true}
     ],
     roles:{1:'Stay at the top.',2:'Lift up to the wing behind 3’s screen — be ready to shoot.',3:'Screen the top defender of the zone so 2 gets open.',4:'Hold your block — get ready to crash for the rebound.',5:'Catch, turn, and find 2 lifting up.'} },
   { title:'Shot',
     text:'5 passes to 2 for the open shot.',
     moves:[
       {who:'5',act:'pass',to:'2',t:0,dur:0.45,derived:true}
     ],
     roles:{1:'Stay back at the top for safety.',2:'Catch and shoot.',3:'Hold the screen, then go rebound.',4:'Crash the boards.',5:'Pass to 2, then crash the boards.'} },
  ]},
{ id:'fist', name:'Fist', type:'offense', cat:'Zone offense', court:'half', zone:true, ball:'1',
  players:{ 1:{team:'off',at:[250,195]}, 2:{team:'off',at:[350,215]}, 3:{team:'off',at:[445,432]}, 4:{team:'off',at:[175,390]}, 5:{team:'off',at:[325,390]} },
  steps:[
   { title:'Dribble down',
     text:'1 dribbles down to the clear-side wing while 5 comes across to screen the inside of the zone defender.',
     moves:[
       {who:'1',act:'dribble',path:[[100,290]],t:0,dur:1.6,derived:true},
       {who:'5',act:'screen',path:[[128,345]],t:0,dur:2,derived:true},
       {who:'2',act:'jog',path:[[275,205]],t:0,dur:0.85,derived:true}
     ],
     roles:{1:'Dribble down to the left wing.',2:'Slide over to the top of the key.',3:'Stay in the corner.',4:'Hold your block.',5:'Run across the lane and screen the inside of the wing defender.'} },
   { title:'Come off, swing to 2',
     text:'1 comes off 5’s screen and swings the ball to 2.',
     moves:[
       {who:'1',act:'dribble',path:[[195,250]],t:0,dur:0.95,derived:true},
       {who:'2',act:'jog',path:[[400,272]],t:0,dur:1.6,derived:true},
       {who:'1',act:'pass',to:'2',t:1.1,dur:0.5,derived:true}
     ],
     roles:{1:'Come off 5’s screen, then pass to 2.',2:'Drift to the right wing and catch the swing pass.',3:'Stay in the corner, ready.',4:'Get ready to screen the middle defender.',5:'Hold the screen, then get ready to cut.'} },
   { title:'4 screens the middle',
     text:'4 screens the middle man of the 2-3. 5 cuts in front of the screen and 2 passes to 5 for the score.',
     moves:[
       {who:'4',act:'screen',path:[[232,372]],t:0,dur:0.6,derived:true},
       {who:'5',act:'cut',path:[[285,398]],t:0,dur:1.1,derived:true},
       {who:'2',act:'pass',to:'5',t:0.65,dur:0.45,derived:true}
     ],
     roles:{1:'Stay at the top — you’re the safety.',2:'Pass to 5 cutting inside.',3:'Stay in the corner for a kick-out.',4:'Screen the middle defender of the zone.',5:'Cut in front of 4’s screen to the rim and catch.'} },
  ]},
{ id:'motion', name:'Motion', type:'offense', cat:'Man offense', court:'half', ball:'1',
  players:{ 1:{team:'off',at:[165,200]}, 2:{team:'off',at:[335,200]}, 3:{team:'off',at:[60,300]}, 4:{team:'off',at:[440,300]}, 5:{team:'off',at:[210,340]} },
  steps:[
   { title:'Pass and cut',
     text:'4 out, 1 in. 1 passes to 2 and cuts to the basket. 5 follows the ball across to the post.',
     moves:[
       {who:'1',act:'pass',to:'2',t:0,dur:0.45,derived:true},
       {who:'1',act:'cut',path:[[235,400]],t:0.45,dur:1.4,derived:true},
       {who:'5',act:'jog',path:[[325,380]],t:0,dur:1.35,derived:true}
     ],
     roles:{1:'Pass to 2, then cut hard to the basket looking for the ball.',2:'Catch. Look at 1 cutting first.',3:'Get ready to replace 1’s spot.',4:'Stay on the wing, spaced.',5:'Slide across the lane to the ball-side block.'} },
   { title:'Replace and fill',
     text:'3 replaces 1 at the top. 1 fills the open wing. Now we’re back in our shape.',
     moves:[
       {who:'3',act:'cut',path:[[165,200]],t:0,dur:0.95,derived:true},
       {who:'1',act:'jog',path:[[60,300]],t:0,dur:2.25,derived:true}
     ],
     roles:{1:'If you don’t get the ball, fill the open wing.',2:'Keep the ball. Look to pass to 3 next.',3:'Replace 1 — move up to the open slot.',4:'Hold the wing.',5:'Post up on the block.'} },
   { title:'Keep it going',
     text:'2 passes to 3 and cuts. 4 replaces 2, and 5 follows the ball. Pass → cut → replace → fill. Repeat!',
     moves:[
       {who:'2',act:'pass',to:'3',t:0,dur:0.45,derived:true},
       {who:'2',act:'cut',path:[[265,400]],t:0.45,dur:1.4,derived:true},
       {who:'4',act:'cut',path:[[335,200]],t:0,dur:0.95,derived:true},
       {who:'5',act:'cut',path:[[175,380]],t:0,dur:1,derived:true}
     ],
     roles:{1:'Hold the wing and stay ready.',2:'Pass to 3, then cut to the basket.',3:'Catch. Look at 2 cutting.',4:'Replace 2 at the slot.',5:'Follow the ball to the other block.'} },
   { title:'Fill the wing',
     text:'2 fills the open wing. Same shape again — keep passing and cutting.',
     moves:[
       {who:'2',act:'jog',path:[[440,300]],t:0,dur:2.25,derived:true}
     ],
     roles:{1:'Hold the wing.',2:'Fill the open wing.',3:'Look for the next pass.',4:'Hold the slot.',5:'Post up.'} },
  ]},
{ id:'quick', name:'Quick', type:'offense', cat:'Man offense', court:'half', ball:'1',
  players:{ 1:{team:'off',at:[165,200]}, 2:{team:'off',at:[335,200]}, 3:{team:'off',at:[60,300]}, 4:{team:'off',at:[440,300]}, 5:{team:'off',at:[210,300]} },
  steps:[
   { title:'Dribble handoff',
     text:'4 out, 1 in. 1 dribbles at 3 and hands the ball off (DHO).',
     moves:[
       {who:'1',act:'dribble',path:[[100,268]],t:0,dur:0.85,derived:true},
       {who:'3',act:'cut',path:[[125,252]],t:0,dur:0.55,derived:true},
       {who:'1',act:'handoff',to:'3',t:0.85,dur:0.3,derived:true}
     ],
     roles:{1:'Dribble at 3 and hand the ball off.',2:'Wait — you’re about to exchange with 4.',3:'Come up to meet 1 and take the handoff.',4:'Wait — you’re about to exchange with 2.',5:'Get ready to set a ball screen for 3.'} },
   { title:'Ball screen, exchange',
     text:'5 sets a ball screen for 3, who drives off it. On the weak side, 2 and 4 exchange. 1 spaces to the corner.',
     moves:[
       {who:'5',act:'screen',path:[[160,235]],t:0,dur:0.8,derived:true},
       {who:'3',act:'dribble',path:[[240,215]],t:0,dur:1.1,derived:true},
       {who:'1',act:'jog',path:[[55,425]],t:0,dur:1.8,derived:true},
       {who:'2',act:'cut',path:[[445,415]],t:0,dur:1.6,derived:true},
       {who:'4',act:'cut',path:[[335,200]],t:0,dur:0.95,derived:true}
     ],
     roles:{1:'After the handoff, space out to the corner.',2:'Exchange with 4 — run down to the corner.',3:'Drive off 5’s screen toward the middle. Score or kick out.',4:'Exchange with 2 — lift up to the slot.',5:'Set the ball screen for 3, then roll.'} },
   { title:'Roll',
     text:'5 rolls to the basket. 3 makes the read: hit 5, shoot, or kick out to 4 or 2.',
     moves:[
       {who:'5',act:'cut',path:[[270,380]],t:0,dur:1.2,derived:true}
     ],
     roles:{1:'Stay in the corner, ready to shoot.',2:'Stay in the corner, ready to shoot.',3:'Make the read — 5 rolling, your shot, or a kick-out.',4:'Stay at the slot for a kick-out.',5:'Roll to the rim with your hands up.'} },
  ]},
{ id:'color', name:'Color', type:'offense', cat:'Baseline out of bounds', court:'half', ball:'1',
  players:{ 1:{team:'off',at:[195,462]}, 2:{team:'off',at:[205,405]}, 3:{team:'off',at:[205,373]}, 4:{team:'off',at:[205,341]}, 5:{team:'off',at:[205,309]} },
  steps:[
   { title:'The hit',
     text:'On the ball slap, 2 and 3 pop to opposite corners. 4 up-screens for 5, who cuts straight to the rim — that’s the first option.',
     moves:[
       {who:'3',act:'cut',path:[[52,440]],t:0,dur:1.1,derived:true},
       {who:'2',act:'cut',path:[[450,440]],t:0,dur:1.65,derived:true},
       {who:'4',act:'screen',path:[[210,292]],t:0,dur:0.5,derived:true},
       {who:'5',act:'cut',path:[[262,402]],t:0,dur:0.75,derived:true}
     ],
     roles:{1:'Slap the ball. Look for 5 at the rim first.',2:'Pop to the right corner.',3:'Pop to the left corner.',4:'Up-screen for 5, then pop out to the elbow.',5:'Come off 4’s screen and cut to the rim — hands ready.'} },
   { title:'Inbound',
     text:'1 hits 5 at the rim. If 5 is covered: 3 or 2 in the corners, or 4 popping out.',
     moves:[
       {who:'1',act:'pass',to:'5',t:0,dur:0.45,derived:true},
       {who:'4',act:'cut',path:[[190,280]],t:0,dur:0.5,derived:true}
     ],
     roles:{1:'Pass to 5 at the rim — or a corner if 5 is covered.',2:'Stay in your corner, ready to shoot.',3:'Stay in your corner, ready to shoot.',4:'Pop to the elbow as the safety option.',5:'Catch and score.'} },
  ]},
{ id:'number', name:'Number', type:'offense', cat:'Baseline out of bounds', court:'half', ball:'1',
  players:{ 1:{team:'off',at:[210,462]}, 2:{team:'off',at:[195,378]}, 3:{team:'off',at:[195,410]}, 4:{team:'off',at:[305,368]}, 5:{team:'off',at:[305,404]} },
  steps:[
   { title:'Pop and elevator',
     text:'3 pops to the same-side corner. 2 runs through the elevator screen (between 4 and 5) to the opposite corner — first option.',
     moves:[
       {who:'3',act:'cut',path:[[52,440]],t:0,dur:0.95,derived:true},
       {who:'2',act:'cut',path:[[305,386],[450,440]],t:0,dur:1.75,derived:true}
     ],
     roles:{1:'Slap the ball. Look for 2 first.',2:'Run between 4 and 5 (the elevator), then out to the right corner.',3:'Pop to the left corner.',4:'Hold your spot. Let 2 run through, then close the door.',5:'Hold your spot. Let 2 run through, then close the door.'} },
   { title:'Separate and inbound',
     text:'After the elevator, 4 and 5 separate — 4 to the elbow, 5 to the block. 1 inbounds to 2.',
     moves:[
       {who:'4',act:'cut',path:[[310,285]],t:0,dur:0.55,derived:true},
       {who:'5',act:'jog',path:[[330,410]],t:0,dur:0.5,derived:true},
       {who:'1',act:'pass',to:'2',t:0,dur:0.6,derived:true}
     ],
     roles:{1:'Pass to 2 in the corner (or 3, or 5 on the block).',2:'Catch in the corner — shoot if you’re open.',3:'Stay in the corner as an option.',4:'Pop up to the elbow.',5:'Slide to the block and post up.'} },
  ]},
{ id:'box', name:'Box', type:'offense', cat:'Sideline out of bounds', court:'half', ball:'3',
  players:{ 1:{team:'off',at:[195,285]}, 2:{team:'off',at:[305,285]}, 3:{team:'off',at:[28,262]}, 4:{team:'off',at:[305,392]}, 5:{team:'off',at:[195,392]} },
  steps:[
   { title:'Down screens',
     text:'1 and 2 set down screens for the bigs. 5 comes up to the top of the key and 4 comes up the other side.',
     moves:[
       {who:'1',act:'screen',path:[[195,345]],t:0,dur:0.6,derived:true},
       {who:'2',act:'screen',path:[[305,345]],t:0,dur:0.6,derived:true},
       {who:'5',act:'cut',path:[[250,200]],t:0,dur:1.35,derived:true},
       {who:'4',act:'cut',path:[[390,268]],t:0,dur:1,derived:true}
     ],
     roles:{1:'Set a down screen for 5, then hold.',2:'Set a down screen for 4.',3:'Look to pass to 5 at the top.',4:'Come off 2’s screen up to the right wing.',5:'Come off 1’s screen to the top of the key to catch.'} },
   { title:'Inbound, 2 pops',
     text:'3 inbounds to 5 at the top as 2 pops to the corner.',
     moves:[
       {who:'3',act:'pass',to:'5',t:0,dur:0.6,derived:true},
       {who:'2',act:'cut',path:[[450,432]],t:0,dur:1.15,derived:true}
     ],
     roles:{1:'Get ready to back-screen for 3.',2:'Pop to the right corner.',3:'Pass to 5 at the top, then get ready to cut.',4:'Stay spaced on the wing.',5:'Catch at the top. Turn and look at 3.'} },
   { title:'Back screen',
     text:'1 sets a back screen for 3, who cuts to the basket. 5 looks to hit 3 for the layup.',
     moves:[
       {who:'1',act:'screen',path:[[115,295]],t:0,dur:0.95,derived:true},
       {who:'3',act:'cut',path:[[228,400]],t:0,dur:1.6,derived:true},
       {who:'5',act:'pass',to:'3',t:1.1,dur:0.5,derived:true}
     ],
     roles:{1:'Step out and back-screen for 3, then pop to the wing.',2:'Stay in the corner.',3:'Cut off 1’s back screen to the basket — look for the pass.',4:'Stay spaced on the wing.',5:'Pass to 3 cutting. If not open, 2 or 4.'} },
  ]},
{ id:'diamond', name:'Diamond', type:'offense', cat:'Press break', court:'full', ball:'3',
  players:{ 1:{team:'off',at:[760,320]}, 2:{team:'off',at:[760,180]}, 3:{team:'off',at:[962,232]}, 4:{team:'off',at:[130,250]}, 5:{team:'off',at:[470,250]} },
  steps:[
   { title:'Cross screen',
     text:'2 sets a cross screen for 1. 1 comes off it to the ball side to get open.',
     moves:[
       {who:'2',act:'screen',path:[[792,295]],t:0,dur:1.2,derived:true},
       {who:'1',act:'cut',path:[[860,200]],t:0,dur:1.05,derived:true}
     ],
     roles:{1:'Come off 2’s screen toward the ball to get open.',2:'Set a cross screen for 1, then pop to the opposite side.',3:'Wait for 1 to come off the screen.',4:'Stay deep at the far end.',5:'Stay at half court.'} },
   { title:'Inbound',
     text:'3 inbounds to 1. 2 pops opposite and 3 steps in as a pressure release. That’s the diamond shape.',
     moves:[
       {who:'3',act:'pass',to:'1',t:0,dur:0.45,derived:true},
       {who:'2',act:'cut',path:[[850,350]],t:0,dur:0.55,derived:true},
       {who:'3',act:'cut',path:[[905,270]],t:0.45,dur:0.5,derived:true}
     ],
     roles:{1:'Catch. Look up the floor to 5.',2:'Pop out to the opposite side.',3:'Pass to 1, then step inbounds as the safety pass.',4:'Stay deep.',5:'Stay at half — show your hands.'} },
   { title:'Advance',
     text:'1 advances the ball to 5 at half court. 5 looks ahead to 4.',
     moves:[
       {who:'1',act:'pass',to:'5',t:0,dur:1,derived:true},
       {who:'4',act:'cut',path:[[110,180]],t:0,dur:0.5,derived:true}
     ],
     roles:{1:'Pass ahead to 5, then sprint up the floor.',2:'Sprint up the floor.',3:'Sprint up the floor.',4:'Get open ahead of the ball.',5:'Catch at half and turn — look ahead to 4 or attack.'} },
  ]},
{ id:'zone23', name:'2-3 Zone', type:'defense', cat:'Half court', court:'half', defense:true, ball:'A',
  players:{ 1:{team:'def',at:[190,240]}, 2:{team:'def',at:[310,240]}, 3:{team:'def',at:[150,385]}, 4:{team:'def',at:[350,385]}, 5:{team:'def',at:[250,375]}, A:{team:'off',at:[250,192]}, B:{team:'off',at:[105,272]}, C:{team:'off',at:[395,272]}, D:{team:'off',at:[55,430]}, E:{team:'off',at:[445,430]} },
  steps:[
   { title:'Set up',
     text:'Two guards up top, three across the bottom. Hands up, see the ball and your area. Talk!',
     moves:[],
     roles:{1:'Top left. Hands up, stay between the ball and the left wing.',2:'Top right. Hands up, stay between the ball and the right wing.',3:'Bottom left. Cover the left block and corner.',4:'Bottom right. Cover the right block and corner.',5:'Middle. Own the paint — nobody catches it at the rim.'} },
   { title:'Ball goes to the wing',
     text:'Ball is passed to the right wing. 2 closes out on the ball. 1 slides to the middle to cover the high post. 5 shades to the ball-side block.',
     moves:[
       {who:'A',act:'pass',to:'C',t:0,dur:0.5,derived:true},
       {who:'2',act:'closeout',path:[[365,268]],t:0.05,dur:0.5,derived:true},
       {who:'1',act:'slide',path:[[245,262]],t:0.05,dur:0.75,derived:true},
       {who:'5',act:'slide',path:[[295,378]],t:0.05,dur:0.55,derived:true},
       {who:'3',act:'slide',path:[[200,385]],t:0.05,dur:0.6,derived:true}
     ],
     roles:{1:'Slide to the middle — take away the high post.',2:'Close out on the ball, high hands. No easy shot.',3:'Slide toward the middle. You’re help now.',4:'Hold the block. Don’t go to the corner yet.',5:'Shade to the ball-side block and bump the post player.'} },
   { title:'Ball goes to the corner',
     text:'Ball goes to the corner. 4 closes out to the corner. 5 covers the ball-side block. 2 drops to the elbow, 1 stays in the middle.',
     moves:[
       {who:'C',act:'pass',to:'E',t:0,dur:0.5,derived:true},
       {who:'4',act:'closeout',path:[[420,415]],t:0.05,dur:0.65,derived:true},
       {who:'5',act:'slide',path:[[325,392]],t:0.05,dur:0.5,derived:true},
       {who:'2',act:'slide',path:[[315,300]],t:0.05,dur:0.75,derived:true},
       {who:'3',act:'slide',path:[[235,385]],t:0.05,dur:0.5,derived:true}
     ],
     roles:{1:'Stay in the middle of the key, hands up.',2:'Drop to the elbow and take away the pass back to the wing.',3:'Slide to the middle of the lane — protect the rim.',4:'Close out to the corner. Force a tough shot.',5:'Cover the ball-side block. Nothing inside.'} },
   { title:'Back out to the wing',
     text:'The ball comes back out to the wing. Move on the pass: 2 closes out again, 4 drops back to the block, 5 and 3 slide back toward their spots.',
     moves:[
       {who:'E',act:'pass',to:'C',t:0,dur:0.5,derived:true},
       {who:'2',act:'closeout',path:[[365,268]],t:0.05,dur:0.5,derived:true},
       {who:'4',act:'slide',path:[[350,385]],t:0.05,dur:0.95,derived:true},
       {who:'5',act:'slide',path:[[295,378]],t:0.05,dur:0.5,derived:true},
       {who:'3',act:'slide',path:[[200,385]],t:0.05,dur:0.5,derived:true}
     ],
     roles:{1:'Hold the middle. Still take away the high post.',2:'Close out to the wing again, high hands.',3:'Slide back out a step. You’re still help.',4:'Leave the corner and get back to your block.',5:'Slide back off the block toward the middle.'} },
   { title:'Reverse to the top',
     text:'The ball goes back to the top. Everybody slides back to their spots. Match the ball, not the players.',
     moves:[
       {who:'C',act:'pass',to:'A',t:0,dur:0.5,derived:true},
       {who:'1',act:'slide',path:[[190,240]],t:0.05,dur:0.75,derived:true},
       {who:'2',act:'slide',path:[[310,240]],t:0.05,dur:0.75,derived:true},
       {who:'3',act:'slide',path:[[150,385]],t:0.05,dur:0.6,derived:true},
       {who:'5',act:'slide',path:[[250,375]],t:0.05,dur:0.55,derived:true}
     ],
     roles:{1:'Slide back to the top left.',2:'Slide back to the top right.',3:'Slide back to the bottom left.',4:'You’re already home. Hands up.',5:'Back to the middle.'} },
   { title:'Ball goes to the other wing',
     text:'Now the other side. Ball is passed to the left wing. 1 closes out on the ball. 2 slides to the middle to cover the high post. 5 shades to the ball-side block.',
     moves:[
       {who:'A',act:'pass',to:'B',t:0,dur:0.5,derived:true},
       {who:'1',act:'closeout',path:[[135,268]],t:0.05,dur:0.5,derived:true},
       {who:'2',act:'slide',path:[[255,262]],t:0.05,dur:0.75,derived:true},
       {who:'5',act:'slide',path:[[205,378]],t:0.05,dur:0.55,derived:true},
       {who:'4',act:'slide',path:[[300,385]],t:0.05,dur:0.6,derived:true}
     ],
     roles:{1:'Close out on the ball, high hands. No easy shot.',2:'Slide to the middle — take away the high post.',3:'Hold the block. Don’t go to the corner yet.',4:'Slide toward the middle. You’re help now.',5:'Shade to the ball-side block and bump the post player.'} },
   { title:'Ball goes to the other corner',
     text:'Ball goes to the left corner. 3 closes out to the corner. 5 covers the ball-side block. 1 drops to the elbow, 2 stays in the middle.',
     moves:[
       {who:'B',act:'pass',to:'D',t:0,dur:0.5,derived:true},
       {who:'3',act:'closeout',path:[[80,415]],t:0.05,dur:0.65,derived:true},
       {who:'5',act:'slide',path:[[175,392]],t:0.05,dur:0.5,derived:true},
       {who:'1',act:'slide',path:[[185,300]],t:0.05,dur:0.75,derived:true},
       {who:'4',act:'slide',path:[[265,385]],t:0.05,dur:0.5,derived:true}
     ],
     roles:{1:'Drop to the elbow and take away the pass back to the wing.',2:'Stay in the middle of the key, hands up.',3:'Close out to the corner. Force a tough shot.',4:'Slide to the middle of the lane — protect the rim.',5:'Cover the ball-side block. Nothing inside.'} },
  ]},
{ id:'dawgs', name:'Dawgs', type:'defense', cat:'Press', court:'full', defense:true, ball:'A',
  players:{ 1:{team:'def',at:[875,250]}, 2:{team:'def',at:[800,150]}, 3:{team:'def',at:[800,350]}, 4:{team:'def',at:[660,250]}, 5:{team:'def',at:[420,250]}, A:{team:'off',at:[962,250]}, B:{team:'off',at:[830,150]}, C:{team:'off',at:[830,350]}, D:{team:'off',at:[600,250]}, E:{team:'off',at:[380,250]} },
  steps:[
   { title:'Set up (1-2-2)',
     text:'Before the inbound: 1 pressures the inbounder. 2 and 3 face-guard the receivers. 4 sits over the top for any lob. 5 protects deep.',
     moves:[],
     roles:{1:'Pressure the inbounder — hands up, make the pass hard.',2:'Face-guard your receiver. Don’t let him catch it easy.',3:'Face-guard your receiver. Don’t let him catch it easy.',4:'Sit over the top — steal any lob pass.',5:'You’re the last line. Protect deep.'} },
   { title:'Force it to the sideline',
     text:'Once it’s in, keep everything in front of you and force the ball to the sideline.',
     moves:[
       {who:'A',act:'pass',to:'B',t:0,dur:0.75,derived:true},
       {who:'B',act:'dribble',path:[[700,110]],t:0.75,dur:1.25,derived:true},
       {who:'2',act:'slide',path:[[720,140]],t:0.15,dur:1,derived:true},
       {who:'1',act:'cut',path:[[760,190]],t:0.15,dur:0.85,derived:true},
       {who:'4',act:'slide',path:[[620,150]],t:0.15,dur:1.35,derived:true},
       {who:'3',act:'slide',path:[[700,300]],t:0.15,dur:1.4,derived:true},
       {who:'5',act:'slide',path:[[450,240]],t:0.15,dur:0.5,derived:true}
     ],
     roles:{1:'Sprint back and cut off the middle.',2:'Stay in front. Push him toward the sideline.',3:'Drop to the middle — take away the reversal pass.',4:'Slide over the top on the ball side.',5:'Stay deep. Nobody gets behind you.'} },
   { title:'Sic ’Em (trap)',
     text:'On “Sic ’Em,” trap hard at the sideline near half court. 4 takes the middle pass, 3 the reversal, 5 protects the deep ball.',
     moves:[
       {who:'B',act:'dribble',path:[[520,100]],t:0,dur:1.65,derived:true},
       {who:'2',act:'cut',path:[[545,125]],t:0.15,dur:1.15,derived:true},
       {who:'1',act:'cut',path:[[500,145]],t:0.15,dur:1.75,derived:true},
       {who:'4',act:'slide',path:[[540,250]],t:0.15,dur:1.6,derived:true},
       {who:'3',act:'slide',path:[[650,320]],t:0.15,dur:0.65,derived:true},
       {who:'5',act:'slide',path:[[380,220]],t:0.15,dur:0.9,derived:true}
     ],
     roles:{1:'Trap! Come hard with 2 — no gaps.',2:'Trap! Stay in front, hands high.',3:'Cover the pass back toward the middle.',4:'Take away the middle pass.',5:'Protect the deep pass. Read the long ball.'} },
   { title:'Pull back to man',
     text:'If they break it, sprint back and pick up your man. Back to man-to-man.',
     moves:[
       {who:'B',act:'pass',to:'D',t:0,dur:0.45,derived:true},
       {who:'1',act:'cut',path:[[300,260]],t:0.15,dur:1.55,derived:true},
       {who:'2',act:'cut',path:[[330,130]],t:0.15,dur:1.45,derived:true},
       {who:'3',act:'cut',path:[[330,370]],t:0.15,dur:2.15,derived:true},
       {who:'4',act:'cut',path:[[250,200]],t:0.15,dur:1.95,derived:true},
       {who:'5',act:'cut',path:[[180,250]],t:0.15,dur:1.35,derived:true}
     ],
     roles:{1:'Sprint back and find your man.',2:'Sprint back and find your man.',3:'Sprint back and find your man.',4:'Sprint back and find your man.',5:'Sprint back and protect the rim.'} },
  ]},
];
