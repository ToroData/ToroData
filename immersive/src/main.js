import * as T from 'three'
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js'
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js'
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js'
import {buildChapel,shared} from './chapel.js'
import {buildTable,tickTex,ART,Y,GAP,PW} from './table.js'
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t
// pages per paper, height/width ratio of the page images in assets/pages/<id>/
const P={'2612.37018':{n:15,ratio:1.333},'2610.39824':{n:8,ratio:1.294},'2610.09659':{n:12,ratio:1.294},'2604.15279':{n:20,ratio:1.333}},root=document.documentElement
const src=id=>P[id]?k=>`assets/pages/${id}/${String(k).padStart(2,'0')}.webp`:null
const mk=(id,o)=>({id,n:P[id]?.n||15,ratio:P[id]?.ratio||1.294,src:src(id),...o})
const papers=[
 mk('2612.37018',{cloth:'#1d3a5f',key:10,tag:'arXiv:2612.37018 · 2026',title:'A Minimal Closed-Loop SQD Workflow for Electronic Structure on HPC-QC System'}),
 mk('2610.39824',{cloth:'#7d3327',key:5,fx:[.5,.33],tag:'arXiv:2610.39824 · 2026',title:'Enabling Dynamic Resource Scaling in Quantum Circuit Simulations',by:'Aréjula-Aísa · Iserte · Sandås · Raigada-García et al.',art:ART.dmr}),
 mk('2610.09659',{cloth:'#2c4a41',key:9,tag:'arXiv:2610.09659 · 2026',title:'Communication-Aware Qubit Placement and Automatic Node-Count Allocation',by:'Aréjula-Aísa · Iserte · Sandås · Raigada-García · Peña',art:ART.comm}),
 mk('2604.15279',{cloth:'#96641f',key:14,tag:'Future Generation Computer Systems 189 (2027)',title:'Wave-Based Dispatch for Circuit Cutting in Hybrid HPC–Quantum Systems',by:'Raigada-García · Jorba · Iserte',art:ART.dqr})]
const others=[
 {cloth:'#3c3a55',title:'Emergent Geometrodynamic Intelligence in Transformers',tag:'Zenodo · 2025',art:ART.flow},{cloth:'#1f4e79',title:'Quantum Database Architecture for the Quantum Data Scientist',tag:'Master’s thesis, UOC · 2025',art:ART.levels},
 {cloth:'#6a2f3c',title:'Symmetries in Quantum Mechanics',tag:'Zenodo · 2025',art:ART.higgs},{cloth:'#44503a',title:'Optimizing Quantum Circuits: the Cuccaro Adder',tag:'Technical report, UOC · 2024',art:ART.adder}].map(o=>({...o,art:(x,w,h)=>{x.translate(0,330);x.scale(1,.95);o.art(x,w,h)}}))
const secs=$$('#track>section'),pins=secs.map(s=>$('.pin',s)),caps=secs.map(s=>$('.cap',s)),NS=secs.length,BK=6
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches,q=new URLSearchParams(location.search)
let renderer;try{if(rm&&!q.has('motion'))throw 0;renderer=new T.WebGLRenderer({canvas:$('#gl'),antialias:false,powerPreference:'high-performance',stencil:false})}catch(e){root.classList.add('flat')}
if(renderer){root.classList.add('live')
  // the scene sets the page height, so place deep links again once it is known
  const h=location.hash.length>1&&document.getElementById(decodeURIComponent(location.hash.slice(1)));if(h)requestAnimationFrame(()=>h.scrollIntoView({behavior:'instant'}))}
const cvEl=$('#cv'),onCv=()=>root.classList.toggle('oncv',cvEl.getBoundingClientRect().top<70);addEventListener('scroll',onCv,{passive:true});addEventListener('resize',onCv);onCv()
// deep links into the profile do not pay for the 3D scene until the reader scrolls up to it
if(renderer)new Promise(r=>{const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();r()}});io.observe($('#track'))}).then(start).catch(e=>{console.error(e);root.classList.remove('live');root.classList.add('flat')})

