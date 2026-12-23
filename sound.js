// Sound for Sir Clonk. SND.sfx.<name>() plays an effect, made on the spot in code.
// The music is two matching loops: the march, and the battle layer that fades in during fights.
{const AC=window.AudioContext||window.webkitAudioContext;
let ac=null,master,fxBus,musBus,musTone,layers=null,loops=null,noiseBuf=null;
const on={sound:true,music:true},rnd=(a,b)=>a+Math.random()*(b-a);
const noise=c=>{const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b};

// ---- effects ----
let vol=1;const env=(p,t,v,a,d)=>{p.setValueAtTime(.0001,t);p.linearRampToValueAtTime(v*vol,t+a);p.exponentialRampToValueAtTime(.0001,t+a+d)};
const ready=()=>ac&&on.sound&&ac.state=='running';
function tone(f,to,d,{type='sine',v=.2,at=0,a=.004,lp}={}){const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(25,to),t+d);env(g.gain,t,v,a,d);
 let n=o;if(lp){const q=ac.createBiquadFilter();q.type='lowpass';q.frequency.value=lp;o.connect(q);n=q}n.connect(g).connect(fxBus);o.start(t);o.stop(t+a+d+.02)}
function hiss(f,to,d,{type='bandpass',q=1,v=.2,at=0,a=.004}={}){const t=ac.currentTime+at,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+d);env(g.gain,t,v,a,d);s.connect(b).connect(g).connect(fxBus);s.start(t,Math.random());s.stop(t+a+d+.02)}
// a struck piece of metal: tones that do not line up
const metal=(f,d,v=.12,at=0)=>[1,1.52,2.31,2.94,4.17].forEach((k,i)=>tone(f*k,f*k*.995,d/(1+i*.45),{v:v/(1+i*.5),type:i?'sine':'triangle',at,a:.001}));
const tune=(ns,step,o={})=>ns.forEach((f,i)=>f&&tone(f,f,o.d||.16,{type:'triangle',v:.16,...o,at:(o.at||0)+i*step}));
const brass=(f,at,d,v=.13)=>{for(const k of[.996,1.004])tone(f*k,f*k,d,{type:'sawtooth',v,at,a:.03,lp:1700})};
const FX={
 swing(){hiss(700*rnd(.9,1.1),2300,.13,{q:1.6,v:.3,a:.03})},
 smash(){hiss(350,2600,.3,{q:1.2,v:.38,a:.12});tone(120,260,.25,{v:.12,a:.1})},
 spin(){for(let i=0;i<3;i++)hiss(700+i*200,2200,.12,{q:1.6,v:.26,a:.03,at:i*.09})},
 pot(){const k=rnd(.92,1.1);metal(430*k,.42,.2);tone(170,60,.12,{v:.4});hiss(3000,900,.05,{v:.25})},
 squish(){const k=rnd(.9,1.15);tone(260*k,90,.16,{v:.32});hiss(900,250,.18,{q:3,v:.45});tone(140*k,420*k,.14,{v:.16,at:.08})},
 wood(){tone(210,80,.1,{type:'triangle',v:.4});hiss(1200,400,.08,{q:2,v:.35})},
 heavy(){tone(110,34,.38,{v:.7});hiss(500,110,.28,{type:'lowpass',v:.6});metal(250,.8,.2)},
 hurt(){metal(310*rnd(.94,1.06),.35,.2);tone(520,190,.24,{type:'square',v:.09,lp:1800});tone(130,50,.16,{v:.4})},
 dodge(){hiss(1200,4200,.16,{q:2,v:.2,a:.05});tune([988,1319],.06,{d:.1,v:.1})},
 roll(){for(let i=0;i<4;i++){metal(rnd(480,760),.09,.06,i*.085);tone(130,75,.07,{v:.2,at:i*.085})}hiss(300,900,.35,{v:.16,a:.1})},
 step(){metal(rnd(900,1200),.04,.014);tone(105,60,.05,{v:.09})},
 clop(){tone(rnd(500,560),330,.045,{type:'triangle',v:.13});hiss(1500,900,.03,{v:.08})},
 charge(){hiss(250,1800,.5,{q:.8,v:.4,a:.1});tune([392,523,659],.07,{type:'square',v:.06,d:.12,lp:2500})},
 neigh(){for(let i=0;i<9;i++)tone(980-i*48+(i%2?90:0),900-i*48,.07,{type:'sawtooth',v:.09,at:i*.055,lp:2400})},
 // Bonyparte is a walking xylophone
 bones(){for(let i=0;i<3;i++){const f=[880,1175,988,1319][Math.random()*4|0];tone(f,f*.98,.09,{type:'triangle',v:.26,at:i*.045});hiss(2600,1500,.02,{v:.2,at:i*.045})}},
 collapse(){[1568,1319,1175,988,880,784,659,587,494].forEach((f,i)=>{tone(f,f*.98,.13,{type:'triangle',v:.22,at:i*.055});hiss(2400,1200,.025,{v:.14,at:i*.055})});tone(160,60,.16,{type:'triangle',v:.4,at:.5})},
 rebuild(){[494,587,659,784,880,988,1175,1568].forEach((f,i)=>tone(f,f,.12,{type:'triangle',v:.2,at:i*.05}));hiss(1800,900,.05,{v:.3,at:.42})},
 dirt(){hiss(420,190,.12,{q:1.2,v:.22});tone(95,60,.08,{v:.14})},
 rumbling(){for(let i=0;i<7;i++){tone(62+i*4,46,.09,{type:'triangle',v:.34,at:i*.1});hiss(300,160,.08,{q:1,v:.2,at:i*.1})}},
 burst(){tone(130,480,.2,{type:'triangle',v:.4});hiss(900,240,.3,{q:.9,v:.5});for(let i=0;i<5;i++)tone(rnd(180,320),110,.05,{v:.12,at:.12+i*.05})},
 honk(){for(const [f,a] of [[330,0],[415,.02],[300,.15]]){tone(f,f*.82,.2,{type:'sawtooth',v:.2,at:a});tone(f*2.02,f*1.7,.14,{type:'square',v:.07,at:a})}hiss(1300,700,.16,{q:3,v:.18})},
 quack(){tone(430,300,.09,{type:'sawtooth',v:.2});tone(560,380,.08,{type:'square',v:.07,at:.02})},
 hiss(){hiss(4200,5200,.42,{q:1.4,v:.2})},
 skid(){hiss(900,350,.22,{q:1.5,v:.26})},
 lay(){tone(240,620,.12,{type:'triangle',v:.3})},
 egg(){hiss(900,120,.34,{q:.7,v:.6});tone(150,45,.3,{type:'triangle',v:.5})},
 kettle(){tone(1500,2300,.42,{v:.09});tone(1520,2340,.42,{type:'triangle',v:.05,at:.02});hiss(4600,6000,.4,{q:2,v:.07})},
 pour(){hiss(900,2200,.5,{q:1.2,v:.24});for(let i=0;i<5;i++)tone(rnd(380,620),rnd(700,1000),.06,{v:.09,at:.06+i*.08})},
 clink(){tone(1900,1700,.07,{type:'triangle',v:.12});tone(2900,2700,.04,{v:.06})},
 creak(){tone(95,62,.5,{type:'sawtooth',v:.16,lp:700});tone(140,88,.34,{type:'sawtooth',v:.1,at:.12,lp:900})},
 root(){hiss(500,1600,.14,{q:1,v:.36});tone(110,300,.13,{type:'triangle',v:.34})},
 rustle(){hiss(2600,3600,.12,{q:1,v:.12})},
 acorn(){tone(820,520,.06,{type:'triangle',v:.26});tone(1500,900,.03,{v:.1})},
 bloom(){for(const [i,f] of [784,988,1319].entries())tone(f,f,.16,{v:.13,at:i*.07})},
 lost(){tone(420,330,.16,{type:'triangle',v:.2});tone(330,440,.2,{type:'triangle',v:.2,at:.2})},
 granny(){for(let i=0;i<4;i++){tone(620-i*45,430-i*30,.09,{type:'sawtooth',v:.09,at:i*.11,lp:1900});tone(1240-i*90,900,.05,{type:'triangle',v:.04,at:i*.11})}},
 ribbit(){for(const [at,f] of[[0,170],[.13,230]])for(let i=0;i<4;i++)tone(f+i*14,f*1.25,.022,{type:'square',v:.14,at:at+i*.022,lp:1200})},
 poof(){hiss(500,2600,.28,{q:.8,v:.4});for(let i=0;i<4;i++)tone(500+i*170,900+i*230,.09,{type:'triangle',v:.12,at:i*.05})},
 bloop(){tone(150,420,.14,{v:.3});tone(110,300,.12,{v:.18,at:.09})},
 cackle(){for(let i=0;i<5;i++){tone(330+i%2*70,250,.06,{type:'square',v:.07,at:i*.08,lp:1300});hiss(2200,1600,.025,{v:.16,at:i*.08})}},
 throw(){hiss(500,2600,.35,{q:1.8,v:.36,a:.06});for(let i=0;i<4;i++)tone(760,560,.07,{v:.09,at:.05+i*.12})},
 bonk(){tone(620,300,.12,{type:'triangle',v:.42});tone(1240,900,.06,{v:.12});hiss(1500,600,.04,{v:.25})},
 // magic
 cast(){metal(392,1.1,.2);tone(92,40,.5,{v:.5});hiss(5200,2600,.25,{q:2,v:.1})},
 burp(){tone(120,70,.42,{type:'sawtooth',v:.4,a:.03,lp:520});tone(64,46,.4,{type:'square',v:.18,a:.03,lp:300})},
 nope(){tone(200,150,.12,{type:'square',v:.1,lp:900});tone(150,110,.16,{type:'square',v:.1,at:.12,lp:900})},
 thunder(){hiss(5200,700,.12,{type:'highpass',v:.55});hiss(420,60,1.1,{type:'lowpass',v:.8,at:.03});tone(85,28,.8,{v:.6,at:.02})},
 wind(){for(let i=0;i<7;i++)hiss(i%2?420:900,i%2?1000:380,.95,{q:2.2,v:.3,a:.25,at:i*.72})},
 ghosts(){for(const [f,a] of[[330,0],[392,.35],[494,.7],[392,1.4]])for(const k of[1,1.5]){tone(f*k*.94,f*k*1.06,.75,{v:.09,a:.3,at:a});tone(f*k*1.06,f*k*.8,.8,{v:.07,a:.25,at:a+.75})}[0,.8,1.6].forEach(a=>hiss(500,1800,.7,{q:1.4,v:.22,a:.25,at:a+.3}))},
 roar(){tone(150,62,1.1,{type:'sawtooth',v:.4,a:.15,lp:900});tone(97,48,1.2,{type:'sawtooth',v:.4,a:.12,lp:700});hiss(700,180,1.1,{q:.8,v:.4,a:.15})},
 fire(){hiss(900,480,2.4,{type:'lowpass',v:.6,a:.15});hiss(2400,1300,2.3,{q:.7,v:.22,a:.2});tone(70,45,2.2,{v:.4,a:.1});for(let i=0;i<22;i++)hiss(rnd(1800,4200),900,.03,{v:.22,at:.1+i*.1})},
 hop(){tone(190,520,.16,{v:.15});tone(195,500,.12,{type:'triangle',v:.05,at:.02})},
 jump(){tone(240,900,.24,{v:.2});},
 splat(){tone(150,42,.22,{v:.5});hiss(1100,180,.26,{q:1.4,v:.55});for(let i=0;i<3;i++)tone(rnd(400,800),rnd(900,1300),.05,{v:.08,at:.1+i*.05})},
 split(){tone(180,720,.28,{v:.2});tone(720,1500,.06,{v:.25,at:.3});tone(620,1300,.06,{v:.22,at:.39})},
 stomp(){tone(92,34,.32,{v:.7});tone(58,30,.4,{type:'triangle',v:.4});hiss(380,110,.2,{v:.3})},
 belly(){tone(150,300,.12,{v:.34});tone(300,140,.2,{v:.26,at:.1});tone(140,210,.12,{v:.14,at:.28})},
 munch(){hiss(1500,700,.07,{q:2,v:.34});tone(130,90,.09,{type:'square',v:.1,lp:600})},
 squeal(){tone(520,1150,.3,{type:'sawtooth',v:.17,lp:2200});tone(1150,380,.5,{type:'sawtooth',v:.17,at:.3,lp:2000})},
 inhale(){hiss(260,1900,2.5,{q:2.2,v:.42,a:.5});hiss(600,3200,2.4,{q:5,v:.2,a:.8})},
 charge2(){tone(98,180,.7,{type:'sawtooth',v:.24,lp:800,a:.05});tone(147,260,.7,{type:'sawtooth',v:.14,lp:900,a:.05})},
 sob(){tone(330,230,.3,{type:'sawtooth',v:.11,lp:900,a:.05});tone(300,200,.4,{type:'sawtooth',v:.11,at:.36,lp:900,a:.05})},
 squeak(){tone(1750,900,.13,{type:'triangle',v:.3});tone(2300,1300,.1,{v:.1,at:.03})},
 slurp(){tone(190,640,.2,{type:'sawtooth',v:.16,a:.03,lp:900});hiss(500,1500,.2,{q:3,v:.16,a:.04})},
 dive(){tone(1250,260,.55,{v:.16});hiss(2600,700,.5,{q:1.6,v:.2,a:.08})},
 flap(){hiss(620,260,.09,{q:.8,v:.13,a:.02})},
 giggle(){for(let i=0;i<4;i++)tone(620-i*35,480-i*30,.06,{type:'sawtooth',v:.1,at:i*.085,lp:1500})},
 stab(){hiss(1500,3800,.1,{q:2.5,v:.26,a:.02});metal(1500,.16,.05,.05)},
 beaten(){tone(900,140,.55,{v:.17});for(let i=0;i<3;i++)metal(420-i*60,.16,.1,.5+i*.12)},
 popped(){tone(640,110,.45,{v:.2});tune([784,1047,1319],.09,{at:.45,d:.3,v:.07,type:'sine'})},
 rattle(){for(let i=0;i<5;i++){tone(rnd(170,240),110,.05,{type:'triangle',v:.24,at:i*.06});hiss(1500,700,.04,{v:.12,at:i*.06})}},
 chest(){tone(130,260,.22,{type:'sawtooth',v:.06,lp:800});tune([523,659,784,1047,1319],.075,{at:.12,d:.3});},
 mimic(){tone(90,240,.3,{type:'sawtooth',v:.22,lp:900});tone(300,90,.07,{type:'triangle',v:.4,at:.32});hiss(2200,600,.06,{v:.4,at:.32})},
 bite(){tone(320,80,.08,{type:'triangle',v:.4});hiss(2400,500,.07,{v:.4})},
 coin(){tune([988,1319],.07,{type:'square',v:.06,d:.2,lp:4000})},
 gem(){tune([1319,1568,2093,2637],.05,{type:'sine',v:.11,d:.25})},
 eat(){for(let i=0;i<3;i++)hiss(rnd(900,1500),420,.07,{q:2,v:.4,at:i*.12});tune([523,784],.09,{at:.38,d:.18})},
 wheel(){for(let i=0;i<4;i++)tone(260+i*40,200,.04,{type:'triangle',v:.25,at:i*.05});tune([523,659,784,1047],.09,{at:.2,d:.3})},
 tick(){tone(1100,1050,.07,{type:'square',v:.09})},
 broken(){for(let i=0;i<4;i++){tone(340-i*50,140,.09,{type:'triangle',v:.35,at:i*.13});hiss(1200,400,.06,{v:.25,at:i*.13})}tone(700,120,.6,{v:.14,at:.5})},
 alarm(){brass(293.7,0,.16);brass(293.7,.2,.12);brass(440,.36,.5);tone(80,38,.5,{v:.5,at:.36})},
 clear(){[[392,0,.14],[523,.15,.14],[659,.3,.14],[784,.45,.6],[523,.45,.6]].forEach(([f,a,d])=>brass(f,a,d,.09))},
 horse(){FX.neigh();[[587,.6,.14],[740,.76,.14],[880,.92,.6],[587,.92,.6]].forEach(([f,a,d])=>brass(f,a,d,.1))},
 lose(){[[392,.35],[370,.35],[349,.35],[330,1.1]].forEach(([f,d],i)=>brass(f/2,.5+i*.42,d,.2))},
 win(){[[587,0,.16],[587,.2,.16],[587,.4,.16],[784,.6,.5],[698,1.15,.25],[784,1.45,.25],[880,1.75,.3],[1175,2.1,1.5],[880,2.1,1.5],[740,2.1,1.5],[294,2.1,1.5]].forEach(([f,a,d])=>brass(f,a,d,.1));for(const a of[0,.6,1.75,2.1])tone(100,40,.4,{v:.45,at:a});hiss(7000,5000,1.6,{type:'highpass',v:.12,at:2.1})}};
