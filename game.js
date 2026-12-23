// Sir Clonk: The Lunch Road. A small belt-scrolling brawler.
// x runs along the road, y is depth: every actor can walk anywhere between TOP and BOTTOM.
{
const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d'),VH=720,WORLD=22600,ARENA=26800,TOP=205,BOTTOM=690,INK='#2a2142';
let VW=1280,NOTCH=0,tone=-1;
const F=ART.frame,img={},imgP={},names=['clonk','clonk_lance','clonk_mace','grubnik','blorp','bonyparte','baron','gristle','digby','honk','snail','splinter','props','ground','ground_night','ground_cave','spells','king_art','king_red','bark_art','bark_red','wobble_art','wobble_red','rocky','fizz','frank','ground_castle','cake_art','ground_arena','bull','clank','bomb','hydra','mud'],
 COLORS=['grubnik_red','grubnik_blue','grubnik_gold','blorp_blue','blorp_pink','blorp_orange','blorp_purple','bonyparte_red','bonyparte_green','bonyparte_purple','baron_grey','baron_white','baron_plum','gristle_teal','gristle_plum','digby_blue','digby_sand','honk_grey','honk_black','snail_rose','snail_mint','rocky_white','rocky_mint','fizz_lime','fizz_cola','frank_hot','frank_veggie','bull_night','bull_berry','clank_gold','clank_rust','bomb_cherry','bomb_party','hydra_sea','hydra_dusk','mud_moss','mud_clay']; // same moves, other colours: enemy-colors.json
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a);

// ---- sound: see sound.js ----
const sfx=SND.sfx;

// ---- stage layout: [prop, x, y]; solid ones block the way ----
const SOLID={oak:[34,14],apple:[30,13],pine:[26,12],grumpy:[40,14],stump:[44,16],bush:[58,17],boulder:[54,18],mossy:[48,16],stack:[40,14],sleepy:[56,18],deadtree:[34,14],grave:[42,14],lamp:[14,9],glowshroom:[40,13],stalag:[44,15],crystal:[54,16],crystalb:[44,14],cart:[54,17],feast:[122,17],feast2:[122,17],tower:[54,15],cookies:[56,15],fountain:[58,16],cane:[18,10],ginger:[44,13],donuts:[58,15],cupcake:[42,14],jelly:[54,14],sundae:[30,12],burger:[54,15],cheese:[58,15],throne:[80,18]};
const SCENERY=[['oak',150,255],['bush',420,232],['flowers',610,262],['boulder',760,640],['tall',300,668],['apple',985,240],['mushrooms',1130,662],['pine',1330,262],['stump',1560,245],['tuft',1480,650],['sleepy',1730,640],['reeds',1880,240],['oak',2080,250],['flowers',2210,668],['grumpy',2420,262],['mossy',2600,648],['bush',2760,236],['tall',2900,660],['pine',3060,250],['stack',3240,250],['pebbles',3330,430],['apple',3480,262],['mushrooms',3600,650],['boulder',3750,245],['tuft',3860,664],['oak',4060,245],['flowers',4180,255],['bush',4300,650],['pine',4480,240],['pine',4680,262],['tall',4600,660],['pebbles',520,470],['pebbles',2300,480]];
// Four stages on one long strip; he walks off the end of one and a curtain drops before the next.
// dark: how the light falls there; near: what slides past along the bottom edge [prop, size, how far below the edge]
const STAGES=[{x:0,end:5400,name:'The Lunch Road',ground:'ground',near:[['bush',1.7,74],['tall',1.7,82],['tall',1.7,82]]},
 {x:5400,end:10900,name:'The Night Forest',ground:'ground_night',dark:'rgba(9,12,52,.56)',dots:'#fff2a0',near:[['bush',1.7,84],['tall',1.7,86],['glowshroom',1.6,70]]},
 {x:10900,end:16900,name:'The Cavern',ground:'ground_cave',dark:'rgba(14,5,30,.62)',dots:'#a8f3ff',near:[['stalag',1.5,150],['boulder',1.8,92],['crystalb',1.5,96]]},
 {x:16900,end:WORLD,name:'The Royal Banquet',ground:'ground_castle',party:true,near:[['cupcake',1.5,165],['jelly',1.5,92],['cookies',1.5,96]]},
 // the final stage has no list of fights: see 'the last stand' below
 {x:WORLD,end:ARENA,name:'The Last Stand',ground:'ground_arena',survival:true,near:[['stack',1.6,88],['tall',1.7,82],['boulder',1.7,92]]}];
const stage=()=>STAGES[S.stage],arena=w=>w.at<stage().end?Math.min(w.at,stage().end-VW-10):Infinity;
// a part of a stage with its own name and colour
const ZONES=[{x:0},{x:15560,name:'The King’s Kitchen',tint:'#e0703a40'},{x:16900},{x:WORLD,name:'The Last Stand'}];
// the rest of the scenery is filled in from each area's own set of plants and rocks (same every time)
const FILL=[{x:4700,end:5400,top:['oak','apple','bush'],low:['flowers','tall','tuft']},
 {x:5400,end:10900,top:['deadtree','pine','lamp','grumpy','grave','pine','deadtree','stump'],low:['glowshroom','grave','mushrooms','tall','mossy','glowshroom','tuft']},
 {x:10900,end:15500,top:['stalag','crystal','beam','stalag','crystalb','cart','beam','stack'],low:['crystalb','pebbles','boulder','glowshroom','crystal','stack']},
 {x:15500,end:16900,top:['beam','cart','stalag','beam'],low:['pebbles','crystalb','pebbles']},
 {x:16900,end:21230,gap:250,top:['feast','cane','tower','ginger','feast2','sundae','fountain','cane','cupcake'],low:['candies','cookies','crumbs','jelly','candies','burger','crumbs','donuts','candies','cheese']},
 {x:21230,end:WORLD,gap:215,top:['cane','tower','feast','cane','throne','feast2','cane'],low:['candies','crumbs']},
 {x:WORLD,end:ARENA,gap:560,top:['stack','lamp','boulder'],low:['pebbles','tuft','stack']}];
{let q=5;const R=()=>(q=q*16807%2147483647)/2147483647;for(const z of FILL){let n=0;
 for(let x=z.x+130;x<z.end-60;x+=(z.gap||170)+R()*(z.gap?70:110))SCENERY.push([z.top[n++%z.top.length],Math.round(x),Math.round(234+R()*28)]);
 for(let x=z.x+60;x<z.end-60;x+=230+R()*170)SCENERY.push([z.low[n++%z.low.length],Math.round(x),Math.round(642+R()*24)])}}
const G='grubnik',B='blorp',K='bonyparte',V='baron',W='gristle',U='digby',N='king',HK='honk',SN='snail',BK='bark',WB='wobble',RK='rocky',FZ='fizz',FK='frank',CK='cake',BH='bull',CC='clank',BO='bomb',HY='hydra',MD='mud',LAST=[BH,CC,BO,HY,MD],isLast=e=>LAST.includes(e.kind),big=e=>e.kind==N||e.kind==BK||e.kind==WB||e.kind==CK,HP={bull:7,clank:6,bomb:4,hydra:8,mud:8,king:60,cake:66,rocky:7,fizz:5,frank:5,wobble:36,bark:60,snail:6,honk:5,digby:6,gristle:6,grubnik:6,blorp:4,bonyparte:5,baron:4};
// [who, side he comes from, depth, colour]
const WAVES=[
 // stage 1: goblins, slimes and the goose
 {at:420,foes:[[G,1,420,'green']]},{at:950,foes:[[B,1,360,'green'],[B,-1,560,'blue']]},{at:1480,foes:[[HK,1,450,'white'],[G,-1,540,'green']]},{at:2010,foes:[[SN,1,450,'blue'],[B,-1,370,'blue']]},{at:2540,foes:[[G,1,330,'red'],[SN,-1,500,'rose'],[G,1,570,'green']]},{at:3070,foes:[[HK,1,340,'grey'],[B,-1,520,'pink'],[HK,1,590,'white']]},{at:3600,foes:[[G,1,330,'gold'],[HK,-1,460,'black'],[SN,1,540,'mint'],[G,-1,600,'red']]},
 {at:4110,foes:[[WB,1,440]]}, // Big Wobbleton falls out of nowhere
 // stage 2: the skeleton, the bat and the witch
 {at:5800,foes:[[K,1,450,'blue'],[V,-1,540,'brown']]},{at:6450,foes:[[V,1,400,'brown'],[V,-1,540,'grey'],[K,1,590,'blue']]},{at:7100,foes:[[W,1,450,'raspberry'],[K,-1,560,'green']]},{at:7750,foes:[[K,1,340,'green'],[V,-1,520,'white'],[V,1,590,'brown']]},{at:8350,foes:[[W,1,450,'teal'],[V,-1,360,'plum'],[K,1,580,'blue']]},{at:8950,foes:[[K,1,330,'red'],[W,1,560,'plum'],[V,-1,430,'grey']]},
 {at:9610,foes:[[BK,1,400]]}, // Old Grumbark, asleep by the road
 // stage 3: the bat, the mole and the skeleton, then King Nom
 {at:11350,foes:[[U,1,450,'brown'],[V,-1,360,'plum']]},{at:12100,foes:[[V,1,360,'plum'],[V,-1,540,'white'],[U,1,590,'sand']]},{at:12850,foes:[[MD,1,450,'mud'],[V,-1,360,'white']]},{at:13650,foes:[[U,1,380,'sand'],[V,-1,520,'brown'],[K,1,590,'green'],[MD,-1,430,'mud']]},{at:14450,foes:[[K,1,330,'red'],[MD,-1,450,'clay'],[V,1,560,'plum'],[V,-1,600,'white']]},{at:15610,foes:[[N,1,450]]},
 // stage 4: the banquet. Everybody here is made of lunch
 {at:17350,foes:[[RK,1,450,'milk']]},{at:18000,foes:[[FZ,1,400,'cherry'],[RK,-1,540,'milk']]},{at:18650,foes:[[FK,1,460,'classic'],[FK,-1,560,'veggie']]},{at:19300,foes:[[RK,1,350,'mint'],[FZ,-1,540,'lime'],[FZ,1,580,'cherry']]},{at:19950,foes:[[FK,1,340,'hot'],[FZ,1,560,'cola'],[FK,-1,450,'classic']]},{at:20600,foes:[[RK,1,340,'white'],[FK,-1,470,'veggie'],[FZ,1,590,'cherry'],[RK,-1,560,'milk']]},
 {at:21310,foes:[[CK,1,450]]}];
ART.actors.king={anims:KINGART.anims};ART.actors.bark={anims:BARKART.anims};ART.actors.wobble={anims:WOBART.anims};ART.actors.cake={anims:CAKEART.anims}; // King Nom has his own art file, with bigger drawings
// wheel: one of Splinter's four wheels; mimic: bites
const CHESTS=[[1000,520,'wheel'],[2380,400,'mimic'],[3150,500,'wheel'],[4000,430,'health'],[6250,540,'wheel'],[7050,400,'mimic'],[8500,520,'wheel'],[9500,430,'health'],[11800,520,'gems'],[12600,400,'mimic'],[14150,530,'health'],[15300,430,'health'],[17900,540,'gems'],[18950,400,'mimic'],[20350,540,'health'],[21130,430,'health']];
// Gold coins pay for magic. One button: it always casts the most expensive spell he can afford
const SPELLS=[{k:'thunder',cost:5},{k:'tornado',cost:10},{k:'ghosts',cost:15},{k:'fire',cost:20}];
const best=()=>SPELLS.findLastIndex(m=>S.coins>=m.cost);
// single coins lying on the road: x, y
const ROAD=[[760,330],[1950,580],[3080,360],[4950,560],[5750,600],[6900,330],[7800,560],[9150,560],[11200,350],[12450,570],[13500,340],[15050,520],[17180,340],[18420,580],[19700,340],[20950,570]];
const TRIES=3; // continues in a whole game; none in the last stand
const RIDE=15; // seconds in the saddle, in total
// special weapons: the chance that a chest holds one, how long it lasts and how much harder it hits
const ARMS={lance:"Jouster's lance!",mace:'Big mace!'},LUCK=.25,HOLD=30,MIGHT=1.5;
// the hero's colour is his weapon: drawActor then uses the sheet clonk_lance or clonk_mace
function arm(k){const h=S.hero;h.color=k;h.armT=HOLD;S.score+=200;sfx.wheel();stars(h.x,h.y-120);float(h.x,h.y-215,ARMS[k]);wield(k)}
function disarm(){const h=S.hero;if(!h.color)return;puff(h.x+h.dir*60,h.y-60,5);h.color=null;h.armT=0;if(LITE)for(const w in ARMS){img['clonk_'+w]?.close?.();delete img['clonk_'+w]}}
// phones unpack the drawings of a weapon only while it is in use
function wield(k){const n='clonk_'+k;if(LITE&&!img[n])unpack(n).then(()=>{for(const w in ARMS)if(w!=S.hero.color){img['clonk_'+w]?.close?.();delete img['clonk_'+w]}}).catch(()=>{})}
function treasure(c,p=LUCK,dy=62){if(Math.random()<p){const k=Math.random()<.5?'lance':'mace';drop('loot_'+k,c.x,c.y+dy);if(LITE)fetched('clonk_'+k).catch(()=>{})}}

let S; // the whole game state
const keys={},pad={x:0,y:0,run:false},joy={x:0,y:0,run:false,dash:false,dir:0,tap:0,tapDir:0,was:{},on:false};
const actor=(kind,x,y,o={})=>({kind,x,y,z:0,dir:1,anim:'idle',f:0,t:0,rate:1,vx:0,vy:0,vz:0,hp:3,hurt:0,flash:0,scale:1,...o});
function reset(){S={mode:'title',time:0,cam:0,shake:0,stop:0,score:0,combo:0,comboT:0,wave:0,lock:null,go:0,foes:[],loot:[],fx:[],floats:[],
 hero:actor('clonk',240,470,{hp:4,max:4}),
 horse:{gone:true},wheels:0,fuel:RIDE,tries:TRIES,coins:0,spell:null,marks:[],toms:[],soups:[],stage:0,curtain:null,eggs:[],teas:[],trail:[],roots:[],acorns:[],feast:[],high:0,deep:0,quakes:[],salad:null,zone:-1,banner:null,surv:null,warn:null,
 chests:CHESTS.map(([x,y,type])=>({x,y,type,state:'chest_closed',t:0}))};
 for(const [x,y] of ROAD){const l={k:'loot_coin',x,y,z:0,vz:0,vx:0,t:rnd(0,3)};block(l);S.loot.push(l)}}

const play=(a,n,rate=1)=>{if(a.anim==n&&a.kind!='x'){a.rate=rate;return}a.anim=n;a.f=0;a.t=0;a.rate=rate;a.done=false};
const restart=(a,n,rate=1)=>{a.anim='';play(a,n,rate)};
const sheetOf=a=>a.ride?'splinter':a.frog>0?'gristle':a.kind,animOf=a=>a.ride?(a.ram>.38?'joust':'ride'):a.frog>0?(a.hopping?'frog_hop':'frog_sit'):a.anim,info=a=>ART.actors[sheetOf(a)].anims[animOf(a)];
// step an animation; calls on(frame) for every frame entered
function tick(a,dt,on){const m=info(a);if(a.f>=m.ms.length)a.f=0;a.t+=dt*1000*a.rate;while(a.t>=m.ms[a.f]){a.t-=m.ms[a.f];if(a.f<m.ms.length-1)a.f++;else if(m.loop)a.f=0;else{a.done=true;a.t=0;return}on&&on(a.f)}}
function block(a){ // keep feet inside the screen and out of trees and rocks
 for(const [k,x,y] of SCENERY){const r=SOLID[k];if(!r)continue;const rx=r[0]+24,ry=r[1]+9,dx=(a.x-x)/rx,dy=(a.y-y)/ry,d=Math.hypot(dx,dy);if(d<1){const n=d||.01;a.x=x+dx/n*rx;a.y=y+(d?dy/n:1)*ry}}
 for(const c of S.chests){const dx=(a.x-c.x)/82,dy=(a.y-c.y)/27,d=Math.hypot(dx,dy);if(d<1&&d>0){a.x=c.x+dx/d*82;a.y=c.y+dy/d*27}}
 a.y=clamp(a.y,TOP,BOTTOM)}
const puff=(x,y,n=5)=>{for(let i=0;i<n;i++)S.fx.push({x,y,vx:rnd(-90,90),vy:rnd(-60,10),r:rnd(5,12),t:0,life:rnd(.25,.5),c:'#fff'})};
const stars=(x,y)=>{S.fx.push({x,y,r:34,t:0,life:.16,star:1})};
const float=(x,y,s)=>S.floats.push({x,y,s,t:0});
const drop=(k,x,y)=>S.loot.push({k,x,y:clamp(y,TOP+10,BOTTOM),z:60,vz:210,vx:rnd(-60,60),t:0});
const coins=(n,x,y)=>{for(let i=0;i<n;i++)drop('loot_coin',x+rnd(-45,45),y+rnd(-18,18))};

// he can't be hurt while curled up; slipping through an attack earns a small bonus
const rolling=h=>h.anim=='roll'&&!h.ride&&h.f<7;
// nothing hits him in the middle of a roll, for about a quarter of a second, and only one hit is dodged that way (h.safe: until when that same hit stays harmless)
const evading=h=>rolling(h)&&(h.dodged?S.time<h.safe:h.f>=1&&h.f<=5);
function dodge(h){if(h.dodged)return;h.dodged=true;h.safe=S.time+.15;S.score+=25;float(h.x,h.y-190,'Dodged!');sfx.dodge()}
const say=(s,t=2.6)=>{S.banner={s,t}};
// he steps down and Splinter waits; the clock only runs while he is in the saddle
function dismount(){const h=S.hero;h.ride=false;h.busy=false;h.ram=0;S.horse=actor('splinter',h.x,h.y,{dir:h.dir,anim:'roll',armed:false})}
function summon(){S.horse=actor('splinter',S.cam-160,S.hero.y,{anim:'roll',come:true});say('Splinter is back!',3.2);sfx.horse()}
function horseStep(dt){const o=S.horse,h=S.hero;if(o.gone)return;
 if(o.anim=='lose_wheel'){tick(o,dt);if(o.done&&(o.rest=(o.rest||0)+dt)>1.2){o.gone=true;puff(o.x,o.y-30,12)}return}
 const dx=h.x-o.x,dy=h.y-o.y,ax=Math.abs(dx);if(ax>75||Math.abs(dy)>45)o.armed=true;
 if(ax>480)o.follow=true;
 if(o.come||o.follow){if(ax<190){if(o.come)restart(o,'wheelie');o.come=o.follow=false}else{o.dir=dx<0?-1:1;o.x+=o.dir*(o.come?520:400)*dt;o.y+=clamp(dy,-1,1)*Math.min(120*dt,Math.abs(dy));play(o,'roll');tick(o,dt)}}
 else if(o.anim=='wheelie'){tick(o,dt);if(o.done)play(o,'roll')}else{o.f=0;o.t=0}
 if(o.armed&&!o.come&&!h.ride&&!h.busy&&S.mode=='play'&&ax<48&&Math.abs(dy)<24){o.gone=true;Object.assign(h,{ride:true,frog:0,hopping:false,ram:0,f:0,t:0,rate:1,anim:'idle',x:o.x,y:o.y});float(h.x,h.y-250,'Giddy up!');sfx.neigh()}}
function hurtHero(d,from){const h=S.hero;if(S.mode!='play'||h.ride||h.eaten>0||S.spell||!S.surv&&S.foes.some(k=>(k.kind==N||k.kind==CK)&&k.dead))return; // nothing hurts him once the king is beaten, on the horse, or while his magic is working
 if(h.hurt>0)return;if(evading(h)){dodge(h);return}if(h.frog>0)unfrog();h.hp--; // four hits and he is down, whoever hits him; only food brings health back
 h.hurt=1.3;h.vx=(h.x<from?-1:1)*230;S.shake=.2;S.stop=.05;stars(h.x,h.y-110);sfx.hurt();rumble(.8,220);
 h.dir=h.x<from?1:-1;h.busy=true;h.queue=false;S.combo=0;restart(h,'hit',1.2);
 if(h.hp<=0){h.hp=0;S.mode='over';restart(h,'sleep');sfx.lose();if(S.surv){survOver();return}setTimeout(()=>S.mode=='over'&&(S.tries>0?panel('Nap time!','Sir Clonk needs a lie-down. Score '+S.score+'. Continue from this fight with a new score. '+(S.tries==1?'This is your last continue!':'You have '+S.tries+' continues left.'),'Continue'):panel('Game over','No continues left. Sir Clonk will have to order in. Score '+S.score+'.','Back to menu')),1300)}}
// a: the move that landed (none for the horse's charge)
function hurtFoe(e,d,dir,a){if(e.kind==N)return hurtKing(e,d,dir,a);if(e.kind==BK)return hurtBark(e,d,dir,a);if(e.kind==WB)return hurtWobble(e,d,dir,a);if(e.kind==CK)return hurtCake(e,d,dir,a);if(e.fly&&!a?.magic)return;if(e.dead||e.heap||e.splitting||(!a&&e.flash>0))return;
 if(e.kind==U){if(e.under){if(!a||!a.magic){if(a&&S.deep<3&&!(e.tip>S.time)){S.deep++;e.tip=S.time+3;float(e.x,e.y-110,'Too deep! Wait until he pops up!')}return}e.under=false} // magic digs him up
  else if((e.anim=='stuck'||e.anim=='bonk')&&e.hp>d&&a&&!a.magic&&!a.heavy&&!a.round){e.hp-=d;e.flash=.22;S.stop=.05;S.combo++;S.comboT=1.6;S.score+=60;stars(e.x,e.y-120);float(e.x,e.y-245,'Whack!');sfx.pot();restart(e,'bonk');return}}
 let tip=false;if(e.kind==W){const low=e.anim=='tip'||e.anim=='flat',hid=e.anim=='duck'||e.anim=='hidden';tip=low||!!a&&!a.magic&&(a.heavy||hid&&(e.clonks=(e.clonks||0)+1)>2);
  if(hid&&!tip&&a&&!a.magic){e.flash=.12;e.vx=dir*70;S.stop=.04;stars(e.x,e.y-110);float(e.x+rnd(-30,30),e.y-250,['Clonk!','Clonk!!'][e.clonks-1]||'Clonk!');sfx.bonk();rumble(.3,70);return}
  if(low){d*=2;e.low=true}else e.low=false}
 // Major Slowpour: the teapot takes the blow, unless it is his head that gets hit. A strong hit, or batting him while he spins, turns him over
 else if(e.kind==SN){const low=e.anim=='tip'||e.anim=='flat',mag=!a||a.magic,shell=e.anim=='duck'||(e.anim=='pour'?dir!=e.dir:dir==e.dir);tip=low||!mag&&(a.heavy||e.anim=='spin'||shell&&(e.clonks=(e.clonks||0)+1)>2);
  if(shell&&!tip&&!mag){e.flash=.12;e.vx=dir*50;S.stop=.04;stars(e.x,e.y-110);float(e.x+rnd(-30,30),e.y-220,e.clonks>1?'Clink!!':'Clink!');sfx.bonk();rumble(.3,70);return}
  if(tip)e.clonks=0;if(low){d*=2;e.low=true}else e.low=false}
 else if(e.kind==RK&&(e.anim=='guard'||e.anim=='block')&&a&&!a.heavy&&!a.magic){e.flash=.1;e.vx=dir*50;S.stop=.04;stars(e.x,e.y-100);float(e.x+rnd(-30,30),e.y-240,'Thunk!');sfx.bonk();rumble(.3,70);restart(e,'block');return}
 else if(e.kind==CC&&['guard','block','spin','draw'].includes(e.anim)&&a&&!a.heavy&&!a.magic){e.flash=.1;S.stop=.04;stars(e.x,e.y-100);float(e.x+rnd(-30,30),e.y-240,'Clang!');sfx.bonk();rumble(.3,70);if(e.anim=='guard'||e.anim=='block'){e.vx=dir*50;restart(e,'block')}return}
 else if(e.kind==MD&&(['sink','lurk'].includes(e.anim)||e.anim=='rise'&&e.f<3)&&!a?.magic){if(a&&!(e.tip>S.time)){e.tip=S.time+2;float(e.x,e.y-110,'Only a puddle!');sfx.splat();puff(e.x,e.y,3)}return} // nothing to hit while he is flat
 else if(isLast(e)){e.low=['crisp','dried','trip','stuck','collapse','pieces','dud','tie','knot'].includes(e.anim);if(e.low)d*=2}
 else if(e.kind==RK||e.kind==FZ||e.kind==FK){e.low=['crumble','pile','flat','knot'].includes(e.anim);if(e.low)d*=2}
 if(e.loaf){e.loaf=false;drop('sandwich',e.x,e.y+14);float(e.x,e.y-280,'She dropped it!')}if(e.skull){puff(e.skull.x,e.skull.y-110,6);e.skull=null}e.hp-=d;if(e.kind==V){e.fell=e.z>30;e.down=true;e.plan=null}e.flash=.22;e.vx=dir*(a?.push||(e.hp>0?230:330));if(a?.lift)e.vz=a.lift;S.shake=a?.heavy?.2:.1;if(!a?.magic)S.stop=a?.heavy?.09:.045;
 S.combo++;S.comboT=1.6;S.score+=(S.combo-1)*10;if(a?.heavy)float(e.x,e.y-190,'Clonk!');stars(e.x,e.y-(e.kind=='blorp'?55*e.scale:105)-(e.kind==V?e.z:0));e.kind=='blorp'?sfx.squish():e.kind==K?sfx.bones():e.kind==V?sfx.squeak():e.kind==HK?sfx.quack():sfx.pot();if(a?.heavy)sfx.heavy();S.score+=50;e.busy=true;e.cool=rnd(.5,1.1);e.struck=true;
 if(e.hp<=0&&e.fist){e.fist.gone=true;e.fist=null}
 if(e.hp>0&&isLast(e))lastHit(e,dir,a);
 else if(e.hp>0&&(e.kind==RK||e.kind==FZ||e.kind==FK))feastHit(e,dir,a);
 else if(e.hp>0&&tip){if(e.low){if(e.anim=='tip'){e.anim='flat';e.f=e.t=0;e.hold=2.2}}else{e.dir=-dir;restart(e,'tip');e.vx=dir*Math.max(620,Math.abs(e.vx));float(e.x,e.y-240,e.kind==SN?'Tipped over!':'Spilled!')}}
 else if(e.hp>0){e.dir=-dir;restart(e,'hit',1.3)}
 else if(e.kind=='blorp'&&e.scale==1&&!a?.final){e.dir=1;e.splitting=true;restart(e,'split',1.2);sfx.split()}
 else if(e.kind==K&&!e.rebuilt&&!a?.final){e.hp=0;e.dir=-dir;e.rebuilt=e.heap=true;restart(e,'collapse');sfx.collapse();S.score+=100} // falls apart, then gets up once more
 else{e.dead=true;e.bite=null;e.fly=false;e.dir=-dir;restart(e,'defeated',1.1);e.kind=='blorp'?sfx.popped():e.kind==K?sfx.collapse():e.kind==V?sfx.squeak():e.kind==HK?sfx.honk():sfx.beaten();S.score+=200;if(e.kind==K||Math.random()<(e.kind=='blorp'?.3:.6))coins(1,e.x,e.y+14);if(e.kind!='blorp')drop(Math.random()<(S.surv?.16:.5)?'loot_drumstick':'loot_gem',e.x,e.y+14)}}
function openChest(c){if(c.state!='chest_closed')return;c.state='chest_rattle';sfx.rattle();c.t=.35;c.opening=true}
// his moves. hit: frame where the sword lands, free: frame from which the next move may start,
// d: damage, reach, push: how far foes fly back, lift: how high they pop up, step: his own lunge
const MOVES={slash:{hit:1,free:2,rate:1,d:1,reach:215,push:120,step:170,next:'uppercut'},
 uppercut:{hit:1,free:2,rate:1,d:1,reach:215,push:120,lift:330,step:190,next:'attack'},
 attack:{hit:5,free:8,rate:2,d:2,reach:225,push:1150,step:150,heavy:1},
 spin:{hit:1,free:5,rate:.9,d:2,reach:200,push:460,lift:240,step:0,round:1}};
