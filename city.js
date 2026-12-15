import * as T from 'three';
import {site,BASE} from './rooms.js';
const $=s=>document.querySelector(s), cv=$('#c'), calm=matchMedia('(prefers-reduced-motion: reduce)').matches, small=innerWidth<800;
const PL=[['play','amber.jpg'],['watch','chasm.jpg'],['listen','complicated.jpg'],['research','crystal.jpg'],['learn','rj-room.jpg'],['about','bap-2005-street.jpg']];
const EYE=6.5,R=165, A=i=>i*Math.PI/3;
let gl;try{if(location.search==='?flat')throw new Error('flat test');gl=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'})}catch(e){throw e}
const BANDS=64,FPS=30,bin=new Uint8Array(await (await fetch(BASE+'assets/city.bin')).arrayBuffer()),FR=bin.length/BANDS,DUR=FR/FPS;
const song=new T.DataTexture(bin,BANDS,FR,T.RedFormat);song.wrapT=T.RepeatWrapping;song.magFilter=song.minFilter=T.LinearFilter;song.needsUpdate=true;
const vid=Object.assign(document.createElement('video'),{src:BASE+'assets/hero.mp4',crossOrigin:'anonymous',muted:true,loop:true,playsInline:true});vid.play().catch(()=>{});
const film=new T.VideoTexture(vid);film.wrapS=film.wrapT=T.MirroredRepeatWrapping;film.generateMipmaps=true;film.minFilter=T.LinearMipmapLinearFilter;
const tl=new T.TextureLoader(),load=f=>{const t=tl.load(BASE+'assets/'+f);t.anisotropy=8;return t};
const PW=small?512:1024,PH=PW*9/16,pc=Object.assign(document.createElement('canvas'),{width:PW*6,height:PH}),px=pc.getContext('2d');
const pano=new T.CanvasTexture(pc);pano.wrapS=T.RepeatWrapping;pano.wrapT=T.MirroredRepeatWrapping;pano.anisotropy=4;
PL.forEach(([,f],i)=>{const m=new Image();m.onload=()=>{const k=Math.max(PW/m.width,PH/m.height);px.save();px.beginPath();px.rect(i*PW,0,PW,PH);px.clip();px.drawImage(m,i*PW+(PW-m.width*k)/2,(PH-m.height*k)/2,m.width*k,m.height*k);px.restore();pano.needsUpdate=true};m.src=BASE+'assets/'+f});
const U={pano:{value:pano},song:{value:song},film:{value:film},t:{value:0},st:{value:0},fr:{value:FR},beat:{value:0},rise:{value:0},trip:{value:0}};

const NOISE=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`;
const SONG=`uniform sampler2D song,film,pano;uniform float t,st,fr,beat,rise,trip;
float hear(float b,float d){return texture2D(song,vec2((b+.5)/64.,(st-d*.011)*30./fr)).r;}
`,SKY=SONG+`vec3 light(vec2 p,float lod){return texture2D(film,p,lod).rgb;}
vec3 art(float a,float e,float lod){return textureLod(pano,vec2(a+1./12.,.36+e*1.69),lod).rgb;}
vec3 sky(vec3 d){float a=atan(d.x,-d.z)/6.2832;vec3 c=light(vec2(a*2.+.25,.35+d.y*.55),3.2),k=art(a,.12,6.5);c=c*c*.5+k*k*.9;return c*(.28+.75*beat)*(smoothstep(.75,-.05,d.y)*.8+.12)+vec3(.006,.003,.02);}
`;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.5,700);
// sky
const dome=new T.Mesh(new T.SphereGeometry(500,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,vertexShader:`varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:SKY+`varying vec3 d;void main(){vec3 n=normalize(d);n.y=abs(n.y);vec3 c=sky(n);if(d.y<0.)c*=.5;gl_FragColor=vec4(c,1.);}`}));scene.add(dome);