// louder or softer than written, to balance the effects with each other
const VOL={swing:2.2,spin:1.8,coin:2,gem:1.4,giggle:2,neigh:2,horse:2,eat:2,stab:1.8,tick:1.8,charge:2,clear:1.8,dodge:1.6,chest:1.5,beaten:1.5,lose:1.4};
const last={},sfx={};for(const k in FX)sfx[k]=()=>{if(!ready()||ac.currentTime-(last[k]??-1)<.035)return;last[k]=ac.currentTime;vol=VOL[k]||1;FX[k]()};

// ---- music: recorded by make-music.sh into music/*.mp3 (32 bars at 132 beats a minute) ----
// each file has a little extra before and after the loop, so there is no gap when it goes round
const START=.25,LEN=32*4*60/132;
let files=[],loading=false;
const LAYERS=['march','battle','night','cave','feast'],get=n=>fetch('music/'+n+'.mp3').then(r=>{if(!r.ok)throw new Error(n+' '+r.status);return r.arrayBuffer()});
if(AC&&!LITE)files=['march','battle','night','cave','feast'].map(n=>fetch('music/'+n+'.mp3').then(r=>{if(!r.ok)throw new Error(n+' '+r.status);return r.arrayBuffer()}));files.forEach(f=>f.catch(()=>{}));
// each boss has a tune of his own: [file, length of the loop]
const BOSS=[['boss',32*4*60/152],['bark',32*4*60/126],['wobble',32*4*60/144],['cake',32*4*60/132],['last',32*4*60/160]],bossFiles=AC&&!LITE?BOSS.map(([n])=>fetch('music/'+n+'.mp3').then(r=>{if(!r.ok)throw new Error(n+' '+r.status);return r.arrayBuffer()})):[];bossFiles.forEach(f=>f.catch(()=>{}));
let bossBuf=[],king=null;
// a boss tune takes over from the others, and speeds up when he gets angry. b: 1, 2 King Nom; 3, 4 Old Grumbark; 5, 6 Big Wobbleton; 7, 8 Queen Victoria Sponge; 9, 10 the last stand
function bossTune(b){const t=ac.currentTime,w=b?Math.ceil(b/2)-1:0;b-=w*2;
 if(king&&b&&king.w!=w&&bossBuf[w]){const k=king;k.g.gain.cancelScheduledValues(t);k.g.gain.setTargetAtTime(0,t,.12);k.s.stop(t+1);king=null} // straight from one of these tunes to another
 if(b&&!king&&bossBuf[w]){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=bossBuf[w];s.loop=true;s.loopStart=START;s.loopEnd=START+BOSS[w][1];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.88,t+.25);s.connect(g).connect(musTone);s.start(t,START);king={s,g,w}}
 if(king&&!b){king.g.gain.cancelScheduledValues(t);king.g.gain.setTargetAtTime(0,t,.3);king.s.stop(t+2);king=null}
 if(king)king.s.playbackRate.setTargetAtTime(b>1?1.09:1,t,.3)}