const RAM={push:900,lift:300,heavy:1};
function strike(h,name,ix){const a=MOVES[name];h.busy=true;h.queue=false;h.last=name;h.link=0;if(Math.abs(ix)>.1)h.dir=ix<0?-1:1;restart(h,name,a.rate);h.vx=h.dir*a.step;a.heavy?sfx.smash():a.round?sfx.spin():sfx.swing()}
function hitChest(c,d){if(c.state=='chest_mimic'){c.hp-=d;S.shake=.12;stars(c.x,c.y-60);sfx.wood();if(c.hp<=0){c.state='chest_empty';S.score+=300;float(c.x,c.y-110,'+300');drop('loot_gem',c.x-60,c.y+45);drop('loot_potion',c.x+60,c.y+45);coins(2,c.x,c.y+50);treasure(c);sfx.chest()}}else openChest(c)}
const might=()=>S.hero.color?MIGHT:1;
function swing(h){const a=MOVES[h.anim]; // the sword lands: everything in reach at about the same depth is hit
 const near=(x,y,r)=>{const dx=(x-h.x)*h.dir;return dx>(a.round?-r:-30)&&dx<r&&Math.abs(y-h.y)<(a.round?60:46)};
 // the Baron flies above the sword: only the uppercut and the spin get that high
 for(const e of S.foes)if(!e.dead&&(big(e)?Math.abs(e.y-h.y)<70&&(a.round?Math.abs(e.x-h.x)<270:(e.x-h.x)*h.dir>-75&&(e.x-h.x)*h.dir<a.reach+75):near(e.x,e.y,a.reach))){if(e.kind==V&&e.z>75&&h.anim!='uppercut'&&!a.round){if(S.high<3&&!(e.high>S.time)){S.high++;e.high=S.time+3;float(e.x,e.y-e.z-130,'Too high! Hit twice!')}continue}hurtFoe(e,a.d*might(),a.round?(e.x<h.x?-1:1):h.dir,a);rumble(a.heavy?.7:.3,a.heavy?160:80)}
 for(const e of S.foes){const k=e.skull;if(k&&!k.sent&&near(k.x,k.y,a.reach)){k.sent=k.back=true;S.score+=150;S.stop=.07;stars(k.x,k.y-110);float(k.x,k.y-190,'Return to sender!');sfx.bonk();rumble(.5,120)}}
 if(S.salad&&!S.salad.sent&&S.salad.z<90&&near(S.salad.x,S.salad.y,a.reach)){S.salad.sent=true;S.score+=300;stars(S.salad.x,S.salad.y-40);float(S.salad.x,S.salad.y-90,'Eat your greens!');sfx.bonk();rumble(.6,140)}
 for(const t of S.toms)if(!t.sent&&t.z<190&&near(t.x,t.y,a.reach)){t.sent=true;S.score+=150;S.stop=.07;stars(t.x,t.y-t.z);float(t.x,t.y-t.z-60,'Return to sender!');sfx.bonk();rumble(.5,120)}
 for(const t of S.soups)if(!t.sent&&t.z<230&&near(t.x,t.y,a.reach)){t.sent=true;t.t=0;S.score+=150;S.stop=.07;stars(t.x,t.y-t.z);float(t.x,t.y-t.z-60,'Return to sender!');sfx.bonk();rumble(.5,120)}
 for(const t of S.eggs)if(!t.sent&&t.z<70&&near(t.x,t.y,a.reach)){t.sent=true;t.t=0;t.dir=h.dir;S.score+=150;S.stop=.05;stars(t.x,t.y-40);float(t.x,t.y-90,'Return to sender!');sfx.bonk();rumble(.5,120)}
 for(const t of S.acorns)if(!t.sent&&t.z<200&&near(t.x,t.y,a.reach)){t.sent=true;t.t=0;S.score+=150;S.stop=.05;stars(t.x,t.y-t.z);float(t.x,t.y-t.z-60,'Return to sender!');sfx.bonk();rumble(.5,120)}
 for(const t of S.feast)if(!t.sent&&['fist','helm','bubble','crown','ice','bomb','pie'].includes(t.k)&&t.z<200&&near(t.x,t.y,a.reach)){t.sent=t.back=true;t.st=S.time;S.score+=150;S.stop=.06;stars(t.x,t.y-t.z-20);float(t.x,t.y-t.z-80,'Return to sender!');sfx.bonk();rumble(.5,120)}
 for(const c of S.chests)if(near(c.x,c.y,210))hitChest(c,a.d*might());
 if(a.heavy){puff(h.x+h.dir*170,h.y,6);S.shake=Math.max(S.shake,.08)}}

function heroStep(dt){const h=S.hero;if(h.eaten>0){if(keys.hit||keys.roll){h.mash++;sfx.bloop()}keys.hit=keys.roll=false;h.vx=0;return}
 h.hurt=Math.max(0,h.hurt-dt);if(h.cast>0&&(h.cast-=dt)<=0&&h.anim=='victory'&&S.mode=='play'){h.busy=false;play(h,'idle')}
 let ix=(keys.right?1:0)-(keys.left?1:0)+pad.x+joy.x,iy=(keys.down?1:0)-(keys.up?1:0)+pad.y+joy.y;const m=Math.hypot(ix,iy);if(m>1){ix/=m;iy/=m}
 if(S.mode!='play'){ix=iy=0}
 const moving=Math.hypot(ix,iy)>.15,run=keys.run||S.dash||joy.run||joy.dash||pad.run;
 // dodge roll: goes where he is steering, or straight ahead; it can break off an attack but not a stagger
 if(h.vz||h.z>0){h.vz-=1500*dt;h.z+=h.vz*dt;if(h.z<=0){h.z=h.vz=0;puff(h.x,h.y,4);if(S.mode=='play')sfx.bonk()}}
 h.rest=Math.max(0,(h.rest||0)-dt);
 if(h.frog>0){if(S.mode=='play')frogStep(dt,ix,iy,moving);h.x+=h.vx*dt;h.vx*=Math.exp(-7*dt);block(h);h.x=clamp(h.x,S.cam+60,S.cam+VW-60);horseStep(dt);return}
 if(keys.roll&&S.mode=='play'&&!h.rest&&(h.ride||!h.busy||MOVES[h.anim])){
  if(h.ride)dismount();
  const n=Math.hypot(ix,iy);h.aim=moving?[ix/n,iy/n]:[h.dir,0];if(Math.abs(ix)>.1)h.dir=ix<0?-1:1;
  h.busy=true;h.queue=false;h.dodged=false;h.rest=.65;restart(h,'roll');sfx.roll();puff(h.x-h.dir*30,h.y,4)}
 keys.roll=false;
 if(h.ride){ // riding: bump into foes to hurt them, attack to charge
  h.ram=Math.max(0,(h.ram||0)-dt);if(keys.hit&&!h.ram&&S.mode=='play'){h.ram=.8;sfx.charge();puff(h.x-h.dir*80,h.y,5)}keys.hit=false;
  if(ix)h.dir=ix<0?-1:1;const charge=h.ram>.38,v=moving?430:0;h.x+=(charge?h.dir*820:ix*v)*dt;h.y+=iy*v*.62*dt;h.rate=charge?2:1;
  if(moving||charge){tick(h,dt,f=>{if(f%2==0)sfx.clop()});if(Math.random()<dt*(charge?25:9))puff(h.x-h.dir*80,h.y,1);
   for(const e of S.foes)if(!e.dead&&!(e.flash>0)&&Math.abs(e.x-h.x-h.dir*60)<(charge?105:75)+(big(e)?70:0)&&Math.abs(e.y-h.y)<(charge?48:36)+(big(e)?20:0)){hurtFoe(e,charge?3:2,h.dir,charge?RAM:null);rumble(.4,80)}
   if(charge)for(const c of S.chests)if((c.x-h.x)*h.dir>0&&Math.abs(c.x-h.x)<170&&Math.abs(c.y-h.y)<50&&!(c.bump>S.time)){c.bump=S.time+.3;hitChest(c,3)}}else h.f=0;
  if(S.mode=='play'){const was=Math.ceil(S.fuel);S.fuel=Math.max(0,S.fuel-dt);const now=Math.ceil(S.fuel);if(now<was&&now>0&&now<=5){float(h.x,h.y-250,now+'');sfx.tick()}
   if(!S.fuel){dismount();restart(S.horse,'lose_wheel');h.y=Math.min(BOTTOM,h.y+26);S.horse.x+=h.dir*70;h.x-=h.dir*70;h.vx=-h.dir*420;h.hurt=1.6;say('Out of wheels!');sfx.broken()}}}
 else{
  // the swing can be cut short once the sword has landed, so he stays quick
  // press again during a move to chain: slash, uppercut, big smash. Press during a roll to come up spinning
  h.link=Math.max(0,(h.link||0)-dt);const a=h.busy?MOVES[h.anim]:null;
  if(S.mode=='play'){
   if(keys.hit){if(a||h.anim=='roll'&&h.busy)h.queue=true;else if(!h.busy)strike(h,h.link&&MOVES[h.last].next||'slash',ix)}
   if(h.queue&&h.busy){if(a&&h.f>=a.free)strike(h,a.next||'slash',ix);else if(h.anim=='roll'&&h.f>=5)strike(h,'spin',ix)}
   else if(a&&h.f>=a.free&&moving){h.busy=false;h.link=.3}}
  keys.hit=false;
  if(!h.busy&&S.mode=='play'){if(moving){const v=run?330:190;h.x+=ix*v*dt;h.y+=iy*v*.72*dt;if(Math.abs(ix)>.1)h.dir=ix<0?-1:1;play(h,run?'run':'walk',run?1:1.6)}else play(h,'idle')}
  if(h.anim=='roll'){const v=h.f<7?620:140;h.x+=h.aim[0]*v*dt;h.y+=h.aim[1]*v*.72*dt;if(h.f>1&&h.f<7&&Math.random()<dt*22)puff(h.x-h.dir*45,h.y,1)}
  tick(h,dt,f=>{if((h.anim=='walk'||h.anim=='run')&&f%4==0)sfx.step();if(MOVES[h.anim]?.hit==f)swing(h)});
  if(h.done){if(MOVES[h.anim]&&h.busy)h.link=.3;h.busy=h.queue=false;if(S.mode=='play')play(h,'idle')}}
 h.x+=h.vx*dt;h.vx*=Math.exp(-7*dt);block(h);const mg=h.ride?125:60;h.x=clamp(h.x,S.cam+mg,S.cam+VW-mg);
 horseStep(dt)}

// how quickly enemies are ready for the next attack, and how many may attack at once, stage by stage
const ZEAL=[2.6,1.5,1.8,1.9,1],PAIRS=[2,2,2,2,1];
const BUSY=new Set(['attack','belly_flop','club','throw','headless','swipe','pop','hiss','charge','honk','lay','smack','drop','windup','dive','pour','duck','spin','toss','wait','stomp','duel','shake','launch','rocket','crouch','front','dash','paw','hook','tuck','roll','tick','bite','spit','draw','sink','lurk','rise','slam']);
// Bonyparte's head in flight: out, then back to him like a boomerang
function skullStep(e,dt){const k=e.skull,h=S.hero;k.t+=dt;k.spin+=k.dir*dt*(k.sent?22:13);
 if(!k.back){k.x+=k.dir*540*dt;if(k.t>.85||k.x<S.cam+30||k.x>S.cam+VW-30)k.back=true}
 else{const dx=e.x-k.x,dy=e.y-k.y,d=Math.hypot(dx,dy)||1,v=Math.min(d,(k.sent?1050:560)*dt);k.x+=dx/d*v;k.y+=dy/d*v;
  if(d<28){e.skull=null;e.anim='idle';if(k.sent)hurtFoe(e,2,k.dir,{push:300});else{restart(e,'catch');sfx.bonk()}return}}
 if(!k.sent&&!k.struck&&Math.abs(h.x-k.x)<52&&Math.abs(h.y-k.y)<30){k.struck=true;const hp=h.hp;hurtHero(1,k.x);if(h.hp<hp){k.back=true;sfx.bonk()}}}
// Baron Slurp: hovers out of reach, drops a tomato on him or dives at him. A dive that misses leaves him dizzy on the road
function batStep(e,dt,dx,dy,ax,ay,calm,free){const h=S.hero,go=(n,r=1)=>{e.busy=true;restart(e,n,r)};
 if(e.whirl){tick(e,dt);return}
 if(!e.down&&e.anim!='dive'){const z=Math.min(190,Math.max(80,e.y-130))+Math.sin(S.time*3+(e.lane||0))*7;e.z+=clamp(z-e.z,-260*dt,320*dt)}
 if(e.busy){
  tick(e,dt,f=>{if(e.anim=='drop'&&f==2){S.toms.push({x:e.x,y:e.y,z:e.z-10,vz:230,t:0,from:e});sfx.throw()}
   if(e.anim=='slurp'&&f>1&&f<12&&f%2)sfx.slurp();if(e.anim=='recover'&&f==2){e.down=false;sfx.flap()}});
  if(e.anim=='windup'){e.dir=dx<0?-1:1;e.y+=clamp(dy,-90*dt,90*dt)}
  if(e.anim=='dive'){e.x+=e.dir*640*dt;e.z=Math.max(24,e.z-360*dt);e.run+=640*dt;
   if(!e.struck&&e.z<100&&Math.abs(h.x-e.x-e.dir*30)<58&&Math.abs(h.y-e.y)<32){const hp=h.hp;hurtHero(1,e.x);if(h.hp<hp){e.struck=true;e.busy=false;play(e,'idle');sfx.cackle();return}}
   if(e.run>640||(e.x-S.cam-(e.dir>0?VW-80:80))*e.dir>0){e.z=0;e.vz=0;e.down=true;go('crash');S.shake=.12;puff(e.x,e.y,8);sfx.bonk();float(e.x,e.y-190,'Bonk!')}}
  if(e.done&&(!e.down||e.z<=0)){const n=e.anim;e.busy=false;
   if(n=='windup'){go('dive');e.struck=false;e.run=0;sfx.dive()}
   else if(n=='hit'&&e.fell){e.fell=false;go('crash');sfx.splat()}
   else if(n=='slurp'){e.hp=Math.min(e.max,e.hp+2);float(e.x,e.y-220,'Refreshing!');go('recover')}
   else if(n=='hit'||n=='crash')go('recover');
   else{e.down=false;play(e,'idle')}}
  return}
 if(calm){play(e,'idle');tick(e,dt);return}
 e.dir=dx<0?-1:1;
 if(!e.plan){e.plan=e.hp<=2&&!e.drank&&Math.random()<.6?'slurp':Math.random()<.55?'tomato':'dive'}
 const side=h.x-S.cam>VW/2?-1:1,off=e.plan=='tomato'?0:e.plan=='dive'?side*340:side*470,mx=clamp(h.x+off,S.cam+90,S.cam+VW-90)-e.x,my=dy,d=Math.hypot(mx,my),v=Math.min(d,(e.cool>.3&&e.plan=='tomato'?110:230)*dt);
 if(d>1){e.x+=mx/d*v;e.y+=my/d*v}
 play(e,e.plan=='tomato'?'bring':'idle');tick(e,dt,f=>{if(f==3)sfx.flap()});
 if(e.cool<=0&&d<34){
  if(e.plan=='slurp'){e.drank=e.down=true;e.plan=null;e.cool=1;go('slurp')}
  else if(free&&!S.spell){go(e.plan=='tomato'?'drop':'windup');sfx.cackle();e.plan=null;e.cool=rnd(1.3,2.2)}}}
// tomatoes in the air. A good hit sends one straight back
function tomStep(dt){const h=S.hero;for(const t of S.toms){t.t+=dt;const e=t.from;
  if(t.sent){const dx=e.x-t.x,dy=e.y-t.y,dz=e.z+60-t.z,d=Math.hypot(dx,dy,dz)||1,v=Math.min(d,1000*dt);t.x+=dx/d*v;t.y+=dy/d*v;t.z+=dz/d*v;if(d<45||t.t>4){t.gone=true;sfx.splat();if(!e.dead)hurtFoe(e,1,dx<0?-1:1,{push:260,lift:120})}continue}
  t.vz-=900*dt;t.z+=t.vz*dt;const under=Math.abs(h.x-t.x)<54&&Math.abs(h.y-t.y)<30;
  if(t.z<=0||(under&&t.vz<0&&t.z<105&&!h.ride)){t.gone=true;sfx.splat();if(under)hurtHero(1,t.x-h.dir);
   S.marks.push({x:t.x,y:t.y,r:40,t:0,n:0,tom:true});for(let i=0;i<6;i++)S.fx.push({x:t.x,y:t.y-t.z,vx:rnd(-150,150),vy:rnd(-140,10),r:rnd(5,10),t:0,life:rnd(.25,.45),c:'#f2503b'})}}
 S.toms=S.toms.filter(t=>!t.gone)}
// Granny Gristle: throws soup from far away, hits with the ladle up close, hides in her pot.
// While she hides the sword only goes clonk; the third clonk, or any heavy blow, tips the pot over
function witchStep(e,dt,dx,dy,ax,ay,calm,free){const h=S.hero,go=(n,r=1)=>{e.busy=true;e.struck=false;restart(e,n,r)};
 if(e.whirl){tick(e,dt);return}
 if(e.busy){
  tick(e,dt,f=>{
   if(e.anim=='throw'&&f==4){const T=.72,x=e.x+e.dir*120;S.soups.push({x,y:e.y+3,z:150,vx:clamp((h.x+(h.mx||0)*.45-x)/T,-900,900),vy:clamp((h.y+(h.my||0)*.45-e.y)/T,-260,260),vz:(1500*T*T/2-150+60)/T,t:0,from:e,color:e.color});sfx.bloop()}
   if(e.anim=='smack'&&f==3){sfx.bonk();puff(e.x+e.dir*165,e.y,3);const fx=(h.x-e.x)*e.dir;if(fx>-25&&fx<200&&ay<38)hurtHero(1,e.x)}
   if(e.anim=='tip'&&f==2){S.shake=.14;puff(e.x,e.y,7);sfx.splat()}
   if(e.anim=='pop'&&f==1)sfx.granny()});
  if(e.anim=='hidden'||e.anim=='flat'){e.hold-=dt;if(e.hold<=0||calm)go(e.anim=='flat'?'getup':'pop');return}
  if(e.done){const n=e.anim;
   if(n=='tip'){go('flat');e.hold=2.4}
   else if(n=='duck'){go('hidden');e.hold=2.2}
   else if(n=='hit'&&!calm&&e.hp>0&&!(e.hid>S.time)&&Math.random()<.8){e.hid=S.time+6;e.clonks=0;go('duck');sfx.wood()}
   else{e.busy=false;play(e,'idle')}}
  return}
 if(calm){play(e,'idle');tick(e,dt);return}
 e.dir=dx<0?-1:1;const side=dx>0?-1:1,mx=clamp(h.x+side*400,S.cam+80,S.cam+VW-80)-e.x,my=dy+(ax>300?(e.lane||0)*.4:0),d=Math.hypot(mx,my),on=e.x>S.cam+40&&e.x<S.cam+VW-40;
 if(ax<190&&ay<34&&e.cool<=.4&&free){if(!(e.hid>S.time)&&Math.random()<.4){e.hid=S.time+6;e.clonks=0;go('duck');sfx.wood();return}go('smack');sfx.granny();e.cool=rnd(1.2,2);return}
 if(ax>=190&&ax<680&&ay<170&&on&&e.cool<=0&&!(h.frog>0)&&!S.spell){go('throw');sfx.granny();e.cool=rnd(1.3,2.1);return}
 if(d>18){const v=115;e.x+=mx/d*v*dt;e.y+=my/d*v*.8*dt;play(e,'walk',1.15);tick(e,dt)}else{play(e,'idle');tick(e,dt)}}
// soup in the air: a direct hit turns him into a frog, a good swing sends it back
function soupStep(dt){const h=S.hero;for(const t of S.soups){t.t+=dt;const e=t.from;
  if(t.sent){const dx=e.x-t.x,dy=e.y-t.y,dz=130-t.z,d=Math.hypot(dx,dy,dz)||1,v=Math.min(d,1000*dt);t.x+=dx/d*v;t.y+=dy/d*v;t.z+=dz/d*v;if(d<50||t.t>5){t.gone=true;sfx.splat();if(!e.dead)hurtFoe(e,2,dx<0?-1:1,{push:200,heavy:1})}continue}
  t.vz-=1500*dt;t.x+=t.vx*dt;t.y+=t.vy*dt;t.z+=t.vz*dt;
  if(t.z<150&&t.vz<0&&Math.abs(h.x-t.x)<50&&Math.abs(h.y-t.y)<32){if(evading(h)){hurtHero(1,t.x);t.gone=true}else if(frogify(t.x))t.gone=true}
  if(t.z<=0&&!t.gone){t.gone=true;sfx.splat();if(Math.abs(h.x-t.x)<85&&Math.abs(h.y-t.y)<36)frogify(t.x)}
  if(t.gone){S.marks.push({x:t.x,y:t.y,r:40,t:0,n:0,soup:t.color||'raspberry'});for(let i=0;i<7;i++)S.fx.push({x:t.x,y:t.y-t.z,vx:rnd(-150,150),vy:rnd(-140,10),r:rnd(5,10),t:0,life:rnd(.25,.45),c:SOUPC[t.color]||'#a4e04c'})}}
 S.soups=S.soups.filter(t=>!t.gone)}
const SOUPC={teal:'#c58cf2',plum:'#ff9a3d'},FROG=4;
function frogify(){const h=S.hero;if(S.mode!='play'||h.ride||S.spell||h.frog>0||h.hurt>0||h.dry>S.time||evading(h))return false;
 Object.assign(h,{frog:FROG,busy:false,queue:false,vx:0,cast:0,anim:'idle',f:0,t:0,hopping:false});S.combo=0;puff(h.x,h.y-60,14);stars(h.x,h.y-90);float(h.x,h.y-200,'Ribbit?!');sfx.poof();sfx.ribbit();rumble(.6,200);
 if(!S.frogged){S.frogged=true;say('Mash attack to turn back!',2.8)}return true}
function unfrog(){const h=S.hero;h.frog=0;h.busy=false;h.hopping=false;h.z=0;h.dry=S.time+3.5;h.hurt=Math.max(h.hurt,.8);puff(h.x,h.y-70,14);sfx.poof();restart(h,'idle')}
// as a frog he can only hop; every press of attack shakes a bit of the magic off
function frogStep(dt,ix,iy,moving){const h=S.hero;h.frog-=dt;if(keys.hit){h.frog-=.22;h.wob=.12;sfx.ribbit()}if(keys.roll&&!h.hopping){h.wob=.12;sfx.ribbit()}keys.hit=keys.roll=false;h.wob=Math.max(0,(h.wob||0)-dt);h.rate=1;
 if(!h.hopping&&moving&&S.mode=='play'){h.hopping=true;h.f=0;h.t=0;h.hopTo=[ix*430,iy*300];if(Math.abs(ix)>.1)h.dir=ix<0?-1:1;sfx.hop()}
 if(h.hopping&&h.f>0&&h.f<5){h.x+=h.hopTo[0]*dt;h.y+=h.hopTo[1]*dt}
 tick(h,dt,f=>{if(h.hopping&&f==0)h.hopping=false});
 if(h.frog<=0){unfrog();float(h.x,h.y-200,'Phew!')}}
// Digby Mudge: tunnels under the road and bursts out below somebody. The sword can't reach him down there.
// If he misses he sits stuck in his hole for a while; now and then he takes a wrong turn and comes up under a friend
function moleStep(e,dt,dx,dy,ax,ay,calm,free){const h=S.hero,go=(n,r=1)=>{e.busy=true;e.struck=false;restart(e,n,r)},deep=()=>{e.under=true;e.vx=0;e.deepT=0;go('tunnel');
  const o=S.foes.filter(o=>o!==e&&!o.dead&&!o.under&&!o.whirl&&o.z<5&&!o.heap&&!o.splitting);e.prey=o.length&&Math.random()<.22?o[Math.random()*o.length|0]:null};
 if(!e.met){e.met=true;deep();e.prey=null}
 if(e.whirl){e.under=false;if(e.anim=='tunnel'||e.anim=='rumble')play(e,'hit');tick(e,dt);return}
 if(e.under){tick(e,dt);
  if(e.anim=='rumble'){e.hold-=dt;S.shake=Math.max(S.shake,.04);if(Math.random()<dt*14)puff(e.x+rnd(-70,70),e.y,1);
   if(e.hold<=0){e.under=false;go('pop');e.erupt=false}return}
  if(calm)return;e.deepT+=dt;if(e.prey&&(e.prey.dead||e.prey.under))e.prey=null;
  const t=e.prey||h,mx=t.x-e.x,my=t.y-e.y,d=Math.hypot(mx,my)||1,v=Math.min(d,(e.deepT<.8?150:255)*dt);e.x+=mx/d*v;e.y+=my/d*v;e.dir=mx<0?-1:1;
  if(Math.random()<dt*9)puff(e.x-e.dir*70,e.y,1);if((e.dig=(e.dig||0)-dt)<0){e.dig=.3;sfx.dirt()}
  if(d<24&&e.deepT>.8||e.deepT>4.5){block(e);e.x=clamp(e.x,S.cam+70,S.cam+VW-70);go('rumble');e.hold=.72;sfx.rumbling()}
  return}
 if(e.busy){
  if(e.anim=='stuck'&&(e.hold-=dt)<=0||calm&&e.anim=='stuck'){go('climb');return}
  tick(e,dt,f=>{
   if(e.anim=='swipe'&&f==3){sfx.swing();const fx=(h.x-e.x)*e.dir;if(fx>-25&&fx<165&&ay<38)hurtHero(1,e.x)}
   if(e.anim=='dig'&&f==2){sfx.burst();puff(e.x,e.y,6)}if(e.anim=='climb'&&f==3)sfx.step()});
  if(e.anim=='pop'&&e.f>=1&&!e.erupt){e.erupt=true;S.shake=.2;sfx.burst();puff(e.x,e.y,9);rumble(.4,120);
   const near=(o,r=78)=>Math.abs(o.x-e.x)<r&&Math.abs(o.y-e.y)<40;e.got=false;
   if(near(h)){const hp=h.hp;hurtHero(1,e.x);if(h.hp<hp){e.got=true;h.vz=780;h.vx=(h.x<e.x?-1:1)*620}}
   for(const o of S.foes)if(o!==e&&!o.dead&&!o.under&&!o.whirl&&o.z<30&&near(o,70)){e.got=true;float(e.x,e.y-300,'Oops! Wrong hole!');S.score+=100;hurtFoe(o,2,o.x<e.x?-1:1,{push:260,lift:520,heavy:1})}}
  if(e.done){const n=e.anim;
   if(n=='pop'){if(e.got){sfx.giggle();go('climb')}else{e.bonks=0;go('stuck');e.hold=2.3;float(e.x,e.y-190,'Is this my house?');sfx.lost()}}
   else if(n=='bonk')go('stuck');
   else if(n=='climb'){e.busy=false;e.walkT=rnd(1.1,2.1);play(e,'idle')}
   else if(n=='dig')deep();
   else{e.busy=false;play(e,'idle')}}
  return}
 if(calm){play(e,'idle');tick(e,dt);return}
 e.dir=dx<0?-1:1;e.walkT=(e.walkT??2)-dt;
 if(e.walkT<=0){go('dig');return}
 const side=dx>0?-1:1,mx=h.x+side*125-e.x,my=dy,d=Math.hypot(mx,my);
 if(ax<160&&ay<28&&e.cool<=0&&free){go('swipe');e.cool=rnd(1,1.7);return}
 if(d>14){const v=135;e.x+=mx/d*v*dt;e.y+=my/d*v*.8*dt;play(e,'walk',1.2);tick(e,dt)}else{play(e,'idle');tick(e,dt)}}
// Dame Honkalot: lowers her neck and charges; if she lands it she runs off with his sandwich and eats it.
// Miss, and she skids to a dizzy stop. Up close she honks him away or leaves a painted egg that goes bang
function gooseStep(e,dt,dx,dy,ax,ay,calm,free){const h=S.hero,go=(n,r=1)=>{e.busy=true;e.struck=false;restart(e,n,r)},on=e.x>S.cam+50&&e.x<S.cam+VW-50;
 if(e.whirl){if(e.anim!='hit')play(e,'hit');tick(e,dt);return}
 if(e.busy){
  if(calm&&['charge','run','eat'].includes(e.anim)){e.busy=false;play(e,'idle');return}
  if(e.anim=='charge'){e.t2+=dt;e.x+=e.dir*560*dt;e.y+=clamp(dy,-1,1)*Math.min(55*dt,ay);tick(e,dt);if(Math.random()<dt*16)puff(e.x-e.dir*60,e.y,1);
   const fx=dx*e.dir;if(!e.struck&&fx>-25&&fx<120&&ay<32){e.struck=true;const hp=h.hp;hurtHero(1,e.x);if(h.hp<hp&&S.mode=='play'){e.loaf=true;float(e.x,e.y-250,'My lunch now!');e.flee=h.x-S.cam>VW/2?-1:1;go('run');e.t2=0;return}}
   if(e.t2>.95||e.dir>0&&e.x>S.cam+VW-70||e.dir<0&&e.x<S.cam+70){go('skid');puff(e.x+e.dir*50,e.y,5);sfx.skid()}return}
  if(e.anim=='run'){e.t2+=dt;e.dir=e.flee;e.x+=e.dir*400*dt;e.y+=(h.y>450?-1:1)*60*dt;tick(e,dt);
   if(e.t2>1.9||e.dir>0&&e.x>S.cam+VW-90||e.dir<0&&e.x<S.cam+90){e.x=clamp(e.x,S.cam+90,S.cam+VW-90);e.dir*=-1;go('eat');e.hold=2.1}return}
  if(e.anim=='eat'){tick(e,dt);if((e.chew=(e.chew||0)-dt)<0){e.chew=.42;sfx.eat()}if((e.hold-=dt)<=0){e.loaf=false;e.hp=Math.min(e.max,e.hp+2);float(e.x,e.y-250,'Delicious!');e.busy=false;e.cool=rnd(.6,1.2);play(e,'idle')}return}
  if(e.anim=='hiss')e.y+=clamp(dy,-1,1)*Math.min(70*dt,ay);
  tick(e,dt,f=>{
   if(e.anim=='honk'&&f==3){sfx.honk();S.shake=Math.max(S.shake,.14);float(e.x+e.dir*120,e.y-270,'HONK!');for(let i=0;i<3;i++)S.fx.push({x:e.x+e.dir*(90+i*30),y:e.y-128,vx:e.dir*430,vy:0,r:26+i*16,t:0,life:.42,honk:e.dir});
    const fx=dx*e.dir;if(fx>-20&&fx<370&&ay<66&&!evading(h)&&!h.ride&&!S.spell&&S.mode=='play'){h.vx=e.dir*1150;S.combo=0;if(!h.frog&&h.anim!='hit'){h.busy=false;h.queue=false;play(h,'idle')}rumble(.4,160)}}
   if(e.anim=='lay'&&f==3){S.eggs.push({x:e.x,y:clamp(e.y+3,TOP+5,BOTTOM),z:40,vz:0,t:0});sfx.lay()}});
  if(e.done){if(e.anim=='hiss'){go('charge');e.t2=0;return}e.busy=false;play(e,'idle')}
  return}
 if(calm){play(e,'idle');tick(e,dt);return}
 e.dir=dx<0?-1:1;
 if(e.cool<=0&&free&&on){
  if(ax<190&&ay<60){e.cool=rnd(1.1,1.9);if(Math.random()<.55)go('honk');else{go('lay');sfx.flap?.()}return}
  if(ax<620&&ay<24){e.cool=rnd(1.2,2);if(ax<350&&Math.random()<.25)go('honk');else{go('hiss');sfx.hiss()}return}}
 const side=dx>0?-1:1,mx=clamp(h.x+side*330,S.cam+80,S.cam+VW-80)-e.x,my=dy,d=Math.hypot(mx,my);
 if(d>16){const v=175;e.x+=mx/d*v*dt;e.y+=my/d*v*.8*dt;play(e,'walk',1.15)}else play(e,'idle');tick(e,dt)}
