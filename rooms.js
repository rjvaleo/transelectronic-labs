// Addresses and room contents. The city itself is in city.js.
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
export const BASE=new URL('.',import.meta.url).href,IDS=['play','watch','listen','research','learn','about'];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,TDP='https://thedigitalpolymath.com/';
const name=i=>IDS[i][0].toUpperCase()+IDS[i].slice(1),slug=n=>n.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-');
export const site={at:-1,city:null,ear:new Uint8Array(64),
  go(i,item=''){const u=BASE+(i<0?'':IDS[i]+'/')+(item?'#'+item:'');if(u!==location.href)history.pushState(null,'',u);route()},
  arrive(i){if(i!==site.at)return;$$('.room').forEach((r,k)=>r.hidden=k!==i);$('#top').hidden=false;$('h2',$('#r-'+IDS[i])).focus({preventScroll:true})}};
const wall=(i,f)=>{site.wanted=[i,f];if(site.city)site.city.wall(i,f);else if(site.city===false&&i===site.at)document.body.style.backgroundImage=`url(${BASE}assets/${f})`};

function route(){
  const p=location.href.split(/[?#]/)[0].slice(BASE.length).split('/')[0],i=IDS.indexOf(p),was=site.at;
  stopShow();if(i!==was)hushGame();
  site.at=i;document.title=(i<0?'':name(i)+' | ')+'Transelectronic Labs';
  if(i!==was){$$('.room').forEach(r=>r.hidden=true);$('#top').hidden=true;document.body.classList.toggle('in',i>=0)}
  if(rooms[i])rooms[i](location.hash.slice(1));
  if(i===was)return;
  if(site.city)i<0?site.city.leave():site.city.enter(i);
  else if(site.city===false){if(i<0)document.body.style.backgroundImage=`url(${BASE}assets/complicated.jpg)`;else site.arrive(i)}
}
addEventListener('popstate',route);
addEventListener('click',e=>{const a=e.target.closest('a[data-go]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();site.go(IDS.indexOf(a.dataset.go),a.dataset.item)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&site.at>=0){if($('#show').hidden)site.go(-1);else stopShow()}});

// something running full screen: an instrument or a film
let back=null;
function show(title,src,allow,note){
  if(site.city){site.city.hush();site.city.pause(true)}back=document.activeElement;
  $('#show').hidden=false;$('#st').textContent=title+(note?'. '+note:'');
  $('#frame').innerHTML=`<p role="status">Loading ${title}</p><iframe title="${title}" src="${src}" allow="${allow}" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
  const f=$('#frame iframe');f.onload=()=>{$('#frame p')?.remove();f.focus()};
}
function stopShow(){if($('#show').hidden)return;$('#show').hidden=true;$('#frame').innerHTML='';site.city&&site.city.pause(false);back&&back.focus({preventScroll:true})}
$('#shut').onclick=stopShow;

// a room whose wall changes to whatever you point at or pick
function chooser(i,items){
  const r=$('#r-'+IDS[i]),names=$('.names',r),say=$('.say',r);let cur=-1,tm;
  const pick=k=>{if(k===cur)return;cur=k;const it=items[k];$$('button',names).forEach((b,j)=>b.setAttribute('aria-pressed',j===k));
    $('p',say).textContent=it.d;const a=$('.act',say);a.textContent=it.act;a.onclick=e=>{
      if(it.room!==undefined){e.preventDefault();site.go(it.room);return}
      if(it.frame&&!(it.desk&&innerWidth<800)){e.preventDefault();show(it.n,it.frame,it.allow||'autoplay; midi; gamepad; fullscreen; microphone',it.note)}};
    a.href=it.room!==undefined?BASE+IDS[it.room]+'/':it.url;a.target=it.room!==undefined?'':'_blank';wall(i,it.img)};
  items.forEach((it,k)=>{const b=document.createElement('button');b.type='button';b.textContent=it.n;
    b.onpointerenter=e=>{if(e.pointerType==='mouse'){clearTimeout(tm);tm=setTimeout(()=>pick(k),90)}};b.onpointerleave=()=>clearTimeout(tm);
    b.onclick=()=>{clearTimeout(tm);history.replaceState(null,'','#'+slug(it.n));pick(k)};b.onfocus=()=>{if(b.matches(':focus-visible'))pick(k)};names.append(b)});
  return h=>{const k=items.findIndex(it=>slug(it.n)===h);cur=-1;pick(k<0?0:k)};
}
const ins=(n,path,img,d,note)=>({n,note,d,img,act:'Start '+n,url:TDP+path,frame:TDP+path,desk:1});
const film=(n,id,img,d)=>({n,d,img,act:'Play the film',url:'https://www.youtube.com/watch?v='+id,frame:'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0',allow:'autoplay; fullscreen; encrypted-media; picture-in-picture'});
const rooms=[
  chooser(0,[
    ins('M Reborn','M-Reborn/app/','m-reborn-light.png','Set a few rules and it composes with you. A rebuild of the idea behind M, the 1980s composing program.'),
    ins('idMLab Pro','idMLab-Pro/','idmlab-pro-patch.jpg','Patch modules together with virtual cables to make music that keeps changing.'),
    ins('Effects rack','rack/','fx-rack.jpg','Run sound through a rack of effects modelled on studio classics.'),
    ins('SideWinder','sidewinder/','sw-title.jpg','A 1988 Amiga shooter, rescued from its original floppy and then made much bigger.','Big download. The screen stays black until it’s ready.'),
    ins('Recycle Reborn','Recycle-Reborn/','lab-recycle.jpg','Drop in a drum loop. It finds every hit and slices it up.'),
    ins('MultiGrainLive','multigrainlive-tour/','mgl-wave.jpg','A tour of an instrument that plays sound in tiny grains.'),
    ins('Scale Sequencer','scale-sequencer/','lab-scale.jpg','Sixteen steps, and tunings a piano can’t play.'),
    ins('Ship screens','ship-screens/','ship.jpg','Starship consoles that react to sound and make their own.'),
    ins('Starfield','Starfield/','lab-starfield.jpg','Fly through stars at whatever speed you like.'),
    ins('Lode Purrer','cat_runner/','lab-cat.jpg','A cat, a lot of fish and a few dogs. A hundred levels.')]),
  chooser(1,[
    film('Chasm','8wWdghAJRjA','chasm.jpg','RJ Valeo, from ATMAN.'),
    film('Deep Emersion','ZLwvjpqogh4','deep.jpg','Isomer Transition.'),
    film('When Things Weren’t So Complicated','0T13bSIPmOk','complicated.jpg','RJ Valeo, from ATMAN.'),
    film('On the Verge of a Breakdown','T1uLscd4uLQ','night.jpg','Isomer Transition. The picture moves with the sound. No AI.')]),
  ()=>{wall(2,'complicated.jpg');if(!game.ready)round()},
  chooser(3,[
    {n:'A machine trained on RJ',img:'crystal.jpg',d:'Eleven albums, 38 training runs, one night, about $80. It learned the sound. It didn’t learn how the songs move.',act:'Try to tell them apart',room:2},
    {n:'A coach for small AI models',img:'coach-scoreboard.jpg',d:'Small models run free at home and get stuck in the same few ways. This one watches and steps in.',act:'Read how it works',url:TDP+'articles/local-models/'},
    {n:'The AI sound lab',img:'pc-library.jpg',d:'One PC that makes sounds, splits songs into parts and keeps the recipe for every one.',act:'See the sound lab',url:TDP+'case-sound-lab.html'}]),
  ()=>wall(4,'rj-room.jpg'),
  ()=>{let k=0;const P=['bap-2005-street.jpg','bap-2005-1.jpg','bap-2005-04.jpg'];wall(5,P[0]);clearInterval(slides);if(!calm)slides=setInterval(()=>{if(site.at!==5)return clearInterval(slides);wall(5,P[++k%3])},6000)}
];
let slides;

// Listen: which side of the wall is RJ?
const TR=['Dark Star','Deep in Space','Chasm'],game={ready:false,r:0,score:0,real:0,au:[],on:-1};
let ac,an;const pads=$$('.pad'),ask=$('#ask'),res=$('#res'),next=$('#next');
const paint=()=>{pads.forEach((b,k)=>{b.setAttribute('aria-pressed',k===game.on);b.lastChild.textContent=(k===game.on?'Stop ':'Play ')+'AB'[k]});site.side=game.on};
function hushGame(){game.au.forEach(a=>a.pause());game.on=-1;paint()}
site.hushGame=hushGame;
site.listen=()=>{if(an&&game.on>=0)an.getByteFrequencyData(buf),site.ear.forEach((_,i)=>{const f=Math.floor(Math.pow(i/63,2)*300)+1;site.ear[i]=Math.max(buf[f],site.ear[i]*.86)})};
const buf=new Uint8Array(1024);
function round(){
  hushGame();game.ready=true;game.real=Math.random()<.5?0:1;game.au.forEach(a=>a.src&&URL.revokeObjectURL(a.src));
  game.au=[0,1].map(k=>{const a=new Audio();a.preload='auto';fetch(BASE+'assets/'+(k===game.real?'s':'m')+(game.r+1)+'.mp3').then(x=>{if(!x.ok)throw 0;return x.blob()}).then(b=>a.src=URL.createObjectURL(b)).catch(()=>{res.textContent='This track didn’t load. Reload the page to try again.'});
    a.onended=()=>{a.currentTime=0;game.on=-1;paint()};return a});
  $('#q').textContent=`“${TR[game.r]}”, track ${game.r+1} of 3`;ask.hidden=false;res.textContent='';next.hidden=true;
}
pads.forEach((b,k)=>b.onclick=()=>{
  if(game.on===k){hushGame();return}
  if(site.city)site.city.hush();
  if(!ac){ac=new AudioContext();an=ac.createAnalyser();an.fftSize=2048;an.smoothingTimeConstant=.6;an.connect(ac.destination)}ac.resume();
  const t=game.on>=0?game.au[game.on].currentTime:game.au[k].currentTime,a=game.au[k];if(!a.wired){ac.createMediaElementSource(a).connect(an);a.wired=1}
  game.au.forEach(x=>x.pause());game.on=k;paint();
  const go=()=>{if(game.on!==k)return;a.currentTime=t;a.play().catch(()=>{if(game.on===k&&a.paused)hushGame()})};
  a.readyState>0?go():a.addEventListener('loadedmetadata',go,{once:true});
});
$$('#ask button').forEach((b,k)=>b.onclick=()=>{const ok=k===game.real;if(ok)game.score++;ask.hidden=true;
  res.textContent=(ok?'Right. ':'Fooled you. ')+'AB'[game.real]+' is RJ.'+(game.r===2?` You got ${game.score} of 3.`:'');next.textContent=game.r===2?'Play again':'Next track';next.hidden=false;next.focus()});
next.onclick=()=>{if(game.r===2){game.r=0;game.score=0}else game.r++;round();pads[0].focus()};
if($('#cta'))$('#cta').onclick=()=>{$('#ctar').textContent='This is a preview. The sign-up form goes here.'};

route();
import('./city.js').catch(e=>{console.error(e);site.city=false;document.body.classList.add('flat');const i=site.at;site.at=-2;route()});