// phones unpack only the tunes of the stage they are in (each takes 20 MB); every tune joins in at the same beat
let began=0,at0=-1,srcs=[];const STAGEBOSS=[2,1,0,3,4];
async function stageTunes(at){if(at==at0)return;at0=at;const keep=at==4?[]:[1,[0,2,3,4][at]],kb=STAGEBOSS[at];
 for(const l of[0,1,2,3,4])if(!keep.includes(l)&&srcs[l]){const s=srcs[l];layers[l].setTargetAtTime(0,ac.currentTime,.3);s.stop(ac.currentTime+1.5);srcs[l]=null;layers[l]=null}
 bossBuf=bossBuf.map((b,i)=>i==kb?b:null);
 for(const l of keep)if(!srcs[l])try{const b=await ac.decodeAudioData(await get(LAYERS[l]));if(at!=at0)return;const s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime+.05;began=began||t;s.buffer=b;s.loop=true;s.loopStart=START;s.loopEnd=START+LEN;g.gain.value=0;s.connect(g).connect(musTone);s.start(t,START+(t-began)%LEN);srcs[l]=s;layers[l]=g.gain;was=''}catch(e){console.warn('No music:',e.message)}
 if(!bossBuf[kb])try{const b=await ac.decodeAudioData(await get(BOSS[kb][0]));if(at==at0){bossBuf[kb]=b;was=''}}catch(e){console.warn('No boss music:',e.message)}}