// painted eggs: they wobble, then burst; the sword bats them away, and they don't care whom they hit
function eggStep(dt){const h=S.hero;for(const g of S.eggs){g.t+=dt;if(g.z>0||g.vz){g.vz-=1300*dt;g.z+=g.vz*dt;if(g.z<=0){g.z=0;g.vz=0;sfx.bonk()}}
  let bang=g.t>(g.sent?.75:1.9);if(g.sent){g.x+=g.dir*820*dt;if(S.foes.some(e=>!e.dead&&!e.under&&e.z<90&&Math.abs(e.x-g.x)<50&&Math.abs(e.y-g.y)<40))bang=true}
  if(!bang)continue;g.gone=true;S.shake=Math.max(S.shake,.22);puff(g.x,g.y-20,14);stars(g.x,g.y-34);sfx.egg();rumble(.5,140);
  if(!g.sent&&Math.abs(h.x-g.x)<98&&Math.abs(h.y-g.y)<44)hurtHero(1,g.x);
  for(const e of [...S.foes])if(!e.dead&&!e.under&&e.z<90&&Math.abs(e.x-g.x)<105&&Math.abs(e.y-g.y)<48)hurtFoe(e,3,g.sent?g.dir:e.x<g.x?-1:1,{push:260,lift:360,heavy:1})}
 S.eggs=S.eggs.filter(g=>!g.gone)}
// ---- Major Slowpour ----
// Slow, and leaves a slippery trail. The spout is at his back: when he turns round, hot tea comes out. Or he hides in the pot and spins
function snailStep(e,dt,dx,dy,ax,ay,calm,free){const h=S.hero,go=(n,r=1)=>{e.busy=true;e.struck=false;e.t2=0;restart(e,n,r)};
 if(e.whirl){if(e.anim!='hit')play(e,'hit');tick(e,dt);return}
 if(e.busy){e.t2=(e.t2||0)+dt;
  if(calm&&(e.anim=='spin'||e.anim=='flat')){go(e.anim=='spin'?'out':'getup');return}
  if(e.anim=='spin'){e.x+=e.dir*(e.t2<1.5?500:500*Math.max(.2,1-(e.t2-1.5)*2))*dt;e.y+=clamp(dy,-1,1)*Math.min(70*dt,ay);tick(e,dt);if(Math.random()<dt*14)puff(e.x-e.dir*50,e.y,1);if((e.hum=(e.hum||0)-dt)<0){e.hum=.2;sfx.clink()}
   if(!e.struck&&ax<78&&ay<30&&h.z<70){e.struck=true;hurtHero(1,e.x);if(!evading(h))e.t2=Math.max(e.t2,1.5)}
   if(e.dir>0&&e.x>S.cam+VW-70||e.dir<0&&e.x<S.cam+70){if(!e.turned){e.turned=true;e.dir*=-1;e.struck=false;sfx.bonk();S.shake=Math.max(S.shake,.1);stars(e.x-e.dir*50,e.y-70)}else e.t2=9}
   if(e.t2>1.95){go('out');sfx.pot()}return}
  if(e.anim=='flat'){tick(e,dt);if((e.hold-=dt)<=0)go('getup');return}
  if(e.anim=='pour'&&e.f<2){e.dir=dx<0?-1:1;e.y+=clamp(dy,-1,1)*Math.min(45*dt,ay)}
  tick(e,dt,f=>{
   if(e.anim=='pour'){if(f==1)sfx.kettle();if(f==3){const x=clamp(e.x+e.dir*clamp((h.x+(h.mx||0)*.3-e.x)*e.dir,170,400),S.cam+40,S.cam+VW-40);S.teas.push({x,y:clamp(h.y+(h.my||0)*.2,TOP+6,BOTTOM-3),sx:e.x+e.dir*127,sy:e.y-146,t:0,from:e});sfx.pour()}}
   if(e.anim=='duck'&&f==2)sfx.pot();
   if(e.anim=='tip'&&f==2){S.shake=.14;puff(e.x,e.y,7);sfx.pot();sfx.bonk()}});
  if(e.done){const n=e.anim;
   if(n=='duck'){e.dir=dx<0?-1:1;e.turned=false;go('spin');sfx.charge();return}
   if(n=='tip'){go('flat');e.hold=2.6;return}
   e.busy=false;e.clonks=0;e.cool=n=='out'?rnd(.8,1.4):rnd(.7,1.3);play(e,'idle')}
  return}
 if(calm){play(e,'idle');tick(e,dt);return}
 const on=e.x>S.cam+60&&e.x<S.cam+VW-60;e.dir=dx<0?-1:1;
 if(free&&on&&e.cool<=0&&!(h.eaten>0)){if(ax<400&&ay<130&&Math.random()<.6){go('pour');return}if(ax<700&&ay<110){go('duck');return}}
 // knocked off the screen, or not there yet: crawl in
 if(!on){e.dir=e.x<S.cam+VW/2?1:-1;e.x+=e.dir*170*dt;play(e,'walk',1.8);tick(e,dt);return}
 const v=on?62:150,mx=ax>235?1:ax<150?-1:0,my=ay>14?1:0;
 if(mx||my){e.x+=e.dir*mx*v*dt;e.y+=Math.sign(dy)*my*v*.7*dt;play(e,'walk',on?1:1.8);e.drip=(e.drip||0)+v*dt;if(e.drip>34&&on){e.drip=0;S.trail.push({x:e.x-e.dir*70,y:clamp(e.y,TOP+4,BOTTOM-3),t:0,r:rnd(.85,1.15)})}}else play(e,'idle');
 tick(e,dt)}
// hot tea burns for a while; the snail trail only trips a knight who runs
function teaStep(dt){const h=S.hero;
 for(const t of S.teas){const was=t.t;t.t+=dt;if(was<.2&&t.t>=.2){sfx.splat();puff(t.x,t.y,3)}if(t.t>.2&&t.t<2.6&&Math.abs(h.x-t.x)<54&&Math.abs(h.y-t.y)<22&&h.z<20){const hp=h.hp;hurtHero(1,t.x-h.dir*8);if(h.hp<hp)float(h.x,h.y-215,'Hot! Hot!')}}
 S.teas=S.teas.filter(t=>t.t<3);
 h.slip=Math.max(0,(h.slip||0)-dt);
 for(const t of S.trail){t.t+=dt;if(t.t<4&&S.mode=='play'&&!h.slip&&!h.busy&&!h.ride&&!(h.frog>0)&&!(h.eaten>0)&&h.anim=='run'&&h.z<=0&&Math.abs(h.x-t.x)<34&&Math.abs(h.y-t.y)<14){h.slip=2.2;h.busy=true;h.queue=false;h.vx=h.dir*520;restart(h,'hit',.9);sfx.skid();float(h.x,h.y-210,'Whoops!')}}
 S.trail=S.trail.filter(t=>t.t<4.6)}
function drawTrail(c){for(const t of S.trail){const k=Math.min(1,t.t*5,(4.6-t.t)*1.6);if(k<=0)continue;g.globalAlpha=k*.8;shade(t.x-c,t.y+2,34*t.r,9*t.r,'#8ec9e8');g.globalAlpha=k*.9;shade(t.x-c-6,t.y,20*t.r,4*t.r,'#e6f8ff');g.globalAlpha=1}}
function drawTea(t,c){const x=t.x-c,k=Math.min(1,Math.max(0,t.t-.16)*6,(3-t.t)*2.5);
 if(k>0){shade(x,t.y+2,62*k,17*k,INK);shade(x,t.y+1,57*k,13*k,'#c9772f');shade(x-14*k,t.y-2,24*k,4*k,'#f0ae5a');g.lineCap='round';for(let i=0;i<3;i++){const u=(t.t*.9+i/3)%1,X=x-30+i*30;g.globalAlpha=k*(1-u)*.8;g.lineWidth=5;g.strokeStyle='#fff';g.beginPath();g.moveTo(X,t.y-10-u*46);g.quadraticCurveTo(X+(i%2?9:-9),t.y-22-u*46,X,t.y-34-u*46);g.stroke()}g.globalAlpha=1}}
function drawJet(t,c){if(t.t>.62)return;const x0=t.sx-c,y0=t.sy,x1=t.x-c,y1=t.y,cx=x0+(x1-x0)*.55,cy=Math.min(y0,y1)-90,P=u=>[(1-u)**2*x0+2*u*(1-u)*cx+u*u*x1,(1-u)**2*y0+2*u*(1-u)*cy+u*u*y1],a=clamp((t.t-.42)/.2,0,1),b=clamp(t.t/.2,0,1);if(b<=a)return;g.lineCap='round';
 for(const [w,q] of[[25,INK],[15,'#c9772f'],[5,'#f0ae5a']]){g.lineWidth=w;g.strokeStyle=q;g.beginPath();for(let i=0;i<=14;i++){const p=P(a+(b-a)*i/14);i?g.lineTo(...p):g.moveTo(...p)}g.stroke()}}
// ---- Big Wobbleton, boss of the first stage ----
// Swords mostly bounce off the jelly, except when he lies flat. Small slimes pop out of him as he loses health
function hurtWobble(e,d,dir,a){const h=S.hero,flat=e.anim=='puddle';if(e.enter||e.dead||e.anim=='roar'||(e.flash>0&&(!a||a.magic))||(e.z>110&&!a?.magic)||h.eaten>0)return;
 if(a?.magic){const m=S.spell,left=POINTS[m?.k]-(m?.king||0);if(m?.k=='ghosts')d=3;d=Math.min(d,left||0);if(!(d>0))return;m.king=(m.king||0)+d}
 else if(!a||a==RAM){if(e.ram>S.time)return;e.ram=S.time+.8;d=2;h.vx=-h.dir*820;float(e.x,e.y-420,'Boing!')}
 else if(!flat)d=a.reach?might():1;
 e.hp-=d;e.flash=.2;S.shake=Math.max(S.shake,a?.heavy?.2:.08);if(!a?.magic)S.stop=a?.heavy?.08:.04;S.combo++;S.comboT=1.6;S.score+=50+(S.combo-1)*10;stars(a?.magic?e.x+rnd(-60,60):clamp(h.x+h.dir*110,e.x-90,e.x+90),e.y-(flat?70:140));flat?sfx.squish():sfx.bloop();if(a?.heavy){float(e.x,e.y-(flat?230:420),flat?'Splosh!':'Wobble!');sfx.heavy()}
 for(let i=0;i<4;i++)S.fx.push({x:e.x+rnd(-90,90),y:e.y-rnd(60,flat?120:260),vx:rnd(-160,160),vy:-rnd(40,160),r:rnd(5,11),t:0,life:.6,c:e.rage?'#ff6f91':'#86e66f'});
 const part=Math.ceil(e.hp/e.max*4);
 if(e.hp>0&&part<e.part){e.part=part;const s=e.x>S.cam+VW/2?-1:1;drop('loot_drumstick',e.x+s*180,e.y+20);coins(2,e.x+s*180,e.y+10);sfx.split();
  for(const q of[-1,1])if(S.foes.filter(o=>o.kind==B&&!o.dead).length<3)S.foes.push(actor(B,clamp(e.x+q*150,S.cam+50,S.cam+VW-50),clamp(e.y+q*40,TOP+10,BOTTOM-6),{color:e.rage?'pink':'green',scale:.708,hp:2,max:2,cool:rnd(1,1.8),lane:q*40}));float(e.x,e.y-(flat?230:440),'Leftovers!')}
 if(e.hp<=0){e.hp=0;e.dead=e.busy=true;e.z=e.vz=0;S.score+=1200;for(const o of S.foes)if(o!==e&&!o.dead){puff(o.x,o.y,8);o.dead=o.remove=true}restart(e,'beaten');sfx.beaten();S.shake=.4;rumble(1,400);say('Burp!',2.4)}
 else if(!e.busy&&a?.heavy&&!a.magic&&!(e.firm>S.time)){e.firm=S.time+5;e.busy=true;restart(e,'hit')}}
function wobbleStep(e,dt){const h=S.hero,go=(n,r=1)=>{e.busy=true;e.t2=0;restart(e,n,r)},q=e.rage?1.25:1;
 e.flash=Math.max(0,e.flash-dt);if(e.zap>0)e.zap-=dt;if(e.soot>0)e.soot-=dt;
 const land=()=>{e.z=0;S.shake=.4;rumble(.9,280);sfx.stomp();sfx.splat();puff(e.x-130,e.y,8);puff(e.x+130,e.y,8);if(Math.abs(h.x-e.x)<150&&Math.abs(h.y-e.y)<56&&h.z<60){const hp=h.hp;hurtHero(e.rage?2:1,e.x);if(h.hp<hp)h.vx=(h.x<e.x?-1:1)*800}};
 if(e.dead){tick(e,dt,f=>{if(e.anim=='beaten'){if(f<3)sfx.bloop();if(f==3){sfx.burp();sfx.split();S.shake=.3;coins(4,e.x,e.y+40);drop('loot_drumstick',e.x-150,e.y+30);drop('loot_gem',e.x+110,e.y+40)}if(f==6)sfx.pot()}});if(e.done&&e.anim=='beaten'){restart(e,'calm');float(e.x,e.y-230,'I feel lighter!')}return}
 if(e.enter){if(!e.wake){e.wake=.01;e.x=(S.lock??S.cam)+VW*.68;e.y=440;e.dir=-1;e.z=1500;e.part=4;play(e,'air')}
  tick(e,dt);if(S.mode!='play')return;if((e.wake+=dt)>1.1){e.vz-=2600*dt;e.z+=e.vz*dt;if(e.z<=0){e.enter=false;e.vz=0;land();go('land');e.first=true;say('Big Wobbleton!',2.6)}}return}
 if(S.mode!='play'){e.z=Math.max(0,e.z-900*dt);if(e.anim!='idle')play(e,'idle');e.busy=false;h.eaten=0;tick(e,dt);return}
 const dx=h.x-e.x,ax=Math.abs(dx),dy=h.y-e.y,ay=Math.abs(dy);
 if(!rolling(h)&&!h.ride&&!(h.eaten>0)&&e.z<40&&ax<105&&ay<24)h.x=clamp(h.x+(dx<0?-1:1)*280*dt,S.cam+40,S.cam+VW-40); // the jelly pushes him out
 if(e.busy){e.t2+=dt;
  if(e.anim=='air'){const T=e.rage?.78:.95,u=Math.min(1,e.t2/T);e.z=4*330*u*(1-u);if(u<.68){const v=(e.rage?520:400)*dt;e.x=clamp(e.x+clamp(dx,-v,v),S.cam+150,S.cam+VW-150);e.y=clamp(e.y+clamp(dy,-v*.6,v*.6),TOP+50,BOTTOM-16);if(ax>20)e.dir=dx<0?-1:1}tick(e,dt);if(u>=1){land();e.n--;go('land',q)}return}
  if(e.anim=='gulp'&&e.f<2){e.dir=dx<0?-1:1;e.y+=clamp(dy,-70*dt,70*dt)}
  tick(e,dt,f=>{
   if(e.anim=='gulp'){if(f==1)sfx.inhale();if(f==2)e.lunge=.12;if(f==3){sfx.munch();const fx=(h.x-e.x)*e.dir;
     if(fx>-60&&fx<255&&Math.abs(h.y-e.y)<54&&h.z<60&&!h.ride&&!S.spell&&!(h.hurt>0)){if(evading(h))dodge(h);
      else{if(h.frog>0)unfrog();h.eaten=9;h.mash=0;h.busy=h.queue=false;h.z=h.vz=h.vx=0;S.combo=0;play(h,'idle');go('full');e.n=0;sfx.belly();float(e.x,e.y-440,'GULP!');rumble(.6,300)}}}}
   if(e.anim=='spit'&&f==1){const free=e.free;h.eaten=0;h.x=clamp(e.x+e.dir*190,S.cam+45,S.cam+VW-45);h.y=clamp(e.y+4,TOP+4,BOTTOM-2);h.z=60;h.vz=380;sfx.burp();if(free){h.hurt=1;h.vx=e.dir*520;float(h.x,h.y-210,'Yuck!')}else{h.hurt=0;h.z=0;hurtHero(e.rage?2:1,e.x);h.z=60;h.vx=e.dir*820}}});
  if(e.lunge>0){e.lunge-=dt;e.x=clamp(e.x+e.dir*420*dt,S.cam+120,S.cam+VW-120)}
  if(e.anim=='full'){h.x=e.x;h.y=e.y;h.busy=false;if(h.mash>=6||e.t2>2.2){e.free=h.mash>=6;go('spit')}return}
  if(e.anim=='puddle'){if((e.hold-=dt)<=0){go('rise');sfx.bloop()}return}
  if(e.done){const n=e.anim;
   if(n=='crouch'){e.vz=0;go('air');sfx.jump();return}
   if(n=='land'){if(e.first){e.first=false;go('roar');sfx.roar();float(e.x,e.y-470,'I smell SANDWICH!');return}if(e.n>0){go('crouch',q*1.3);return}go('puddle');e.hold=e.rage?2.2:2.7;float(e.x,e.y-230,'Too much pie');return}
   if(n=='spit'&&e.free){e.free=false;go('puddle');e.hold=2;return}
   e.busy=false;play(e,'idle')}
  return}
 if(!e.rage&&e.hp<=e.max/2){e.rage=true;go('roar');sfx.roar();S.shake=.5;say('He is turning pink!',2.4);return}
 e.dir=dx<0?-1:1;e.cool=Math.max(0,e.cool-dt*q);if(!e.plan?.length)e.plan=Math.random()<.5?['bounce','gulp','gulp']:['gulp','bounce','gulp'];
 const next=e.plan[0],mx=clamp(h.x-e.dir*190,S.cam+130,S.cam+VW-130)-e.x;e.wait=(e.wait||0)+dt;
 if(next=='gulp'&&(Math.abs(mx)>30||ay>26)){e.x+=clamp(mx,-140*q*dt,140*q*dt);e.y=clamp(e.y+clamp(dy,-85*q*dt,85*q*dt),TOP+50,BOTTOM-16);play(e,'walk',q);tick(e,dt,f=>{if(f==0||f==4)sfx.hop()})}else{play(e,'idle');tick(e,dt)}
 if(e.cool<=0&&!S.spell&&(next=='bounce'||ax<250&&ay<44&&!h.ride||e.wait>3.5)){e.plan.shift();e.cool=rnd(.3,.7);if(next=='bounce'){e.n=e.rage?4:3;go('crouch',q)}else if(e.wait<=3.5)go('gulp',q*1.05);e.wait=0}}
// ---- Old Grumbark, boss of the forest ----
// He looks like one more tree until somebody comes close. His bark takes most of a blow, except while his hands are stuck
function hurtBark(e,d,dir,a){const h=S.hero,stuck=e.anim=='stuck';if(e.enter){e.wake=9;return}if(e.dead||e.anim=='roar'||(e.flash>0&&!a?.nut&&(!a||a.magic)))return;
 if(a?.magic){const m=S.spell,left=POINTS[m?.k]-(m?.king||0);if(m?.k=='ghosts')d=3;d=Math.min(d,left||0);if(!(d>0))return;m.king=(m.king||0)+d}
 else if(!a||a==RAM){if(e.ram>S.time)return;e.ram=S.time+.8;d=2;h.vx=-h.dir*760;float(e.x,e.y-400,'Knock knock!')}
 else if(!stuck&&!a.nut)d=a.reach?might():1;
 e.hp-=d;e.flash=.22;S.shake=Math.max(S.shake,a?.heavy?.2:.1);if(!a?.magic&&!a?.nut)S.stop=a?.heavy?.08:.04;S.combo++;S.comboT=1.6;S.score+=50+(S.combo-1)*10;stars(a?.magic||a?.nut?e.x+rnd(-60,60):clamp(h.x+h.dir*110,e.x-70,e.x+70),e.y-140);sfx.wood();if(a?.heavy){float(e.x,e.y-400,'Clonk!');sfx.heavy()}
 for(let i=0;i<3;i++)S.fx.push({x:e.x+rnd(-90,90),y:e.y-rnd(250,330),vx:rnd(-50,50),vy:90,r:rnd(5,9),t:0,life:.7,c:e.rage?'#f2772c':'#5cc46f'});
 const part=Math.ceil(e.hp/e.max*4);if(e.hp>0&&part<e.part){e.part=part;const s=e.x>S.cam+VW/2?-1:1;drop('loot_drumstick',e.x+s*170,e.y+20);coins(2,e.x+s*170,e.y+10);float(e.x,e.y-420,'My twigs!')}
 if(e.hp<=0){e.hp=0;e.dead=e.busy=true;S.roots=[];S.acorns=[];S.score+=1500;restart(e,'beaten');sfx.creak();sfx.beaten();S.shake=.4;rumble(1,400);say('Timber!',2.4);coins(4,e.x,e.y+40);drop('loot_drumstick',e.x-90,e.y+40);drop('loot_gem',e.x+90,e.y+40)}
 else if(!e.busy&&a?.heavy&&!a.magic&&!(e.firm>S.time)){e.firm=S.time+5;e.busy=true;restart(e,'hit')}}
function barkStep(e,dt){const h=S.hero,go=(n,r=1)=>{e.busy=true;e.struck=false;e.t2=0;restart(e,n,r)},q=e.rage?1.25:1;
 e.flash=Math.max(0,e.flash-dt);if(e.zap>0)e.zap-=dt;if(e.soot>0)e.soot-=dt;
 if(e.dead){tick(e,dt,f=>{if(e.anim=='beaten'&&f>=4)sfx.bloom()});if(e.done&&e.anim=='beaten'){restart(e,'calm');float(e.x,e.y-420,'What a nice evening.')}return}
 if(e.enter){e.x=(S.lock??S.cam)+VW*.74;e.y=400;e.dir=-1;play(e,'sleep');tick(e,dt);e.wake=(e.wake||0)+dt;
  if(S.mode=='play'&&(Math.abs(h.x-e.x)<430||e.wake>3.5)){e.enter=false;e.part=4;go('roar');sfx.creak();sfx.roar();S.shake=.5;rumble(.8,500);say('Old Grumbark!',2.6);float(e.x,e.y-440,'You ate on my COUSIN!')}return}
 if(S.mode!='play'){if(e.anim!='idle')play(e,'idle');e.busy=false;S.roots=[];S.acorns=[];tick(e,dt);return}
 const dx=h.x-e.x,ax=Math.abs(dx),dy=h.y-e.y,ay=Math.abs(dy);
 if(!rolling(h)&&!h.ride&&ax<80&&ay<26)h.x+=(dx<0?-1:1)*260*dt; // solid wood
 if(e.busy){e.t2+=dt;
  if(e.anim=='swipe'&&e.f<2){e.dir=dx<0?-1:1;e.y+=clamp(dy,-75*dt,75*dt)}
  tick(e,dt,f=>{
   if(e.anim=='swipe'){if(f==2)sfx.smash();if(f==3){S.shake=.3;rumble(.7,220);sfx.stomp();puff(e.x+e.dir*190,e.y,9);const fx=dx*e.dir;if(fx>-30&&fx<285&&Math.abs(h.y-e.y)<56){const hp=h.hp;hurtHero(e.rage?2:1,e.x);if(h.hp<hp)h.vx=e.dir*850}}}
   if(e.anim=='plant'&&f==2){S.shake=.35;rumble(.8,250);sfx.stomp();sfx.creak();puff(e.x-118,e.y,7);puff(e.x+118,e.y,7)}});
  if(e.anim=='rooting'){const every=e.rage?.52:.68,most=e.rage?6:4;if(e.n<most&&e.t2>e.n*every){const X=clamp(h.x+(h.mx||0)*.22,S.cam+50,S.cam+VW-50),Y=clamp(h.y+(h.my||0)*.22,TOP+8,BOTTOM-4);S.roots.push({x:X,y:Y,t:0});if(e.rage&&e.n%2)for(const s of[-1,1])S.roots.push({x:X+s*150,y:Y,t:-.12});e.n++;sfx.rumbling()}
   if(e.n>=most&&e.t2>most*every+.5){go('stuck');e.hold=e.rage?2.3:2.8;float(e.x,e.y-430,'Stuck!');sfx.creak()}return}
  if(e.anim=='stuck'){if((e.hold-=dt)<=0){go('free');sfx.heavy()}return}
  if(e.anim=='shake'){S.shake=Math.max(S.shake,.05);if(e.t2>e.n*(e.rage?.2:.29)){const aim=e.n%3==0;S.acorns.push({x:clamp(h.x+(aim?rnd(-20,20):rnd(-380,380)),S.cam+40,S.cam+VW-40),y:clamp(h.y+(aim?rnd(-8,8):rnd(-150,150)),TOP+8,BOTTOM-4),z:560,vz:-60,t:0,spin:rnd(-4,4),from:e});e.n++;if(e.n%2)sfx.rustle()}
   if(e.t2>2.7){e.busy=false;e.cool=.6;play(e,'idle')}return}
  if(e.done){const n=e.anim;if(n=='plant'){go('rooting');e.n=0;return}e.busy=false;play(e,'idle')}
  return}
 if(!e.rage&&e.hp<=e.max/2){e.rage=true;go('roar');sfx.roar();sfx.creak();S.shake=.5;say('He is turning red!',2.4);return}
 e.dir=dx<0?-1:1;e.cool=Math.max(0,e.cool-dt*q);
 if(!e.plan?.length)e.plan=Math.random()<.5?['swipe','roots','shake','swipe','roots']:['roots','swipe','shake','swipe'];
 const next=e.plan[0],want=next=='swipe'?200:330,mx=clamp(h.x-e.dir*want,S.cam+140,S.cam+VW-140)-e.x,far=Math.abs(mx)>24||ay>(next=='swipe'?30:120);e.wait=(e.wait||0)+dt;
 if(far){e.x+=clamp(mx,-105*q*dt,105*q*dt);e.y+=clamp(dy,-75*q*dt,75*q*dt);play(e,'walk',q);tick(e,dt,f=>{if(f%4==0){S.shake=Math.max(S.shake,.06);sfx.stomp();puff(e.x+rnd(-50,50),e.y,2)}})}else{play(e,'idle');tick(e,dt)}
 e.y=clamp(e.y,TOP+60,BOTTOM-20);
 if(e.cool<=0&&!S.spell&&(next=='swipe'?ax<275&&ay<42:!far||e.wait>1.4)){e.plan.shift();e.wait=0;e.cool=rnd(.25,.6);if(next=='swipe')go('swipe',q*1.1);else if(next=='roots')go('plant',q);else{go('shake');e.n=0}sfx.creak()}
 else if(next=='swipe'&&e.wait>3.5){e.plan.shift();e.wait=0}}
// roots: a crack in the road shows where, then they shoot up. acorns: watch the shadow; the sword sends them back
function barkThings(dt){const h=S.hero;
 for(const w of S.roots){const was=w.t;w.t+=dt;if(was<.62&&w.t>=.62){sfx.root();puff(w.x,w.y,5);S.shake=Math.max(S.shake,.1)}
  if(w.t>.62&&w.t<.85&&!w.hit&&Math.abs(h.x-w.x)<56&&Math.abs(h.y-w.y)<28&&h.z<40){w.hit=true;const hp=h.hp;hurtHero(1,w.x-h.dir);if(h.hp<hp)h.vz=560}}
 S.roots=S.roots.filter(w=>w.t<1.35);
 for(const n of S.acorns){n.t+=dt;const e=n.from;if(n.sent){if(e.dead){n.gone=true;continue}const a=e.x-n.x,b=e.y+1-n.y,c=190-n.z,l=Math.hypot(a,b,c)||1,v=Math.min(l,1050*dt);n.x+=a/l*v;n.y+=b/l*v;n.z+=c/l*v;if(l<50||n.t>3){n.gone=true;sfx.bonk();hurtBark(e,2,a<0?-1:1,{nut:1})}continue}
  n.vz-=620*dt;n.z+=n.vz*dt;const under=Math.abs(h.x-n.x)<46&&Math.abs(h.y-n.y)<26;if(n.z<=0||under&&n.z<105&&!h.ride){n.gone=true;sfx.acorn();puff(n.x,n.y-Math.max(0,n.z),4);if(under)hurtHero(1,n.x-h.dir)}}
 S.acorns=S.acorns.filter(n=>!n.gone)}