// the city: each tower listens to one band; sound takes time to reach the far ones
const S=small?5.2:4,N=Math.floor(330/S),spots=[];
for(let i=0;i<N;i++)for(let j=0;j<N;j++){
  const x=(i-N/2+.5)*S,z=(j-N/2+.5)*S,d=Math.hypot(x,z);if(d<13||d>205)continue;
  let road=false;for(let k=0;k<6;k++){const ax=Math.sin(A(k)),az=-Math.cos(A(k)),al=x*ax+z*az,pe=Math.abs(x*az-z*ax);if(al>0&&pe<(al>R-45?36-(R-al)*.5:5.5)&&al<R+8)road=true}
  if(road)continue;spots.push(x,z);
}
const cnt=spots.length/2,box=new T.BoxGeometry(1,1,1);box.translate(0,.5,0);
{const P=[],Q=[],I=[],K=[],bp=box.attributes.position.array,bn=box.attributes.normal.array;for(let k=0;k<3;k++){for(const i of box.index.array)I.push(i+k*24);P.push(...bp);Q.push(...bn);for(let i=0;i<24;i++)K.push(k)}
 box.setIndex(I);box.setAttribute('position',new T.Float32BufferAttribute(P,3));box.setAttribute('normal',new T.Float32BufferAttribute(Q,3));box.setAttribute('tier',new T.Float32BufferAttribute(K,1))}
const ofs=new Float32Array(cnt*4);for(let i=0;i<cnt;i++){const x=spots[i*2],z=spots[i*2+1],r=Math.random(),a=(Math.atan2(x,-z)/6.2832+1)%1;
  ofs.set([x,z,Math.floor((a*6%1<.5?a*6%1:1-a*6%1)*2*46+r*17),r],i*4)}
function city(m){
  const g=new T.InstancedBufferGeometry();g.index=box.index;g.setAttribute('position',box.attributes.position);g.setAttribute('normal',box.attributes.normal);g.setAttribute('tier',box.attributes.tier);
  g.setAttribute('o',new T.InstancedBufferAttribute(ofs,4));g.instanceCount=cnt;
  const mesh=new T.Mesh(g,new T.ShaderMaterial({side:m<0?T.DoubleSide:T.FrontSide,uniforms:{...U,m:{value:m}},vertexShader:NOISE+SONG+`attribute vec4 o;attribute float tier;uniform float m;varying vec3 w,n;flat varying vec4 q;varying float H,L,D,top;
  void main(){D=length(o.xy);L=hear(o.z,D);float far=smoothstep(12.,150.,D);float up=clamp(rise*2.2-D/190.-o.w*.35,0.,1.);up=1.-pow(1.-up,3.);
   float r1=fract(o.w*7.3),r2=fract(o.w*13.7),r3=fract(o.w*29.1);
   H=(1.6+r1*r1*(7.+34.*far)+pow(o.w,9.)*26.*far+L*(5.+17.*far)*(.4+o.w))*up+.05;
   float a=.45+.3*r2,b=a+(1.-a)*(.45+.35*r3);
   float y0=tier<.5?0.:tier<1.5?a:b,y1=tier<.5?a:tier<1.5?b:1.;
   float sh=tier<.5?1.:tier<1.5?.62+.3*r3:mix(.1,.5,step(.45,r2));top=y1;
   vec2 wd=vec2(WID)*vec2(.62+.38*r2,.62+.38*r3)*sh;vec3 p=vec3(position.x*wd.x,mix(y0,y1,position.y)*H,position.z*wd.y);p.xz+=o.xy;n=normal;q=o;
   if(m<0.){p.x+=sin(p.y*1.7+t*1.6+o.x)*.16*min(p.y,3.);p.y=-p.y-.02;}
   w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`.replace('WID',(S*.84).toFixed(2)),
  fragmentShader:NOISE+SKY+`uniform float m;varying vec3 w,n;flat varying vec4 q;varying float H,L,D,top;
  void main(){float y=abs(w.y);
   float s=abs(n.x)>.5?w.z-q.y:w.x-q.x;vec2 gs=vec2(4.4,3.1);vec2 g=vec2(s,y)*gs;vec2 id=floor(g),f=fract(g);
   // each window is one pixel of the picture thrown across the whole skyline
   vec2 c0=(id+.5)/gs;vec3 wp=abs(n.y)>.5?w:vec3(abs(n.x)>.5?w.x:q.x+c0.x,c0.y,abs(n.x)>.5?q.y+c0.x:w.z);
   float az=atan(wp.x,-wp.z)/6.2832,el=(abs(wp.y)-EYE)/length(wp.xz);
   float bk=h1(q.xy+floor(t*5.));float kick=step(1.-beat*.55,bk)*beat;
   az+=(bk-.5)*.05*kick;el+=(L-.25)*.07*step(.35,L);
   vec3 k=art(az,el,1.5);vec3 fl=light(vec2(az*3.+.2,el+t*.01),2.5);
   k=k*k*1.5;k/=1.+.55*max(k.r,max(k.g,k.b));k+=fl*fl*.22+.012;k=mix(k,k.gbr*1.3,kick*step(.8,h1(q.yx)));
   vec3 c=k*.06;
   if(abs(n.y)>.5){c=k*.1;}
   else{float fw=clamp(max(fwidth(g.y),fwidth(g.x))*1.1,0.,1.);float pane=mix(step(.16,f.x)*step(.2,f.y),.67,fw);
     float off=step(h1(id+q.xy),.13-.1*L);
     c+=k*pane*(1.-off*.9)*(.95+1.9*L);
     float edge=smoothstep(1.2,.2,(top*H-y)*1.9);c+=(k+.06)*edge*(.5+3.2*L*L);
     c*=abs(n.x)>.5?.8:1.;
     c*=.35+.65*smoothstep(0.,5.,y);}
   float fog=1.-exp(-D*D/52000.);vec3 v=normalize(w-cameraPosition);c=mix(c,sky(vec3(v.x,abs(v.y)*.4,v.z)),fog*.55);
   if(m<0.)c*=.62*exp(-y*.03);
   gl_FragColor=vec4(c,1.);}`.replace('EYE',EYE.toFixed(1))}));
  mesh.frustumCulled=false;scene.add(mesh);
}
city(-1);city(1);