async function load(){if(loading)return;loading=true;if(LITE){layers=[];return}try{bossFiles.forEach((f,i)=>f.then(async b=>{bossBuf[i]=await ac.decodeAudioData(b)}).catch(e=>console.warn('No boss music:',e.message)));loops=await Promise.all(files.map(async f=>ac.decodeAudioData(await f)));play()}catch(e){console.warn('No music:',e.message)}}
function play(){if(!ac||!loops||layers)return;const t=ac.currentTime+.05;layers=loops.map((b,i)=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;s.loopStart=START;s.loopEnd=START+LEN;g.gain.value=i?0:1;s.connect(g).connect(musTone);s.start(t,START);return g.gain})}

// browsers only allow sound after a click or a key press
// An iPhone with its side switch on silent mutes web games but not videos or music. 'playback' asks to be treated like music;
// older iPhones have no such setting, but a silent sound file that keeps playing does the same.
let quiet=null;
function unmute(){try{if(navigator.audioSession){navigator.audioSession.type='playback';return}}catch{}
 if(!/iP(hone|ad|od)/.test(navigator.userAgent)&&!(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1))return;
 if(!quiet){quiet=new Audio('music/quiet.wav');quiet.loop=true;quiet.setAttribute('playsinline','')}if(quiet.paused)quiet.play().catch(()=>{})}