// ---- King Nom, the boss ----
const POINTS={thunder:3,tornado:6,ghosts:9,fire:12}; // the most health one spell can take from him
function hurtKing(e,d,dir,a){const h=S.hero,down=e.anim=='stuck'&&e.f>1;if(e.dead||e.anim=='roar'||e.enter||(e.flash>0&&(!a||a.magic)))return;
 if(a?.magic){const m=S.spell,left=POINTS[m?.k]-(m?.king||0);if(m?.k=='ghosts')d=3;d=Math.min(d,left||0);if(!(d>0))return;m.king=(m.king||0)+d}
 else if(!a||a==RAM){if(e.ram>S.time)return;e.ram=S.time+.8;d=2;h.vx=-h.dir*760;float(e.x,e.y-430,'Boing!')} // the horse bounces off his belly
 else if(!down)d=a.reach?might():1; // the belly takes most of it; on his back he feels everything
 e.hp-=d;e.flash=.22;S.shake=Math.max(S.shake,a?.heavy?.2:.1);if(!a?.magic)S.stop=a?.heavy?.08:.04;S.combo++;S.comboT=1.6;S.score+=50+(S.combo-1)*10;stars(a?.magic?e.x+rnd(-60,60):clamp(h.x+h.dir*110,e.x-90,e.x+90),e.y-(down?90:150));if(a?.heavy)float(e.x,e.y-(down?260:430),'Clonk!');down?sfx.pot():sfx.belly();if(a?.heavy)sfx.heavy();
 const part=Math.ceil(e.hp/e.max*4);if(e.hp>0&&part<e.part){e.part=part;const s=e.x>S.cam+VW/2?-1:1;drop('loot_drumstick',e.x+s*170,e.y+10);coins(3,e.x+s*170,e.y);float(e.x,e.y-440,'My snacks!')}
 if(e.hp<=0){e.hp=0;e.dead=e.busy=true;S.salad=null;S.quakes=[];S.score+=2000;restart(e,'beaten');sfx.beaten();sfx.roar();S.shake=.4;rumble(1,500)}
 else if(!e.busy&&a?.heavy&&!a.magic){e.busy=true;restart(e,'hit')}}
function chomp(e,l){l.got=true;sfx.eat();if(l.k=='loot_drumstick'||l.k=='loot_potion'||l.k=='sandwich'){e.hp=Math.min(e.max,e.hp+2);float(e.x,e.y-430,'Yum!')}}
function kingStep(e,dt){const h=S.hero,go=(n,r=1)=>{e.busy=true;e.struck=false;restart(e,n,r)},dx=h.x-e.x,ax=Math.abs(dx),dy=h.y-e.y,ay=Math.abs(dy),q=e.rage?1.3:1,foot=f=>{if(f%4==0){S.shake=Math.max(S.shake,.07);sfx.stomp();puff(e.x+rnd(-60,60),e.y,2)}},bite=(d)=>{const hp=h.hp;hurtHero(d,e.x);return h.hp<hp};
 e.flash=Math.max(0,e.flash-dt);if(e.zap>0)e.zap-=dt;if(e.soot>0)e.soot-=dt;e.x+=e.vx*dt;e.vx*=Math.exp(-7*dt);
 if(e.dead){tick(e,dt,f=>{if(e.anim=='beaten'&&f==3){S.shake=.3;sfx.stomp();sfx.splat();puff(e.x-90,e.y,6);puff(e.x+90,e.y,6)}if(e.anim=='cry'&&f==0)sfx.sob()});
  if(e.done&&e.anim=='beaten'){restart(e,'cry');float(e.x,e.y-330,'I only had one bite!');S.surv||say('The Queen has your lunch!',5)}return}
 if(e.enter){play(e,'walk');e.dir=-1;e.x-=120*dt;tick(e,dt,foot);if(e.x<S.cam+VW-270){e.enter=false;e.part=4;go('roar');sfx.roar();S.shake=.5;rumble(.8,500);say('King Nom!',2.6);float(e.x,e.y-440,'MY lunch!')}return}
 if(S.mode!='play'){if(e.anim!='idle')play(e,'idle');e.busy=false;S.salad=null;tick(e,dt);return}
 // he is solid: nobody walks through that belly
 if(e.anim!='stuck'&&e.anim!='charge'&&!rolling(h)&&!h.ride&&ax<92&&ay<26)h.x+=(dx<0?-1:1)*260*dt;
 if(e.busy){e.t2=(e.t2||0)+dt;
  tick(e,dt,f=>{if(e.anim=='smash'){if(f==3)sfx.smash();if(f==4){const X=e.x+e.dir*235;S.shake=.35;rumble(.8,250);sfx.stomp();sfx.heavy();puff(X,e.y,12);scorch(X,e.y+4,70);const fx=dx*e.dir;if(fx>-20&&fx<350&&Math.abs(h.y-e.y)<58)bite(2);
     for(const vy of e.rage?[-150,0,150]:[0])S.quakes.push({x:X+e.dir*60,y:e.y,dir:e.dir,vy,t:0,n:Math.random()*99})}}
   if(e.anim=='stuck'&&f==1){S.shake=.4;rumble(1,300);sfx.stomp();sfx.bonk();puff(e.x-120,e.y,8);puff(e.x+120,e.y,8);float(e.x,e.y-280,'Stuck!')}
   if(e.anim=='chew'&&f%2==0)sfx.munch();if(e.anim=='poison'&&f==1){sfx.squeal();float(e.x,e.y-430,'GREENS!')}if(e.anim=='charge')foot(f*2)});
  if(e.anim=='rear'){e.dir=dx<0?-1:1;e.y+=clamp(dy,-130*dt,130*dt)}
  if(e.anim=='smash'&&e.f<2)e.y+=clamp(dy,-70*dt,70*dt);
  if(e.anim=='charge'){e.x+=e.dir*(e.rage?760:640)*dt;if(Math.random()<dt*20)puff(e.x-e.dir*110,e.y,2);
   if(!e.struck&&Math.abs(h.x-e.x)<125&&Math.abs(h.y-e.y)<46&&bite(2)){h.vx=e.dir*900;e.struck=true;go('hit');e.cool=1.1;e.struck=true;float(e.x,e.y-430,'Ho ho nom!');sfx.belly()}
   else if((e.x-S.cam-(e.dir>0?VW-150:150))*e.dir>0){go('stuck',e.rage?1.15:1)}}
  if(e.anim=='inhale'){ // everything loose goes to his mouth, Sir Clonk too
   const mx=e.x+e.dir*70,front=dx*e.dir;e.dir=dx<0&&ax>90?-1:dx>0&&ax>90?1:e.dir;
   if(!h.ride&&!rolling(h)&&front>0){h.x-=e.dir*(e.rage?265:225)*dt;h.y+=clamp(e.y-h.y,-70*dt,70*dt)}
   for(const l of S.loot)if(l.t>.6){const a=mx-l.x,b=e.y-l.y,d=Math.hypot(a,b)||1,v=Math.min(d,330*dt);l.x+=a/d*v;l.y+=b/d*v;l.z=Math.max(l.z,(1-Math.min(1,d/400))*200);l.vz=0;if(d<30)chomp(e,l)}
   if(Math.random()<dt*26){const Y=e.y-rnd(120,330);S.fx.push({x:mx+e.dir*rnd(260,520),y:Y,vx:-e.dir*640,vy:(e.y-235-Y)*1.1,r:rnd(3,7),t:0,life:.5,c:'#fff'})}
   if(front>-10&&front<118&&ay<46&&bite(2)){h.vx=e.dir*1000;S.salad=null;go('chew');e.cool=.9}
   else if(e.t2>(e.rage?2.6:3)){S.salad=null;go('chew');e.cool=.6}}
  if(e.done){const n=e.anim;e.busy=false;
   if(n=='rear'){go('charge');sfx.charge2()}else if(n=='breath'){go('inhale');e.t2=0;sfx.inhale();const s=dx<0?-1:1;S.salad={x:clamp(e.x+s*rnd(270,380),S.cam+90,S.cam+VW-90),y:clamp(e.y+(e.y>450?-1:1)*rnd(50,100),TOP+40,BOTTOM-20),z:420,vz:0,t:0}}
   else if(n=='poison')go('stuck');else if(n=='stuck')go('getup',1.1);
   else{play(e,'idle');if(n=='getup')e.cool=.5}}
  e.y=clamp(e.y,TOP+45,BOTTOM-15);e.x=clamp(e.x,S.cam+110,S.cam+VW-110);return}
 if(!e.rage&&e.hp<=e.max/2){e.rage=true;go('roar');sfx.roar();S.shake=.5;say('Now he is hungry!',2.4);return}
 e.dir=dx<0?-1:1;e.cool=Math.max(0,e.cool-dt*q);
 if(!e.plan?.length)e.plan=Math.random()<.5?['smash','charge','inhale','smash','charge']:['smash','inhale','smash','charge'];
 const next=e.plan[0],want=next=='smash'?215:next=='charge'?470:380,mx=clamp(h.x-e.dir*want,S.cam+130,S.cam+VW-130)-e.x,far=Math.abs(mx)>24||ay>30;e.wait=(e.wait||0)+dt;
 if(far){e.x+=clamp(mx,-(next=='smash'?125:105)*q*dt,125*q*dt);e.y+=clamp(dy,-85*q*dt,85*q*dt);play(e,'walk',q);tick(e,dt,foot)}else{play(e,'idle');tick(e,dt)}
 e.y=clamp(e.y,TOP+45,BOTTOM-15);
 if(e.cool<=0&&!S.spell&&(next=='smash'?ax<300&&ay<44:!far||e.wait>1.6||next=='inhale')){e.plan.shift();e.wait=0;e.cool=rnd(.7,1.3);go(next=='charge'?'rear':next=='inhale'?'breath':'smash',q);sfx.cackle()}
 else if(next=='smash'&&e.wait>4){e.plan.shift();e.plan.unshift('charge');e.wait=0}}
// cracks that run along the road, and the salad
function bossStep(dt){const h=S.hero;for(const w of S.quakes){w.t+=dt;w.x+=w.dir*430*dt;w.y+=w.vy*dt;if(!w.hit&&Math.abs(h.x-w.x)<36&&Math.abs(h.y-w.y)<34){const hp=h.hp;hurtHero(1,w.x-w.dir*20);if(h.hp<hp)w.hit=true}if(Math.random()<dt*14)puff(w.x,w.y,1)}
 S.quakes=S.quakes.filter(w=>w.t<1.7&&w.y>TOP-20&&w.y<BOTTOM+30);
 const s=S.salad,e=S.foes.find(e=>e.kind==N);if(!s)return;if(!e||e.dead){S.salad=null;return}s.t+=dt;
 if(s.sent){const a=e.x+e.dir*70-s.x,b=e.y-s.y,c=225-s.z,d=Math.hypot(a,b,c)||1,v=Math.min(d,950*dt);s.x+=a/d*v;s.y+=b/d*v;s.z+=c/d*v;if(d<40){S.salad=null;e.hp=Math.max(1,e.hp-3);e.flash=.22;e.busy=true;restart(e,'poison');sfx.munch()}return}
 if(s.z>0){s.vz-=1100*dt;s.z=Math.max(0,s.z+s.vz*dt);if(!s.z){puff(s.x,s.y,4);sfx.bonk();float(s.x,s.y-90,'A salad?')}}else{s.x+=clamp(e.x-s.x,-1,1)*38*dt}}
function win(){const h=S.hero;beaten=true;try{localStorage.setItem('clonk-queen','beaten')}catch{}h.frog=0;S.mode='won';sfx.win();S.score+=1000;if(h.ride){dismount();S.horse.x-=200}h.busy=true;h.dir=1;restart(h,'victory');for(let i=0;i<8;i++)drop(['loot_coin','loot_gem'][i%2],h.x+rnd(-190,190),h.y+rnd(-60,60));say('Lunch is saved!',3.6);ahead(4);const run=S;setTimeout(()=>{if(S==run&&S.mode=='won'){S.mode='play';S.banner=null;S.curtain={t:0,to:4}}},4600)}
// ---- the last stand: survive as long as you can ----
// Everybody turns up in random order, more of them all the time, and now and then a boss. S.surv holds the clock and the count
const CROWD=[G,B,K,V,W,U,HK,SN,RK,FZ,FK,...LAST],BOSSES=[[WB,'Big Wobbleton'],[BK,'Old Grumbark'],[N,'King Nom'],[CK,'Queen Victoria Sponge']],
 HUES={grubnik:['green','red','blue','gold'],blorp:['green','blue','pink','orange','purple'],bonyparte:['blue','red','green','purple'],baron:['brown','grey','white','plum'],gristle:['raspberry','teal','plum'],digby:['brown','blue','sand'],honk:['white','grey','black'],snail:['blue','rose','mint'],rocky:['milk','white','mint'],fizz:['cherry','lime','cola'],frank:['classic','hot','veggie'],bull:['brown','night','berry'],clank:['plum','gold','rust'],bomb:['coal','cherry','party'],hydra:['swamp','sea','dusk'],mud:['mud','moss','clay']},
 some=(a,n)=>[...a].sort(()=>Math.random()-.5).slice(0,n),AWAY=new Set(LITE?[...some([RK,FZ,FK,W],3),...some([K,V,U,HK,SN],3)]:[]), // a phone has no room for all the pictures: six of the older ones stay at home, others each time the game is opened
 pick=l=>l[Math.floor(Math.random()*l.length)],clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
let record=0,beaten=false;try{record=+localStorage.getItem('clonk-survival')||0;beaten=localStorage.getItem('clonk-queen')=='beaten'}catch{} // beaten: the Queen, which puts Survival mode on the menu
function warn(big,small,life,mid){S.warn={big,small,life,mid,t:0};sfx.alarm();rumble(.5,300)}
// a fresh try: he starts with what he had when he came in
function survive(){const h=S.hero;if(S.purse)h.hp=h.max;S.purse??={coins:Math.max(10,S.coins),fuel:S.fuel};Object.assign(S,{coins:S.purse.coins,fuel:S.purse.fuel,loot:[],spell:null,go:0,banner:null,stop:0,combo:0,shake:0});
 if(h.ride)dismount();if(S.wheels>=4&&S.fuel>0){if(S.horse.gone)S.horse=actor('splinter',h.x-130,h.y,{armed:true})}else S.horse={gone:true};
 S.surv={t:0,intro:5.4,next:0,kos:0,bosses:0,boss:rnd(28,42),who:null,bag:[]};S.warn=null}
function survOver(){const v=S.surv,t=v.t,best=t>record;if(best){record=t;try{localStorage.setItem('clonk-survival',t.toFixed(1))}catch{}}S.warn=null;
 setTimeout(()=>S.surv==v&&S.mode=='over'&&panel(best?'New record: '+clock(t):'You lasted '+clock(t),(v.kos==1?'1 enemy':v.kos+' enemies')+' and '+(v.bosses==1?'1 boss':v.bosses+' bosses')+' beaten. '+(best?'Nobody has stood here longer!':'The record is '+clock(record)+'.'),'Back to menu'),1300)}
function survStep(dt){const v=S.surv,h=S.hero;if(S.warn&&(S.warn.t+=dt)>S.warn.life)S.warn=null;if(!v)return;
 // beaten: counted once, and bosses leave the ring after a bow
 for(const e of S.foes)if(e.dead){if(!e.counted){e.counted=true;if(!h.color&&!S.loot.some(l=>!l.got&&ARMS[l.k.slice(5)]))treasure({x:clamp(e.x,S.cam+80,S.cam+VW-80),y:e.y},big(e)?.3:.05,30); // no chests here: the beaten drop weapons, one at a time
   if(big(e)){v.bosses++;drop('loot_drumstick',e.x-90,e.y+20);drop('loot_drumstick',e.x+90,e.y+20);coins(4,e.x,e.y+30);say(pick(['Boss down!','What a fight!','The crowd goes wild!']),2.4)}else v.kos++}
  if(big(e)&&(e.bye=(e.bye||0)+dt)>4.5){puff(e.x,e.y-60,16);puff(e.x,e.y-160,12);e.remove=true}}
 for(const l of S.loot)if(l.t>22)l.got=true;
 if(S.mode!='play')return;
 if(v.intro>0){if(!S.warn&&!v.told){v.told=true;warn('WARNING!','Stay alive as long as possible!',5.2,'Survival mode')}v.intro-=dt;return}
 v.t+=dt;const live=S.foes.filter(e=>!e.dead),boss=live.find(big),small=live.length-(boss?1:0),cap=Math.min(LITE?6:8,2+Math.floor(v.t/22)),room=boss?Math.ceil(cap/2):cap;
 if(!small&&!boss)v.next=Math.min(v.next,.3);
 if((v.next-=dt)<=0&&small<room){v.next=rnd(.6,1.4)*Math.max(.7,2.8-v.t/60);let k;do k=pick(Math.random()<.45?LAST:CROWD);while(AWAY.has(k)||k==v.last);v.last=k;const s=Math.random()<.5?1:-1;
  S.foes.push(actor(k,S.cam+(s>0?VW+90:-90),rnd(TOP+60,BOTTOM-40),{color:LITE?HUES[k][0]:pick(HUES[k]),dir:-s,hp:HP[k],max:HP[k],z:k==V?170:0,cool:rnd(.4,1.2),lane:rnd(-60,60)}))}
 if(!boss){v.boss-=dt;if(v.boss<2.6&&!v.who){if(!v.bag.length)v.bag=[...BOSSES].sort(()=>Math.random()-.5);v.who=v.bag.pop();warn('WARNING!',v.who[1]+' is coming!',2.6)}
  if(v.boss<=0){const k=v.who[0],hp=k==CK?TIER*2:Math.round(HP[k]*.6);S.foes.push(actor(k,S.cam+VW+190,k==BK?400:450,{hp,max:hp,dir:-1,enter:true,cool:1,...k==CK&&{anim:'idle2',n:2}}));if(k==BK)for(let i=0;i<5;i++)puff(S.cam+VW*.74+rnd(-90,90),400-i*60,7);v.who=null;v.boss=rnd(24,40)*Math.max(.35,1-v.t/400)}}}
// a band across the middle of the screen, with moving stripes above and below
function drawWarn(){const w=S.warn,a=Math.min(1,w.t*5,(w.life-w.t)*4),still=matchMedia('(prefers-reduced-motion:reduce)').matches,beat=still?.5:.5+.5*Math.sin(w.t*8),H2=128*Math.min(1,w.t*6),Y=372;g.save();g.globalAlpha=Math.max(0,a);
 const v=g.createRadialGradient(VW/2,VH/2,VH*.3,VW/2,VH/2,VW*.62);v.addColorStop(0,'rgba(214,28,52,0)');v.addColorStop(1,`rgba(214,28,52,${.3+.3*beat})`);g.fillStyle=v;g.fillRect(-20,-20,VW+40,VH+40);
 g.fillStyle='rgba(36,14,42,.9)';g.fillRect(-20,Y-H2,VW+40,H2*2);
 for(const s of[-1,1]){const y=Y+s*H2-(s<0?30:0);g.save();g.beginPath();g.rect(-20,y,VW+40,30);g.clip();g.fillStyle='#ffc531';g.fillRect(-20,y,VW+40,30);g.fillStyle=INK;const o=still?0:(w.t*90*s%56+56)%56;for(let x=-112+o;x<VW+80;x+=56){g.beginPath();g.moveTo(x,y+30);g.lineTo(x+28,y+30);g.lineTo(x+58,y);g.lineTo(x+30,y);g.fill()}g.restore();g.fillStyle=INK;g.fillRect(-20,y-5,VW+40,6);g.fillRect(-20,y+29,VW+40,6)}
 if(w.t>.1){const k=1+Math.max(0,.35-w.t)*1.6+.025*beat;g.save();g.translate(VW/2,Y-(w.mid?42:0));g.scale(k,k);text(w.big,0,26,w.mid?124:150,{a:'center',c:beat>.5?'#ff4d5e':'#ff7a5e',f:"'Grenze Gotisch',serif"});g.restore();if(w.mid)text(w.mid,VW/2,Y+52,62,{a:'center',c:'#ffc531'});text(w.small,VW/2,Y+(w.mid?100:76),w.mid?36:38,{a:'center',c:'#fff'})}
 g.restore()}
function drawClock(VW){const v=S.surv,t=clock(v.t),up=record>0&&v.t>record;text(t,VW/2,158,92,{a:'center',c:up?'#ffc531':'#fff',f:"'Baloo 2',sans-serif"});text(up?'New record!':record?'Record '+clock(record):'Survive!',VW/2,190,24,{a:'center',c:'#ffc531'})}
// ---- stage 4, the Royal Banquet ----
// everything that flies, falls or lies about: fist, wafer, crown, ice, drop, puddle, bomb, flame, boom
const near2=(t,rx,ry,top=70)=>{const h=S.hero;return Math.abs(h.x-t.x)<rx&&Math.abs(h.y-t.y)<ry&&h.z<top};
const toss2=(k,e,x,y,T,o={})=>S.feast.push({k,from:e,x:e.x+e.dir*(o.dx||40),y:e.y,z:o.z||110,t:0,vx:(x-e.x-e.dir*(o.dx||40))/T,vy:(y-e.y)/T,vz:(980*T*T/2-(o.z||110))/T,color:e.color,spin:Math.random()*6,...o.o});
function feastStep(dt){const h=S.hero;
 // how fast he is really going, so that things can be aimed where he is heading
 const gx=(h.x-(h.ox??h.x))/dt,gy=(h.y-(h.oy??h.y))/dt;h.ox=h.x;h.oy=h.y;h.gx=(h.gx||0)*.8+clamp(gx,-420,420)*.2;h.gy=(h.gy||0)*.8+clamp(gy,-300,300)*.2;
 for(const t of S.feast){t.t+=dt;const e=t.from,was=t.t-dt;
  if(t.sent&&t.k!='fist'&&t.k!='helm'){ // on its way back to whoever threw it
   if(!e||e.dead){t.gone=true;puff(t.x,t.y-t.z,4);continue}
   const a=e.x-t.x,b=e.y+1-t.y,c=(big(e)?190:80)-t.z,l=Math.hypot(a,b,c)||1,v=Math.min(l,1050*dt);t.x+=a/l*v;t.y+=b/l*v;t.z+=c/l*v;
   if(l<46||t.st>S.time+3){t.gone=true;const dir=a<0?-1:1;if(t.k=='bomb'){sfx.egg();S.shake=.2;S.feast.push({k:'boom',x:e.x,y:e.y+3,z:120,t:0});big(e)?hurtCake(e,3,dir,{nut:1}):hurtFoe(e,3,dir,{push:260})}else{sfx.bonk();hurtFoe(e,t.k=='crown'?2:1,dir,{push:200,heavy:t.k=='crown'?1:0})}}continue}
  if(t.k=='fist'||t.k=='helm'){
   if(e.dead){t.gone=true;puff(t.x,t.y-50,6);continue}
   if(!t.back){t.x+=t.dir*570*dt;if(t.t>.85||t.x<S.cam+30||t.x>S.cam+VW-30)t.back=true}
   else{const a=e.x-t.x,b=e.y-t.y,d=Math.hypot(a,b)||1,v=Math.min(d,(t.sent?1050:600)*dt);t.x+=a/d*v;t.y+=b/d*v;if(d<34){t.gone=true;e.fist=null;if(t.sent)hurtFoe(e,2,t.dir*-1,{push:240,heavy:1});else if(e.anim=='wait'){restart(e,t.k=='helm'?'grab':'catch');sfx.bonk()}continue}}
   if(!t.sent&&!t.hit&&near2(t,52,28)){t.hit=true;const hp=h.hp;hurtHero(1,t.x);if(h.hp<hp)t.back=true}}
  else if(t.k=='fire'){t.x+=t.dir*500*dt;if(near2(t,48,24))hurtHero(1,t.x-t.dir*20);if(t.x<S.cam-90||t.x>S.cam+VW+90||t.t>3)t.gone=true}
  else if(t.k=='bubble'){const a=h.x-t.x,b=h.y-t.y,d=Math.hypot(a,b)||1,v=145*dt;t.x+=a/d*Math.min(d,v);t.y+=b/d*Math.min(d,v*.8);t.z=58+12*Math.sin(t.t*4);if(t.t>4.2||near2(t,40,22)){if(t.t<=4.2)hurtHero(1,t.x-h.dir);t.k='pop';t.t=0;sfx.bloop()}}
  else if(t.k=='pop'){if(t.t>.18)t.gone=true}
  else if(t.k=='wafer'){if(was<.75&&t.t>=.75){sfx.stab();puff(t.x,t.y,3);if(near2(t,46,26))hurtHero(1,t.x-h.dir)}if(was<1.75&&t.t>=1.75){sfx.broken();puff(t.x,t.y-20,3)}if(t.t>2.1)t.gone=true}
  else if(t.k=='splat'){if(t.t>.27)t.gone=true}
  else if(t.k=='pie'){t.vz-=980*dt;t.x+=t.vx*dt;t.y+=t.vy*dt;t.z+=t.vz*dt;const at=t.vz<0&&t.z<100&&near2(t,44,26);if(at)hurtHero(1,t.x-h.dir);if(at||t.z<=0){t.k='splat';t.t=0;t.z=0;sfx.splat()}}
  else if(t.k=='crown'){t.x+=t.dir*760*dt;if(!t.hit&&near2(t,50,28)){t.hit=true;hurtHero(1,t.x-t.dir*20)}if(t.x<S.cam-90||t.x>S.cam+VW+90)t.gone=true}
  else if(t.k=='ice'||t.k=='drop'||t.k=='bomb'&&!t.down){t.vz-=980*dt;t.x+=t.vx*dt;t.y+=t.vy*dt;t.z+=t.vz*dt;
   if(t.k=='ice'&&t.vz<0&&t.z<100&&near2(t,44,26)&&!h.ride){t.z=0;hurtHero(1,t.x-h.dir)}
   if(t.z<=0){t.z=0;t.y=clamp(t.y,TOP+4,BOTTOM-3);if(t.k=='ice'){t.k='shards';t.t=0;sfx.clink()}else if(t.k=='drop'){t.k='puddle';t.t=0;sfx.splat()}else{t.down=true;t.t=0;sfx.bonk()}}}
  else if(t.k=='bomb'){if(t.t>1.15){t.k='boom';t.t=0;t.z=0;S.shake=Math.max(S.shake,.2);sfx.egg();sfx.splat();rumble(.5,140);if(near2(t,102,46))hurtHero(1,t.x);for(const f of [...S.foes])if(!big(f)&&!f.dead&&Math.abs(f.x-t.x)<105&&Math.abs(f.y-t.y)<48)hurtFoe(f,3,f.x<t.x?-1:1,{push:260,lift:300})}}
  else if(t.k=='shards'){if(t.t>.3)t.gone=true}else if(t.k=='boom'){if(t.t>.4)t.gone=true}
  else if(t.k=='puddle'){if(t.t<5&&S.mode=='play'&&!h.slip&&!h.busy&&!h.ride&&!(h.frog>0)&&h.anim=='run'&&near2(t,50,15,1)){h.slip=1.8;h.busy=true;h.queue=false;h.vx=h.dir*620;restart(h,'hit',.9);sfx.skid();float(h.x,h.y-210,'Mustard!')}if(t.t>5.6)t.gone=true}
  else if(t.k=='flame'){if(was<.6&&t.t>=.6){sfx.flap();if(near2(t,44,24))hurtHero(1,t.x-h.dir)}else if(t.t>.6&&t.t<1.7&&near2(t,32,14,30))hurtHero(1,t.x-h.dir);if(t.t>1.9)t.gone=true}}
 S.feast=S.feast.filter(t=>!t.gone)}
// what a blow does to the three of them, once it has been counted
function feastHit(e,dir,a){const heavy=!!a?.heavy;e.dir=-dir;e.bite=null;e.fly=false;e.snack=null;
 if(e.low){e.vx=dir*90;e.busy=true;return}
 if(e.kind==RK&&heavy&&!a.magic){e.busy=true;e.hold=2.4;restart(e,'crumble');sfx.collapse();float(e.x,e.y-240,'Crumbled!');return}
 if(e.kind==FZ&&(e.anim=='rocket'||e.anim=='launch')){restart(e,'crash');return}
 e.blows=(e.blows||0)+1;restart(e,'hit',1.2)}
