import * as T from 'three';
const $=s=>document.querySelector(s),A='../assets/mastering/',calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
// what RJ said on 3 December 2026, and what the chain did. Facts: E:\Audio\Forgotten Science - Masters\_pipeline\notes_fragment.html
const V=[
 ['“A bit louder and wider and a tiny bit of air.”','The first pass: gentle tone correction and a limiter. Clean, but too quiet for a club.'],
 ['The right direction. Not enough.','A little louder, a little more air, a little more width.'],
 ['The width stays.','Louder again, with more air and width across the whole sound.'],
 ['“I like 4, but the hats are just a bit too loud.”','Rebuilt. Compression in three bands, bass in the center, and a hard clipper for volume. It hits, and the clipper bends the bass.'],
 ['“t16 is crunchy and distorting.”','Four bands, every track pulled toward the album’s balance, hats turned down. The clipper is still there, and RJ heard it.'],
 ['“I like how 4 hits, but I like how wide and clean 6 is.”','The clipper is gone. A limiter that sees each peak coming does the job. Clean, but the fades and swirls in the highs went flat.'],
 ['“7 is the one, let’s go with it.”','The highs come back up, the tracks keep more of their own character, and two limiters share the load.']];
const L=[['“Palimpsest needs a remaster and trim.”','Finds the full quality files. Measures loudness, peaks, width, four bands of tone and the silence at both ends.'],
 ['“Wait for the music to end and then fade out over the next half second.”','Finds where the music really stops on every track, cuts the tape hiss and draws the fade.'],
 ['“No, I don’t want the clipper back.”','Runs the chain with RJ’s settings, then checks every file against the target before anyone listens.'],
 ['“These sound good.”','Writes the store files, sizes the cover, fills in the same track codes as before, and stops for RJ’s OK.']];
$('#lane').append(...L.flat().map(t=>Object.assign(document.createElement('li'),{textContent:t})));
const D=await(await fetch(A+'data.json')).json();
let at=6,ctx,gains=[],t0=0,on=false,flash=0,loading;
const takes=V.map(([q,s],i)=>{const b=document.createElement('button');b.type='button';b.className='take';b.setAttribute('aria-label',`Version ${i+1}. ${q} ${s}`);b.innerHTML=`<b>${i+1}</b><div><q></q><span></span></div>`;b.querySelector('q').textContent=q;b.querySelector('span').textContent=s;b.onclick=()=>{pick(i);if(!on)start()};$('#takes').append(b);return b});
const level=i=>$('#same').checked?10**((-14-D[i].lufs)/20):1;
function mix(){if(ctx)gains.forEach((g,i)=>g.gain.setTargetAtTime(i===at?level(i):0,ctx.currentTime,.008))}
function pick(i){if(i!==at)flash=1;at=i;takes.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));mix()}
async function start(){
  if(loading)return;
  if(!ctx){loading=true;$('#go').textContent='Loading';ctx=new AudioContext();ctx.suspend();
    try{const bufs=await Promise.all(V.map(async(_,i)=>ctx.decodeAudioData(await(await fetch(A+(i+1)+'.mp3')).arrayBuffer())));
      t0=ctx.currentTime+.05;bufs.forEach((b,i)=>{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=true;s.loopEnd=40;g.gain.value=i===at?level(i):0;s.connect(g).connect(ctx.destination);s.start(t0);gains[i]=g});
    }catch{ctx=null;loading=false;$('#go').textContent='Try again';return}
    loading=false}
  await ctx.resume();on=true;$('#go').textContent='Stop'}
function stop(){ctx?.suspend();on=false;$('#go').textContent='Play'}
$('#go').onclick=()=>on?stop():start();$('#same').onchange=mix;
addEventListener('keydown',e=>{if($('#hear').hidden)return;if(/^[1-7]$/.test(e.key)){pick(+e.key-1);if(!on)start()}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();pick((at+(e.key==='ArrowDown'?1:6))%7);takes[at].focus()}});
function route(){const r=location.hash==='#release';$('#hear').hidden=r;$('#rel').hidden=!r;$('#t0').toggleAttribute('aria-current',!r);$('#t1').toggleAttribute('aria-current',r);if(r)stop()}
addEventListener('hashchange',route);

