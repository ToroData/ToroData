import * as T from 'three'
import * as X from './tex.js'
const PI=Math.PI,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)}
const serif='"Source Serif 4 Variable",Georgia,serif',sans='"Inter Variable",system-ui,sans-serif'
export const Y=-200,GAP=9.5
const W=2.1,NX=30,NY=12
export const PW=W
const prof=s=>(1-Math.exp(-s*11))*(1+.10*Math.sin(Math.min(1,s*1.15)*PI))
// ---- page textures, loaded on demand ----
const cache=new Map();let tick=0
const loader=new T.ImageLoader()
export function pageTex(src,rend){let e=cache.get(src);if(!e){e={t:null,cbs:[],use:0};cache.set(src,e);loader.load(src,img=>{const t=new T.Texture(img);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;e.t=t;e.cbs.forEach(f=>f(t));e.cbs=[];
    if(cache.size>44){const old=[...cache].filter(([k,v])=>v.t&&v.use<tick-240).sort((a,b)=>a[1].use-b[1].use).slice(0,cache.size-40);for(const[k,v]of old){v.t.dispose();cache.delete(k)}}})}e.use=tick;return e}
export const tickTex=()=>{tick++}
const wrap=(x,t,w)=>{const o=[];let l='';for(const k of t.split(' ')){if(x.measureText(l+k).width>w&&l){o.push(l.trim());l=''}l+=k+' '}o.push(l.trim());return o}
export function cover(p){return X.cv(840,1120,(x,w,h)=>{const r=X.rng(p.seed||4);x.fillStyle=p.cloth;x.fillRect(0,0,w,h)
  x.globalAlpha=.10;for(let i=0;i<w;i+=3){x.fillStyle=r()<.5?'#fff':'#000';x.fillRect(i,0,1,h)}for(let j=0;j<h;j+=3){x.fillStyle=r()<.5?'#fff':'#000';x.fillRect(0,j,w,1)}x.globalAlpha=1
  const g=x.createLinearGradient(0,0,70,0);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(.55,'rgba(0,0,0,.05)');g.addColorStop(.7,'rgba(0,0,0,.28)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,70,h)
  const ink='#f1e6cf';x.fillStyle=ink;x.strokeStyle=ink;x.font=`600 ${p.small?64:49}px ${serif}`;let y=p.small?140:730;for(const l of wrap(x,p.cover||p.title,w-190)){x.fillText(l,105,y);y+=p.small?74:56}
  x.font=`500 27px ${sans}`;x.fillText(p.by||'R. S. Raigada-García',105,h-96);x.globalAlpha=.75;x.fillText(p.tag,105,h-58);x.globalAlpha=1
  x.save();x.translate(105,110);p.art&&p.art(x,w-210,540);x.restore()})}
export const ART={
  dmr(x,w,h){const n=[4,16,1,64,32,64,64],q=[28,30,24,36,31,32,34],bw=w/7;n.forEach((v,i)=>{const k=(Math.log2(v)+1)/7*(h-70);x.fillRect(i*bw+5,h-50-k,bw-10,k);x.font=`600 30px ${sans}`;x.textAlign='center';x.fillText(q[i],i*bw+bw/2,h-8)});x.textAlign='left'},
  comm(x,w,h){const c=[[90,90],[330,60],[540,170],[120,330],[330,300],[540,430],[170,500],[390,490]],e=[[0,1],[1,2],[0,3],[1,4],[3,4],[4,5],[2,5],[3,6],[6,7],[7,5],[4,7]];x.lineWidth=5;for(const[a,b]of e){x.beginPath();x.moveTo(...c[a]);x.lineTo(...c[b]);x.stroke()}c.forEach(([a,b],i)=>{x.beginPath();x.arc(a,b,[44,26,32,24,52,28,26,34][i],0,7);x.fill()});x.setLineDash([16,13]);x.lineWidth=6;x.beginPath();x.moveTo(0,215);x.bezierCurveTo(240,120,400,260,w,300);x.stroke();x.setLineDash([])},
  dqr(x,w,h){const r=X.rng(12);for(let j=0;j<11;j++){let a=r()*40+(j%3)*34;const y=j*49;while(a<w-20){const b=30+r()*150;const e=Math.min(b,w-a);if(r()<.72)x.fillRect(a,y,e,26);else{x.lineWidth=4;x.strokeRect(a+2,y+2,e-4,22)}a+=b+16}}},
  flow(x,w,h){x.lineWidth=3;for(let k=0;k<26;k++){x.beginPath();for(let i=0;i<=60;i++){const u=i/60,y=70+k*17+Math.sin(u*5+k*.16)*50*Math.sin(u*PI);i?x.lineTo(u*w,y):x.moveTo(0,y)}x.stroke()}},
  higgs(x,w,h){x.lineWidth=3;for(let k=-14;k<=14;k++){x.beginPath();for(let i=0;i<=80;i++){const u=i/40-1,v=k/14,r2=(u*u+v*v)*1.5,z=(r2*r2-r2*1.15);const a=w/2+u*w*.46+v*40,y=h*.52+v*130-Math.min(z,1.15)*130;i?x.lineTo(a,y):x.moveTo(a,y)}x.stroke()}},
  levels(x,w,h){x.lineWidth=7;[[.72,.0,.4],[.72,.6,1],[.12,.28,.72]].forEach(([y,a,b])=>{x.beginPath();x.moveTo(a*w,y*h);x.lineTo(b*w,y*h);x.stroke()});x.lineWidth=5;for(const[a,b]of[[.2,.42],[.8,.58]]){x.beginPath();x.moveTo(a*w,h*.7);x.lineTo(b*w,h*.14);x.stroke();x.beginPath();x.arc(a*w,h*.72,19,0,7);x.fill()}},
  adder(x,w,h){x.lineWidth=4;for(let j=0;j<6;j++){x.beginPath();x.moveTo(0,40+j*92);x.lineTo(w,40+j*92);x.stroke()}[[80,0,1],[170,1,2],[260,2,3],[350,3,4],[440,4,5],[530,1,3]].forEach(([a,c,t])=>{const y=40+c*92,z=40+t*92;x.beginPath();x.moveTo(a,y);x.lineTo(a,z+26);x.stroke();x.beginPath();x.arc(a,y,13,0,7);x.fill();x.beginPath();x.arc(a,z,26,0,7);x.stroke()})}}
let edgeT,shared
export class Book{
  constructor(p){edgeT=edgeT||X.tex(X.edges(),{rep:[1,1]});this.p=p;this.n=p.n;this.leaves=Math.ceil(p.n/2);this.H=W*(p.ratio||1.294);this.T=.09+.011*this.leaves;this.t=new Float32Array(this.leaves);this.open=0;const g=this.g=new T.Group();g.rotation.x=-PI/2
    const H=this.H,bw=W+.07,bh=H+.14,bt=.035
    const cloth=new T.MeshStandardMaterial({color:p.cloth,roughness:.85}),end=new T.MeshStandardMaterial({color:p.end||'#e9dfca',roughness:.95});this.cm=new T.MeshStandardMaterial({map:X.tex(cover(p)),roughness:.8})
    const bg=new T.BoxGeometry(bw,bh,bt);bg.translate(bw/2,0,bt/2)
    this.cover=new T.Mesh(bg,[cloth,cloth,cloth,cloth,this.cm,end]);this.back=new T.Mesh(bg,[cloth,cloth,cloth,cloth,end,cloth]);this.spine=new T.Mesh(new T.BoxGeometry(.05,bh,1),cloth);this.spine.position.x=-.02
    g.add(this.cover,this.back,this.spine);this.bt=bt
    this.inner=new T.Group();this.inner.position.z=bt;g.add(this.inner)
    this.R=this.stack(1);this.L=this.stack(-1);this.pool=[];for(let i=0;i<5;i++)this.pool.push(this.leaf())
    g.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}})
    this.update()}
  mat(){const m=new T.MeshStandardMaterial({color:0xf5f0e4,roughness:.96,side:T.FrontSide});m.userData.k=-2;return m}
  setPage(m,k){if(m.userData.k!==k){m.userData.k=k;m.map=null;m.needsUpdate=true}if(k<1||k>this.n||!this.p.src)return;const e=pageTex(this.p.src(k));if(e.t){if(m.map!==e.t){m.map=e.t;m.needsUpdate=true}}}
  grid(dir){const g=new T.PlaneGeometry(1,1,NX,NY);const p=g.attributes.position,u=g.attributes.uv;for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const k=j*(NX+1)+i,s=i/NX;const a=dir>0?s:1-s;p.setXYZ(k,dir>0?a*W:-a*W,(.5-j/NY)*this.H,prof(a));u.setXY(k,s,1-j/NY)}g.computeVertexNormals();return g}
  stack(dir){const G=new T.Group(),top=new T.Mesh(this.grid(dir),this.mat());const pts=[],uv=[],ix=[];const H=this.H;const quad=(a,b,c,d,ua,ub,uc,ud)=>{const o=pts.length/3;pts.push(...a,...b,...c,...d);uv.push(...ua,...ub,...uc,...ud);ix.push(o,o+1,o+2,o,o+2,o+3)}
    for(let i=0;i<NX;i++){const a=i/NX,b=(i+1)/NX,x0=dir*a*W,x1=dir*b*W;quad([x0,-H/2,0],[x1,-H/2,0],[x1,-H/2,prof(b)],[x0,-H/2,prof(a)],[a*6,0],[b*6,0],[b*6,1],[a*6,1]);quad([x1,H/2,0],[x0,H/2,0],[x0,H/2,prof(a)],[x1,H/2,prof(b)],[0,0],[1,0],[1,1],[0,1])}
    const x=dir*W,z=prof(1);quad([x,-H/2,0],[x,H/2,0],[x,H/2,z],[x,-H/2,z],[0,0],[8,0],[8,1],[0,1]);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
    const side=new T.Mesh(g,new T.MeshStandardMaterial({map:edgeT,roughness:1,side:T.DoubleSide}));G.add(top,side);this.inner.add(G);G.top=top;return G}
  leaf(){const a=new T.PlaneGeometry(1,1,NX,NY),b=new T.BufferGeometry();b.setIndex(a.index);b.setAttribute('position',a.attributes.position);b.setAttribute('normal',a.attributes.normal);const u=a.attributes.uv,w=u.clone();for(let k=0;k<u.count;k++)w.setX(k,1-u.getX(k));b.setAttribute('uv',w)
    const f=new T.Mesh(a,this.mat()),k=new T.Mesh(b,this.mat());k.material.side=T.BackSide;f.frustumCulled=k.frustumCulled=false;this.inner.add(f,k);return{f,k,g:a}}
  bend(l,t,hR,hL,lift){const p=l.g.attributes.position,H=this.H;for(let j=0;j<=NY;j++){const v=j/NY;const tt=cl(t*1.22-.22*(1-v));const e=tt*tt*(3-2*tt),th=PI*e,c=Math.sin(PI*tt);let x=0,z=0;const h=hR+(hL-hR)*e;for(let i=0;i<=NX;i++){const s=i/NX;if(i){const sm=(i-.5)/NX;const a=cl(th-c*1.25*Math.pow(sm,1.25)+c*.35*(1-sm)*(tt<.5?1:-1),0,PI);x+=Math.cos(a)*W/NX;z+=Math.sin(a)*W/NX}p.setXYZ(j*(NX+1)+i,x,(.5-v)*H,z+h*prof(s)+lift)}}p.needsUpdate=true;l.g.computeVertexNormals()}
  update(){const o=this.open,N=this.leaves;let done=0;for(let j=0;j<N;j++)done+=this.t[j];const Tt=this.T,bt=this.bt;const hL=Math.max(.004,Tt*done/N),hR=Math.max(.004,Tt-hL)
    const e=sm(0,1,o);this.cover.rotation.y=-PI*e;this.cover.position.z=(Tt*1.02+bt+.004)*(1-e)+bt*e;this.back.position.z=0;const sh=(Tt+2*bt)*(1-e)+bt*.8*e;this.spine.scale.z=sh;this.spine.position.z=sh/2
    this.R.scale.z=hR;this.L.scale.z=hL;this.L.visible=o>.98&&done>.001;let first=N,last=-1,pi=0;for(const l of this.pool)l.f.visible=l.k.visible=false
    for(let j=0;j<N;j++){const t=this.t[j];if(t<1&&first==N)first=j;if(t>=1)last=j;if(t>0&&t<1&&pi<this.pool.length){const l=this.pool[pi++];l.f.visible=l.k.visible=true;this.setPage(l.f.material,2*j+1);this.setPage(l.k.material,2*j+2);this.bend(l,t,hR,hL,.004+.002*pi)}}
    let r=0;while(r<N&&this.t[r]>0)r++;this.R.visible=true;this.setPage(this.R.top.material,r<N?2*r+1:0);this.setPage(this.L.top.material,last>=0?2*last+2:0);this.R.top.visible=true}
  flow(F,m){for(let j=0;j<this.leaves;j++)this.t[j]=j<m?cl(F-j*.3):0}         // scroll driven
  need(a,b){if(this.p.src)for(let k=Math.max(1,a);k<=Math.min(this.n,b);k++)pageTex(this.p.src(k))}
}
export function buildTable(scene,papers,others,{mobile}){const G=new T.Group();G.position.y=Y;scene.add(G);const out={group:G,books:[],small:[]}
  const tm=new T.MeshStandardMaterial({map:X.tex(X.tabletop(),{rep:[22,9]}),roughness:.82});const t=new T.Mesh(new T.PlaneGeometry(110,45),tm);t.rotation.x=-PI/2;t.position.x=26;t.receiveShadow=true;G.add(t)
  papers.forEach((p,i)=>{const b=new Book(p);b.cx=i*GAP;b.g.position.set(b.cx-W/2,0,0);G.add(b.g);out.books.push(b)})
  const sx=papers.length*GAP+.4;out.sx=sx;others.forEach((p,i)=>{const H=W*1.33,th=.2+.05*(i%3);const g=new T.Group();const cm=new T.MeshStandardMaterial({map:X.tex(cover({...p,small:1})),roughness:.8}),c=new T.MeshStandardMaterial({color:p.cloth,roughness:.85}),e=new T.MeshStandardMaterial({map:edgeT,roughness:1});
      const a=new T.Mesh(new T.BoxGeometry(W,.035,H),[c,c,cm,c,c,c]),b=new T.Mesh(new T.BoxGeometry(W,.035,H),c),m=new T.Mesh(new T.BoxGeometry(W-.1,th,H-.12),e),s=new T.Mesh(new T.BoxGeometry(.04,th+.07,H),c);a.position.y=th+.052;b.position.y=.018;m.position.y=th/2+.035;s.position.set(-W/2-.01,th/2+.035,0);g.add(a,b,m,s);g.traverse(o=>{o.castShadow=o.receiveShadow=true})
      g.position.set(sx+[-1.35,1.2,-1.2,1.35][i],0,[-1.5,-1.62,1.55,1.5][i]);g.rotation.y=[.07,-.05,-.04,.06][i];G.add(g);out.small.push(g)})
  // window that throws its shadow over the table
  const s=new T.Shape();s.moveTo(-40,-40);s.lineTo(40,-40);s.lineTo(40,40);s.lineTo(-40,40);const pane=(x,y,w,h,ar)=>{const p=new T.Path();p.moveTo(x,y);p.lineTo(x+w,y);p.lineTo(x+w,y+h);if(ar)p.absellipse(x+w/2,y+h,w/2,w*.62,0,PI,false);p.lineTo(x,y);s.holes.push(p)}
  for(let k=-4;k<=4;k++)for(let c=0;c<2;c++){const x=k*7.6+c*2.75-2.7;for(let r=0;r<4;r++)pane(x,-7+r*3,2.5,2.75,r==3)}
  const gob=new T.Mesh(new T.ShapeGeometry(s,8),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide}));gob.castShadow=true;gob.frustumCulled=false;scene.add(gob);out.gobo=gob
  /* ---------- chromium dimer: cloud that settles on the first cover ---------- */
  const n=mobile?9000:20000,r=X.rng(2026),p=new Float32Array(n*3),k=new Float32Array(n);let i=0;const A=.43
  const dens=(x,y,z)=>{const o=c=>{const a=x-c,q=a*a+y*y+z*z,R=Math.sqrt(q)+1e-4;const e=Math.exp(-R/.088);const dz=(3*a*a/q-1),dx=(y*y-z*z)/q*1.7;return[e*(.5+2.2*q/.05*dz*dz*.30+1.4*q/.05*dx*dx*.5),0]};const b=Math.exp(-(y*y+z*z)/.018)*Math.exp(-x*x/.12)*.55;return o(-A)[0]+o(A)[0]+b}
  while(i<n){const x=(r()-.5)*2.4,y=(r()-.5)*1.5,z=(r()-.5)*1.5,d=dens(x,y,z)*(1-sm(.55,1,(x*x/1.2+y*y/.5+z*z/.5)));if(r()<d*.95){p.set([x,y,z],i*3);k[i]=Math.min(1,d);i++}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('k',new T.BufferAttribute(k,1))
  const u=out.mu={uFlat:{value:0},uTime:{value:0},uPx:{value:1}};const mol=new T.Points(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:`attribute float k;uniform float uFlat,uTime,uPx;varying float vk;varying vec3 col;
    void main(){vk=k;float d=fract(sin(dot(position.xy,vec2(12.9,78.2)))*43758.5);float e=smoothstep(0.,1.,clamp(uFlat*1.5-d*.5,0.,1.));float a=uTime*.35*(1.-e);vec3 p=position;p.yz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.yz;float b=sin(uTime*.23)*.5;p.xz=mat2(cos(b),-sin(b),sin(b),cos(b))*p.xz;p*=1.+.02*sin(uTime*1.7+d*6.);
      p=mix(p*1.12+vec3(0.,0.,1.05),vec3(position.xy*.72,.0),e);p.z+=sin(e*3.1416)*.5*d;vec3 hot=mix(vec3(.18,.42,1.1),vec3(1.7,1.05,.5),smoothstep(.15,.85,k));col=mix(hot,vec3(.94,.89,.78),smoothstep(.5,1.,e));
      vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=uPx*mix(.006+.007*k,.0105,e)/-m.z;}`,
    fragmentShader:`uniform float uFlat;varying float vk;varying vec3 col;void main(){float r=length(gl_PointCoord-.5);float a=smoothstep(.5,.25,r);gl_FragColor=vec4(col,a*mix(.55,.92,uFlat));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`}));mol.frustumCulled=false
  const b0=out.books[0];mol.position.set(W/2+.03,.52,b0.bt+.006);b0.cover.add(mol);out.mol=mol;mol.castShadow=false
  return out}