function feastFoe(e,dt,dx,dy,ax,ay,calm,free){const h=S.hero,go=(n,r=1)=>{e.busy=true;e.struck=false;e.t2=0;restart(e,n,r)},on=e.x>S.cam+60&&e.x<S.cam+VW-60,ahead=(h.x-e.x)*e.dir;
 if(e.whirl){e.bite=null;e.fly=false;if(e.anim!='hit')play(e,'hit');tick(e,dt);return}
 if(calm&&!e.fly){e.bite=null;if(e.anim!='idle')play(e,'idle');e.busy=false;tick(e,dt);return}
 if(e.busy){e.t2=(e.t2||0)+dt;const n=e.anim;
  if(e.kind==FK&&e.bite){const b=e.bite,q=e.t2;b.at=q<.15?b.to*(1-(1-q/.15)**3):q<.46?b.to:b.to*Math.max(0,1-(q-.46)/.14);tick(e,dt);
   if(!e.struck&&q<.46&&ahead>20&&ahead<b.at+165&&ay<25){const hp=h.hp;hurtHero(1,e.x);if(h.hp<hp){e.struck=true;sfx.bite();e.t2=Math.max(q,.46)}}
   if(q>.6){e.bite=null;if(e.struck){go('snap');e.struck=true}else{go('knot');e.hold=2.5;sfx.squeak();float(e.x,e.y-220,'Tied up!')}}return}
  if(n=='rocket'){const h2=e.t2;if(h2<.55)e.z+=1300*dt;else if(h2<1.75&&!calm){e.z=700;const v=330*dt;e.x+=clamp(dx,-v,v);e.y+=clamp(dy,-v*.6,v*.6)}else{e.z-=1500*dt;if(e.z<=0){e.z=0;e.vz=0;e.fly=false;S.shake=.25;rumble(.7,200);sfx.splat();sfx.pot();puff(e.x-60,e.y,6);puff(e.x+60,e.y,6);if(Math.abs(h.x-e.x)<84&&Math.abs(h.y-e.y)<38)hurtHero(1,e.x);go('crash');float(e.x,e.y-230,'Pop!');return}}tick(e,dt);return}
  if(n=='dash'){e.x+=e.dir*590*dt;e.y+=clamp(dy,-55*dt,55*dt);tick(e,dt,f=>{if(f%3==0)sfx.hop()});if(Math.random()<dt*16)puff(e.x-e.dir*110,e.y,1);if(!e.struck&&ax<92&&ay<26){e.struck=true;hurtHero(1,e.x)}if(e.t2>1.5||(e.x-S.cam-(e.dir>0?VW-90:90))*e.dir>0){e.busy=false;e.cool=rnd(.7,1.3);play(e,'idle')}return}
  if(n=='pile'||n=='flat'||n=='knot'){tick(e,dt);if((e.hold-=dt)<=0)go(n=='pile'?'rebuild':n=='flat'?'refresh':'untie');return}
  if(n=='shake'&&e.kind==FZ){e.dir=dx<0?-1:1;e.y+=clamp(dy,-95*dt,95*dt);tick(e,dt);if(e.t2>.95){go('pop');sfx.charge()}return}
  if(n=='sing'){tick(e,dt);if(e.t2>1.5){e.busy=false;for(const o of S.foes)if(o!==e&&!o.dead&&o.hp<o.max){o.hp++;float(o.x,o.y-230,'Bravo!')}play(e,'idle')}return}
  if(n=='munch'){tick(e,dt,f=>{if(f%2)sfx.munch()});if(e.t2>2.3){if(e.snack){e.snack.got=true;e.snack=null;e.hp=Math.min(e.max,e.hp+1)}e.busy=false;play(e,'idle')}return}
  if(n=='wait'){tick(e,dt);if(!e.fist||e.t2>3){e.fist=null;e.busy=false;play(e,'idle')}return}
  if(n=='stomp'&&e.f>0&&e.f<4){e.x+=clamp(dx,-210*dt,210*dt);e.y+=clamp(dy,-90*dt,90*dt)}
  if(n=='duel'||n=='toss')e.y+=clamp(dy,-40*dt,40*dt);
  tick(e,dt,f=>{
   if(n=='toss'&&e.kind==RK&&f==3){e.fist={k:'fist',from:e,x:e.x+e.dir*70,y:e.y,z:60,dir:e.dir,t:0,color:e.color};S.feast.push(e.fist);sfx.throw()}
   if(n=='toss'&&e.kind==FZ&&f==2){toss2('ice',e,h.x+(h.gx||0)*.25,h.y+(h.gy||0)*.2,.62,{z:175});sfx.throw()}
   if(n=='stomp'&&f==4){S.shake=.25;rumble(.7,200);sfx.stomp();puff(e.x-70,e.y,5);puff(e.x+70,e.y,5);if(ax<112&&ay<40)hurtHero(1,e.x);for(let i=0;i<3;i++)S.feast.push({k:'wafer',from:e,z:0,color:e.color,t:-.22*i,x:clamp(i?h.x+(i>1?-1:1)*rnd(90,190):h.x+(h.gx||0)*.25,S.cam+40,S.cam+VW-40),y:clamp(i?h.y+rnd(-60,60):h.y,TOP+8,BOTTOM-4)})}
   if(n=='duel'&&(f==2||f==5)){sfx.stab();if(ahead>-20&&ahead<205&&ay<34&&!e.struck){const hp=h.hp;hurtHero(1,e.x);e.struck=h.hp<hp}}
   if(n=='pop'&&f==2){S.feast.push({k:'crown',from:e,x:e.x+e.dir*70,y:e.y,z:95,dir:e.dir,t:0,color:e.color});sfx.burst();sfx.kettle();S.shake=.12}
   if(n=='shake'&&e.kind==FK&&(f==2||f==4||f==6)){const s=f==4?-1:1,x=f==6?h.x+(h.gx||0)*.4:e.x+s*rnd(130,300);toss2('drop',e,clamp(x,S.cam+50,S.cam+VW-50),f==6?h.y:clamp(e.y+rnd(-90,90),TOP+10,BOTTOM-6),.6,{z:120,dx:0});sfx.pour()}
   if(n=='snack'&&f==3){e.hp=Math.min(e.max,e.hp+2);sfx.eat();float(e.x,e.y-250,'Yum!')}
   if(n=='rebuild'&&f==4)sfx.rebuild();if(n=='refresh'&&f==2)sfx.bloom()});
  if(e.done){
   if(n=='toss'&&e.kind==RK){go('wait');return}if(n=='crumble'){go('pile');return}
   if(n=='guard'){if(e.t2>1.5){e.busy=false;e.blows=0;play(e,'idle')}return}if(n=='block'){const q=e.t2;go('guard',3);e.t2=.7;return}
   if(n=='pop'||n=='crash'){go('flat');e.hold=n=='pop'?1.7:2.4;return}
   if(n=='launch'){go('rocket');e.fly=true;sfx.wind();return}
   if(n=='crouch'){const room=e.dir>0?S.cam+VW-60-e.x:e.x-S.cam-60;go('front');e.bite={to:clamp(room-130,40,430),at:0};sfx.jump();return}
   if(n=='hit'&&e.kind==RK&&e.blows>1){go('guard');return}
   e.busy=false;e.cool=Math.max(e.cool,rnd(.4,.9));play(e,'idle')}
  return}
 e.dir=dx<0?-1:1;
 // Duke Frankfurter smells a drumstick that has been left lying about
 if(e.kind==FK){if(e.snack&&(e.snack.got||!S.loot.includes(e.snack)))e.snack=null;if(!e.snack&&!e.fed){const l=S.loot.find(l=>l.k=='loot_drumstick'&&l.t>3&&Math.abs(l.x-e.x)<520);if(l){e.snack=l;e.fed=true}}
  if(e.snack){const a=e.snack.x-e.x,b=e.snack.y-3-e.y,m=a-Math.sign(a)*118;e.dir=a<0?-1:1;if(Math.abs(m)<14&&Math.abs(b)<10){go('munch');float(e.x,e.y-220,'Snack!');return}e.x+=clamp(m,-210*dt,210*dt);e.y+=clamp(b,-120*dt,120*dt);play(e,'walk',1.5);tick(e,dt);if((e.sniff=(e.sniff||0)+dt)>4)e.snack=null;return}}
 if(free&&on&&e.cool<=0&&!S.spell){const r=Math.random();e.cool=rnd(1.1,2);
  if(e.kind==RK){if(e.hp<=3&&!e.ate){e.ate=true;go('snack');return}if(ay<28&&ax>150&&ax<640&&r<.65){go('toss');return}if(ax<430&&ay<150){go('stomp');sfx.jump();return}}
  else if(e.kind==FZ){const pal=S.foes.some(o=>o!==e&&!o.dead&&o.hp<o.max);if(ay<28&&ax<200){go('duel');return}if(pal&&r<.2){go('sing');sfx.cackle();return}if(r<.45&&ax<620){go('toss');return}if(r<.75&&ay<120){go('shake');sfx.kettle();return}go('launch');sfx.kettle();return}
  else{if(ay<24&&ax>150&&ax<520&&r<.55){go('crouch');sfx.squeak();return}if(ay<60&&r<.8){go('dash');sfx.charge();return}if(r>.6){go('shake');return}}
  e.cool=.25}
 const far=e.kind==RK?300:e.kind==FZ?(e.lane>0?170:330):300,v=!on?150:e.kind==RK?72:e.kind==FZ?105:135,mx=clamp(h.x-e.dir*far,S.cam+80,S.cam+VW-80)-e.x,my=h.y+(ax>420?(e.lane||0):0)-e.y,d=Math.hypot(mx,my);
 if(d>18){e.x+=mx/d*Math.min(d,v*dt);e.y+=my/d*Math.min(d,v*.75*dt);play(e,'walk',on?1:1.5)}else play(e,'idle');tick(e,dt)}
// The four of The Last Stand. Each has one strong attack that leaves him helpless when it misses
function lastHit(e,dir,a){const heavy=!!a?.heavy&&!a.magic;e.dir=-dir;if(e.kind==MD)e.vx*=.45;if(e.low){e.vx=dir*80;e.busy=true;return}
 // too heavy to be kept in place: a light hit does not stop his slam, and the third hit in a row sends him into the floor
 if(e.kind==MD&&!a?.magic){if(e.anim=='slam'&&!heavy)return;e.blows=S.time-(e.blowT||-9)<2?(e.blows||0)+1:1;e.blowT=S.time;if(e.blows>2){e.blows=0;e.t2=0;e.struck=false;restart(e,'sink');sfx.squish();return}}
 if(e.fist){e.fist.gone=true;e.fist=null}
 // knock Boomsley away and he goes off somewhere else, among his friends for instance
 if(e.kind==BO&&['tuck','roll','tick'].includes(e.anim)){e.vx=dir*(heavy?2300:1500);if(e.anim!='tick'){restart(e,'tick');e.t2=0}float(e.x,e.y-240,'Return to sender!');return}
 if(e.kind==BH&&e.anim=='charge'){if(heavy){restart(e,'trip');e.t2=0;e.hold=2.4}else e.vx=0;return}
 if(e.kind==CC&&heavy){e.t2=0;e.hold=2.4;restart(e,'collapse');sfx.collapse();float(e.x,e.y-240,'In pieces!');return}
 e.blows=(e.blows||0)+1;restart(e,'hit',1.2)}
const BLAST=[135,52];
function lastFoe(e,dt,dx,dy,ax,ay,calm,free){const h=S.hero,go=(n,r=1)=>{e.busy=true;e.struck=false;e.t2=0;restart(e,n,r)},on=e.x>S.cam+60&&e.x<S.cam+VW-60,ahead=(h.x-e.x)*e.dir,rest=()=>{e.busy=false;e.cool=Math.max(e.cool,rnd(.5,1));play(e,'idle')};
 const hurt=()=>{const hp=h.hp;hurtHero(1,e.x);if(h.hp<hp)e.struck=true};
 if(e.whirl){if(e.anim!='hit')play(e,'hit');tick(e,dt);return}
 if(calm){if(e.anim!='idle')play(e,'idle');e.busy=false;tick(e,dt);return}
 if(e.busy){e.t2=(e.t2||0)+dt;const n=e.anim;
  if(['stuck','pieces','dud','knot','dried'].includes(n)){tick(e,dt);if((e.hold-=dt)<=0){go({stuck:'free',pieces:'rebuild',dud:'relight',knot:'untie',dried:'wet'}[n]);if(n=='pieces')sfx.rebuild()}return}
  if(n=='paw'){e.dir=dx<0?-1:1;e.y+=clamp(dy,-70*dt,70*dt);tick(e,dt,f=>{if(f==2)sfx.step()});if(e.t2>.95){go('charge');sfx.charge()}return}
  if(n=='charge'){e.x+=e.dir*(620+(e.max>7?60:0))*dt;e.y+=clamp(dy,-45*dt,45*dt);tick(e,dt,f=>{if(f%3==0)sfx.clop()});if(Math.random()<dt*16)puff(e.x-e.dir*80,e.y,1);if(ax<80&&ay<28)hurt();if(e.struck){go('cheer');return}
   if(ahead<-170||e.t2>1.6||(e.x-S.cam-(e.dir>0?VW-110:110))*e.dir>0){go('trip');e.hold=2.4;sfx.squeal()}return}
  if(n=='cheer'){tick(e,dt);if(e.t2>1)rest();return}
  if(n=='wait'){tick(e,dt);if(!e.fist||e.t2>3){e.fist=null;rest()}return}
  if(n=='spin'){const v=195*dt;e.x+=clamp(dx,-v,v);e.y+=clamp(dy,-v*.6,v*.6);tick(e,dt,f=>{if(f%4==0)sfx.swing()});if(!e.struck&&ax<118&&ay<30)hurt();if(e.t2>1.8)rest();return}
  if(n=='roll'){const v=440*dt;e.dir=dx<0?-1:1;e.x+=clamp(dx,-v,v);e.y+=clamp(dy,-v*.4,v*.4);tick(e,dt,f=>{if(f%4==0)sfx.hop()});if(ax<62&&ay<26||e.t2>1.5){go('tick');sfx.hiss()}return}
  if(n=='lurk'){ // a puddle with a boot in it: it follows him, bubbles, and up comes the rest
   const v=250*dt;e.x+=clamp(dx,-v,v);e.y+=clamp(dy,-v*.65,v*.65);tick(e,dt,f=>{if(f%3==0)sfx.bloop()});if(e.t2>.5&&ax<34&&ay<18||e.t2>2.6){go('rise');sfx.squish()}return}
  if(n=='argue'){tick(e,dt,f=>{if(f%4==0)sfx.squeak()});if(e.t2>1.5)rest();return}
  if(n=='bite'){if(e.f>1&&e.f<7)e.x+=e.dir*105*dt;e.y+=clamp(dy,-40*dt,40*dt)}
  tick(e,dt,f=>{
   if(n=='hook'&&f==2){sfx.swing();if(ahead>-30&&ahead<150&&ay<36)hurt()}
   if(n=='trip'&&f==2){S.shake=.25;rumble(.7,200);sfx.stomp();puff(e.x-60,e.y,6);puff(e.x+60,e.y,6);float(e.x,e.y-240,'Stuck!')}
   if(n=='toss'&&f==3&&e.kind==CC){e.fist={k:'helm',from:e,x:e.x+e.dir*70,y:e.y,z:80,dir:e.dir,t:0,color:e.color};S.feast.push(e.fist);sfx.throw()}
   if(n=='rise'&&f==3){S.shake=.25;rumble(.7,200);sfx.stomp();sfx.splat();if(ax<98&&ay<40)hurt()}
   if(n=='slam'&&f==1)sfx.swing();
   if(n=='slam'&&f==3){S.shake=.3;rumble(.8,220);sfx.stomp();puff(e.x+e.dir*125,e.y,6);if(ahead>-20&&ahead<175&&ay<38)hurt()}
   if(n=='toss'&&f==3&&e.kind==MD){toss2('pie',e,clamp(h.x+(h.gx||0)*.35,S.cam+30,S.cam+VW-30),clamp(h.y+(h.gy||0)*.35,TOP+8,BOTTOM-4),.85,{z:150,dx:45});sfx.throw()}
   if(n=='tick'){sfx.tick();if(f==7)sfx.kettle()}
   if(n=='boom'&&f==1){S.shake=.35;rumble(1,300);sfx.egg();sfx.stomp();sfx.splat();puff(e.x-80,e.y,8);puff(e.x+80,e.y,8);if(ax<BLAST[0]&&ay<BLAST[1])hurt();for(const o of [...S.foes])if(o!==e&&!big(o)&&!o.dead&&Math.abs(o.x-e.x)<BLAST[0]+10&&Math.abs(o.y-e.y)<BLAST[1]+6)hurtFoe(o,3,o.x<e.x?-1:1,{push:300,lift:300})}
   if(n=='bite'&&(f==2||f==4||f==6)){sfx.bite();if(!e.struck&&ahead>-20&&ahead<120+f*11&&ay<34)hurt()}
   if(n=='spit'&&f==2){S.feast.push({k:'fire',from:e,x:e.x+e.dir*95,y:e.y,z:60,dir:e.dir,t:0,color:e.color});sfx.fire()}
   if(n=='spit'&&f==4){S.feast.push({k:'bubble',from:e,x:e.x+e.dir*100,y:e.y,z:60,dir:e.dir,t:0,color:e.color});sfx.bloop()}});
  if(e.done){const next={trip:'stuck',collapse:'pieces',boom:'dud',tie:'knot',tuck:'roll',draw:'spin',tick:'boom',sink:'lurk',crisp:'dried'}[n];
   if(next){const hold=e.hold;go(next);e.hold=n=='boom'?2.3:hold;return}
   if(n=='toss'&&e.kind==CC){go('wait');return}if(n=='rise'&&!e.struck){go('crisp');e.hold=2.4;sfx.broken();float(e.x,e.y-240,'Dried out!');return}if(n=='guard'||n=='block'){if(n=='block')go('guard');return}
   if(n=='bite'){if(e.struck)go('argue');else{go('tie');e.hold=2.5;sfx.squeak();float(e.x,e.y-240,'Tangled!')}return}
   if(n=='hit'&&e.kind==CC&&e.blows>1){e.blows=0;go('guard');return}
   rest()}
  else if(n=='guard'&&e.t2>1.4)rest();
  return}
 e.dir=dx<0?-1:1;
 if(free&&on&&e.cool<=0&&!S.spell){const r=Math.random();e.cool=rnd(1,1.9);
  if(e.kind==BH){if(ax<135&&ay<32){go('hook');return}if(ax>170&&ax<720&&ay<70){go('paw');sfx.hiss();return}}
  else if(e.kind==CC){if(ax>150&&ax<600&&ay<30&&r<.7){go('toss');return}if(ax<300&&ay<110){go('draw');sfx.stab();return}}
  else if(e.kind==BO){if(ax<620&&ay<170){go('tuck');return}}
  else if(e.kind==MD){if(ax<165&&ay<32&&r<.75){go('slam');return}if(ax>200&&ax<640&&r<.45){go('toss');return}if(ax<760){go('sink');sfx.squish();return}}
  else{if(ax<190&&ay<34){go('bite');return}if(ax<720&&ay<60&&r<.8){go('spit');return}if(r>.92){go('argue');return}}
  e.cool=.25}
 const i=LAST.indexOf(e.kind),far=[340,e.lane>0?190:330,240,e.lane>0?165:300,e.lane>0?140:330][i],v=on?[118,100,140,72,74][i]:150,mx=clamp(h.x-e.dir*far,S.cam+80,S.cam+VW-80)-e.x,my=h.y+(ax>420?(e.lane||0):0)-e.y,d=Math.hypot(mx,my);
 if(d>18){e.x+=mx/d*Math.min(d,v*dt);e.y+=my/d*Math.min(d,v*.75*dt);play(e,'walk',on?1:1.5)}else play(e,'idle');tick(e,dt)}
// one picture out of an enemy's sheet; h: how much of it to draw, from the top (to leave out the shadow on the ground)
function pose(kind,color,n,f,x,y,o={}){const A=ART.actors[kind],N=ART.frame,m=A.anims[n],H=o.h||N;g.save();g.translate(x,y);if(o.a!=null)g.globalAlpha=o.a;if(o.rot)g.rotate(o.rot);g.scale((o.dir||1)*(o.s||1),o.s||1);g.drawImage(img[kind+'_'+color]||img[kind],(f%m.ms.length)*N,m.row*N,N,H,-A.ax,-A.ay+(o.dy||0),N,H);g.restore()}
function drawFeast(t,c){const x=t.x-c,q=Math.floor(t.t*14);
 if(t.k=='helm'){shade(x,t.y+3,34,8);pose(CC,t.color,'helm',q,x,t.y-28,{dir:t.dir});return}
 if(t.k=='fire'){shade(x,t.y+3,38,8);pose(HY,t.color,'fire',q,x,t.y-8,{dir:t.dir});return}
 if(t.k=='bubble'||t.k=='pop'){if(!t.sent)shade(x,t.y+3,22,6);pose(HY,t.color,t.k,t.k=='pop'?Math.min(2,Math.floor(t.t*17)):Math.floor(t.t*9),x,t.y-t.z+62);return}
 if(t.k=='pie'){if(!t.sent)shade(x,t.y+3,24,7);pose(MD,t.color,'pie',q,x,t.y-t.z+50,{dir:t.vx<0?-1:1});return}
 if(t.k=='splat'){pose(MD,t.color,'splat',Math.min(2,Math.floor(t.t*11)),x,t.y);return}
 if(t.k=='fist')pose(RK,t.color,'fist',q%8,x,t.y,{dir:t.dir});
 else if(t.k=='wafer'){if(t.t<0)return;if(t.t<.75){const k=t.t/.75;shade(x,t.y+2,16+22*k,5+6*k,'#2a214260');if(t.t>.3)pose(RK,t.color,'wafer',0,x,t.y+79-560*(1-(t.t-.3)/.45),{h:276})}else pose(RK,t.color,'wafer',t.t<.85?1:t.t<1.75?2:3,x,t.y)}
 else if(t.k=='crown')t.sent?pose(FZ,t.color,'crown',q%8,x,t.y-t.z+94,{h:270}):pose(FZ,t.color,'crown',q%8,x,t.y);
 else if(t.k=='ice'){if(!t.sent)shade(x,t.y+3,20,6);pose(FZ,t.color,'ice',q%4,x,t.y-t.z+75,{h:270})}
 else if(t.k=='shards')pose(FZ,t.color,'ice',t.t<.1?4:5,x,t.y);
 else if(t.k=='drop'){shade(x,t.y+3,14,5);pose(FK,t.color,'mustard',q%4,x,t.y-t.z+58,{h:270})}
 else if(t.k=='puddle')pose(FK,t.color,'mustard',t.t<.09?4:t.t<5.2?5:t.t<5.4?6:7,x,t.y);
 else if(t.k=='bomb'){if(!t.sent)shade(x,t.y+3,26,7);g.save();g.translate(x,t.y-t.z-28);g.rotate(t.down&&!t.sent?Math.sin(t.t*(t.t>.6?44:18))*.16:t.t*(t.sent?16:6));if(t.down&&t.t>.6&&Math.floor(t.t*12)%2)g.filter='brightness(1.6)';drawCake('bomb',q%2,0,28,1);g.restore()}
 else if(t.k=='boom')drawCake('boom',t.t<.07?0:t.t<.16?1:t.t<.28?2:3,x,t.y-t.z,1);
 else if(t.k=='flame'){if(t.t<.6){const k=t.t/.6;shade(x,t.y+2,12+18*k,4+6*k,'#a3203f66');drawCake('flame',q%3,x,t.y-620*(1-k),1)}else drawCake('burn',q%3,x,t.y,1,{s:Math.min(1,(1.9-t.t)*4)})}}
// Duke Frankfurter's long bite: his back stays, his front shoots out, and the bun between them is as long as it needs to be
function drawBite(e){const A=ART.actors[FK],N=ART.frame,L=e.bite.at,I=img[FK+'_'+e.color]||img[FK],T=Math.floor(S.time*12),row=n=>A.anims[n].row*N;g.save();g.translate(e.x-S.cam,e.y);g.scale(e.dir,1);if(e.flash>.14)g.filter='brightness(1.9)';
 for(let x=-2;x<L+2;x+=42.5){const w=Math.min(42.5,L+3-x);g.drawImage(I,161,row('mid'),w*.965,N,x,-A.ay,w+.7,N)}
 g.drawImage(I,(T%4)*N,row('rear'),161,N,-A.ax,-A.ay,161,N);const f=e.t2<.15?T%2:2+T%2;g.drawImage(I,f*N+159,row('front'),N-159,N,L-1,-A.ay,N-159,N);g.restore()}
// ---- Queen Victoria Sponge ----
// Three tiers, 22 health each. She feels little until her candles go out, and that happens when she has blown or jumped too hard
const TIER=22,isOut=e=>e.anim.startsWith('out');
function hurtCake(e,d,dir,a){const h=S.hero,out=isOut(e);if(e.enter||e.dead||e.anim.startsWith('lose')||(e.flash>0&&!a?.nut&&(!a||a.magic)))return;
 if(a?.magic){const m=S.spell,left=POINTS[m?.k]-(m?.king||0);if(m?.k=='ghosts')d=3;d=Math.min(d,left||0);if(!(d>0))return;m.king=(m.king||0)+d}
 else if(!a||a==RAM){if(e.ram>S.time)return;e.ram=S.time+.8;d=2;h.vx=-h.dir*760;float(e.x,e.y-430,'How rude!')}
 else if(!out&&!a.nut)d=a.reach?might():1;
 const top=[0,250,330,430][e.n];e.hp-=d;e.flash=.2;S.shake=Math.max(S.shake,a?.heavy?.2:.08);if(!a?.magic&&!a?.nut)S.stop=a?.heavy?.08:.04;S.combo++;S.comboT=1.6;S.score+=50+(S.combo-1)*10;stars(a?.magic||a?.nut?e.x+rnd(-60,60):clamp(h.x+h.dir*110,e.x-80,e.x+80),e.y-130);out?sfx.squish():sfx.bloop();if(a?.heavy){float(e.x,e.y-top,out?'Splat!':'Clonk!');sfx.heavy()}
 for(let i=0;i<4;i++)S.fx.push({x:e.x+rnd(-80,80),y:e.y-rnd(50,top*.6),vx:rnd(-160,160),vy:-rnd(30,150),r:rnd(4,10),t:0,life:.6,c:['#ff9ec4','#f8d27f','#fff7ee','#e0344f'][i]});
 const low=(e.n-1)*TIER;
 if(e.hp<=low){S.feast=S.feast.filter(t=>t.k!='flame'&&t.k!='bomb');S.quakes=[];
  if(e.n>1){e.hp=low;e.n--;e.busy=true;e.cool=.6;e.plan=null;S.score+=600;restart(e,'lose'+e.n);sfx.split();rumble(1,400);const s=e.x>S.cam+VW/2?-1:1;drop(e.n==2?'loot_slice':'loot_drumstick',e.x+s*190,e.y+20);coins(3,e.x+s*190,e.y+10);if(e.n==1)e.rage=true}
  else{e.hp=0;e.dead=e.busy=true;S.score+=2500;restart(e,'beaten');sfx.beaten();S.shake=.4;rumble(1,500)}}
 else if(!e.busy&&a?.heavy&&!a.magic&&!(e.firm>S.time)){e.firm=S.time+5;e.busy=true;e.t2=0;restart(e,'hit'+e.n)}}