const gl=new T.WebGLRenderer({canvas:$('#c')});gl.outputColorSpace=T.LinearSRGBColorSpace;
const tl=new T.TextureLoader(),tx=V.map((_,i)=>{const t=tl.load(A+(i+1)+'.webp');t.wrapS=T.RepeatWrapping;t.colorSpace=T.NoColorSpace;return t});
const U={...Object.fromEntries(tx.map((t,i)=>['s'+i,{value:t}])),e:{value:new Float32Array(14)},at:{value:6},q:{value:0},t:{value:0},flash:{value:0},res:{value:new T.Vector2()},dim:{value:0},live:{value:0}};
const pick7=[0,1,2,3,4,5,6].map(i=>`if(i==${i})return texture2D(s${i},p).r;`).join('');
const mesh=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
uniform sampler2D s0,s1,s2,s3,s4,s5,s6;uniform float e[14],q,t,flash,dim,live;uniform int at;uniform vec2 res;varying vec2 u;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float S(int i,vec2 p){${pick7}return 0.;}
vec3 ramp(float y){vec3 a=vec3(1.,.1,.42),b=vec3(1.,.62,.1),c=vec3(.1,.86,1.);return y<.5?mix(a,b,smoothstep(.05,.5,y)):mix(b,c,smoothstep(.5,.85,y));}
void main(){vec3 c=vec3(.02,.012,.06);float Y=1.-u.y;
 for(int i=0;i<7;i++){float a=e[i*2],b=e[i*2+1];if(Y<a||Y>=b)continue;float y=1.-(Y-a)/(b-a);bool me=i==at;
  float x=q+(u.x-.5)*(me?.30:.30);                       // the needle is the middle of the screen; the sound runs through it
  if(me){float r=floor(y*40.);x+=(h(vec2(r,floor(t*20.)))-.5)*flash*.06;}
  float v=S(i,vec2(x,y)),n=exp(-abs(u.x-.5)*(me?16.:9.))*live;
  float past=u.x<.5?1.:.62;
  vec3 k=ramp(y)*v*v*(me?2.3:.75)*past;k+=ramp(y)*v*n*(me?2.2:.7);k+=vec3(1.)*pow(v,5.)*(me?.55:.1);
  if(me)k*=mix(1.,.5+.5*smoothstep(.0,.75,u.x),step(.5,res.x/900.));else k*=.8;
  c+=k;float ed=min(Y-a,b-Y)*res.y;c*=smoothstep(0.,2.5,ed);}
 c+=vec3(1.)*smoothstep(1.6,.4,abs(u.x-.5)*res.x)*.55*live*step(e[0],Y)*step(Y,e[13]);
 c*=mix(1.,.16,dim);gl_FragColor=vec4(pow(c/(1.+c*.25),vec3(.85)),1.);}`}));
const sc=new T.Scene();mesh.frustumCulled=false;sc.add(mesh);const cam=new T.Camera();let lp=performance.now(),idle=0;
function size(){gl.setPixelRatio(Math.min(devicePixelRatio,1.5));gl.setSize(innerWidth,innerHeight,false);U.res.value.set(innerWidth,innerHeight)}addEventListener('resize',size);size();
function frame(n){requestAnimationFrame(frame);const dt=Math.min(.05,(n-lp)/1000);lp=n;U.t.value=n/1000;
  if(!$('#hear').hidden)takes.forEach((b,i)=>{const r=b.getBoundingClientRect();U.e.value[i*2]=r.top/innerHeight;U.e.value[i*2+1]=r.bottom/innerHeight});
  else for(let i=0;i<7;i++){U.e.value[i*2]=i/7;U.e.value[i*2+1]=(i+1)/7}
  if(on)idle=Math.max(0,ctx.currentTime-t0-(ctx.outputLatency||0));else if(!calm)idle+=dt*.25*(ctx?0:1);
  U.q.value=(idle%40)/40;U.at.value=at;flash*=Math.exp(-dt*6);U.flash.value=calm?0:flash;U.live.value+=((on?1:.25)-U.live.value)*.1;U.dim.value=$('#hear').hidden?1:0;gl.render(sc,cam)}
pick(6);route();requestAnimationFrame(frame);window.mastering={V,U,get on(){return on},get at(){return at},get ctx(){return ctx}};