async function start(){
  const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<800
  await Promise.race([Promise.all([document.fonts.load('600 40px "Source Serif 4 Variable"'),document.fonts.load('500 20px "Inter Variable"')]),new Promise(r=>setTimeout(r,2500))])
  const bar=$('#load i'),step=async v=>{bar.style.transform=`scaleX(${v})`;await new Promise(r=>setTimeout(r,16))};await step(.15)
  const dprMax=Math.min(devicePixelRatio||1,mobile?1.6:2);let dpr=dprMax
  renderer.toneMapping=T.NeutralToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
  const scene=new T.Scene();scene.fog=new T.FogExp2(0x0b0d14,.0075);const cam=new T.PerspectiveCamera(42,1,.02,900)
  // environment for metal and glass
  {const e=new T.Scene();e.add(new T.Mesh(new T.BoxGeometry(20,20,20),new T.MeshBasicMaterial({color:0x0c0a0a,side:T.BackSide})));const pl=(w,h,x,y,z,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)}
    pl(5,14,-8,0,4,0xffb877,5);pl(3,12,8,1,5,0x8fb8ff,5);pl(10,3,0,9,0,0xffe2bf,6);pl(2,14,4,0,-8,0xffa058,6);pl(2,10,-5,0,-8,0x7fa6e8,4);pl(14,2,0,-8,3,0x8a4a22,2);pl(1,12,1,0,9,0xfff2dd,9)
    const pm=new T.PMREMGenerator(renderer);scene.userData.env=pm.fromScene(e,.02).texture;pm.dispose()}
  await step(.3);const ch=buildChapel(scene,{mobile});await step(.6);const tb=buildTable(scene,papers,others,{mobile});await step(.75)
  // lights: the count never changes, only intensity
  const hemi=new T.HemisphereLight(0x8fa6cc,0x3a2c20,.3);scene.add(hemi);const pt=(c,x,y,z,d)=>{const l=new T.PointLight(c,0,d,2);l.position.set(x,y,z);scene.add(l);return l}
  const l1=pt(0xffd2a8,0,8.5,-7,30),l2=pt(0xffcfa2,0,9,-22,30),l3=pt(0xffc890,2.6,6.4,-32.6,18),l4=pt(0x86ade8,-1.5,6.2,-46.5,20),l5=pt(0xffcda6,0,1.6,9,34)
  const sun=new T.DirectionalLight(0xfff0d6,0);sun.castShadow=true;sun.shadow.mapSize.setScalar(mobile?1024:2048);Object.assign(sun.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:1,far:40});sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;sun.shadow.radius=3.5;scene.add(sun,sun.target);const SD=new T.Vector3(-.62,.95,-.5).normalize()
  /* ---------- camera score ---------- */
  const por=()=>innerWidth/innerHeight<.85
  // s, px,py,pz, lx,ly,lz, fov, ox, oy  (ox/oy: where the subject sits, fraction of the screen)
  let K1,K2;const B=(i,du,pos,look,fov,ox,oy)=>[BK+i+du,i*GAP+pos[0],Y+pos[1],pos[2],i*GAP+look[0],Y+look[1],look[2],fov,ox,oy]
  function score(){const p=por(),o=p?0:1,f=p?1:0
    K1=[[0,0,2.6,46,0,p?13:10.6,0,p?58:42,0,0],[.5,0,2.5,36,0,p?12:10,0,p?56:42,0,0],[.95,0,2.3,12,0,6.6,-2,p?56:46,0,0],[1.2,0,2.2,1.5,0,5.6,-20,p?64:54,0,0],[1.5,0,3.4,-4.5,0,5.2,-30,p?64:54,.1*o,.04*f],[1.85,-.2,2.4,-8.6,.3,2.2,-22,p?64:54,.06*o,.05*f],
     [2.15,-.55,1.95,-10.9,1.9,1.6,-17,p?62:52,.12*o,.13*f],[2.8,-.62,1.95,-13.1,1.9,1.55,-19.4,p?62:52,.12*o,.13*f],[3.0,.1,2.3,-27.2,1.2,3.8,-36,p?62:52,.05*o,.08*f],[3.16,3.9,4,-33.2,-.5,5.4,-37.5,p?64:54,.05*o,.1*f],[3.36,4.7,6.1,-43.4,-.9,4.5,-32.5,p?66:52,.17*o,.1*f],[3.78,4.1,6.7,-44.2,-.9,4.6,-32.5,p?66:52,.17*o,.1*f],
     [4.05,3.1,9.5,-39.3,0,8.6,-36,p?56:46,.14*o,.14*f],[4.35,3.3,7.4,-34.4,0,6.9,-36,p?54:44,.14*o,.14*f],[4.62,1.9,5.3,-33.2,0,5.1,-36,p?54:44,.14*o,.14*f],[4.9,.5,3.5,-33.6,0,3.5,-36,p?50:42,.1*o,.1*f],
     [5.14,.05,3.13,-34.6,0,3.12,-36.02,42,.02*o,.02*f],[5.3,-.07,3.121,-35.5,-.0925,3.12,-36.02,42,0,0],[5.46,-.0925,3.12,-35.97,-.0925,3.12,-36.02,42,0,0]]
    K2=[[5.46,0,Y+(p?7.4:4.5),-.62,0,Y,-.56,42,.14*o,.14*f],[5.72,0,Y+(p?7.2:4.3),-.62,0,Y,-.56,42,.17*o,.15*f],[5.95,0,Y+(p?7:4.7),-.5,0,Y,-.52,42,.17*o,.15*f]]
    for(let i=0;i<4;i++){const k=papers[i].key,R=k%2?1:-1,c=PW*.5*R,top=-papers[i].ratio*PW*.24
      if(p)K2.push(B(i,.1,[0,6.6,4.3],[0,0,.05],50,0,.17),B(i,.38,[0,8.2,3.4],[0,0,.05],50,0,.18),B(i,.62,[c*.96,4.7,top+1.5],[c*.96,0,top+.12],46,0,.2),B(i,.8,[c*.96,4.5,top+1.4],[c*.96,0,top+.12],46,0,.2));
      else{const d=Math.max(5.2,11.2/(innerWidth/innerHeight));K2.push(B(i,.1,[0,d*.74,d*.5],[0,0,0],42,.18,0),B(i,.38,[0,d*.84,d*.52],[0,0,.0],42,.2,0),B(i,.62,[0,d*.96,d*.27],[0,0,.02],42,.2,0),B(i,.84,[0,d*.94,d*.2],[0,0,.02],42,.2,0))}}
    const x=tb.sx;K2.push([BK+4.16,x,Y+(p?10.5:8.4),4.2,x,Y,.1,p?50:42,.18*o,.15*f],[BK+5,x,Y+(p?11:8.9),3.4,x,Y,.1,p?50:42,.18*o,.15*f])
    for(const K of[K1,K2])K.D=tang(K)}
  function tang(K){const n=K.length,D=K.map(()=>new Float64Array(10));for(let c=1;c<10;c++){const d=[];for(let i=0;i<n-1;i++)d.push((K[i+1][c]-K[i][c])/(K[i+1][0]-K[i][0]));for(let i=1;i<n-1;i++){const a=d[i-1],b=d[i];if(a*b>0){const h0=K[i][0]-K[i-1][0],h1=K[i+1][0]-K[i][0],w1=2*h1+h0,w2=h1+2*h0;D[i][c]=(w1+w2)/(w1/a+w2/b)}}}return D}
  const st=new Float64Array(10);function at(K,s){const n=K.length;if(s<=K[0][0])return st.set(K[0]);if(s>=K[n-1][0])return st.set(K[n-1]);let i=0;while(K[i+1][0]<s)i++;const h=K[i+1][0]-K[i][0],t=(s-K[i][0])/h,t2=t*t,t3=t2*t;for(let c=1;c<10;c++)st[c]=(2*t3-3*t2+1)*K[i][c]+(t3-2*t2+t)*h*K.D[i][c]+(-2*t3+3*t2)*K[i+1][c]+(t3-t2)*h*K.D[i+1][c]}
  /* ---------- post ---------- */
  const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:mobile?2:4}),comp=new EffectComposer(renderer,rt);comp.addPass(new RenderPass(scene,cam));const bloom=new UnrealBloomPass(new T.Vector2(256,256),.5,.55,1);comp.addPass(bloom);comp.addPass(new OutputPass())
  const fin=new ShaderPass({uniforms:{tDiffuse:{value:null},v:{value:0},k:{value:0},fade:{value:0},t:{value:0},vg:{value:1}},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`uniform sampler2D tDiffuse;uniform float v,fade,t,vg;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec2 d=u-.5;vec3 c=vec3(0.);if(v>.002){float j=h(u+t);for(int i=0;i<9;i++)c+=texture2D(tDiffuse,.5+d*(1.-v*(float(i)+j)/9.)).rgb;c/=9.;}else c=texture2D(tDiffuse,u).rgb;
      c*=1.-vg*.55*smoothstep(.3,.95,length(d*vec2(1.,.9)));c+=(h(u*1.3+fract(t))-.5)*.018;gl_FragColor=vec4(mix(c,vec3(.012,.013,.02),fade),1.);}`});comp.addPass(fin)
  function size(){const w=innerWidth,h=$('#gl').clientHeight;renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);comp.setPixelRatio(dpr);comp.setSize(w,h);bloom.resolution.set(w*dpr/2,h*dpr/2);cam.aspect=w/h;tb.mu.uPx.value=h*dpr*1.35;score();measure()
    const p=por(),vis=2*108*Math.tan((p?58:42)*Math.PI/360)*cam.aspect,s=Math.min(23,vis*.93/4.8);ch.name.scale.setScalar(s/1000);ch.name.position.y=p?41:32}
  /* ---------- scroll ---------- */
  let M=[];function measure(){const y=scrollY;M=secs.map(s=>{const r=s.getBoundingClientRect();return[r.top+y,r.height]})}measure()
  function toS(y){const v=innerHeight;if(y<=0)return 0;const a=M[0][1]-v*.5;if(y<a)return y/a;const z=y+v*.5;for(let i=1;i<NS;i++)if(z<M[i][0]+M[i][1])return i+(z-M[i][0])/M[i][1];return NS}
  const goS=s=>{const i=Math.floor(s);scrollTo({top:i==0?s*(M[0][1]-innerHeight*.5):M[i][0]+(s-i)*M[i][1]-innerHeight*.5,behavior:'instant'})}
  let cur=toS(scrollY),vel=0
  $$('[data-go]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();reader&&close();const t=+a.dataset.go;if(Math.abs(t-cur)>2.2){fadeJump(t)}else goS(t)}))
  let jump=0;function fadeJump(t){jump=1;setTimeout(()=>{goS(t);cur=t;setTimeout(()=>jump=0,80)},340)}
  /* ---------- HUD ---------- */
  const hud=$('#hud'),hv=$('#hud b'),hl=$('#hud span');let hk='';const setHud=(k,v,l)=>{const n=k+v;if(n!==hk){hk=n;hv.textContent=v;hl.textContent=l;hud.classList.toggle('on',!!v)}}
  const BQ=[28,30,24,36,31,32,34],BN=[4,16,1,64,32,64,64],TC=[300,50,4,.8,.1,.015];let alloc=1
  const cnt=$$('#dqr [data-c]');const upd=()=>cnt.forEach(c=>c.textContent=ch.sim.count[c.dataset.c]);$('#qpu').addEventListener('click',e=>{ch.sim.on=!ch.sim.on;e.currentTarget.setAttribute('aria-pressed',!ch.sim.on);e.currentTarget.textContent=ch.sim.on?'Take the local QPU offline':'Bring the local QPU back';$('#dqr').classList.toggle('off',!ch.sim.on)})
  /* ---------- reader ---------- */
  let reader=null,page=1,rk=0,zoom=1,pan=[0,0],rcam=new T.Vector3(),drag=null;const rd=$('#reader');let lastFocus
  function open(i){if(reader||!papers[i].src)return;if(Math.abs(cur-(BK+i+.5))>.6){goS(BK+i+.5);cur=BK+i+.5}lastFocus=document.activeElement;reader={i,b:tb.books[i]};page=papers[i].key;zoom=1;pan=[0,0];root.classList.add('reading');rd.hidden=false;$('#rt').textContent=papers[i].title;$('#rpdf').href='https://arxiv.org/pdf/'+papers[i].id;turn(0);$('#rc').focus()}
  function close(){reader=null;root.classList.remove('reading');rd.hidden=true;lastFocus?.focus?.({preventScroll:true})}
  function turn(d){if(!reader)return;const n=reader.b.n;if(por())page=cl(page+d,1,n);else{let l=Math.floor(page/2);l=cl(l+d,0,reader.b.leaves);page=cl(l*2,0,n)}const l=Math.floor(page/2);$('#rp').textContent=por()?`${Math.max(1,page)} / ${n}`:(l==0?`1 / ${n}`:l*2>=n?`${n} / ${n}`:`${l*2}–${l*2+1} / ${n}`);$('#rprev').disabled=por()?page<=1:l==0;$('#rnext').disabled=por()?page>=n:l>=reader.b.leaves;reader.b.need(l*2-2,l*2+5)}
  $('#rprev').onclick=()=>turn(-1);$('#rnext').onclick=()=>turn(1);$('#rc').onclick=close;$('#rz').onclick=()=>{zoom=zoom>1?1:2.1;pan=[0,zoom>1?-.55:0];$('#rz').textContent=zoom>1?'Zoom out':'Zoom in'}
  addEventListener('keydown',e=>{if(!reader)return;if(e.key=='Escape')close();if(e.key=='ArrowRight'||e.key=='PageDown'){turn(1);e.preventDefault()}if(e.key=='ArrowLeft'||e.key=='PageUp'){turn(-1);e.preventDefault()}
    if(e.key=='Tab'){const f=$$('button:not(:disabled),a',rd),i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){f.at(-1).focus();e.preventDefault()}else if(!e.shiftKey&&i==f.length-1){f[0].focus();e.preventDefault()}}})
  rd.addEventListener('pointerdown',e=>{if(e.target.closest('button,a'))return;drag={x:e.clientX,y:e.clientY,px:pan[0],py:pan[1]};rd.setPointerCapture(e.pointerId)})
  rd.addEventListener('pointermove',e=>{if(!drag||zoom==1)return;const u=2*rk2()/innerHeight;pan=[cl(drag.px-(e.clientX-drag.x)*u,-2.2,2.2),cl(drag.py-(e.clientY-drag.y)*u,-1.6,1.6)]})
  rd.addEventListener('pointerup',e=>{if(!drag)return;const dx=e.clientX-drag.x;if(zoom==1){if(Math.abs(dx)>36)turn(dx<0?1:-1);else if(Math.abs(dx)<6)turn(e.clientX>innerWidth/2?1:-1)}drag=null});rd.addEventListener('pointercancel',()=>drag=null)
  rd.addEventListener('wheel',e=>{e.preventDefault();zoom=cl(zoom*Math.exp(-e.deltaY*.0016),1,3.2);if(zoom<1.02){zoom=1;pan=[0,0]}$('#rz').textContent=zoom>1?'Zoom out':'Zoom in'},{passive:false})
  const fit=()=>{const a=cam.aspect,H=reader.b.H,w=por()?PW*1.06:PW*2.16,t=Math.tan(21*Math.PI/180);return Math.max((H*1.38)/(2*t),w/(2*t*a))},rk2=()=>fit()*Math.tan(21*Math.PI/180)/zoom
  $$('[data-read]').forEach(b=>{const i=+b.dataset.read;if(!papers[i].src){b.hidden=true;return}b.addEventListener('click',()=>open(i))})
  const ray=new T.Raycaster(),mp=new T.Vector2();const hit=e=>{const i=Math.floor(cur)-BK;if(i<0||i>3||reader||cur%1<.06||!papers[i].src||e.target.closest('a,button,#cv,.cap,#consent-banner'))return-1;mp.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(mp,cam);return ray.intersectObject(tb.books[i].g,true).length?i:-1}
  addEventListener('click',e=>{const i=hit(e);if(i>=0)open(i)})
  const mo={x:0,y:0,tx:0,ty:0};if(!mobile)addEventListener('pointermove',e=>{mo.tx=e.clientX/innerWidth-.5;mo.ty=e.clientY/innerHeight-.5;root.classList.toggle('grab',hit(e)>=0)},{passive:true})
  /* ---------- frame ---------- */
  const eye=new T.Vector3(),look=new T.Vector3(),UP=new T.Vector3(0,1,0),UT=new T.Vector3(0,0,-1),rl=new T.Vector3(),cv=$('#cv');let last=performance.now(),slow=0,frames=0,wasR=0,lastTxt=''
  function frame(now,force){const raw=(now-last)/1000;last=now;const dt=Math.min(.05,Math.max(0,raw));if(!force&&document.hidden)return
    const tgt=toS(scrollY);const pv=cur;cur=force?tgt:lerp(cur,tgt,1-Math.exp(-dt*6.5));if(Math.abs(cur-tgt)<1e-5)cur=tgt;vel=lerp(vel,Math.abs(cur-pv)/Math.max(dt,.001),.25)
    const covered=cv.getBoundingClientRect().top<=0&&!reader;if(covered&&!force)return
    const s=cur,tm=now/1000;mo.x=lerp(mo.x,mo.tx,.05);mo.y=lerp(mo.y,mo.ty,.05)
    const table=s>=5.46;ch.group.visible=!table;tb.group.visible=table;at(table?K2:K1,Math.min(s,NS))
    eye.set(st[1],st[2],st[3]);look.set(st[4],st[5],st[6]);let fov=st[7],ox=st[8],oy=st[9]
    const par=table?.16:s<1?1.1:s>5?.02:.35;const pz=s>=5.2&&!table?0:1;eye.x+=mo.x*par*pz;eye.y-=mo.y*par*.5*pz;if(!table&&s>1&&s<5){eye.y+=Math.sin(tm*.6)*.02}
    // reader blends the camera to a reading position
    rk=lerp(rk,reader?1:0,force?1:1-Math.exp(-dt*5));if(rk<.001)rk=0;if(rk){if(reader)wasR=reader.i;const i=wasR,d=reader?fit()/zoom:8;if(reader)rl.set(i*GAP+(por()?(page%2||page==0?1:-1)*PW/2:0)+pan[0],Y+.1,pan[1]);rcam.copy(rl);rcam.y+=d;rcam.z+=d*.05;const e=sm(0,1,rk);eye.lerp(rcam,e);look.lerp(rl,e);fov=lerp(fov,42,e);ox*=1-e;oy*=1-e}
    cam.up.copy(table?UT:UP);cam.position.copy(eye);cam.lookAt(look);cam.fov=fov;const W=innerWidth,H=$('#gl').clientHeight;cam.setViewOffset(W,H,-ox*W,oy*H,W,H);cam.updateProjectionMatrix()
    // light and atmosphere
    shared.uTime.value=tm%1000;ch.mirror.material.uniforms.uTime.value=tm%1000;const ins=sm(.75,1.25,s);ch.ext.visible=s<1.35;ch.noMirror=s>4.1;ch.dust.position.y=Math.sin(tm*.1)*.3
    const br=table?0:1,din=lerp(1,.35,sm(4.1,4.9,s));l1.intensity=150*br;l2.intensity=130*br*din;l3.intensity=lerp(60,11,sm(3.8,4.1,s))*br*(ch.sim.on||s>3.95||s<3?1:.18);l4.intensity=85*br;l5.intensity=lerp(230,20,ins)*br;hemi.intensity=table?0:lerp(.5,.22,ins)
    ch.gold.envMapIntensity=(!ch.sim.on&&s>3&&s<3.95)?.3:1;ch.vault.material.emissiveIntensity=1;scene.fog.density=table?.0:lerp(.0045,.012,ins)*(s>4?1-sm(4,4.9,s)*.8:1)
    ch.doors.forEach((d,i)=>d.rotation.y=(i?-1:1)*sm(.35,1,s)*1.92)
    // the 64-node job
    const u=s-2;if(s>1.6&&s<3.2){const k=cl(Math.floor((u-.18)/.66*7),0,6);alloc=lerp(alloc,BN[k],force?1:1-Math.exp(-dt*4.5));setHud('n'+BQ[k],`${BN[k]} ${BN[k]>1?'nodes':'node'}`,`${BQ[k]}-qubit circuit, ${k+1} of 7`)}else if(s>=4.02&&s<5.12){const y=eye.y-.15;let T0=300;const Pp=ch.plates;if(y<=Pp[5][0])T0=TC[5];else for(let i=0;i<5;i++)if(y<=Pp[i][0]&&y>Pp[i+1][0]){const f=(Pp[i][0]-y)/(Pp[i][0]-Pp[i+1][0]);T0=Math.exp(lerp(Math.log(TC[i]),Math.log(TC[i+1]),f))}setHud('t',T0>=1?`${T0.toFixed(T0<10?1:0)} K`:`${(T0*1000).toFixed(0)} mK`,'typical stage temperature')}else setHud('','','');
    if(s>3&&s<4)alloc=lerp(alloc,64,.04);shared.uAlloc.value=s<1.9?4:alloc
    ch.sim.active=s>3.05&&s<3.95;if(ch.step(dt,s>2.9&&s<4.3))upd()
    // table
    if(table){const day=sm(5.74,6.08,s);tb.mu.uFlat.value=sm(5.68,6.0,s);tb.mu.uTime.value=tm%1000;tickTex();hemi.intensity=2.75*day;hemi.color.set(0xf1f1f0);hemi.groundColor.set(0xcdbfa8);sun.intensity=lerp(2.1,.35,rk)*day;hemi.intensity+=.35*rk
      const fx=rk&&reader?rl.x:look.x;sun.target.position.set(fx,Y,0);sun.position.copy(SD).multiplyScalar(20).add(sun.target.position);tb.gobo.position.copy(SD).multiplyScalar(11).add(new T.Vector3(fx-.0*s,Y,0));tb.gobo.lookAt(sun.target.position);tb.gobo.translateX(((s*1.1+fx*.35)%7.6)-3.8);tb.gobo.visible=true
      tb.books.forEach((b,i)=>{const l=s-BK-i;const near=l>-1&&l<2;b.g.visible=near||i==0&&s<7;if(!b.g.visible)return
        const o=sm(.16,.36,l);const key=papers[i].key,lf=Math.floor(key/2);let F=b.p.src?sm(.34,.6,l)*(1+(lf-1)*.3):0;if(reader&&reader.i==i||b.hold){const tg=reader&&reader.i==i?Math.floor(page/2):lf;let d=0;for(let j=0;j<b.leaves;j++){const g=j<tg?1:0,lag=j<tg?(j==0||b.t[j-1]>.25):(j==b.leaves-1||b.t[j+1]<.75);if(lag)b.t[j]=g?Math.min(1,b.t[j]+dt*1.5):Math.max(0,b.t[j]-dt*1.5);d+=Math.abs(b.t[j]-g)}b.hold=!!reader||d>.001;b.open=lerp(b.open,1,.15)}else{b.flow(F,lf);b.open=o}
        b.g.position.x=b.cx-PW/2*(1-sm(0,1,b.open));if(near&&l>-.5)b.need(1,1),l>0&&b.need(lf*2-2,lf*2+2);if(near&&l>-.3)b.need(1,Math.min(lf*2+1,11));b.update()});tb.small.forEach(g=>g.visible=s>BK+2.6);renderer.shadowMap.needsUpdate=true}
    else{sun.intensity=0;tb.gobo.visible=false;hemi.color.set(0x8fa6cc);hemi.groundColor.set(0x3a2c20)}
    // post
    bloom.strength=table?lerp(.55,0,sm(5.74,6,s)):lerp(.4,lerp(.42,.22,sm(3.9,4.2,s)),ins);bloom.enabled=!(table&&s>6.02);const U=fin.uniforms;const fd=Math.max(sm(5.36,5.45,s)*(1-sm(5.47,5.58,s)),U.k.value=lerp(U.k.value,jump,force?1:1-Math.exp(-dt*14)));U.fade.value=fd;U.v.value=force?0:table?Math.min(.05,vel*.02):Math.min(.2,vel*.11);U.t.value=tm%10;U.vg.value=table?lerp(1,.35,sm(5.8,6.1,s)):1
    // captions
    for(let i=0;i<NS;i++){const l=s-i,c=caps[i];if(!c)continue;const a=+c.dataset.a,z=+c.dataset.z;let o=l<-.1||l>1.1?0:Math.min(i?sm(a-.07,a,l):1,1-sm(z,z+.08,l));if(reader)o=0;if(c._o!==o){c._o=o;c.style.opacity=o;c.style.transform=`translateY(${((l<(a+z)/2?1:-1)*(1-o)*22).toFixed(1)}px)`;c.style.visibility=o<.01?'hidden':'visible'}}
    const day=s>5.9?'day':'night';if(day!==lastTxt){lastTxt=day;root.dataset.tone=day}
    comp.render(dt)
    // adaptive resolution
    if(!force&&!(DEV&&q.has('hq'))&&raw<.5){slow=slow*.95+raw*50;if(++frames>70){const a=slow/1000;frames=0;if(a>.0235&&dpr>.7){dpr=Math.max(.7,dpr*.84);size()}else if(a<.0125&&dpr<dprMax*.98&&dpr<dprMax){dpr=Math.min(dprMax,dpr*1.08);size()}}}}
  addEventListener('resize',()=>{const k=innerWidth;if(mobile&&size.w===k&&Math.abs(size.h-innerHeight)<140)return;size.w=k;size.h=innerHeight;size();if(reader)turn(0)});size.w=innerWidth;size.h=innerHeight;size();new ResizeObserver(measure).observe($('#track'))
  await step(.9);ch.group.visible=tb.group.visible=true;if(renderer.compileAsync)await Promise.race([renderer.compileAsync(scene,cam),new Promise(r=>setTimeout(r,6000))]);cur=toS(scrollY);frame(performance.now(),true);await step(1);root.classList.add('ready')
  if(DEV){window.goS=goS;window.shotAt=(s,t)=>{goS(s);frame(t,true)};window.run=n=>{for(let i=0;i<n;i++)ch.step(.033,true);upd()};window.still=(s,t)=>{goS(s);for(let i=0;i<(t||1);i++)frame(performance.now(),true)};window.dbg={cam,ch,tb,open,turn,close,scene,renderer,setDpr:v=>{dpr=v;size()}}}
  if(!DEV||!q.has('still'))renderer.setAnimationLoop(t=>frame(t))
}