function cakeStep(e,dt){e.n??=3;const h=S.hero,go=(n,r=1)=>{e.busy=true;e.struck=false;e.t2=0;restart(e,n+e.n,r)},q=[0,1.45,1.3,1.15][e.n],dx=h.x-e.x,ax=Math.abs(dx),dy=h.y-e.y,ay=Math.abs(dy);
 e.flash=Math.max(0,e.flash-dt);if(e.zap>0)e.zap-=dt;if(e.soot>0)e.soot-=dt;
 if(e.dead){e.t2=(e.t2||0)+dt;tick(e,dt,f=>{if(e.anim=='beaten'&&f==4){sfx.splat();S.shake=.2}if(e.anim=='sorry'&&f==0)sfx.sob()});
  if(e.anim=='beaten'&&e.done){restart(e,'sorry');e.t2=0;float(e.x,e.y-270,'Oh, crumbs…')}
  else if(e.anim=='sorry'&&e.t2>2.4&&!S.surv){restart(e,'friends');sfx.bloom();const s=e.x>S.cam+VW/2?-1:1;S.loot.push({k:'lunch',x:e.x+s*70,y:clamp(e.y+30,TOP+40,BOTTOM-20),z:150,vz:330,vx:s*150,t:0});float(e.x,e.y-290,'Stay for cake?');say('Your lunch is back!',5)}return}
 if(e.enter){play(e,'walk'+e.n);e.dir=-1;e.x-=150*dt;tick(e,dt);if(e.x<S.cam+VW-270){e.enter=false;go('relight');sfx.roar();S.shake=.4;rumble(.8,400);say('Queen Victoria Sponge!',2.8);float(e.x,e.y-450,'We are not amused!')}return}
 if(S.mode!='play'){if(e.anim!='idle'+e.n)play(e,'idle'+e.n);e.busy=false;tick(e,dt);return}
 if(!rolling(h)&&!h.ride&&ax<(e.n>1?88:58)&&ay<24)h.x=clamp(h.x+(dx<0?-1:1)*260*dt,S.cam+40,S.cam+VW-40);
 const wall=()=>{e.x=clamp(e.x,S.cam+140,S.cam+VW-140);e.y=clamp(e.y,TOP+45,BOTTOM-15)},puffed=t=>{go('out');e.hold=t;sfx.lose&&sfx.poof();float(e.x,e.y-[0,290,370,460][e.n],'Candles out!')};
 if(e.n<3&&!isOut(e)&&!/lose|fire|relight/.test(e.anim)&&!S.spell&&(e.drip=(e.drip??1)-dt)<=0){e.drip=e.n>1?2.6:1.7;S.feast.push({k:'flame',from:e,z:0,t:0,x:clamp(h.x+(h.gx||0)*.4,S.cam+40,S.cam+VW-40),y:clamp(h.y+(h.gy||0)*.4,TOP+8,BOTTOM-4)})}
 if(e.busy){e.t2+=dt;const n=e.anim.replace(/\d$/,'');
  if(n=='out'){tick(e,dt);if((e.hold-=dt)<=0){go('relight');sfx.fire()}return}
  if(n=='fire'){tick(e,dt);if((e.next=(e.next||0)-dt)<=0){e.next=[0,.17,.2,.24][e.n];e.lit=(e.lit||0)+1;const aim=e.lit%2;S.feast.push({k:'flame',from:e,z:0,t:0,x:clamp(aim?h.x+(h.gx||0)*.35+rnd(-20,20):S.cam+rnd(60,VW-60),S.cam+40,S.cam+VW-40),y:clamp(aim?h.y+(h.gy||0)*.35:rnd(TOP+30,BOTTOM-10),TOP+8,BOTTOM-4)})}if(e.t2>2.7)puffed(2.6);return}
  if(n=='swing'&&e.f<2){e.dir=dx<0?-1:1;e.y+=clamp(dy,-75*q*dt,75*q*dt);e.x+=clamp(dx-e.dir*190,-90*q*dt,90*q*dt)}
  if(n=='thump'&&e.f>0&&e.f<4){e.x+=clamp(dx,-430*q*dt,430*q*dt);e.y+=clamp(dy,-240*q*dt,240*q*dt)}
  tick(e,dt,f=>{
   if(n=='swing'&&f==2)sfx.swing();
   if(n=='swing'&&f==3){sfx.smash();const fx=dx*e.dir;if(fx>-40&&fx<(e.n>1?285:215)&&ay<50){const hp=h.hp;hurtHero(1,e.x);if(h.hp<hp)h.vx=e.dir*820}}
   if(n=='throw'&&f==3){sfx.throw();const s=dx<0?-1:1;[[h.x+(h.gx||0)*.3,h.y],[e.x-s*rnd(220,420),e.y+rnd(-90,90)],[h.x+s*rnd(110,190),h.y+rnd(-80,80)],...(e.n<3?[[h.x-s*rnd(110,190),h.y+rnd(-80,80)]]:[])].forEach(([x,y],i)=>toss2('bomb',{...e,dir:i==1?-s:s},clamp(x,S.cam+60,S.cam+VW-60),clamp(y,TOP+20,BOTTOM-8),.75,{z:[0,190,250,330][e.n],dx:70,o:{from:e}}))}
   if(n=='thump'&&f==4){S.shake=.4;rumble(.9,280);sfx.stomp();sfx.splat();puff(e.x-120,e.y,7);puff(e.x+120,e.y,7);if(ax<[0,95,130,155][e.n]&&ay<52)hurtHero(1,e.x);for(const s of[-1,1])for(const vy of e.n>2?[-60,60]:[-130,0,130])S.quakes.push({x:e.x+s*120,y:e.y,dir:s,vy,t:0,n:0,cream:1})}
   if(n=='lose'&&f==4){S.shake=.4;sfx.splat();sfx.pop&&sfx.pop();float(e.x,e.y-[0,300,390][e.n],e.n>1?'My bottom tier!':'My other tier!')}if(n=='lose'&&f==6){sfx.stomp();S.shake=.3}
   if(n=='lose'&&f==8){sfx.roar();say(e.n>1?'Two tiers left!':'One furious cupcake!',2.4)}});
  wall();
  if(e.done){if(n=='blow'){go('fire');e.next=0;sfx.fire();return}if(n=='thump'&&++e.jumps>(e.n>1?1:2)){e.jumps=0;puffed(1.8);return}
   if(n=='thump'){go('thump',q);sfx.jump();return} // and straight up again
   if(n=='swing'&&e.n<3&&(e.chain=(e.chain||0)+1)<4-e.n&&ax<330){go('swing',q*1.1);return}e.chain=0; // two swings in a row, then three
   e.busy=false;e.cool=Math.max(e.cool||0,rnd(.3,.65)/q);play(e,'idle'+e.n)}
  return}
 e.jumps=e.jumps||0;e.dir=dx<0?-1:1;e.cool=Math.max(0,(e.cool||0)-dt*q);if(!e.plan?.length)e.plan=Math.random()<.5?['swing','throw','blow','swing','thump']:['throw','swing','thump','swing','blow'];
 const next=e.plan[0],want=next=='swing'?195:next=='thump'?260:400,mx=clamp(h.x-e.dir*want,S.cam+150,S.cam+VW-150)-e.x,sw=next=='swing';e.wait=(e.wait||0)+dt;
 if(Math.abs(mx)>24||sw&&ay>24){e.x+=clamp(mx,-130*q*dt,130*q*dt);e.y+=clamp(dy,-85*q*dt,85*q*dt);play(e,'walk'+e.n,q)}else play(e,'idle'+e.n);tick(e,dt,f=>{if(f==3&&e.anim.startsWith('walk'))sfx.hop()});wall();
 if(e.cool<=0&&!S.spell&&(sw?ax<285&&ay<42:Math.abs(mx)<60||e.wait>1.4||next=='thump')){e.plan.shift();e.wait=0;go(next,q);if(next=='thump')sfx.jump();if(next=='blow')sfx.inhale()}
 else if(sw&&e.wait>3.5){e.plan.shift();e.plan.unshift('thump');e.wait=0}}
function drawCake(n,f,x,y,dir=1,o={}){const a=CAKEART.anims[n],c=CAKEART.cells[a.c[Math.min(f,a.c.length-1)]];g.save();g.translate(x,y);g.scale(dir*(o.s||1),o.s||1);if(o.f)g.filter=o.f;g.drawImage(img.cake_art,c[0],c[1],c[2],c[3],-c[4],-c[5],c[2],c[3]);g.restore()}
function drawQueen(e){drawCake(e.anim,e.f,e.x-S.cam,e.y,e.dir,{f:e.zap>0?(beat()%2?'brightness(0)':'brightness(0) invert(1)'):e.flash>.12?'brightness(1.35)':e.soot>0?`brightness(${1-.5*Math.min(1,e.soot)})`:''})}
// paper confetti drifts through the hall
function confetti(c){const col=['#ff5f8a','#4f9bff','#ffd23f','#5fd08a','#b58cf5','#fff'];for(let i=0;i<30;i++){const y=(i*97+S.time*(46+i%5*13))%820-50,x=((i*263+Math.sin(S.time*1.3+i)*34-c*1.12)%(VW+120)+VW+120)%(VW+120)-60,a=Math.sin(S.time*(2+i%3)+i);g.save();g.translate(x,y);g.rotate(i+S.time*.8);g.scale(1,Math.max(.15,Math.abs(a)));g.fillStyle=col[i%6];g.fillRect(-6,-4,12,8);g.restore()}}
function foeStep(e,dt){if(e.kind==N)return kingStep(e,dt);if(e.kind==BK)return barkStep(e,dt);if(e.kind==WB)return wobbleStep(e,dt);if(e.kind==CK)return cakeStep(e,dt);const h=S.hero,dx=h.x-e.x,dy=h.y-e.y,ax=Math.abs(dx),ay=Math.abs(dy);e.flash=Math.max(0,e.flash-dt);if(e.zap>0)e.zap-=dt;if(e.soot>0){e.soot-=dt;if(Math.random()<dt*7)S.fx.push({x:e.x+rnd(-20,20),y:e.y-70*e.scale,vx:rnd(-12,12),vy:-70,r:rnd(4,8),t:0,life:.5,c:'#fff'})}e.cool=Math.max(0,(e.cool||0)-dt*ZEAL[S.stage]);e.x+=e.vx*dt;e.vx*=Math.exp(-7*dt);
 if(!e.fly&&(e.kind!=V||e.down||e.dead)&&(e.vz||e.z>0)){e.vz-=1500*dt;e.z+=e.vz*dt;if(e.z<=0){e.z=0;e.vz=0;puff(e.x,e.y,3)}}
 const slime=e.kind=='blorp',calm=S.mode!='play',free=S.foes.filter(o=>o!==e&&!o.dead&&BUSY.has(o.anim)).length<PAIRS[S.stage]; // they take turns
 if(e.dead){tick(e,dt);if(e.done)e.gone=(e.gone||0)+dt;return}
 // no hitting from outside the screen, where the hero can't reach: they walk in, and then they stay in
 if(S.lock!==null&&e.kind!=V&&!e.whirl){const lo=S.lock+45,hi=S.lock+VW-45;if(e.x>=lo&&e.x<=hi)e.seen=true;else if(e.seen)e.x=clamp(e.x,lo,hi);else e.x+=(e.x<lo?1:-1)*90*dt}
 // in the last stand he may run off and leave them behind: they hurry after him, and do nothing until he can see them
 else if(S.surv&&!e.whirl&&(e.x<S.cam+45||e.x>S.cam+VW-45)){e.x+=(e.x<S.cam+45?1:-1)*190*dt;if(!e.busy)e.cool=Math.max(e.cool,.35)}
 if(e.skull)skullStep(e,dt);
 if(e.kind==V){batStep(e,dt,dx,dy,ax,ay,calm,free);e.z>40?e.y=clamp(e.y,TOP,BOTTOM):block(e);return}
 if(e.kind==W){witchStep(e,dt,dx,dy,ax,ay,calm,free);block(e);return}
 if(e.kind==HK){gooseStep(e,dt,dx,dy,ax,ay,calm,free);block(e);return}
 if(e.kind==SN){snailStep(e,dt,dx,dy,ax,ay,calm,free);block(e);return}
 if(isLast(e)){lastFoe(e,dt,dx,dy,ax,ay,calm,free);block(e);return}
 if(e.kind==RK||e.kind==FZ||e.kind==FK){feastFoe(e,dt,dx,dy,ax,ay,calm,free);block(e);return}
 if(e.kind==U){moleStep(e,dt,dx,dy,ax,ay,calm,free);e.under||e.anim=='pop'||e.anim=='stuck'?e.y=clamp(e.y,TOP,BOTTOM):block(e);return}
 if(e.busy){
  tick(e,dt,f=>{if(e.anim=='attack'&&f==4&&!e.struck){sfx.stab();const fx=(h.x-e.x)*e.dir;if(fx>-20&&fx<215&&Math.abs(h.y-e.y)<36)hurtHero(1,e.x)}
   if(e.anim=='club'&&f==4&&!e.struck){sfx.bones();const fx=(h.x-e.x)*e.dir;if(fx>-20&&fx<185&&Math.abs(h.y-e.y)<36)hurtHero(1,e.x)}
   if(e.anim=='throw'&&f==3){e.skull={x:e.x+e.dir*30,y:e.y,dir:e.dir,t:0,spin:0};sfx.throw()}
   if(e.anim=='rebuild'&&f==4)sfx.rebuild();
   if(e.anim=='belly_flop'&&f==8){S.shake=.12;puff(e.x,e.y,6);sfx.splat();if(Math.abs(h.x-e.x)<135*e.scale&&Math.abs(h.y-e.y)<42)hurtHero(1,e.x)}});
  if(e.anim=='belly_flop'&&e.f>=4&&e.f<8){e.x+=e.aim[0]*dt;e.y+=e.aim[1]*dt}
  if(e.done){e.busy=false;
   if(e.anim=='throw'&&e.skull){e.busy=true;restart(e,'headless');return}
   if(e.anim=='collapse'){e.busy=true;restart(e,'rebuild');return}
   if(e.anim=='rebuild'){e.heap=false;e.hp=3;e.cool=.7;float(e.x,e.y-250,'Good as new!')}
   if(e.splitting){const k=.708;for(const s of[-1,1])S.foes.push(actor('blorp',e.x+s*98*ART.scale,e.y,{color:e.color,scale:k,hp:2,max:2,dir:1,cool:rnd(.5,1.2),lane:s*30}));e.remove=true;return}
   play(e,'idle')}}
 else if(!calm){
  e.dir=dx<0?-1:1;
  if(slime){ // hops toward him, then belly-flops
   if(e.anim=='hop'){tick(e,dt,f=>{if(f==1&&e.hopped){}});if(e.f>=2&&e.f<=6){e.x+=e.aim[0]*dt;e.y+=e.aim[1]*dt}if(e.f==9)e.hopped=true;if(e.hopped&&e.f==0){e.hopped=false;play(e,'idle')}}
   else{tick(e,dt);const near=ax<230&&ay<110;if(e.cool<=0){const d=Math.hypot(dx,dy)||1;if(near&&!free)e.cool=.2;else if(near){e.busy=true;e.struck=false;const t=.235;e.aim=[clamp(dx,-190,190)/t,clamp(dy,-90,90)/t];restart(e,'belly_flop',1);sfx.jump();e.cool=rnd(1.2,2.2)}else{e.aim=[dx/d*290,dy/d*230];restart(e,'hop',1);sfx.hop();e.cool=rnd(.12,.5)}}}}
  else if(e.kind==K){ // keeps his distance and throws his head; swings his arm if you get close
   const side=dx>0?-1:1,tx=clamp(h.x+side*340,S.cam+70,S.cam+VW-70),mx=tx-e.x,my=h.y-e.y,d=Math.hypot(mx,my);
   if(ay<24&&ax>40&&ax<175&&e.cool<=.3&&free){e.busy=true;e.struck=false;restart(e,'club');sfx.cackle();e.cool=rnd(1.2,2)}
   else if(ay<20&&ax>=175&&ax<560&&e.cool<=0&&free&&e.x>S.cam+20&&e.x<S.cam+VW-20){e.busy=true;restart(e,'throw');sfx.cackle();e.cool=rnd(1.6,2.6)}
   else if(d>16){const v=120;e.x+=mx/d*v*dt;e.y+=my/d*v*.8*dt;play(e,'march',1.3);tick(e,dt)}
   else{play(e,'idle');tick(e,dt)}}
  else{ // tiptoes to his side, lines up, then stabs
   const side=dx>0?-1:1,tx=h.x+side*165,ty=h.y+(e.lane||0)*(ax>260?1:0),mx=tx-e.x,my=ty-e.y,d=Math.hypot(mx,my);
   if(ax<205&&ax>60&&ay<26&&e.cool<=0&&free){e.busy=true;e.struck=false;restart(e,'attack',1);sfx.giggle();e.cool=rnd(1.1,2)}
   else if(d>14&&!(e.cool>.8&&ax<260)){const v=125;e.x+=mx/d*v*dt;e.y+=my/d*v*.8*dt;play(e,'tiptoe',1.6);tick(e,dt)}
   else{play(e,'idle');tick(e,dt)}}}
 else{if(e.anim!='idle')play(e,'idle');tick(e,dt)}
 for(const o of S.foes)if(o!==e&&!o.dead&&Math.abs(o.x-e.x)<70&&Math.abs(o.y-e.y)<22)e.y+=(e.y<=o.y?-1:1)*60*dt;
 block(e)}

// the curtain between two stages: closes, everything moves on, opens again
function goStage(n){const h=S.hero,z=STAGES[n];S.stage=n;Object.assign(h,{x:z.x+240,y:470,z:0,vz:0,vx:0,dir:1,hurt:0});if(!h.ride)Object.assign(h,{busy:false,queue:false,frog:0,hopping:false,cast:0}),play(h,'idle');
 S.cam=z.x;S.lock=null;S.foes=[];S.hero.eaten=0;S.toms=[];S.soups=[];S.eggs=[];S.teas=[];S.trail=[];S.roots=[];S.acorns=[];S.feast=[];S.quakes=[];S.marks=[];S.fx=[];S.floats=[];S.salad=null;S.go=3;S.wave=WAVES.findIndex(w=>w.at>=z.x);S.zone=ZONES.findLastIndex(q=>z.x>=q.x);
 // a wheel he missed is waiting further on
 if(!z.survival)S.chests.filter(c=>c.type=='wheel'&&c.state=='chest_closed'&&c.x<z.x).forEach((c,i)=>{c.x=z.x+[1250,2300,3000,4000][i];c.y=540});S.loot=S.loot.filter(l=>l.k=='loot_wheel'||l.x>z.x+200);for(const l of S.loot)if(l.k=='loot_wheel'){l.x=h.x-90;l.y=h.y}
 S.surv=S.warn=null;if(z.survival){S.cam=(z.x+z.end-VW)/2;h.x=S.cam+VW*.4}
 if(!S.horse.gone)Object.assign(S.horse,{x:h.x-130,y:h.y,follow:false,armed:true});if(z.survival)survive()}
function curtainStep(dt){const c=S.curtain;c.t+=dt;
 if(LITE&&!c.moved&&c.t>.55&&!have(c.to)){c.t=.56;if(!filling&&!(c.retry>S.time)){c.retry=S.time+2;fill(c.to).catch(()=>{})}S.time+=dt;return} // stays closed until the next stage is unpacked
 if(c.t>.55&&!c.moved){c.moved=true;goStage(c.to);ahead(c.to+1)}if(c.t>2.5)S.curtain=null}
function step(dt){S.time+=dt;if((S.comboT-=dt)<=0)S.combo=0;S.shake=Math.max(0,S.shake-dt);if(S.curtain){curtainStep(dt);return}if(S.stop>0){S.stop-=dt;return}
 const H=S.hero,ox=H.x,oy=H.y;heroStep(dt);if(H.color&&!H.ride&&S.mode=='play'){const was=Math.ceil(H.armT);H.armT-=dt;const now=Math.ceil(H.armT);if(now<was&&now>0&&now<=3)sfx.tick();if(H.armT<=0)disarm()}H.mx=(H.x-ox)/dt;H.my=(H.y-oy)/dt;for(const e of [...S.foes])foeStep(e,dt);tomStep(dt);soupStep(dt);eggStep(dt);teaStep(dt);barkThings(dt);feastStep(dt);bossStep(dt);spellStep(dt);survStep(dt);S.foes=S.foes.filter(e=>!e.remove&&!(e.gone>1.6));
 const h=S.hero;
 for(const c of S.chests){c.t-=dt;if(c.opening&&c.t<=0){c.opening=false;
  if(c.type=='mimic'){c.state='chest_mimic';c.hp=3;c.bite=1.1;float(c.x,c.y-130,'Surprise!');sfx.mimic()}
  else{c.state='chest_open';sfx.chest();treasure(c);S.score+=100;if(c.type=='wheel'){drop('loot_wheel',c.x,c.y+48);coins(1,c.x+60,c.y+50)}
   else if(c.type=='gems'){for(const i of[-1,0,1])drop('loot_gem',c.x+i*62,c.y+50);coins(3,c.x,c.y+60)}
   else if(c.type=='health'){drop('loot_drumstick',c.x-50,c.y+48);coins(1,c.x+55,c.y+50)}
 }}
  if(c.state=='chest_mimic'){c.bite-=dt;if(c.bite<=0&&Math.abs(h.x-c.x)<125&&Math.abs(h.y-c.y)<48){sfx.bite();hurtHero(1,c.x);c.bite=1.5}}}
 for(const l of S.loot){l.t+=dt;if(l.z>0||l.vz>0){l.vz-=720*dt;l.z=Math.max(0,l.z+l.vz*dt);l.x+=l.vx*dt;if(l.z==0)l.vz=0}
  else if(l.k=='loot_wheel'&&S.mode=='play'&&l.t>1&&Math.hypot(h.x-l.x,h.y-l.y)>30){const d=Math.hypot(h.x-l.x,h.y-l.y);l.x+=(h.x-l.x)/d*560*dt;l.y+=(h.y-l.y)/d*560*dt} // wheels roll to him, so none can be missed
  else if(l.k=='loot_coin'&&S.mode=='play'&&l.t>.5&&Math.hypot(h.x-l.x,h.y-l.y)<140&&Math.hypot(h.x-l.x,h.y-l.y)>30){const d=Math.hypot(h.x-l.x,h.y-l.y);l.x+=(h.x-l.x)/d*520*dt;l.y+=(h.y-l.y)/d*520*dt} // coins jump to him when he is near
  else if(S.mode=='play'&&Math.abs(l.x-h.x)<48&&Math.abs(l.y-h.y)<30){l.got=true;if(l.k=='lunch'){win();continue}if(ARMS[l.k.slice(5)]){arm(l.k.slice(5));continue}({loot_gem:sfx.gem,loot_drumstick:sfx.eat,loot_potion:sfx.eat,loot_slice:sfx.eat,sandwich:sfx.eat,loot_wheel:sfx.wheel}[l.k]||sfx.coin)();if(l.k=='loot_wheel'){S.wheels++;S.score+=200;float(h.x,h.y-200,'Wheel '+S.wheels+' of 4');if(S.wheels==4)summon();continue}if(l.k=='loot_drumstick'||l.k=='loot_potion'||l.k=='loot_slice'||l.k=='sandwich'){h.hp=Math.min(h.max,h.hp+2);float(l.x,l.y-60,'Yum!')}else{const v=l.k=='loot_gem'?300:100;if(l.k=='loot_coin')S.coins++;S.score+=v;float(l.x,l.y-60,'+'+v)}}}
 S.loot=S.loot.filter(l=>!l.got);
 if(S.banner&&(S.banner.t-=dt)<=0)S.banner=null;
 const zi=ZONES.findLastIndex(z=>h.x>=z.x);if(zi>S.zone){S.zone=zi;say(ZONES[zi].name||'Stage 1: '+STAGES[0].name)}
 for(const p of S.fx){p.t+=dt;p.x+=(p.vx||0)*dt;p.y+=(p.vy||0)*dt}S.fx=S.fx.filter(p=>p.t<p.life);
 for(const p of S.floats)p.t+=dt;S.floats=S.floats.filter(p=>p.t<1);
 // camera follows him, but stops while there are enemies to beat
 const w=WAVES[S.wave];if(S.lock===null&&w&&S.cam>=arena(w)){S.lock=arena(w);S.go=0;sfx.alarm();w.foes.forEach(([k,s,y,color],i)=>S.foes.push(actor(k,S.lock+(s>0?VW+90+i*60:-90-i*60),y,{color,...k==CK&&{anim:'idle3',n:3},hp:HP[k],max:HP[k],z:k==V?170:0,enter:big({kind:k}),cool:rnd(.4,1.4),lane:rnd(-60,60)})))}
 if(S.lock!==null&&!S.foes.some(e=>!e.dead)){const boss=S.foes.some(e=>e.kind==CK);S.lock=null;S.wave++;S.go=boss?0:4;if(!boss)sfx.clear()}
 S.go=Math.max(0,S.go-dt);
 // stage finished: he walks off the right-hand side
 const st=stage(),over=S.stage<3&&S.lock===null&&!(WAVES[S.wave]?.at<st.end);
 if(over&&S.mode=='play'){S.go=Math.max(S.go,1);if(h.x>st.end-170&&!S.spell&&!S.loot.some(l=>l.k=='loot_wheel'&&l.t<1)){S.curtain={t:0,to:S.stage+1};S.score+=500;S.banner=null;sfx.clear();return}}
 const max=S.lock!==null?S.lock:st.end-VW;let want=clamp(h.x-VW*(S.surv?.5:.40625),S.lock!==null?S.lock:st.x,max);
 if(S.surv){const b=S.foes.find(e=>big(e)&&!e.dead);if(b)want=b.enter?S.cam:clamp(clamp(want,b.x-VW+190,b.x-190),st.x,max)} // a boss is never left behind
 S.cam+=(want-S.cam)*Math.min(1,dt*5);if(S.lock===null&&w&&want>=arena(w))S.cam=Math.max(S.cam,Math.min(want,S.cam+40*dt))}

// ---- magic, paid with gold coins ----
const wob=(i,k=0)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)}; // always the same "random" number for i, k
const scorch=(x,y,r)=>{S.marks.push({x,y,r,t:0,n:Math.random()*99});if(S.marks.length>24)S.marks.shift()};
// who marches in the ghost army: drawing, seconds after the captain, place across the road, speed
const ARMY=[[0,0,.5,640],[1,.2,.2,690],[3,.3,.72,630],[1,.42,.93,680],[2,.62,.4,600],[1,.8,.62,700],[3,.95,.1,640],[2,1.12,.84,610],[1,1.2,.3,690],[0,1.42,.55,650],[2,1.6,.15,620],[1,1.7,.78,700],[4,2.75,.46,520]];
function cast(){const h=S.hero;if(S.mode!='play'||S.spell||h.eaten>0)return;if(h.frog>0){sfx.ribbit();return}const i=best(),no=i<0?'Magic needs 5 coins':!S.foes.some(e=>!e.dead)?'Nobody to scare':'';
 if(no){if(!S.floats.some(f=>f.s==no)){float(h.x,h.y-200,no);sfx.nope()}return}
 const {k,cost}=SPELLS[i];S.coins-=cost;S.spell={k,t:0,n:0,bolts:[],ghosts:[]};S.stop=.12;sfx.cast();rumble(.6,300);
 if(!h.ride){h.busy=true;h.queue=false;h.cast=.8;h.vx=0;restart(h,'victory')}
 if(k=='tornado'){Object.assign(S.spell,{x:h.x+h.dir*190,y:h.y});sfx.wind()}
 if(k=='ghosts')sfx.ghosts();if(k=='fire')sfx.roar()}
function spellStep(dt){for(const q of S.marks)q.t+=dt;S.marks=S.marks.filter(q=>q.t<7);const m=S.spell;if(!m)return;m.t+=dt;
 const up=()=>S.foes.filter(e=>!e.dead&&!e.heap&&!e.splitting),zap=(e,d,dir,o)=>hurtFoe(e,d,dir,{magic:1,push:160,...o});
 if(m.k=='thunder'){ // a shadow finds somebody, follows him, and then it strikes
  if(m.n<5&&m.t>.5+m.n*.4){m.n++;const l=up().filter(e=>e.x>S.cam-20&&e.x<S.cam+VW+20),e=l[Math.random()*l.length|0];m.bolts.push({e,x:e?e.x:S.cam+rnd(150,VW-150),y:e?e.y:rnd(TOP+40,BOTTOM-20),t:-.32,n:Math.random()*99})}
  for(const b of m.bolts){const was=b.t;b.t+=dt;if(b.t<-.06&&b.e&&!b.e.dead){b.x=b.e.x;b.y=b.e.y}
   if(was<0&&b.t>=0){S.shake=.3;S.stop=.05;sfx.thunder();rumble(.9,150);scorch(b.x,b.y,46);
    for(let i=0;i<7;i++)S.fx.push({x:b.x,y:b.y,vx:rnd(-190,190),vy:rnd(-150,20),r:rnd(4,9),t:0,life:rnd(.2,.45),c:'#fff'});
    for(const f of up())if(Math.abs(f.x-b.x)<105&&Math.abs(f.y-b.y)<46){zap(f,2,f.x<b.x?-1:1,{lift:240,push:60});f.zap=.42;f.soot=2.2}}}
  if(m.t>3)S.spell=null}
 else if(m.k=='tornado'){ // walks to the nearest enemy, whirls him round, and throws everybody out at the end
  const l=up(),free=l.filter(e=>!e.whirl),n=free.sort((a,b)=>Math.hypot(a.x-m.x,a.y-m.y)-Math.hypot(b.x-m.x,b.y-m.y))[0],caught=S.foes.filter(e=>e.whirl);
  m.idle=n||caught.length?0:(m.idle||0)+dt;
  if(m.t<4.6){if(n){const dx=n.x-m.x,dy=n.y-m.y,d=Math.hypot(dx,dy)||1,v=Math.min(d,(caught.length>2?200:340)*dt);m.x+=dx/d*v;m.y+=dy/d*v}m.x=clamp(m.x+Math.sin(m.t*4)*90*dt,S.cam+90,S.cam+VW-90)}
  if(Math.random()<dt*16)puff(m.x+rnd(-60,60),m.y+rnd(-6,8),1);
  if(m.t>.45&&m.t<4.4)for(const e of free)if(Math.abs(e.x-m.x)<85&&Math.abs(e.y-m.y)<50){zap(e,2,e.dir,{push:0});if(!e.dead&&!e.splitting&&!e.heap&&!big(e)){e.whirl={a:Math.random()*6.28,h:0,t:0,next:.7};sfx.jump()}}
  const out=m.t>4.6;
  for(const e of caught){const w=e.whirl;w.t+=dt;w.a+=dt*7.5;w.h=Math.min(w.h+dt*150,95+wob(w.next,2)*60);
   if(e.dead||e.splitting||e.heap){e.whirl=null;e.rot=0;continue}
   e.x=m.x+Math.cos(w.a)*(48+w.h*.32);e.y=clamp(m.y+Math.sin(w.a)*13,TOP,BOTTOM);e.z=w.h;e.vz=0;e.vx=0;e.rot=w.a*.8;e.cool=1;
   if(out||w.t>2.6){const d=Math.cos(w.a)>0?1:-1;e.whirl=null;e.rot=0;zap(e,3,d,{push:900,lift:260});sfx.swing()}
   else if(w.t>w.next){w.next+=.7;zap(e,1,e.dir,{push:0})}}
  if(m.idle>.9&&m.t<4.6)m.t=4.6;if(m.t>5.1){for(const e of S.foes)if(e.whirl){e.whirl=null;e.rot=0}S.spell=null}}
 else if(m.k=='ghosts'){ // one long charge behind the captain; the last one has overslept
  while(m.n<ARMY.length&&m.t>.55+ARMY[m.n][1]){const [k,,y,v]=ARMY[m.n++];m.ghosts.push({k,x:S.cam-170,y:TOP+25+(BOTTOM-TOP-35)*y,v,p:Math.random()*6});if(k==4)float(S.cam+150,TOP+25+(BOTTOM-TOP-35)*y-150,'Wait for me!')}
  for(const q of m.ghosts){q.x+=q.v*dt;for(const e of up())if(Math.abs(e.x-q.x-60)<70&&Math.abs(e.y-q.y)<68&&!(e.scared>S.time)){e.scared=S.time+.42;zap(e,2,1,{push:300,lift:170})}}
  m.ghosts=m.ghosts.filter(q=>q.x<S.cam+VW+230);if(m.n==ARMY.length&&!m.ghosts.length)S.spell=null}
 else{ // the dragon leans in, takes a breath, and burns all but the first tenth of the screen
  if(m.t>FIRE&&!m.lit){m.lit=true;sfx.fire()}
  if(m.t>FIRE&&m.t<COLD){S.shake=Math.max(S.shake,.09);if(m.t>FIRE+.35+m.n*.4){m.n++;rumble(.8,200);for(const e of up())if(e.x>S.cam+VW*.1){zap(e,4,1,{final:1,push:120});e.soot=4}}}
  if(m.t>COLD&&!m.ash){m.ash=true;for(let i=0;i<13;i++)scorch(S.cam+VW*(.14+.84*((i*.618)%1)),TOP+30+(BOTTOM-TOP-50)*((i*.755+.2)%1),rnd(55,105))}
  if(m.t>COLD+.55&&!m.burp){m.burp=true;sfx.burp()}
  if(m.t>COLD+1.7)S.spell=null}}