const ear=new T.DataTexture(site.ear,64,1,T.RedFormat);ear.magFilter=ear.minFilter=T.LinearFilter;ear.needsUpdate=true;
const FOC=[.5,.5,.5,.34,.63,.5],VIS={value:1},SIDE={value:-1};
const cover=(v,t)=>{const a=t.image.width/t.image.height/1.779;v.set(Math.min(1,1/a),Math.min(1,a))};
// six places at the ends of six roads
const places=PL.map(([id,f],i)=>{
  const u={...U,map:{value:null},map2:{value:null},cs:{value:new T.Vector2(1,1)},cs2:{value:new T.Vector2(1,1)},sw:{value:0},ear:{value:ear},side:SIDE,vis:VIS,foc:{value:FOC[i]},game:{value:+(i===2)},calmer:{value:i===4?.3:1},hot:{value:0},m:{value:1},asp:{value:1.78}};
  const fs=NOISE+SONG+`uniform sampler2D map,map2,ear;uniform vec2 cs,cs2;uniform float hot,m,asp,sw,side,vis,foc,game,calmer;varying vec2 u;
   vec3 pic(vec2 p){p.x+=(foc-.5)*(1.-vis)*1.;float on=step(h1(floor(u*vec2(48.,27.))),sw*1.01);return on>.5?texture2D(map2,(p-.5)*cs2+.5).rgb:texture2D(map,(p-.5)*cs+.5).rgb;}
   void main(){
   float row=floor(u.y*64.);float l=hear(row,0.)*calmer;float play=game*step(-.5,side);if(play>.5)l=texture2D(ear,vec2((row+.5)/64.,.5)).r;vec2 p=u;p.x+=(h1(vec2(row,floor(t*9.)))-.5)*l*l*.09*(1.-trip);
   vec2 px=vec2(210.,118.);vec2 g=fract(u*px);
   vec3 c=vec3(pic(p+vec2(.004*l,0.)).r,pic(p).g,pic(p-vec2(.004*l,0.)).b);
   float led=mix(.55+.75*step(.18,g.x)*step(.18,g.y),1.05,clamp(fwidth(u.x*px.x)*1.6,0.,1.));
   c=pow(c,vec3(1.25))*led*(1.+.5*beat+.55*hot)*smoothstep(0.,1.,rise*3.-2.+.2*h1(vec2(row,3.)));
   vec2 e=min(u,1.-u)*vec2(asp,1.);c+=hot*vec3(1.)*smoothstep(.016,.008,min(e.x,e.y));
   if(play>.5){float hw=vis*.25,cx=.5+(side-.5)*2.*hw,d=abs(u.x-cx)/hw;bool mine=(u.x>.5)==(side>.5);
    if(mine){float w=.04+.94*l*l;c=c*mix(.16,1.9,step(d,w))+vec3(.9)*step(abs(d-w),.012);}else c*=.2;}
   if(m<0.)c*=.4;gl_FragColor=vec4(c,1.);}`;
  const vs=`varying vec2 u;uniform float m,t;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);if(m<0.){p.x+=sin(p.y*.9+t*1.4)*.35;p.y=-p.y;}gl_Position=projectionMatrix*viewMatrix*p;}`;
  const geo=new T.PlaneGeometry(74,41.6,40,40),mk=m=>{const x=new T.Mesh(geo,new T.ShaderMaterial({uniforms:{...u,m:{value:m}},vertexShader:vs,fragmentShader:fs,side:T.DoubleSide}));
    x.position.set(Math.sin(A(i))*R,26,-Math.cos(A(i))*R);x.lookAt(0,26,0);x.frustumCulled=false;scene.add(x);return x};
  mk(-1);const s=mk(1);s.userData.i=i;tl.load(BASE+'assets/'+f,x=>{x.anisotropy=8;if(!u.map.value){u.map.value=x;cover(u.cs.value,x)}});return {id,u,s,f,want:f};
});