function wake(){if(!AC)return;if(LITE)unmute();if(!ac){ac=new AC();noiseBuf=noise(ac);master=ac.createDynamicsCompressor();master.threshold.value=-10;master.ratio.value=5;master.connect(ac.destination);
  fxBus=ac.createGain();fxBus.gain.value=.8;fxBus.connect(master);musBus=ac.createGain();musBus.gain.value=0;musTone=ac.createBiquadFilter();musTone.type='lowpass';musTone.frequency.value=18000;musTone.connect(musBus).connect(master);load()}
 if(ac.state!='running'&&!document.hidden)ac.resume()}
for(const e of['pointerdown','pointerup','touchend','keydown'])addEventListener(e,wake,true); // phones only count the finger coming up
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?(ac.suspend(),quiet?.pause()):(ac.resume(),quiet?.play().catch(()=>{}))});
// follow the game: battle layer in fights and on the horse, muffled when paused, silent after the last note
let was='';
// at: which stage, each with its own tune; the battle layer fits on top of all four
function mood(mode,fight,boss=0,at=0){if(LITE&&ac&&layers)stageTunes(at);if(!bossBuf[boss?Math.ceil(boss/2)-1:0])boss=0;const m=mode+fight+on.music+boss+'/'+at;if(!ac||!layers||m==was)return;was=m;const t=ac.currentTime,v=!on.music?0:mode=='won'||mode=='over'?0:mode=='pause'?.2:.5;
 musBus.gain.setTargetAtTime(v,t,mode=='won'||mode=='over'?.15:.35);musTone.frequency.setTargetAtTime(mode=='pause'?500:18000,t,.2);bossTune(boss);[0,2,3,4].forEach((l,i)=>layers[l]?.setTargetAtTime(boss||i!=at?0:1,t,i==at?.5:.3));layers[1]?.setTargetAtTime(fight&&!boss?.85:0,t,fight?.25:.9)}
window.SND={sfx,on,wake,mood,get king(){return king},get bossBuf(){return bossBuf},get loops(){return loops},get ac(){return ac},get bus(){return musBus},get out(){return master}}}