const FIRE=1.35,COLD=3.75; // when the dragon starts and stops blowing

// ---- drawing ----
// ---- the size of the picture ----
// A computer always shows 1280 x 720. A phone shows as much of the road as its screen is wide, so there are no borders.
// arena(w): where the camera stops for a fight; further left than usual when a wide screen would look past the end of the stage
// The page can be taller than what you see: phones count the strip behind their own bars. So everything is measured and pinned to the visible part.
function fit(){if(!LITE)return;scrollTo(0,0);const v=window.visualViewport,W=document.documentElement.clientWidth,H=Math.round(Math.min(innerHeight/innerWidth,v?v.height/v.width:9)*W),wide=W>=H,was=VW;VW=wide?Math.round(Math.min(2100,Math.max(1280,VH*W/H))):1000;const k=Math.min(W/VW,(wide?H:H*.5)/VH),box=$('stage');
 box.style.cssText=`width:${Math.ceil(VW*k)}px;height:${Math.ceil(VH*k)}px;aspect-ratio:auto`+(wide?`;position:fixed;left:${Math.floor((W-VW*k)/2)}px;top:${Math.floor((H-VH*k)/2)}px`:'');document.body.style.setProperty('--H',H+'px');document.body.style.setProperty('--h',H/100+'px');if(cv.width!=VW)cv.width=VW;
 const p=document.createElement('div');p.style.cssText='position:fixed;visibility:hidden;width:max(env(safe-area-inset-left),env(safe-area-inset-right));height:0';document.body.append(p);NOTCH=wide?p.offsetWidth/k:0;p.remove(); // names and bars keep clear of the camera hole
 if(was!=VW&&S){const e=stage().end-VW;if(S.lock!==null)S.lock=Math.min(S.lock,e-10);S.cam=Math.max(stage().x,Math.min(S.cam,S.lock??e))}}
// ---- phones and tablets (LITE, set in index.html) ----
// All sheets together need more memory than a phone has. So a phone uses the smaller copies made by build-phone.py, and keeps
// only what the current stage needs. The code still counts in full-size pixels: drawImage below translates.
const blobs={};
if(LITE){const D=g.drawImage.bind(g);g.drawImage=(i,...a)=>{if(!i)return;if(i.kx&&a.length==8){a[0]*=i.kx;a[1]*=i.ky;a[2]*=i.kx;a[3]*=i.ky}D(i,...a)}}
const ALWAYS=['clonk','splinter','props','spells'],BOSSART={[N]:['king_art','king_red'],[BK]:['bark_art','bark_red'],[WB]:['wobble_art','wobble_red','blorp','blorp_pink'],[CK]:['cake_art','king_art']};
function needs(n){const z=STAGES[n],L=new Set([...ALWAYS,z.ground||'ground',...S?.hero.color?['clonk_'+S.hero.color]:[]]);if(z.survival){for(const k of CROWD)if(!AWAY.has(k))L.add(k);for(const k of['king_art','bark_art','wobble_art','cake_art'])L.add(k);return L}
 for(const w of WAVES)if(w.at>=z.x&&w.at<z.end)for(const [k,,,c] of w.foes)if(BOSSART[k])BOSSART[k].forEach(x=>L.add(x));else{const own=COLORS.includes(k+'_'+c);L.add(own?k+'_'+c:k);if(k==V||k==W)L.add(k)}return L} // tomatoes and the frog knight come from the plain sheet
const fetched=n=>blobs[n]??=fetch('assets/small/'+n+'.webp').then(r=>{if(!r.ok)throw new Error(n);return r.blob()}).catch(e=>{delete blobs[n];throw e});
const have=n=>[...needs(n)].every(k=>img[k]);
async function unpack(k){const b=await fetched(k);let i;if(self.createImageBitmap)i=await createImageBitmap(b);else{i=new Image();const u=i.src=URL.createObjectURL(b);await i.decode();URL.revokeObjectURL(u)}[i.kx,i.ky]=SMALL[k];img[k]=i;delete blobs[k]}
let filling=null;
// throw out what the stage does not use, then unpack what it does, a few at a time
function fill(n){return filling??=(async()=>{const L=needs(n);for(const k in img)if(!L.has(k)){img[k].close?.();delete img[k]}
 const Q=[...L].filter(k=>!img[k]);await Promise.all([0,1,2].map(async()=>{let k;while(k=Q.shift()){await unpack(k)}}))})().finally(()=>filling=null)}
// fetch the next stage while this one is being played, so the curtain is short
function ahead(n){if(LITE&&STAGES[n])(async()=>{for(const k of needs(n))if(!img[k])await fetched(k).catch(()=>{})})()}
// Two styles share the same game. In pixel style everything is drawn on a 400 x 225 canvas (one art pixel = Q game pixels)
// with its own sprite sheets, and every position snaps to that grid.
// The game uses the smooth style. For pixel style: set PIXEL to true and load assets/pixel/data.js in index.html.
const PIXEL=false;let PX=PIXEL,Q=1,pic=null;
const snap=v=>Math.round(v/Q)*Q,art=()=>PX?ARTP:ART;
function setStyle(p){PX=p;Q=p?ARTP.q:1;pic=p?imgP:img;cv.width=VW/Q;cv.height=VH/Q;document.body.classList.toggle('px',p);}
function spr(k,x,y,s=1,a=1){const p=art().props[k];if(PX){s=Math.max(1,Math.round(s));x=snap(x);y=snap(y)}g.globalAlpha=a;g.drawImage(pic.props,p[0],p[1],Math.round(p[2]/Q),Math.round(p[3]/Q),x-p[4]*s,y-p[5]*s,p[2]*s,p[3]*s);g.globalAlpha=1}
function drawActor(a){const small=PX&&a.scale<1,n=small?'blip':sheetOf(a),A=art().actors[n],m=info(a),f=Math.min(a.f,m.ms.length-1),k=small?1:a.scale,N=art().frame;if(a.kind=='clonk'&&a.hurt>0&&S.mode=='play'&&!a.busy&&Math.floor(S.time*14)%2)return;
 const gone=a.dead&&a.gone>.8;if(PX&&gone&&Math.floor(S.time*16)%2)return; // pixel style blinks away, smooth style fades
 g.save();g.translate(snap(a.x-S.cam),snap(a.y-(a.z||0)));g.scale(a.dir*k,k);if(a.kind=='clonk'&&evading(a))g.globalAlpha=.55;if(gone&&!PX)g.globalAlpha=Math.max(0,1-(a.gone-.8)/.8);if(a.wob>0)g.rotate(Math.sin(S.time*60)*.12);if(a.rot){g.translate(0,-62);g.rotate(a.rot);g.translate(0,62)}if(a.zap>0)g.filter=beat()%2?'brightness(0)':'brightness(0) invert(1)';else if(a.flash>.14)g.filter='brightness(1.9)';else if(a.soot>0)g.filter=`brightness(${1-.62*Math.min(1,a.soot)}) saturate(${1-.7*Math.min(1,a.soot)})`;const H=a.fly?270:N;g.drawImage(!PX&&pic[n+'_'+a.color]||pic[n],f*N,m.row*N,N,H,-A.ax,-A.ay,F,H*F/N);g.restore()}
const art2=(k,i,x,y,s=1,a=1,rot=0)=>{const m=SPELLART[k],[sx,sy]=m.at[i%m.at.length];g.save();g.globalAlpha=a;g.translate(x,y);if(rot)g.rotate(rot);g.scale(s,s);g.drawImage(img.spells,sx,sy,m.w,m.h,-m.ox,-m.oy,m.w,m.h);g.restore()};
// magic is drawn "on twos": it changes 12 times a second, like a hand-drawn cartoon, not 60
const beat=()=>Math.floor(S.time*12);
const shape=(p,fill,line)=>{g.beginPath();p.forEach(([x,y])=>g.lineTo(x,y));g.closePath();if(line){g.lineWidth=line;g.strokeStyle=INK;g.lineJoin='round';g.stroke()}g.fillStyle=fill;g.fill()};
function drawMarks(c){for(const q of S.marks){const x=q.x-c;if(x<-150||x>VW+150)continue;if(q.soup){drawSoup(x,q.y+4,2,q.soup,0,Math.min(1,(7-q.t)/2));continue}if(q.tom){drawTom(x,q.y+4,2,0,Math.min(1,(7-q.t)/2));continue}g.globalAlpha=.34*Math.min(1,(7-q.t)/2);g.fillStyle=INK;g.beginPath();for(let i=0;i<=11;i++){const a=i/11*Math.PI*2,r=q.r*(.68+.5*wob(i%11,q.n));g.lineTo(x+Math.cos(a)*r,q.y+Math.sin(a)*r*.32)}g.fill();g.globalAlpha=1}}
// a bolt is one cut-out shape, wide at the top and sharp at the foot, with a side branch
function drawBolt(b,c){const x=b.x-c,f=Math.floor(b.t*12);if(b.t<0){const k=1+b.t/.32;g.globalAlpha=.15+.3*k;shade(x,b.y+2,20+50*k,6+13*k,INK);g.globalAlpha=1;return}
 if(f>3)return;const H=b.y+50,N=6,w0=[13,30,20,9][f],P=[];
 for(let i=0;i<=N;i++){const v=i/N;P.push([x+(i==N?0:(wob(i,b.n+(f>1))-.5)*120*(1-v*.35)+(i%2?26:-26)),b.y-H*(1-v)])}
 const cut=(w,from=0,to=N)=>{const L=[],R=[];for(let i=from;i<=to;i++){const [px,py]=P[i],q=i==N?0:w*(1.15-i/N*.75)*(.8+.4*wob(i,b.n+5));L.push([px-q,py+(i%2?q*.5:-q*.5)]);R.unshift([px+q,py+(i%2?-q*.5:q*.5)])}return[...L,...R]};
 const br=w=>{const [a,d]=P[3],s=P[3][0]>P[2][0]?1:-1;return[[a-w*.4,d-w*.7],[a+s*48,d+46],[a+s*34,d+58],[a+s*92,d+128],[a+s*18,d+70],[a+s*30,d+54],[a,d+w*.8]]};
 if(f==3){shape(cut(w0,0,1),'#ffd84a',9);shape(cut(w0,3,4),'#ffd84a',9);return} // breaks up
 if(f){shape(br(w0*.6),'#ffd84a',11)}shape(cut(w0),f?'#ffd84a':'#fff8dc',f?12:8);if(f)shape(cut(w0*.42),'#fffdf0');
 // splash of light where it lands
 if(f){const S1=[],n=9;for(let i=0;i<n*2;i++){const a=Math.PI+i/(n*2-1)*Math.PI,r=i%2?26:58+44*wob(i,b.n+f);S1.push([x+Math.cos(a)*r*1.25,b.y+8+Math.sin(a)*r*.62])}shape(S1,'#fff1a8',7)}}
// a hedge of fire along the road. Every tongue leans with the breath and has its own size
function hedge(y,x0,x1,h,n,k){const T=beat();for(const [s,col,line] of[[1,'#dc4630',10],[.7,'#f58a2b',0],[.38,'#ffd76a',0]]){const y0=y-(1-s)*5,low=h*k*s*.17;g.beginPath();g.moveTo(x0+(1-s)*14,y0);let x=x0+(1-s)*14,i=0;
  while(x<x1){const big=wob(i,n),w=44+62*big,t=h*k*s*(.5+.62*wob(i,n+7)+.35*big)*(.86+.2*Math.sin(T*1.3+i*2.4+n)),sway=Math.sin(T*.9+i*1.7)*7+t*.16,tip=x+w*.5+sway;
   g.bezierCurveTo(x-w*.1,y0-t*.45,x+w*.42,y0-t*.5,tip,y0-t);g.bezierCurveTo(tip-w*.06,y0-t*.66,x+w*1.12,y0-t*.55,x+w*.94,y0-low);x+=w;i++}
  g.lineTo(x1,y0);for(let a=x1,q=0;a>x0+30;q++){const b=Math.max(x0+(1-s)*14,a-60-50*wob(q,n+3));g.quadraticCurveTo((a+b)/2,y0+(9+9*wob(q,n+4))*s,b,y0);a=b}g.closePath();if(line){g.lineWidth=line;g.strokeStyle=INK;g.lineJoin='round';g.stroke()}g.fillStyle=col;g.fill()}}
// the breath itself: one long torn banner of fire from the dragon's mouth
function breath(mx,my,from,to){if(to-from<60)return;const T=beat(),half=d=>20+d*.3+26*Math.sin(d*.011+T*.5)*Math.min(1,d/300),mid=d=>d*.1+Math.sin(d*.007-T*.6)*20*Math.min(1,d/400);
 for(const [s,col,line] of[[1,'#dc4630',11],[.7,'#f58a2b',0],[.42,'#ffd76a',0],[.17,'#fffbe6',0]]){const a=from+(1-s)*18,b=a+(to-a)*(.62+.38*s);g.beginPath();g.moveTo(mx+a,my+mid(a));
  const edge=(sg,back)=>{const L=[];const run=(T*62)%92;for(let d=a-92+run,i=-Math.floor(T*62/92);d<b;d+=92,i++){const d0=Math.max(a,d),d1=Math.min(b,d+92);if(d1-d0<8)continue;const r=(.86+.34*wob(i,sg*3+4)),tip=d1+46*s;L.push([[d0,sg*half(d0)*s*.84],[(d0+d1)/2,sg*half(d1)*s*1.22*r],[tip,sg*half(d1)*s*1.24*r],[d1,sg*half(d1)*s*.84]])}
   if(!back)for(const [p,q,t,v] of L){g.lineTo(mx+p[0],my+mid(p[0])+p[1]);g.quadraticCurveTo(mx+q[0],my+mid(q[0])+q[1],mx+t[0],my+mid(t[0])+t[1]);g.quadraticCurveTo(mx+v[0]+8,my+mid(v[0])+v[1]*1.05,mx+v[0],my+mid(v[0])+v[1])}
   else for(const [p,q,t,v] of L.reverse()){g.lineTo(mx+v[0],my+mid(v[0])+v[1]);g.quadraticCurveTo(mx+v[0]+8,my+mid(v[0])+v[1]*1.05,mx+t[0],my+mid(t[0])+t[1]);g.quadraticCurveTo(mx+q[0],my+mid(q[0])+q[1],mx+p[0],my+mid(p[0])+p[1])}};
  edge(-1,false);for(let k=0;k<4;k++){const u=-.6+k*.4,hh=half(b)*s;g.quadraticCurveTo(mx+b+70*s,my+mid(b)+(u-.16)*hh,mx+b+(90+60*wob(k,T>>1))*s,my+mid(b)+u*hh);g.lineTo(mx+b+8,my+mid(b)+(u+.2)*hh)}edge(1,true);
  g.closePath();if(line){g.lineWidth=line;g.strokeStyle=INK;g.lineJoin='round';g.stroke()}g.fillStyle=col;g.fill()}}
// the parts of a spell that stand on the road, sorted by depth with everybody else
function spellList(list,c){const m=S.spell;if(!m)return;const T=beat();
 for(const b of m.bolts)list.push([b.t<0?b.y-30:b.y+1,()=>drawBolt(b,c)]);
 if(m.k=='tornado')list.push([m.y,()=>{const k=Math.min(1,m.t*2.6,Math.max(0,5.1-m.t)*2.2);shade(m.x-c,m.y+2,90*k,20);if(k>.04){g.save();g.translate(m.x-c,m.y+8);g.scale(.55+.45*k,k);art2('tornado',T,0,0,.98);g.restore()}}]);
 for(const q of m.ghosts)list.push([q.y,()=>{const x=q.x-c,hop=q.k==4?Math.abs(Math.sin(S.time*9))*26:Math.sin(S.time*6+q.p)*6;shade(x,q.y,48,9,'#46579c40');art2('ghost',q.k*3+[0,1,2,1][(T>>1)%4],x,q.y-10-hop,[.92,.92,.95,.82,.8][q.k],.93)}]);
 if(m.k=='fire'&&m.t>FIRE+.2)for(let i=0;i<6;i++){const k=clamp((m.t-FIRE-.2-i%3*.07)*3.2,0,1)*clamp((COLD+.45-m.t+(i%3)*.08)*2.6,0,1),front=VW*(1.02-.92*clamp((m.t-FIRE-.2)*2.1,0,1));if(k>.05)list.push([TOP+45+i*87,()=>hedge(TOP+45+i*87,Math.max(VW*.1+(i%2)*22,front),VW+40,112,i*13+3,k)])}}
function drawDragon(){const m=S.spell;if(m?.k!='fire')return;const t=m.t,e=v=>1-(1-clamp(v,0,1))**3,blow=t>FIRE&&t<COLD,T=beat();
 const come=e(t/.65),go=clamp((t-COLD-1.15)/.5,0,1)**2,inh=clamp((t-.75)/.4,0,1)*(t<FIRE?1:0),kick=blow?e((t-FIRE)*6):0,burp=t>COLD+.55&&t<COLD+.8?1:0;
 const x=-640+600*come-640*go-46*inh+22*kick+(blow?(T%2)*3:0),y=66-16*inh+10*kick-14*burp+Math.sin(S.time*2.4)*3,rot=-.07*inh+.045*kick-.05*burp;
 g.save();g.translate(x+100,y+330);g.rotate(rot);g.translate(-100,-330);
 const mouth=[404,300],reach=(t-FIRE)*2300,tail=Math.max(0,(t-COLD)*2100);
 if(t>FIRE&&t<COLD+.6)breath(mouth[0],mouth[1],tail,Math.min(1150,reach));
 art2('dragon',blow?2+T%2:t>.75&&t<FIRE?1:t>COLD+.45?4:0,0,0,.86);g.restore();
 if(t>COLD+.55){const k=(t-COLD-.55)/1.1;if(k<1){const X=x+565+k*70,Y=y+255-k*46,R=13+k*30;for(const [w,cc] of[[17*(1-k*.6),INK],[8*(1-k*.6),'#fff']]){g.lineWidth=w;g.strokeStyle=cc;g.globalAlpha=1-k**3;g.beginPath();for(let i=0;i<=14;i++){const a=i/14*Math.PI*2,r=R*(1+.09*Math.sin(i*2.4+T));g.lineTo(X+Math.cos(a)*r*.62,Y+Math.sin(a)*r)}g.closePath();g.stroke()}g.globalAlpha=1}}}
function drawSoup(x,y,f,color,r=0,a=1){const A=ART.actors[W],N=ART.frame;g.save();g.globalAlpha=a;g.translate(x,y);g.rotate(r);g.drawImage(img[W+'_'+color]||img[W],f*N,A.anims.soup.row*N,N,N,-A.ax,-A.ay,F,F);g.restore()}
function drawTom(x,y,f,r=0,a=1){const A=ART.actors[V],N=ART.frame,u=f<2?25:0;g.save();g.globalAlpha=a;g.translate(x,y-u);g.rotate(r);g.drawImage(img[V],f*N,A.anims.tomato.row*N,N,N,-A.ax,-A.ay+u,F,F);g.restore()}
// King Nom's drawings are packed tightly: [x, y, width, height, feet x, feet y]
function drawKing(n,f,x,y,dir=1,o={}){const a=KINGART.anims[n],c=KINGART.cells[a.c[Math.min(f,a.c.length-1)]];g.save();g.translate(x,y);if(o.rot)g.rotate(o.rot);g.scale(dir*(o.s||1),o.s||1);if(o.f)g.filter=o.f;g.drawImage(o.red&&img.king_red||img.king_art,c[0],c[1],c[2],c[3],-c[4],-c[5],c[2],c[3]);g.restore()}
function drawBark(n,f,x,y,dir=1,o={}){const a=BARKART.anims[n],c=BARKART.cells[a.c[Math.min(f,a.c.length-1)]];g.save();g.translate(x,y);if(o.rot)g.rotate(o.rot);g.scale(dir*(o.s||1),o.s||1);if(o.f)g.filter=o.f;g.drawImage(o.red&&img.bark_red||img.bark_art,c[0],c[1],c[2],c[3],-c[4],-c[5],c[2],c[3]);g.restore()}
function drawWobble(e){const a=WOBART.anims[e.anim],c=WOBART.cells[a.c[Math.min(e.f,a.c.length-1)]],x=e.x-S.cam,k=e.anim=='calm'||e.anim=='beaten'&&e.f>4?.5:1;
 shade(x,e.y+4,(e.enter?clamp(170-e.z*.09,40,170):170-e.z*.18)*k,(e.enter?clamp(24-e.z*.012,6,24):24-e.z*.02)*k,e.z>60?'#2a214266':'#2a214238');
 g.save();g.translate(x,e.y-e.z);g.scale(e.dir,1);const f=e.zap>0?(beat()%2?'brightness(0)':'brightness(0) invert(1)'):e.flash>.12?'brightness(1.5)':e.soot>0?`brightness(${1-.5*Math.min(1,e.soot)})`:'';if(f)g.filter=f;g.drawImage(e.rage&&!e.dead&&img.wobble_red||img.wobble_art,c[0],c[1],c[2],c[3],-c[4],-c[5],c[2],c[3]);g.restore();
 if(S.hero.eaten>0&&e.anim=='full')text('Tap attack!',x,e.y+52,34,{a:'center'})}
function drawOldBark(e){drawBark(e.anim,e.f,e.x-S.cam,e.y,e.dir,{f:e.zap>0?(beat()%2?'brightness(0)':'brightness(0) invert(1)'):e.flash>.14?'brightness(1.6)':e.soot>0?`brightness(${1-.5*Math.min(1,e.soot)})`:'',red:e.rage&&!e.dead})}
function drawBoss(e){const x=e.x-S.cam;shade(x,e.y+4,e.anim=='stuck'?160:118,15);drawKing(e.anim,e.f,x,e.y,e.dir,{f:e.zap>0?(beat()%2?'brightness(0)':'brightness(0) invert(1)'):e.flash>.14?'brightness(1.7)':e.soot>0?`brightness(${1-.5*Math.min(1,e.soot)})`:'',red:e.rage&&!e.dead});
 if(e.rage&&!e.dead&&Math.random()<.12)S.fx.push({x:e.x+rnd(-80,80),y:e.y-rnd(300,360),vx:rnd(-20,20),vy:-90,r:rnd(6,11),t:0,life:.5,c:'#fff'})}
// a crack with stones jumping out of it, redrawn 12 times a second
function drawQuake(w,c){const T=beat(),k=Math.min(1,w.t*6)*Math.min(1,(1.7-w.t)*3),d=w.dir,x=w.x-c,y=w.y;
 // the crack it leaves behind
 const P=[];for(let i=0;i<=6;i++)P.push([x-d*(i*30-12),y+6+(i%2?7:-5)*(.5+wob(i,w.n))]);g.lineJoin='round';g.lineCap='round';g.strokeStyle=INK;for(let i=1;i<P.length;i++){g.lineWidth=(9-i*1.3)*k;g.beginPath();g.moveTo(...P[i-1]);g.lineTo(...P[i]);g.stroke()}
 // slabs of road tipping up at the front: big, medium, small
 [[4,1,46],[-44,.62,34],[-82,.38,26]].forEach(([o,s,b],i)=>{const X=x+d*o,H=82*s*k*(.86+.26*wob(T+i*5,w.n)),l=d*H*.38;shape([[X-b*.5,y+8],[X-b*.34+l*.6,y-H*.62],[X+l,y-H],[X+b*.3+l*.7,y-H*.7],[X+b*.52,y+8]],'#c79a63',8);shape([[X+l,y-H],[X+b*.3+l*.7,y-H*.7],[X+b*.52,y+8],[X+b*.1,y+8],[X+b*.02+l*.6,y-H*.55]],'#946c47')});
 // loose stones
 for(let i=0;i<3;i++){const a=(w.t*2.6+i/3)%1,X=x+d*(20-70*wob(i,w.n+Math.floor(w.t*2.6+i/3))),r=(5+4*wob(i,w.n))*k;g.beginPath();g.arc(X,y-Math.sin(a*Math.PI)*70*k,r,0,7);g.fillStyle='#a9a4b8';g.fill();g.lineWidth=3.5;g.strokeStyle=INK;g.stroke()}}
function drawSkull(e){const k=e.skull,A=ART.actors[K],N=ART.frame,x=k.x-S.cam;shade(x,k.y+3,34,8);
 g.save();g.translate(x,k.y-115);g.scale(k.dir,1);g.rotate(k.spin*k.dir);g.drawImage(img[K+'_'+e.color]||img[K],k.sent?N:0,A.anims.head.row*N,N,N,-A.ax,-A.ay+125,F,F);g.restore()}
// adds an oval to the current path; in pixel style it is built from whole-pixel rows
function oval(x,y,rx,ry){if(!PX){g.moveTo(x+rx,y);g.ellipse(x,y,rx,ry,0,0,7);return}x=snap(x);y=snap(y);const n=Math.max(1,Math.round(ry/Q));for(let i=-n;i<n;i++){const w=Math.round(rx/Q*Math.sqrt(1-((i+.5)/n)**2));if(w)g.rect(x-w*Q,y+i*Q,w*2*Q,Q)}}
const shade=(x,y,rx,ry,c='#2a214226')=>{g.fillStyle=c;g.beginPath();oval(x,y,rx,ry);g.fill()};
function text(s,x,y,size,o={}){
 if(PX){const z=size<36?8:16,w=s.length*z,X=Math.round(x/Q)-(o.a=='right'?w:o.a=='center'?w>>1:0),Y=Math.round(y/Q);g.save();g.scale(Q,Q);g.font=z+"px 'Press Start 2P',monospace";g.textAlign='left';g.fillStyle=INK;for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,-1],[1,-1],[-1,1],[1,2],[0,2]])g.fillText(s,X+a,Y+b);g.fillStyle=o.c||'#fff';g.fillText(s,X,Y);g.restore();return}
 g.font=`${o.w||800} ${size}px ${o.f||"'Baloo 2',sans-serif"}`;g.textAlign=o.a||'left';g.lineJoin='round';g.lineWidth=size*.26;g.strokeStyle=INK;g.strokeText(s,x,y);g.fillStyle=o.c||'#fff';g.fillText(s,x,y)}
function bar(x,y,w,v,c){const R=(d,ww,c)=>{g.fillStyle=c;PX?g.fillRect(snap(x)+d*Q,snap(y)+d*Q,snap(ww)-2*d*Q,(7-2*d)*Q):0};
 if(PX){R(0,w,INK);R(1,w,'#fff');R(2,w,'#b81f41');g.fillStyle=c;g.fillRect(snap(x)+2*Q,snap(y)+2*Q,snap((snap(w)-4*Q)*clamp(v,0,1)),3*Q);return}
 g.fillStyle=INK;g.fillRect(x,y,w,24);g.fillStyle='#fff';g.fillRect(x+4,y+4,w-8,16);g.fillStyle='#b81f41';g.fillRect(x+6,y+6,w-12,12);g.fillStyle=c;g.fillRect(x+6,y+6,(w-12)*clamp(v,0,1),12)}
// ---- light: a dark sheet over the picture with soft holes where something shines ----
const LAMPS={lamp:[27,-88,190,'#ffc65a'],beam:[0,-92,190,'#ffc65a'],glowshroom:[0,-38,130,'#3ff0d0'],crystal:[0,-46,150,'#a86bff'],crystalb:[0,-34,130,'#3fd6f0']};
const soft={};function blobOf(c){if(soft[c])return soft[c];const k=soft[c]=document.createElement('canvas');k.width=k.height=128;const q=k.getContext('2d'),m=q.createRadialGradient(64,64,0,64,64,64);m.addColorStop(0,c);m.addColorStop(.35,c+'b0');m.addColorStop(1,c+'00');q.fillStyle=m;q.fillRect(0,0,128,128);return k}
let sheet;function drawLight(st,c){sheet=sheet||Object.assign(document.createElement('canvas'),{height:180});if(sheet.width!=VW/4|0)sheet.width=VW/4;const q=sheet.getContext('2d'),W='#ffffff',hole=(x,y,r,a=1)=>{q.globalAlpha=a;q.drawImage(blobOf(W),(x-r)/4,(y-r*.8)/4,r/2,r*.4)};
 q.globalCompositeOperation='source-over';q.globalAlpha=1;q.clearRect(0,0,VW/4+1,180);q.fillStyle=st.dark;q.globalAlpha=S.spell?.45:1;q.fillRect(0,0,VW/4+1,180);q.globalCompositeOperation='destination-out';
 const h=S.hero;hole(h.x-c,h.y-90,420);for(const e of S.foes)if(!e.dead)hole(e.x-c,e.y-(big(e)?190:80)-e.z,big(e)?470:230,.9);
 for(const b of S.chests)hole(b.x-c,b.y-40,130,.7);for(const l of S.loot)hole(l.x-c,l.y-26,80,.8);for(const t of [...S.toms,...S.soups,...S.eggs])hole(t.x-c,t.y-t.z,110,.8);for(const e of S.foes)if(e.skull)hole(e.skull.x-c,e.skull.y-90,130,.8);
 const lit=SCENERY.filter(([k,x])=>LAMPS[k]&&x>c-220&&x<c+VW+220);for(const [k,x,y] of lit){const [a,b,r]=LAMPS[k];hole(x+a-c,y+b,r,.95)}
 g.drawImage(sheet,0,0,VW,VH);g.save();g.globalCompositeOperation='lighter';
 for(const [k,x,y] of lit){const [a,b,r,col]=LAMPS[k],z=r*(.8+.05*Math.sin(S.time*3+x));g.globalAlpha=.34;g.drawImage(blobOf(col),x+a-c-z,y+b-z,z*2,z*2)}g.restore();
 // fireflies in the forest, sparkling dust in the cavern
 for(let i=0;i<16;i++){const x=((i*211+Math.sin(S.time*.5+i*2)*60-c*1.05)%(VW+120)+VW+120)%(VW+120)-60,y=120+i*173%520+Math.sin(S.time*.8+i)*34,a=.5+.5*Math.sin(S.time*2.4+i*1.7);if(a<.1)continue;g.globalAlpha=a*.5;g.drawImage(blobOf(st.dots),x-16,y-16,32,32);g.globalAlpha=a;g.fillStyle='#fff';g.beginPath();oval(x,y,2.6,2.6);g.fill()}g.globalAlpha=1}