// datamosh: blocks keep the last picture and slide it along, like a video missing its key frames
const rt=()=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false}),cur=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType});
let pa=rt(),pb=rt();[pa,pb].forEach(r=>{r.texture.generateMipmaps=true;r.texture.minFilter=T.LinearMipmapLinearFilter});
const tri=new T.BufferGeometry();tri.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
const FV=`varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
const M={a:{value:null},b:{value:null},res:{value:new T.Vector2()},t:U.t,beat:U.beat,trip:U.trip,mouse:{value:new T.Vector2(.5,.5)},mv:{value:new T.Vector2()},turn:{value:0},B:{value:16},song,st:U.st,fr:U.fr};M.song=U.song;
const mosh=new T.Mesh(tri,new T.ShaderMaterial({depthTest:false,uniforms:M,vertexShader:FV,fragmentShader:NOISE+`uniform sampler2D a,b;uniform vec2 res,mouse,mv;uniform float t,beat,trip,turn,B;varying vec2 u;
 void main(){vec2 px=u*res;float big=h1(floor(px/(B*4.))+3.)>.6?2.:1.;vec2 id=floor(px/(B*big));vec2 c=(id+.5)*B*big/res;
  vec3 now=texture2D(a,u).rgb;float r=h1(id+floor(t*7.)*.37),r2=h1(id.yx+floor(t*3.)*1.7);
  vec2 d=u-mouse;d.x*=res.x/res.y;float near=exp(-dot(d,d)*26.)*clamp(length(mv)*60.,0.,1.);
  float band=smoothstep(.62,.95,h1(vec2(floor(c.y*18.),floor(t*2.2))));
  float hold=near*1.25+beat*beat*band*.75+trip*1.15;
  vec2 flow=vec2(turn*.9,0.)+mv*near*1.4+(vec2(r,r2)-.5)*.012*(beat*band+trip*2.5)-(c-.5)*trip*.05;
  vec3 old=texture2D(b,u-flow).rgb;float keep=step(r,hold);
  gl_FragColor=vec4(mix(now,mix(old,now,.035+.05*(1.-trip)),keep),1.);}`}));
const O={a:{value:null},logo:{value:load('logo-a.png')},logo2:{value:load('logo-b.png')},res:M.res,t:U.t,beat:U.beat,trip:U.trip,show:{value:0},k:{value:0},song:U.song,st:U.st,fr:U.fr};
const out=new T.Mesh(tri,new T.ShaderMaterial({depthTest:false,uniforms:O,vertexShader:FV,fragmentShader:NOISE+`uniform sampler2D a,logo,logo2,song;uniform vec2 res;uniform float t,beat,trip,show,st,fr,k;varying vec2 u;
 float mark(vec2 p){float ar=res.x/res.y,w=.936,h=w*ar*146./2807.;float x=(p.x-.032)/w,y=(1.-p.y-.032*ar)/h;float v=0.;
  if(x>0.&&x<1.&&y>0.&&y<1.)v=texture2D(logo,vec2(x,1.-y)).a;float y2=y-1.42,x2=x/.264;if(x2>0.&&x2<1.&&y2>0.&&y2<1.)v=texture2D(logo2,vec2(x2,1.-y2)).a;return v;}
 void main(){vec3 c=texture2D(a,u).rgb;vec3 g=textureLod(a,u,3.).rgb*.35+textureLod(a,u,4.6).rgb*.4+textureLod(a,u,6.).rgb*.35;c+=g*(.55+.5*beat);
  c=c*(1.+c*.12)/(1.+c*.62);c=pow(c,vec3(.8));
  float row=floor(u.y*90.);float l=texture2D(song,vec2(fract(row*.37),st*30./fr)).r;float j=(h1(vec2(row,floor(t*14.)))-.5);
  float cut=step(1.-beat*.35,h1(vec2(row,floor(t*8.))));vec2 p=u+vec2(j*.05*cut*beat+(1.-show)*j*.9,0.);
  float on=step(h1(floor(u*res/14.)),show*1.02);float kk=beat*.0028;
  vec3 m=vec3(mark(p+vec2(kk,0.)),mark(p),mark(p-vec2(kk,0.)))*on*(1.-trip)*(1.-k);
  c=mix(c,vec3(1.),m);c+=(h1(u*res+t)-.5)*.018;gl_FragColor=vec4(c,1.);}`}));
const flat=new T.OrthographicCamera(),one=m=>{const s=new T.Scene();m.frustumCulled=false;s.add(m);return s},mS=one(mosh),oS=one(out);
gl.outputColorSpace=T.LinearSRGBColorSpace;

let dpr=Math.min(devicePixelRatio,small?1.25:1.5);
function size(){const w=innerWidth,h=innerHeight;gl.setPixelRatio(dpr);gl.setSize(w,h,false);const W=Math.round(w*dpr),H=Math.round(h*dpr);[cur,pa,pb].forEach(r=>r.setSize(W,H));M.res.value.set(W,H);M.B.value=Math.max(10,Math.round(13*dpr));cam.aspect=w/h;cam.fov=w<h?78:62;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();

// looking around
const links=[...document.querySelectorAll('#nav a[data-go]')];let head=A(2)-1.1,vel=0,aim=A(2),idle=0,mx=0,my=0,lx=.5,ly=.5,drag=null,over=-1,inside=-1,go=0,goal=0,moved=0;
const near=a=>a-Math.round((a-head)/6.28318)*6.28318;
links.forEach((a,i)=>{a.onmouseenter=a.onfocus=()=>{if(inside<0){aim=near(A(i));idle=-4}}});
cv.onpointerdown=e=>{if(inside>=0)return;drag=e.clientX;moved=0;cv.setPointerCapture(e.pointerId);cv.classList.add('drag')};
const seek=e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1};
addEventListener('pointermove',e=>{seek(e);if(drag!==null){const d=e.clientX-drag;moved+=Math.abs(d);drag=e.clientX;aim=head-d*.0042*6;head-=d*.0042;idle=-3}});
cv.onpointerup=e=>{seek(e);drag=null;cv.classList.remove('drag');hit();if(moved<6&&over>=0)site.go(over)};
addEventListener('wheel',e=>{if(inside<0){aim+=(e.deltaY+e.deltaX)*.0016;idle=-2}},{passive:true});
addEventListener('keydown',e=>{if(inside>=0)return;const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){aim=(Math.round(aim/A(1))+d)*A(1);idle=-6}});
const ray=new T.Raycaster();function hit(){if(inside>=0){over=-1;return}ray.setFromCamera({x:mx,y:-my},cam);const h=ray.intersectObjects(places.map(p=>p.s))[0];over=h?h.object.userData.i:-1}
let arrived=false,paused=false,burst=0;
function enter(i){if(inside>=0&&inside!==i&&go>.1){head=aim=near(A(i));burst=1}else aim=near(A(i));inside=i;goal=1;arrived=false}
function leave(){if(inside>=0)links[inside].focus({preventScroll:true});goal=0}
function wall(i,f){const p=places[i];if(p.want===f)return;p.want=f;tl.load(BASE+'assets/'+f,x=>{if(p.want!==f){x.dispose();return}x.anisotropy=8;const u=p.u;if(!u.map.value){u.map.value=x;cover(u.cs.value,x);return}
  if(u.map2.value){u.map.value.dispose();u.map.value=u.map2.value;u.cs.value.copy(u.cs2.value)}u.map2.value=x;cover(u.cs2.value,x);u.sw.value=0;p.turn=1})}

// sound: the city runs on the same clock as the track
const au=new Audio(BASE+'assets/city.mp3');au.loop=true;au.preload='auto';const snd=$('#snd');
snd.onclick=()=>{if(au.paused){site.hushGame();au.play().then(()=>{snd.textContent='Turn the sound off'}).catch(()=>{snd.textContent='The sound could not start'})}else{au.pause();snd.textContent='Turn the sound on'}};
let clock=0,last=performance.now(),slow=0,frames=0;
const B=(b,f)=>bin[((Math.floor(f)%FR+FR)%FR)*BANDS+b]/255;
function frame(n){
  if(paused){last=n;requestAnimationFrame(frame);return}
  const dt=Math.min(.05,(n-last)/1000);last=n;U.t.value+=dt;const t=U.t.value;
  if(!au.paused)clock=au.currentTime;else clock=(clock+dt*(calm?.3:1))%DUR;if(Math.abs(clock-U.st.value)>.09||au.paused)U.st.value=clock;else U.st.value+=(dt+(clock-U.st.value)*.1);
  const f=U.st.value*FPS;let k=0;for(let b=1;b<9;b++)k+=B(b,f);k/=8;U.beat.value+=((calm?.15:1)*k*k-U.beat.value)*.45;
  U.rise.value=calm?1:Math.min(1,t/3.6);O.show.value=calm?1:Math.max(0,Math.min(1,(t-1.1)/1.5));
  idle+=dt;if(idle>3&&!calm&&inside<0&&over<0)aim+=dt*.055;
  const ph=head;if(drag===null)head+=(aim-head)*(1-Math.exp(-dt*2.6));
  const spd=goal?.62:1.1;go+=(goal-go)*(1-Math.exp(-dt*(goal?2.1:2.8)));if(goal&&go>.995)go=1;if(!goal&&go<.004){go=0;inside=-1}
  const e=go*go*(3-2*go),mot=Math.sin(Math.PI*Math.min(1,go));U.trip.value=calm?0:Math.pow(Math.max(0,mot),1.4)*.92;burst=Math.max(0,burst-dt*1.6);U.trip.value=Math.max(U.trip.value,calm?0:burst*.9);
  SIDE.value=site.side??-1;site.listen();ear.needsUpdate=true;VIS.value=Math.min(1,cam.aspect/(74/41.6));
  places.forEach(p=>{if(p.turn){p.u.sw.value=Math.min(1,p.u.sw.value+dt*(calm?9:1.9));if(p.u.sw.value>=1)p.turn=0}});
  if(goal&&go>.93&&!arrived){arrived=true;site.arrive(inside)}
  O.k.value=e;const free=1-e,hd=head+mx*.16*free,intro=Math.pow(1-U.rise.value,3);
  const fit=41.6/2/Math.tan(cam.fov*Math.PI/360),fitw=fit*(74/41.6)/cam.aspect,stopAt=R-Math.min(fit,fitw)*.97,trav=inside>=0?e*stopAt:0,ai=inside>=0?A(inside):0;
  cam.position.set(Math.sin(ai)*trav+mx*1.6*free,EYE+(26-EYE)*e+intro*90+Math.sin(t*.5)*.5*free,-Math.cos(ai)*trav);
  const pitch=(.15-my*.12)*free-intro*.7;cam.rotation.set(pitch,-hd,(head-ph)*-1.2+Math.sin(e*3.14)*.12,'YXZ');
  M.turn.value=(hd-ph-mx*.16*free)*.5;const x=mx*.5+.5,y=.5-my*.5;M.mv.value.lerp(new T.Vector2(x-lx,y-ly),.35);lx=x;ly=y;M.mouse.value.set(x,y);
  if(drag===null)hit();cv.classList.toggle('over',over>=0);
  const ahead=((Math.round(head/A(1))%6)+6)%6;links.forEach((a,i)=>a.classList.toggle('on',i===(over>=0?over:ahead)));
  places.forEach((p,i)=>p.u.hot.value+=(((i===over&&inside<0)?1:0)-p.u.hot.value)*.2);
  gl.setRenderTarget(cur);gl.render(scene,cam);
  M.a.value=cur.texture;M.b.value=pa.texture;gl.setRenderTarget(pb);gl.render(mS,flat);[pa,pb]=[pb,pa];
  O.a.value=pa.texture;gl.setRenderTarget(null);gl.render(oS,flat);
  if(++frames>40&&dt>.03){if(++slow>50&&dpr>.75){dpr*=.8;slow=0;size()}}else slow=Math.max(0,slow-1);
  requestAnimationFrame(frame);
}
site.city={enter,leave,wall,pause:b=>{paused=b},hush(){if(!au.paused)snd.onclick()}};
if(site.at>=0){U.t.value=3.7;head=A(site.at)-.5;const w=site.wanted;enter(site.at);if(w)wall(...w)}
requestAnimationFrame(frame);
window.city={U,M,O,get go(){return go},get fps(){return frames/U.t.value},cnt,au,places};