// the curtain with the next stage's name
function drawCurtain(){const t=S.curtain.t,k=t<.5?t/.5:t>2?Math.max(0,1-(t-2)/.45):1,r=(1-k)*VW*.672,x=S.hero.x-S.cam,y=S.hero.y-80;g.fillStyle='#1b1430';g.beginPath();g.rect(-20,-20,VW+40,VH+40);if(r>0){g.moveTo(x+r,y);g.arc(x,y,r,0,Math.PI*2,true)};g.fill();
 if(t>.6&&t<2.05){const z=STAGES[S.curtain.to];g.globalAlpha=Math.min(1,(t-.6)*5,(2.05-t)*5);text(z.survival?'Final stage':'Stage '+(S.curtain.to+1),VW/2,310,44,{a:'center'});text(z.name,VW/2,400,92,{a:'center',c:'#ffc531',f:"'Grenze Gotisch',serif"});g.globalAlpha=1}}
function draw(){drawAll();if(S.warn&&!S.curtain)drawWarn();if(S.curtain)drawCurtain()}
function drawAll(){const c=S.cam;g.setTransform(1/Q,0,0,1/Q,0,0);g.imageSmoothingEnabled=!PX;g.save();if(S.shake>0&&!matchMedia('(prefers-reduced-motion:reduce)').matches)g.translate(snap(rnd(-5,5)*S.shake*5),snap(rnd(-4,4)*S.shake*5));
 for(let x=-snap(c%2400);x<VW+10;x+=2400)g.drawImage(pic[stage().ground]||pic.ground,x,0,2400,VH);
 ZONES.forEach((z,i)=>{const a=z.x-c,q=ZONES[i+1],b=(q?q.x+(STAGES.some(t=>t.x==q.x)?600:0):WORLD+600)-c;if(z.x<stage().x||!z.tint||a>VW||b<-300)return;const m=g.createLinearGradient(a-300,0,a,0);m.addColorStop(0,z.tint.slice(0,7)+'00');m.addColorStop(1,z.tint);g.fillStyle=m;g.fillRect(a-300,0,Math.min(b-300,VW+20)-(a-300),VH);if(ZONES[i+1]){const e=g.createLinearGradient(b-300,0,b,0);e.addColorStop(0,z.tint);e.addColorStop(1,z.tint.slice(0,7)+'00');g.fillStyle=e;g.fillRect(b-300,0,300,VH)}});
drawMarks(c);
 const list=[];spellList(list,c);
 for(const [k,x,y] of SCENERY)if(x>c-200&&x<c+VW+200)list.push([y,()=>{const p=art().props[k];if(SOLID[k])shade(x-c,y+3,p[2]*.42,11);
  // a tree fades when someone is behind it, so nobody gets lost
  const hid=p[3]>150&&[S.hero,...S.foes].some(a=>a.y<y&&a.y>y-p[3]*.95&&Math.abs(a.x-x)<p[2]*.55);spr(k,x-c,y,1,hid?.5:1)}]);
 for(const b of S.chests)list.push([b.y,()=>{shade(b.x-c,b.y+2,70,12);spr(b.state,b.x-c+(b.opening?rnd(-3,3):0),b.y,1.15)}]);
 for(const l of S.loot)list.push([l.y,()=>{if(l.k=='lunch'){shade(l.x-c,l.y+4,34,9);drawKing('things',0,l.x-c,l.y-l.z-6-Math.abs(Math.sin(l.t*4))*9,1,{s:1.3});return}shade(l.x-c,l.y+4,18,6,'#2a214233');spr(l.k,l.x-c,l.y-(ARMS[l.k.slice(5)]?36:22)-l.z-Math.sin(l.t*5)*3,ARMS[l.k.slice(5)]?1.7:1.2)}]);
 if(!S.horse.gone)list.push([S.horse.y,()=>drawActor(S.horse)]);
 drawTrail(c);for(const t of S.teas){list.push([t.y-12,()=>drawTea(t,c)]);list.push([Math.max(t.y,t.from.y)+3,()=>drawJet(t,c)])}
 for(const t of S.soups)list.push([t.y+2,()=>{const x=t.x-c,k=1-Math.min(1,t.z/300);if(!t.sent)shade(x,t.y+3,18+26*k,6+8*k);drawSoup(x,t.y-t.z,Math.floor(t.t*10)%2,t.color,t.t*(t.sent?16:5))}]);
 for(const t of S.toms)list.push([t.y+2,()=>{const x=t.x-c,k=1-Math.min(1,t.z/300);if(!t.sent)shade(x,t.y+3,16+26*k,5+8*k,'#a3203f73');drawTom(x,t.y-t.z,0,t.t*(t.sent?16:3))}]);
 for(const q of S.eggs)list.push([q.y+1,()=>{const x=q.x-c,w=q.sent?q.t*16:Math.sin(q.t*(q.t>1?46:16))*(q.t>1?.2:.09);shade(x,q.y+3,24,7);g.save();g.translate(x,q.y-q.z-(q.sent?26:0));g.rotate(w);if(!q.sent&&q.t>1.1&&Math.floor(q.t*12)%2)g.filter='brightness(1.7)';spr('egg',0,q.sent?20:0,1.25);g.restore()}]);
 for(const w of S.roots)list.push([w.t<.62?w.y-60:w.y+2,()=>{const t=w.t,f=t<.62?1:t<.68?2:t<1.12?3:t<1.2?2:1;if(t<0)return;drawBark('things',f,w.x-c+(t<.62?Math.sin(t*70)*3:0),w.y,1)}]);
 for(const n of S.acorns)list.push([n.y+2,()=>{const x=n.x-c,k=1-Math.min(1,n.z/560);if(!n.sent)shade(x,n.y+3,14+26*k,5+8*k,'#1b143070');drawBark('things',0,x,n.y-n.z-(n.sent?0:18),1,{s:1.15,rot:n.t*(n.sent?16:n.spin)})}]);
 // he sleeps among the other trees until you get there
 const nap=WAVES.findIndex(w=>w.foes[0][0]==BK);if(S.stage==1&&S.wave<=nap&&!S.foes.some(e=>e.kind==BK)){const x=WAVES[nap].at+950;if(x<c+VW+260)list.push([400,()=>drawBark('sleep',Math.floor(S.time/.24)%6,x-c,400,-1)])}
 for(const w of S.quakes)list.push([w.y,()=>w.cream?(shade(w.x-c,w.y+3,44,8),drawCake('wave',Math.floor(w.t*12)%3,w.x-c,w.y,w.dir,{s:Math.min(1.15,.4+w.t*5,(1.7-w.t)*4)})):drawQuake(w,c)]);
 for(const t of S.feast)list.push([t.y+(t.k=='puddle'?-16:2),()=>drawFeast(t,c)]);
 if(S.salad){const s=S.salad;list.push([s.sent?s.y+60:s.y,()=>{shade(s.x-c,s.y+4,38-Math.min(20,s.z*.05),9,s.z>0?'#2a214266':'#2a214226');drawKing('things',1,s.x-c,s.y-s.z,1,{s:1.25,rot:s.sent?s.t*14:Math.sin(S.time*6)*.06})}])}
 for(const e of S.foes){if(e.kind==N){list.push([e.y,()=>drawBoss(e)]);continue}if(e.kind==BK){list.push([e.y,()=>drawOldBark(e)]);continue}if(e.kind==WB){list.push([e.y,()=>drawWobble(e)]);continue}if(e.kind==CK){list.push([e.y,()=>drawQueen(e)]);continue}if(e.bite){list.push([e.y,()=>drawBite(e)]);continue}list.push([e.dead||e.under?e.y-20:e.y,()=>{if(e.kind==V)shade(e.x-c,e.y+4,54-Math.min(26,e.z*.12),10);if(e.anim=='tick'&&!e.dead)shade(e.x-c,e.y+3,BLAST[0],BLAST[1],Math.floor(e.t2*8)%2?'#e8343a66':'#e8343a3a');if(e.fly){const k=1-Math.min(1,e.z/700);shade(e.x-c,e.y+3,34+34*k,9+9*k,'#a3203f66')}drawActor(e)}]);if(e.skull)list.push([e.skull.y+1,()=>drawSkull(e)])}
 list.push([S.hero.y+.5,()=>{if(!(S.hero.eaten>0))drawActor(S.hero)}]);
 list.sort((a,b)=>a[0]-b[0]).forEach(i=>i[1]());
 for(const p of S.fx){const x=p.x-c,k=p.t/p.life;
  if(p.honk){g.lineCap='round';for(const [w,q] of [[13,INK],[6,'#fff']]){g.globalAlpha=1-k;g.lineWidth=w;g.strokeStyle=q;g.beginPath();g.arc(x-p.honk*p.r*.5,p.y,p.r*(1+k),p.honk>0?-.75:Math.PI-.75,p.honk>0?.75:Math.PI+.75);g.stroke()}g.globalAlpha=1;continue}
  if(PX){if(p.star){const X=snap(x),Y=snap(p.y),n=Math.round(p.r*(1+k*.5)/Q);for(const [o,c] of [[1,INK],[0,'#ffe05c'],[-3,'#fff']]){g.fillStyle=c;for(let i=-n-o;i<=n+o;i++){const e=n+o-Math.abs(i);if(e<0)continue;const w=Math.max(Math.round(e*e/(n+1)),o>=0&&Math.abs(i)<n*.45+o?Math.round(n*.45)+o:0);g.fillRect(X-w*Q,Y+i*Q,(2*w+1)*Q,Q)}}}
   else{const d=p.r*(1-k*.7);shade(x,p.y,d+Q,d+Q,INK);shade(x,p.y,d,d,'#fff')}continue}
  g.beginPath();if(p.star){for(let i=0;i<16;i++){const r=i%2?p.r*.45:p.r*(1+k*.5),a=i*Math.PI/8;g.lineTo(x+Math.cos(a)*r,p.y+Math.sin(a)*r)}g.closePath();g.fillStyle='#ffe05c'}else{g.arc(x,p.y,p.r*(1-k*.7),0,7);g.fillStyle=p.c||'#fff'}g.fill();g.lineWidth=3.5;g.strokeStyle=INK;g.stroke()}
 drawDragon();
 // closer than the road: soft cloud shadows (mist at night) and plants along the bottom edge that slide past faster
 const st=stage();if(S.stage<2){g.fillStyle=S.stage?'#cfe0ff0f':'#2a214212';for(let i=0;i<5;i++){const x=((i*620+S.time*22-c*1.12)%3100+3100)%3100-500,y=150+i*137%560;g.beginPath();oval(x,y,210,58);oval(x+130,y+26,150,44);g.fill()}}
 for(let i=0;i<10;i++){const x=((i*337-c*1.45)%3370+3370)%3370-200,[k,z,o]=st.near[i%3];if(x<VW+150)spr(k,x,VH+o,z)}
 if(st.party)confetti(c);
 if(st.dark)drawLight(st,c);
 for(const p of S.floats)text(p.s,p.x-c,p.y-p.t*40,26,{a:'center',c:'#ffe05c'});
 g.restore();
 g.save();g.translate(NOTCH,0);hud(VW-NOTCH*2);g.restore()}
function hud(VW){const h=S.hero;text('Sir Clonk',28,44,28);bar(28,54,300,h.hp/h.max,h.hp<2?'#ee3b4b':'#ffc531');g.fillStyle=INK;for(let i=1;i<h.max;i++)g.fillRect(32+292*i/h.max-2,54,4,24);text('Score '+String(S.score).padStart(6,'0'),28,PX?115:106,22);
 spr('loot_coin',46,152,1);text('× '+S.coins,72,150,30,{c:'#ffc531'});
 // the four spells, cheapest first; the one the magic button would cast now hops
 const bi=best();SPELLS.forEach((m,i)=>{const x=176+i*62,on=i==bi&&!S.spell,y=140-(on?Math.abs(Math.sin(S.time*4))*5:0);g.save();if(!on){g.globalAlpha=i<bi?.55:.3;if(i>bi)g.filter='grayscale(1)'}art2('icon',i,x,y,on?.52:.38,g.globalAlpha);g.restore();text(m.cost,x,186,on?20:17,{a:'center',c:on?'#ffc531':'#fff'})});
 if(bi>=0&&!S.spell)text(joy.on?'Y':matchMedia('(pointer:coarse)').matches?'':'C',176+bi*62+24,124,19,{a:'center'});
 $('magic').classList.toggle('can',bi>=0&&!S.spell);
 const near=S.foes.filter(e=>!e.dead).sort((a,b)=>Math.abs(a.x-h.x)-Math.abs(b.x-h.x))[0];
 if(near&&big(near)){if(!near.enter){text(near.kind==N?'King Nom':near.kind==WB?'Big Wobbleton':near.kind==CK?'Queen Victoria Sponge':'Old Grumbark',VW-28,44,30,{a:'right'});bar(VW-478,54,450,near.hp/near.max,near.rage?'#ee3b4b':'#ff7a3d');g.fillStyle=INK;if(near.kind==CK)for(const i of[1,2])g.fillRect(VW-474+438*i/3,54,4,24);else g.fillRect(VW-255,54,4,24)}}else if(near){text(near.kind=='blorp'?(near.scale<1?'Blip':'Blorp'):near.kind==K?'Bonyparte':near.kind==V?'Baron Slurp':near.kind==HK?'Dame Honkalot':near.kind==SN?'Major Slowpour':near.kind==U?'Digby Mudge':near.kind==W?'Granny Gristle':near.kind==RK?'Rocky Road':near.kind==FZ?'Lady Fizzabeth':near.kind==FK?'Duke Frankfurter':{bull:'Bruno Bullhorn',clank:'Count Clank',bomb:'Boomsley',mud:'Old Sludgewick',hydra:'The Triplets'}[near.kind]||'Grubnik',VW-28,44,28,{a:'right'});bar(VW-328,54,300,near.hp/near.max,'#ff7a3d')}
 if(h.color&&!(h.armT<5&&!h.ride&&Math.floor(S.time*6)%2)){const y=PX?205:250;spr('loot_'+h.color,48,y+8,.8);text(Math.ceil(h.armT)+'s',84,y-4,26,{c:'#ffc531'});bar(84,y+6,150,h.armT/HOLD,'#ff7a3d')}
 // wheels found so far, then the riding clock
 if(S.surv)drawClock(VW);
 if(S.wheels<4){if(!S.surv)for(let i=0;i<4;i++)spr('loot_wheel',368+i*40,58,.62,i<S.wheels?1:.28)}
 else if(S.fuel>0&&!(S.fuel<5&&h.ride&&Math.floor(S.time*6)%2)){text('Horse '+Math.ceil(S.fuel)+'s',350,44,28,{c:h.ride?'#ffc531':'#fff'});bar(350,54,150,S.fuel/RIDE,'#38c6e8')}
 if(S.banner){const k=Math.min(1,S.banner.t*3);g.globalAlpha=k;text(S.banner.s,VW/2,225,64,{a:'center',c:'#ffc531',f:PX?0:"'Grenze Gotisch',serif"});g.globalAlpha=1}
 if(S.combo>1)text(S.combo+' hits!',28,h.color?325:PX?248:228,40+Math.max(0,S.comboT-1.45)*90,{c:'#ffc531'});
 if(S.go>0&&S.mode=='play'&&Math.floor(S.time*3)%3){text('Go!',VW-150,370,56,{a:'right',c:'#ffc531'});
  if(PX){const X=snap(VW-130),Y=snap(352);for(const [o,c] of [[1,INK],[0,'#ffc531']]){g.fillStyle=c;g.fillRect(X-o*Q,Y-(3+o)*Q,(15+o)*Q,(7+2*o)*Q);for(let i=-8-o;i<=8+o;i++)g.fillRect(X+(15-o)*Q,Y+i*Q,(9+2*o-Math.abs(i))*Q,Q)}return}
  g.beginPath();[[0,-12],[52,-12],[52,-32],[96,0],[52,32],[52,12],[0,12]].forEach(([x,y])=>g.lineTo(VW-130+x,352+y));g.closePath();g.lineWidth=7;g.strokeStyle=INK;g.stroke();g.fillStyle='#ffc531';g.fill()}}

// ---- menus and input ----
function panel(t,m,b){$('by').hidden=true;$('surv').hidden=true;$('title').textContent=t;$('msg').textContent=m;$('go').textContent=b;$('panel').hidden=false;$('go').focus()}
// pick up again at the fight he lost, with full health and a fresh score
// the first card again, for a new game
const HELLO=$('msg').textContent;
function front(){$('title').textContent='Sir Clonk';$('msg').textContent=HELLO;$('by').hidden=false;$('go').textContent='Start';$('surv').textContent='Survival mode';$('surv').hidden=!beaten;$('panel').hidden=false;$('go').focus()}
function menu(){disarm();if(LITE&&!have(0)){$('go').textContent='Loading…';ready=false;Promise.resolve(filling).catch(()=>{}).then(()=>fill(0)).then(()=>{ready=true;menu()},()=>{ready=true;$('go').textContent='Try again'});return}reset();front()}
function again(){const h=S.hero;if(S.surv||S.tries<1){menu();return}S.tries--;S.foes=[];S.toms=[];S.soups=[];S.eggs=[];S.teas=[];S.trail=[];S.roots=[];S.acorns=[];S.feast=[];S.quakes=[];S.salad=null;S.lock=null;S.score=S.combo=0;Object.assign(h,{hp:h.max,z:0,vz:0,frog:0,eaten:0,hopping:false,busy:false,queue:false,hurt:2,vx:0});play(h,'idle');S.mode='play';$('panel').hidden=true;for(const k in keys)keys[k]=false;$('go').blur()}
// n: 0 for the whole road, 3 for the banquet and what follows, 4 to go straight to the last stand
function start(n=0){const b=$(n?'surv':'go');if(LITE&&!have(n)){b.textContent='Loading…';ready=false;Promise.resolve(filling).catch(()=>{}).then(()=>fill(n)).then(()=>{ready=true;start(n)},()=>{ready=true;b.textContent='Try again'});return}reset();S.mode='play';S.go=3;if(n)goStage(n);ahead(n+1);$('panel').hidden=true;for(const k in keys)keys[k]=false;document.activeElement.blur()}
const MAP={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ShiftLeft:'run',ShiftRight:'run',Space:'hit',KeyJ:'hit',KeyZ:'hit',KeyX:'roll',KeyK:'roll'};
let lastTap={k:'',t:0};
addEventListener('keydown',e=>{const k=MAP[e.code];if(!k||!$('panel').hidden)return;e.preventDefault();if(e.repeat)return;keys[k]=true;if(k=='left'||k=='right'){S.dash=lastTap.k==k&&e.timeStamp-lastTap.t<260;lastTap={k,t:e.timeStamp}}});
addEventListener('keyup',e=>{const k=MAP[e.code];if(!k)return;if(k!='hit'&&k!='roll')keys[k]=false;if(k=='left'||k=='right')S.dash=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
$('pause').addEventListener('click',()=>{$('pause').blur();pause()});
const pd=$('pad'),nub=$('nub'),mv=e=>{const r=pd.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;const d=Math.hypot(x,y);if(d>1){x/=d;y/=d}pad.x=x;pad.y=y;pad.run=d>.92;nub.style.transform=`translate(${x*70}%,${y*70}%)`},up=()=>{pad.x=pad.y=0;pad.run=false;nub.style.transform=''};
pd.addEventListener('pointerdown',e=>{pd.setPointerCapture(e.pointerId);mv(e)});pd.addEventListener('pointermove',e=>{if(pd.hasPointerCapture(e.pointerId))mv(e)});pd.addEventListener('pointerup',up);pd.addEventListener('pointercancel',up);
$('hitb').addEventListener('pointerdown',e=>{e.preventDefault();keys.hit=true});
$('rollb').addEventListener('pointerdown',e=>{e.preventDefault();keys.roll=true});
$('magic').addEventListener('pointerdown',e=>{e.preventDefault();cast()});
addEventListener('keydown',e=>{if(e.code=='KeyC'&&!e.repeat&&$('panel').hidden)cast()});
if(LITE){document.body.classList.add('lite');
 // the stick starts wherever the thumb lands, anywhere on the left; two thirds of the way out is already running
 const zone=document.createElement('div');zone.id='zone';$('touch').prepend(zone);pd.style.pointerEvents='none';let id=null,cx=0,cy=0,R=1;
 const lift=()=>{id=null;up();pd.style.cssText='pointer-events:none'},pull=e=>{let x=e.clientX-cx,y=e.clientY-cy,d=Math.hypot(x,y);if(d>R*1.25){const k=(d-R*1.25)/d;cx+=x*k;cy+=y*k;x-=x*k;y-=y*k;d=R*1.25;put()} // the ring follows a thumb that wanders off
   const a=d/R,m=a<.16?0:Math.min(1,a/.45);pad.x=d?x/d*m:0;pad.y=d?y/d*m:0;pad.run=a>.66;const s=Math.min(1,R/(d||1))*.62;nub.style.transform=`translate(${x*s}px,${y*s}px)`;pd.classList.toggle('run',pad.run)},
  put=()=>{pd.style.cssText=`pointer-events:none;right:auto;bottom:auto;left:${cx-R}px;top:${cy-R}px`};
 zone.addEventListener('pointerdown',e=>{if(id!==null)return;e.preventDefault();id=e.pointerId;try{zone.setPointerCapture(id)}catch{}R=pd.offsetWidth/2;cx=e.clientX;cy=e.clientY;put();pull(e)});
 zone.addEventListener('pointermove',e=>{if(e.pointerId===id)pull(e)});for(const n of['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(n,e=>{if(e.pointerId===id)lift()});
 const el=document.documentElement,ask=el.requestFullscreen||el.webkitRequestFullscreen;if(ask&&(document.fullscreenEnabled||document.webkitFullscreenEnabled)){$('full').hidden=false;// phones go full screen, and sideways, by themselves on Start or Resume, unless the player has left full screen with the button
  const now=()=>document.fullscreenElement||document.webkitFullscreenElement,enter=async()=>{try{await ask.call(el)}catch{return}try{await screen.orientation?.lock?.('landscape')}catch{}};let no=false;
  $('full').addEventListener('click',()=>{$('full').blur();if(now()){no=true;(document.exitFullscreen||document.webkitExitFullscreen).call(document)}else{no=false;enter()}});
  if(LITE)for(const b of['go','surv'])$(b).addEventListener('click',()=>{if(!no&&!now())enter()});for(const n of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,()=>dispatchEvent(new Event('resize')))}
 // an iPhone gives web pages no full screen: only the Home Screen icon does
 else if(LITE&&/iPhone|iPod/.test(navigator.userAgent)&&!navigator.standalone&&!matchMedia('(display-mode:standalone)').matches&&self===top)$('home').hidden=false;
 // bars slide in and out after a turn, and not every phone says when they are done
 const soon=()=>{fit();for(const t of[120,350,800,1500])setTimeout(fit,t)};addEventListener('resize',soon);addEventListener('orientationchange',soon);window.visualViewport?.addEventListener('resize',fit);soon();
 document.body.append($('touch'),$('panel'),$('top')); // out of the picture, onto the screen
 const playing=()=>document.body.classList.toggle('playing',$('panel').hidden);new MutationObserver(playing).observe($('panel'),{attributes:true,attributeFilter:['hidden']});playing();
 addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})}
$('go').addEventListener('click',()=>{if(!ready)return;SND.wake();S.mode=='pause'?resume():S.mode=='over'?again():start()});
$('surv').addEventListener('click',()=>{if(!ready)return;SND.wake();start(4)});
for(const [k,n] of[['sound','Sound'],['music','Music']])$(k).addEventListener('click',()=>{const v=SND.on[k]=!SND.on[k];$(k).textContent=n+': '+(v?'on':'off');$(k).setAttribute('aria-pressed',v);$(k).blur();if(k=='sound')sfx.coin()});
let ready=false,last=0;

// ---- joypad: any pad the browser knows, read once per frame ----
// standard layout: 0 A/cross, 1 B/circle, 2 X/square, 3 Y/triangle, 4-7 shoulders, 8 select, 9 start, 12-15 d-pad
function pause(){if(S.mode!='play')return;S.mode='pause';panel('Paused','Sir Clonk is catching his breath.','Resume')}
function resume(){S.mode='play';$('panel').hidden=true;keys.hit=keys.roll=false;$('go').blur()}
function pads(){try{return [...(navigator.getGamepads?.()||[])].filter(p=>p&&p.connected)}catch{return []}} // throws where the host page forbids pads
function rumble(v,ms){if(joy.on)for(const p of pads())try{p.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:v,weakMagnitude:v*.6})?.catch(()=>{})}catch{}}
function readPads(now){const list=pads(),on=list.length>0;
 if(on!=joy.on){joy.on=on;$('joy').hidden=!on;$('keys').hidden=on;if(!on)pause()}
 let magic=false,x=0,y=0,run=false,hit=false,roll=false,go=false;
 for(const p of list){const b=i=>!!p.buttons[i]?.pressed;let ax=p.axes[0]||0,ay=p.axes[1]||0;const d=Math.hypot(ax,ay);
  if(d<.25)ax=ay=0;else{const k=Math.min(1,(d-.25)/.65)/d;ax*=k;ay*=k}
  if(b(14))ax=-1;if(b(15))ax=1;if(b(12))ay=-1;if(b(13))ay=1;
  if(p.mapping!='standard'&&p.axes.length>9&&Math.abs(p.axes[9])<=1.01){const a=Math.round((p.axes[9]+1)*3.5)*Math.PI/4;ax=Math.sin(a);ay=-Math.cos(a)} // older pads send the d-pad as one axis
  if(Math.hypot(ax,ay)>Math.hypot(x,y)){x=ax;y=ay}
  run=run||b(4)||b(5)||b(6)||b(7);roll=roll||b(1);hit=hit||b(0)||b(2);magic=magic||b(3);go=go||b(9);}
 const was=joy.was,dir=x>.5?1:x<-.5?-1:0;joy.x=x;joy.y=y;joy.run=run;
 if(dir!=joy.dir){if(dir){joy.dash=dir==joy.tapDir&&now-joy.tap<280;joy.tap=now;joy.tapDir=dir}else joy.dash=false;joy.dir=dir}
 const hitNow=hit&&!was.hit,goNow=go&&!was.go;rollNow=roll&&!was.roll;const magicNow=magic&&!was.magic;joy.was={hit,go,roll,magic};
 if(!$('panel').hidden){if(hitNow||goNow)$('go').click()}
 else if(goNow)pause();else{if(hitNow)keys.hit=true;if(rollNow)keys.roll=true;if(magicNow)cast()}}
addEventListener('keydown',e=>{if(e.code=='KeyP'&&!e.repeat)S.mode=='pause'?resume():pause()});
const bossMood=()=>{const k=S.foes.find(e=>big(e)&&!e.dead&&!(e.kind!=N&&e.enter));return k?(k.rage?2:1)+(k.kind==BK?2:k.kind==WB?4:k.kind==CK?6:0):0};
function frame(t){requestAnimationFrame(frame);readPads(t);const dt=Math.min(.033,(t-last)/1000||0);last=t;if(S.mode=='pause');else if(S.mode!='title')step(dt);else S.time+=dt;if(LITE&&tone!=S.stage){tone=S.stage;document.body.style.background=['#7ccf4f','#275169','#4a3c5c','#fcd5b9','#f0c786'][tone]}{/* the last stand has its own tune; on a computer each boss brings his, on a phone it speeds up when one gets angry */const at=S.curtain?.moved?S.curtain.to:S.stage,b=bossMood();SND.mood(S.mode,S.lock!==null||!!S.hero.ride||!!S.surv,S.surv&&(LITE||!b)?b&&b%2==0?10:9:b,at)}draw()}
reset();fit();
const load=(to,n,dir)=>new Promise((ok,no)=>{const i=to[n]=new Image();i.onload=()=>i.decode().then(ok,ok);i.onerror=()=>no(new Error(n));i.src='assets/'+dir+n+(n.includes('_')||[RK,FZ,FK,...LAST].includes(n)?'.webp':'.png')});
const fonts=Promise.race([Promise.all(["8px 'Press Start 2P'","800 28px 'Baloo 2'"].map(f=>document.fonts.load(f))).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
Promise.all([fonts,...LITE?[fill(0)]:[...names,...COLORS].map(n=>load(img,n,'')),...(PIXEL?[...names,'blip']:[]).map(n=>load(imgP,n,'pixel/'))]).then(()=>{setStyle(PIXEL);ready=true;$('go').textContent='Start';$('surv').textContent='Survival mode';$('surv').hidden=!beaten;$('go').focus();requestAnimationFrame(frame)},e=>{$('msg').textContent='Could not load '+e.message+'. Reload the page to try again.';$('go').hidden=true});
window.GAME={get VW(){return VW},fit,fill,have,needs,img,goStage,STAGES,WAVES,cast,setStyle,get S(){return S},step,draw,start,keys}; // for testing from the console
}
