import * as T from 'three'
import {mergeGeometries as merge} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import * as X from './tex.js'
import glyphs from '../glyphs.json'
const PI=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z)
export const L=48,HW=7,WH=8
const at=(g,x,y,z,rx=0,ry=0,rz=0)=>{g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);return g}
const box=(w,h,d,x,y,z)=>at(new T.BoxGeometry(w,h,d),x,y,z)
export const shared={uTime:{value:0},uAlloc:{value:0},uQpu:{value:1}}

export function buildChapel(scene,{mobile}){
  const G=new T.Group();scene.add(G);const out={group:G}
  /* ---------- sky ---------- */
  const sky=new T.Mesh(new T.SphereGeometry(400,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:shared,
    vertexShader:`varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 d;uniform float uTime;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h(vec3(i,1.)),b=h(vec3(i+vec2(1,0),1.)),c=h(vec3(i+vec2(0,1),1.)),e=h(vec3(i+1.,1.));return mix(mix(a,b,f.x),mix(c,e,f.x),f.y);}
      void main(){vec3 p=normalize(d);float y=max(p.y,0.);vec3 c=mix(vec3(.62,.30,.15),vec3(.20,.20,.30),smoothstep(0.,.16,y));c=mix(c,vec3(.035,.065,.135),smoothstep(.1,.5,y));c=mix(c,vec3(.008,.016,.045),smoothstep(.4,1.,y));
      float az=atan(p.x,-p.z);c*=mix(.5,1.15,exp(-az*az*1.4));
      vec2 q=p.xz/(y+.12);float f=n(q*1.3+uTime*.004)*.55+n(q*3.1)*.3+n(q*7.)*.15;c=mix(c,c*.45+vec3(.07,.045,.045)*exp(-y*3.),smoothstep(.5,.8,f)*.75*smoothstep(0.,.1,y));
      vec3 s=floor(p*430.);float st=step(.9988,h(s))*smoothstep(.16,.5,y)*(1.-smoothstep(.45,.7,f));c+=st*vec3(1.1,1.2,1.5)*h(s+3.);gl_FragColor=vec4(c*.62,1.);}`}))
  G.add(sky)
  // ridges of Collserola and city lights
  const ext=new T.Group();G.add(ext);out.ext=ext
  for(let k=0;k<3;k++){const s=new T.Shape(),r=X.rng(40+k),w=560;s.moveTo(-w/2,-4);const ph=r()*9;for(let i=0;i<=120;i++){const x=-w/2+w*i/120,u=x/60;s.lineTo(x,(9+k*7)+Math.sin(u*1.3+ph)*5+Math.sin(u*3.1+ph*2)*2.4+r()*1.1+Math.abs(x)*.045)}s.lineTo(w/2,-4)
    const m=new T.Mesh(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:[0x07090e,0x0d111b,0x181a27][k],fog:false}));m.position.z=-95-k*55;ext.add(m)}
  {const r=X.rng(77),n=420,p=new Float32Array(n*3),c=new Float32Array(n*3);for(let i=0;i<n;i++){const x=(r()-.5)*330;p.set([x,1+r()*r()*(10+Math.abs(x)*.05),-92],i*3);const q=.25+r()*.7;c.set(r()<.8?[q,q*.62,q*.3]:[q*.6,q*.75,q],i*3)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));ext.add(new T.Points(g,new T.PointsMaterial({size:.62,vertexColors:true,fog:false,map:X.tex(X.glow()),transparent:true,depthWrite:false,blending:T.AdditiveBlending})))}
  /* ---------- name ---------- */
  const name=new T.Group();ext.add(name);out.name=name
  const nm=[new T.MeshBasicMaterial({color:new T.Color(.86,.82,.74),fog:false}),new T.MeshBasicMaterial({color:new T.Color(.20,.17,.17),fog:false})]
  for(const g of glyphs.g){const p=new T.ShapePath();for(const c of g.c){if(c[0]=='M')p.moveTo(c[1],c[2]);else if(c[0]=='L')p.lineTo(c[1],c[2]);else if(c[0]=='Q')p.quadraticCurveTo(...c.slice(1));else p.bezierCurveTo(...c.slice(1))}
    const m=new T.Mesh(new T.ExtrudeGeometry(p.toShapes(),{depth:90,bevelEnabled:false,curveSegments:10}),nm);m.position.x=g.x-glyphs.width/2;name.add(m)}
  name.scale.setScalar(23/1000);name.position.set(0,32,-62)
  /* ---------- stone ---------- */
  const b=X.bay(),f=X.facade()
  const wallM=new T.MeshStandardMaterial({map:X.tex(b.map,{rep:[1,1]}),bumpMap:X.tex(b.bump,{srgb:false,rep:[1,1]}),bumpScale:1.1,emissiveMap:X.tex(b.emi,{rep:[1,1]}),emissive:0xffffff,emissiveIntensity:1.7,roughness:.93})
  const[sc,sb]=X.stone(512,512,14,[170,154,132],9)
  const stoneM=new T.MeshStandardMaterial({map:X.tex(sc,{rep:[1,1]}),bumpMap:X.tex(sb,{srgb:false,rep:[1,1]}),bumpScale:.9,roughness:.92})
  const bays=L/6
  for(const s of[-1,1]){const g=new T.PlaneGeometry(L,WH);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*bays);const m=new T.Mesh(g,wallM);m.position.set(s*HW,WH/2,-L/2);m.rotation.y=-s*PI/2;G.add(m)}
  // barrel vault with a baked warm-to-dark gradient
  const vg=new T.CylinderGeometry(HW,HW,L,40,8,true,0,PI);vg.rotateZ(PI/2).rotateX(0);
  const vm=new T.Group();{const g=new T.CylinderGeometry(HW,HW,L,48,8,true,-PI/2,PI);const u=g.attributes.uv;const col=new Float32Array(u.count*3);for(let i=0;i<u.count;i++){const a=u.getX(i),k=Math.pow(Math.abs(a-.5)*2,2.2);col.set([.16+k*.85,.15+k*.62,.16+k*.42],i*3);u.setXY(i,a*5,u.getY(i)*11)}g.setAttribute('color',new T.BufferAttribute(col,3));g.rotateX(-PI/2)
    const mat=stoneM.clone();mat.side=T.BackSide;mat.vertexColors=true;mat.emissive=new T.Color(.05,.024,.012);mat.emissiveMap=mat.map;const m=new T.Mesh(g,mat);m.position.set(0,WH,-L/2);G.add(m);out.vault=m}
  // ribs, columns, cornice
  const ribs=[];for(let i=0;i<=bays;i++){const z=-i*6-(i==0?.5:0);ribs.push(at(new T.TorusGeometry(HW-.05,.26,8,40,PI),0,WH,z));for(const s of[-1,1]){ribs.push(at(new T.CylinderGeometry(.3,.34,WH-.9,14),s*(HW-.25),(WH-.9)/2+.3,z),box(.95,.35,.95,s*(HW-.28),.17,z),at(new T.CylinderGeometry(.52,.32,.55,14),s*(HW-.25),WH-.45,z),box(1.05,.16,1.05,s*(HW-.28),WH-.1,z))}}
  for(const s of[-1,1])ribs.push(box(.35,.22,L,s*(HW-.1),WH+.05,-L/2))
  const rg=merge(ribs.map(g=>g.index?g.toNonIndexed():g));{const p=rg.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const y=p.getY(i),k=y<WH?Math.exp(-y*.34)*1.5+.25:.22+.5*Math.exp(-(y-WH)*.5);c.set([k*1.1,k*.72,k*.43],i*3)}rg.setAttribute('color',new T.BufferAttribute(c,3))}
  const ribM=stoneM.clone();ribM.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor*diffuseColor.rgb/max(vColor,vec3(.001))*.55;').replace('#include <color_fragment>','')};ribM.vertexColors=true;G.add(new T.Mesh(rg,ribM))
  // apse
  {const apM=stoneM.clone();apM.side=T.BackSide;apM.map=apM.map.clone();apM.map.repeat.set(6,3);apM.bumpMap=apM.bumpMap.clone();apM.bumpMap.repeat.set(6,3);apM.emissive=new T.Color(.13,.17,.27);apM.emissiveMap=apM.map;
    const c=new T.Mesh(new T.CylinderGeometry(HW,HW,WH,40,1,true,PI/2,PI),apM);c.position.set(0,WH/2,-L);G.add(c);const d=new T.Mesh(new T.SphereGeometry(HW,40,20,PI,PI,0,PI/2),apM);d.position.set(0,WH,-L);d.rotation.y=0;G.add(d);d.scale.x=1}
  // apse windows, three tall lancets
  const winT=X.tex(X.cv(128,384,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.save();X.archPath(x,w/2,h,w*.9,h-w*.5);x.clip();const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7ba4dc');g.addColorStop(1,'#bcd2ea');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='#0a0d12';x.lineWidth=6;for(let y=40;y<h;y+=42){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke()}x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.stroke();x.restore()}))
  const winM=new T.MeshBasicMaterial({map:winT,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:new T.Color(1.5,1.5,1.5)})
  for(const a of[-.62,0,.62]){const m=new T.Mesh(new T.PlaneGeometry(1.25,3.9),winM);m.position.set(Math.sin(a)*(HW-.12),5.1,-L-Math.cos(a)*(HW-.12));m.rotation.y=-a;G.add(m)}
  /* ---------- facade ---------- */
  const hole=(s,w,h,cx=0)=>{const p=new T.Path();p.moveTo(cx-w/2,0);p.lineTo(cx-w/2,h-w/2);p.absarc(cx,h-w/2,w/2,PI,0,true);p.lineTo(cx+w/2,0);p.lineTo(cx-w/2,0);s.holes.push(p)}
  const fs=new T.Shape();fs.moveTo(-8.6,0);fs.lineTo(8.6,0);fs.lineTo(8.6,10.6);fs.lineTo(0,17.4);fs.lineTo(-8.6,10.6);hole(fs,4,6.3);const rp=new T.Path();rp.absarc(0,10.6,1.95,0,PI*2,true);fs.holes.push(rp)
  const fg=new T.ExtrudeGeometry(fs,{depth:1.1,bevelEnabled:false,curveSegments:28,UVGenerator:{generateTopUV:(g,v,a,b,c)=>[a,b,c].map(i=>new T.Vector2(v[i*3]/17.2+.5,v[i*3+1]/17.4)),generateSideWallUV:(g,v,a,b,c,d)=>[a,b,c,d].map(i=>new T.Vector2((v[i*3]+v[i*3+2])/17.2+.5,v[i*3+1]/17.4+v[i*3+2]*.05))}})
  const facM=new T.MeshStandardMaterial({map:X.tex(f.map,{rep:[1,1]}),bumpMap:X.tex(f.bump,{srgb:false,rep:[1,1]}),bumpScale:2.5,emissiveMap:X.tex(f.emi,{rep:[1,1]}),emissive:0xffffff,emissiveIntensity:1.5,roughness:.94})
  G.add(new T.Mesh(fg,facM))
  // belfry
  const bs=new T.Shape();bs.moveTo(-1.5,0);bs.lineTo(1.5,0);bs.lineTo(1.5,3.4);bs.lineTo(0,4.5);bs.lineTo(-1.5,3.4);{const p=new T.Path();p.moveTo(-.62,.7);p.lineTo(-.62,2.3);p.absarc(0,2.3,.62,PI,0,true);p.lineTo(.62,.7);bs.holes.push(p)}
  const belM=stoneM.clone();belM.map=belM.map.clone();belM.map.repeat.set(.25,.25);belM.bumpMap=null;const bel=new T.Mesh(new T.ExtrudeGeometry(bs,{depth:.9,bevelEnabled:false}),belM);bel.position.set(0,16.6,.1);ext.add(bel)
  const bell=new T.Mesh(new T.LatheGeometry([[0,.75],[.16,.74],[.24,.55],[.28,.25],[.42,0]].map(p=>new T.Vector2(...p)),20),new T.MeshStandardMaterial({color:0x8a6a3a,metalness:.9,roughness:.45}));bell.position.set(0,18,.55);ext.add(bell)
  // archivolts, copings, buttresses, roof
  const tr=[];for(const[r,z,t]of[[2.25,1.15,.2],[2.65,1.2,.16]]){tr.push(at(new T.TorusGeometry(r,t,10,36,PI),0,4.3,z));for(const s of[-1,1])tr.push(at(new T.CylinderGeometry(t,t,4.3,10),s*r,2.15,z))}
  tr.push(at(new T.TorusGeometry(2.1,.2,10,48),0,10.6,1.15))
  for(const s of[-1,1]){const l=Math.hypot(8.9,7.05);tr.push(at(new T.BoxGeometry(l,.34,1.6),s*4.4,14.15,.55,0,0,-s*Math.atan2(6.8,8.6)));tr.push(box(1.3,9.4,1.5,s*8.4,4.7,1.1),box(1.5,.3,1.8,s*8.4,9.5,1.1));for(let i=1;i<=bays;i++)tr.push(box(1.3,8.4,1,s*8.3,4.2,-i*6+.4))}
  const trM=stoneM.clone();trM.color.set(0xd8c9b4);ext.add(new T.Mesh(merge(tr.map(g=>g.toNonIndexed())),trM));out.trim=trM
  for(const s of[-1,1]){const l=Math.hypot(8.9,7);const m=new T.Mesh(new T.PlaneGeometry(l,L),new T.MeshStandardMaterial({color:0x2a211e,roughness:.9,side:T.DoubleSide}));m.rotation.order='ZXY';m.rotation.set(-PI/2,0,-s*Math.atan2(6.8,8.6));m.position.set(s*4.35,14.02,-L/2);ext.add(m);const o=new T.Mesh(new T.PlaneGeometry(L,10.6),new T.MeshStandardMaterial({color:0x3a342e,roughness:1}));o.rotation.y=s*PI/2;o.position.set(s*7.8,5.3,-L/2);ext.add(o)}
  // rose window, seen from both sides
  const roseM=new T.MeshBasicMaterial({map:X.tex(X.rose()),side:T.DoubleSide,color:new T.Color(1.5,1.4,1.3)});const rw=new T.Mesh(new T.CircleGeometry(1.96,48),roseM);rw.position.set(0,10.6,.5);G.add(rw);out.rose=roseM
  // doors, open inwards
  const doorT=X.tex(X.cv(256,512,(x,w,h)=>{const r=X.rng(4);for(let i=0;i<5;i++){x.fillStyle=`rgb(${62+r()*14},${38+r()*8},${22+r()*6})`;x.fillRect(i*w/5,0,w/5-3,h)}x.fillStyle='#16110d';for(const y of[60,250,440]){x.fillRect(0,y,w,16);for(let i=0;i<9;i++){x.beginPath();x.arc(14+i*28,y+8,6,0,7);x.fill()}}}))
  out.doors=[-1,1].map(s=>{const p=new T.Group();p.position.set(s*1.98,0,.35);const m=new T.Mesh(new T.BoxGeometry(1.96,6.2,.14),new T.MeshStandardMaterial({map:doorT,roughness:.75}));m.position.set(-s*.98,3.1,0);p.add(m);G.add(p);return p})
  // cypresses
  {const g=new T.ConeGeometry(1,1,9,12);const p=g.attributes.position,r=X.rng(6);for(let i=0;i<p.count;i++){const y=p.getY(i)+.5,k=Math.sin(Math.min(1,(1-y)*1.05)*PI*.62);const a=Math.atan2(p.getZ(i),p.getX(i)),rr=k*(.72+r()*.4);if(Math.hypot(p.getX(i),p.getZ(i))>.01){p.setX(i,Math.cos(a)*rr);p.setZ(i,Math.sin(a)*rr)}}g.computeVertexNormals()
    const l=[[-13,2,9.5],[-16.5,-5,12],[-20.5,3,8.5],[13,2,10],[16.8,-4,12.5],[21,4,8],[-27,-9,11],[27.5,-8,12],[-35,2,9],[35,0,10],[-44,-9,12],[45,-9,11]];const im=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:0x10170f,roughness:1,flatShading:true}),l.length),m=new T.Matrix4();l.forEach(([x,z,h],i)=>{m.makeRotationY(i*1.7).scale(V(h*.13,h,h*.13)).setPosition(x,h/2,z);im.setMatrixAt(i,m)});im.frustumCulled=false;ext.add(im)}
  // banks around the pond
  {const sh=new T.Shape();sh.moveTo(-200,-90);sh.lineTo(200,-90);sh.lineTo(200,5);for(let i=40;i>=-40;i--){const x=i*5;sh.lineTo(x,(Math.abs(x)<9?6.5:4+Math.sin(i*1.7)*1.4+Math.sin(i*.6)*2.4))}sh.lineTo(-200,5);const hl=new T.Path();hl.moveTo(-7.05,-60);hl.lineTo(-7.05,0.6);hl.lineTo(7.05,0.6);hl.lineTo(7.05,-60);sh.holes.push(hl)
    const g=new T.ExtrudeGeometry(sh,{depth:.16,bevelEnabled:false});g.rotateX(PI/2);g.translate(0,.17,0);const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0x15170f,roughness:1}));ext.add(m)
    const path=new T.Mesh(new T.BoxGeometry(4.4,.1,6.2),stoneM);path.position.set(0,.14,3.5);ext.add(path);
    const reeds=[];const r=X.rng(15);for(let i=0;i<260;i++){const x=(r()-.5)*120;if(Math.abs(x)<4)continue;const z=5+Math.sin(x/5*1.7)*1.4+Math.sin(x/5*.6)*2.4+r()*1.2-.6,h=.5+r()*1.1;reeds.push(at(new T.ConeGeometry(.03,h,3),x,h/2,z,0,0,(r()-.5)*.3))}ext.add(new T.Mesh(merge(reeds),new T.MeshBasicMaterial({color:0x0b0d09})))}
  /* ---------- mirror floor / pond ---------- */
  const mir=new Reflector(new T.PlaneGeometry(420,420),{textureWidth:mobile?512:1024,textureHeight:mobile?512:1024,clipBias:.003,multisample:0,shader:{name:'pond',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},uTime:{value:0},tStone:{value:null}},
    vertexShader:`uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 w;void main(){vUv=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader:`uniform sampler2D tDiffuse,tStone;uniform float uTime;varying vec4 vUv;varying vec3 w;
      vec3 tap(vec2 u){return min(texture2D(tDiffuse,u).rgb,vec3(3.));}
      void main(){vec2 u=vUv.xy/vUv.w;vec3 v=normalize(cameraPosition-w);float d=distance(cameraPosition,w);float fr=pow(1.-max(v.y,0.),4.);vec3 c;
      if(w.z<.9&&abs(w.x)<7.02){vec2 t=w.xz/1.2;vec2 f=fract(t);float j=smoothstep(0.,.02,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));vec3 s=texture2D(tStone,w.xz*.16).rgb;float ck=mod(floor(t.x)+floor(t.y),2.);s*=mix(.5,.9,ck);
        vec2 o=(s.rg-.3)*.012;vec3 r=(tap(u+o)+tap(u+o+vec2(.0025,.004))+tap(u+o-vec2(.0025,.004))+tap(u+o+vec2(0.,.011))+tap(u+o-vec2(0.,.011)))/5.;
        c=s*vec3(.050,.037,.027)*j+r*mix(.16,.75,fr)*mix(.5,1.,j)*mix(.72,1.,ck);}
      else{float a=clamp(d*.02,.15,1.);vec2 q=w.xz;float n1=sin(q.x*1.1+q.y*2.3+uTime*.9)+sin(q.x*-.7+q.y*3.9-uTime*1.3)+sin(q.y*8.+q.x*2.+uTime*2.)*.5;
        vec2 o=vec2(n1*.0016,n1*.0042)*a;vec3 r=(tap(u+o)*2.+tap(u+o+vec2(0.,.006))+tap(u+o-vec2(0.,.006)))/4.;c=r*mix(.35,.82,fr)+vec3(.004,.007,.012);}
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`}})
  mir.rotation.x=-PI/2;mir.position.y=.02;mir.material.uniforms.tStone.value=X.tex(sc,{srgb:true,rep:[1,1]});G.add(mir);out.mirror=mir
  const gr=mir.onBeforeRender;mir.onBeforeRender=function(...a){if(out.noMirror)return;gr.apply(this,a)}
  /* ---------- glass hall ---------- */
  const Z0=-12,Z1=-27,BW=4.3,BH=3.9,st=[];const len=Z0-Z1,mid=(Z0+Z1)/2
  for(const x of[-BW,BW])for(let i=0;i<=5;i++)st.push(box(.09,BH,.09,x,BH/2,Z0-len*i/5));for(const x of[-BW,-1.45,1.45,BW])st.push(box(.09,.09,len,x,BH,mid));for(let i=0;i<=5;i++)st.push(box(BW*2,.09,.09,0,BH,Z0-len*i/5));for(const z of[Z0,Z1])for(const x of[-1.45,1.45])st.push(box(.09,BH,.09,x,BH/2,z));for(const z of[Z0,Z1])st.push(box(2.9,.09,.09,0,2.9,z))
  for(const x of[-BW,BW])st.push(box(.16,.12,len,x,.06,mid));G.add(new T.Mesh(merge(st),new T.MeshStandardMaterial({color:0x8d949c,metalness:.9,roughness:.35})))
  const glM=new T.MeshStandardMaterial({color:0x9db8c9,metalness:.1,roughness:.04,transparent:true,opacity:.09,depthWrite:false,side:T.DoubleSide,envMapIntensity:3})
  const gl=(w,h,x,y,z,rx,ry)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),glM);m.position.set(x,y,z);m.rotation.set(rx,ry,0);G.add(m)}
  gl(len,BH,-BW,BH/2,mid,0,PI/2);gl(len,BH,BW,BH/2,mid,0,PI/2);gl(BW*2,len,0,BH,mid,-PI/2,0);for(const z of[Z0,Z1])for(const s of[-1,1])gl(BW-1.45,BH,s*(BW+1.45)/2,BH/2,z,0,0)
  const lt=[];for(const x of[-1.2,1.2])lt.push(box(.05,.03,len-.4,x,BH-.08,mid));G.add(new T.Mesh(merge(lt),new T.MeshBasicMaterial({color:new T.Color(2.2,2.5,2.9)})))
  // racks: the right-hand row is the 64-node job of the paper
  const RW=1.62,RH=2.75,bodies=[],faces=[];out.node=(n,side=1)=>{const r=n>>3,k=n&7;return V(side*1.7,.34+(7-k+.5)*(RH-.3)/8,Z0-1-r*1.78)}
  for(const s of[-1,1])for(let r=0;r<8;r++){const z=Z0-1-r*1.78;bodies.push(box(1.1,RH,RW,s*2.28,RH/2+.1,z));const g=new T.PlaneGeometry(RW-.06,RH-.1);at(g,s*1.72,RH/2+.1,z,0,-s*PI/2);const n=g.attributes.position.count;g.setAttribute('base',new T.BufferAttribute(new Float32Array(n).fill(r*8),1));g.setAttribute('own',new T.BufferAttribute(new Float32Array(n).fill(s>0?1:0),1));faces.push(g)
    const k=new T.PlaneGeometry(RW-.06,RH-.1);at(k,s*2.84,RH/2+.1,z,0,s*PI/2);k.setAttribute('base',new T.BufferAttribute(new Float32Array(n).fill(r*8+100),1));k.setAttribute('own',new T.BufferAttribute(new Float32Array(n).fill(0),1));faces.push(k)}
  G.add(new T.Mesh(merge(bodies),new T.MeshStandardMaterial({color:0x0e1013,metalness:.3,roughness:.5})))
  G.add(new T.Mesh(merge(faces),new T.ShaderMaterial({uniforms:shared,vertexShader:`attribute float base,own;varying float vb,vo;varying vec2 u;varying float vd;void main(){u=uv;vb=base;vo=own;vec4 p=modelViewMatrix*vec4(position,1.);vd=-p.z;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`uniform float uTime,uAlloc;varying float vb,vo,vd;varying vec2 u;float h(float n){return fract(sin(n*91.7)*4375.5);}float bx(vec2 p,vec2 a,vec2 b){vec2 s=step(a,p)*step(p,b);return s.x*s.y;}
      void main(){float k=(1.-u.y)*8.;float i=floor(k);vec2 p=vec2(u.x,1.-fract(k));float id=vb+i;float lod=smoothstep(14.,5.,vd);
      vec3 c=vec3(.016,.018,.022);float in_=bx(p,vec2(.02,.05),vec2(.98,.95));c=mix(c,vec3(.05,.054,.06)*(.7+.5*p.y),in_);
      float gr=bx(p,vec2(.22,.16),vec2(.94,.84));vec2 q=vec2(p.x*52.,p.y*13.);q.x+=.5*mod(floor(q.y),2.);float dt=smoothstep(.42,.3,length(fract(q)-.5));c=mix(c,c*.25,gr*mix(.5,dt,lod));
      float on=vo>.5?clamp(uAlloc-id,0.,1.):step(.35,h(id));vec3 jc=vo>.5?vec3(.28,.62,1.):mix(vec3(.55,.34,.16),vec3(.2,.42,.38),step(.5,h(floor(id/5.)+3.)));
      float bar=bx(p,vec2(.05,.16),vec2(.075,.84));c+=jc*bar*on*(vo>.5?2.3:.9);
      if(vo>.5){float e=exp(-pow(uAlloc-id-.5,2.)*.6)*step(.5,uAlloc);c+=jc*on*in_*(.10+.34*e)*(.6+.4*p.x);}
      for(int l=0;l<4;l++){float x=.105+float(l)*.024;float bl=step(.45,h(floor(uTime*(2.+h(id+float(l))*7.))+id*7.+float(l)));float a=smoothstep(.011,.006,length((p-vec2(x,.72))*vec2(1.,.22)));c+=a*bl*(l==0?vec3(.3,2.2,.7):vo>.5?vec3(.5,1.4,3.):vec3(2.2,1.2,.3))*(.25+.75*on);}
      c+=vec3(.5,.55,.6)*.08*bx(p,vec2(.02,.9),vec2(.98,.94));gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`})))
  /* ---------- dilution refrigerator ---------- */
  const cz=-36,C=new T.Group();C.position.set(0,0,cz);G.add(C)
  const gold=new T.MeshStandardMaterial({color:0xefb765,metalness:1,roughness:.24,envMapIntensity:.85}),cop=new T.MeshStandardMaterial({color:0xd98a5a,metalness:1,roughness:.3,envMapIntensity:1.2}),steel=new T.MeshStandardMaterial({color:0xc9ced4,metalness:1,roughness:.3,envMapIntensity:.7})
  const P=[[9.2,1.55],[8.05,1.38],[6.95,1.18],[5.95,1],[5.05,.84],[4.2,.72]];out.plates=P;out.cz=cz
  const gg=[],ss=[],cc=[];const rr=X.rng(31)
  P.forEach(([y,r],i)=>{gg.push(at(new T.CylinderGeometry(r,r,.085,64),0,y,0),at(new T.TorusGeometry(r,.05,8,64),0,y,0,PI/2));const nb=Math.round(r*22);for(let k=0;k<nb;k++){const a=k/nb*PI*2;ss.push(at(new T.CylinderGeometry(.018,.018,.05,6),Math.cos(a)*(r-.07),y+.06,Math.sin(a)*(r-.07)))}
    if(i<5){const[y2,r2]=P[i+1],h=y-y2;for(let k=0;k<6;k++){const a=k/6*PI*2+.3*i,q=r2*.86;(k%2?ss:gg).push(at(new T.CylinderGeometry(.032,.032,h,10),Math.cos(a)*q,(y+y2)/2,Math.sin(a)*q))}
      // coax bundles with a strain-relief loop
      const n=i<1?18:26;for(let k=0;k<n;k++){const row=k%2,a=(k/n)*PI*2+.11,q=r2*(row?.66:.5),x=Math.cos(a)*q,z=Math.sin(a)*q,o=.1+rr()*.05,pts=[V(x,y,z),V(x,y-h*.25,z),V(x*(1+o*1.7),y-h*.42,z*(1+o*1.7)),V(x*(1+o*1.7),y-h*.58,z*(1+o*1.7)),V(x,y-h*.75,z),V(x,y2,z)];cc.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts),20,.0135,6));gg.push(at(new T.CylinderGeometry(.03,.03,.12,8),x,y2+.1,z))
        if(i>1&&k%3==0)ss.push(box(.07,.16,.07,x,y-h*.13,z))}
      // heat exchanger coil
      if(i==3||i==4)for(let k=0;k<7;k++)ss.push(at(new T.TorusGeometry(.2,.022,6,28),0,y2+.14+k*.07,0,PI/2))
      if(i==2)gg.push(at(new T.CylinderGeometry(.3,.3,.5,32),0,y2+.33,0));if(i<2)ss.push(at(new T.CylinderGeometry(.16,.2,h*.8,24),.25,(y+y2)/2,.1))}})
  for(let k=0;k<4;k++){const a=k/4*PI*2+.6;ss.push(at(new T.CylinderGeometry(.045,.045,5.6,10),Math.cos(a)*1.25,12,Math.sin(a)*1.25))}ss.push(at(new T.CylinderGeometry(.34,.34,.5,24),0,9.5,0))
  // cold finger that carries the chip
  for(const s of[-1,1])gg.push(box(.07,.62,.12,s*.36,3.88,-.02));gg.push(box(.86,.09,.2,0,4.1,0),box(.92,.92,.06,0,3.12,-.05),box(.84,.05,.1,0,2.68,0))
  for(let k=0;k<14;k++){const x=-.3+k*.046;cc.push(new T.TubeGeometry(new T.CatmullRomCurve3([V(x*1.4,4.15,-.02),V(x*1.5,3.95,.1),V(x,3.72,.06),V(x,3.55,.0)]),14,.009,5))}
  const ni=g=>g.index?g.toNonIndexed():g
  C.add(new T.Mesh(merge(gg.map(ni)),gold),new T.Mesh(merge(ss.map(ni)),steel),new T.Mesh(merge(cc.map(ni)),cop))
  const[c1,c2]=X.chip();const chM=new T.MeshStandardMaterial({map:X.tex(c1),emissiveMap:X.tex(c2),emissive:0xffffff,emissiveIntensity:1.5,metalness:.55,roughness:.32});const ch=new T.Mesh(new T.PlaneGeometry(.74,.74),chM);ch.position.set(0,3.12,-.018);C.add(ch);out.chipM=chM;out.gold=gold
  // cable tray between hall and cryostat
  {const t=[];for(const x of[-.5,-.35,.35,.5])t.push(box(.05,.05,5.4,x,4.06,-29.7));for(let i=0;i<12;i++)t.push(box(1.05,.03,.05,0,4.03,-27-i*.47));G.add(new T.Mesh(merge(t),new T.MeshStandardMaterial({color:0x555b63,metalness:.8,roughness:.4})))}
  /* ---------- light shafts and dust ---------- */
  {const sh=X.tex(X.cv(64,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-in';const k=x.createLinearGradient(0,0,w,0);k.addColorStop(0,'rgba(0,0,0,0)');k.addColorStop(.5,'#000');k.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=k;x.fillRect(0,0,w,h)}))
    const m=new T.MeshBasicMaterial({map:sh,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,color:new T.Color(.085,.12,.17)});for(let i=0;i<bays;i++)for(let k=0;k<3;k++){const p=new T.Mesh(new T.PlaneGeometry(1.5,9.5),m);p.position.set(HW-3.6,3.1,-3-i*6+(k-1)*.3);p.rotation.set(0,PI/2+(k-1)*.5,0);const g=new T.Group();g.add(p);p.position.set(0,-4.4,0);g.position.set(HW-.1,6.6,-3-i*6);g.rotation.z=-.78;G.add(g)}
    const n=mobile?250:600,r=X.rng(3),p=new Float32Array(n*3);for(let i=0;i<n;i++)p.set([(r()-.5)*13,r()*11,-r()*50],i*3);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const d=new T.Points(g,new T.PointsMaterial({size:.035,map:X.tex(X.glow()),color:0xffdcae,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending}));G.add(d);out.dust=d}
  /* ---------- fragments in flight ---------- */
  const N=36,fr=new T.InstancedMesh(new T.BoxGeometry(.15,.15,.62),new T.MeshBasicMaterial({color:0xffffff}),N);fr.frustumCulled=false;for(let i=0;i<N;i++)fr.setColorAt(i,new T.Color(1,1,1));fr.instanceMatrix.setUsage(T.DynamicDrawUsage);G.add(fr)
  const Q=[];const sim={on:true,active:false,count:{local:0,remote:0,cpu:0,retry:0},wave:0,t:0,Q};out.sim=sim
  const R=X.rng(99),COL={local:new T.Color(3.4,2,.7),remote:new T.Color(3,.9,.6),cpu:new T.Color(.7,1.7,3.6)}
  const path=(k,from,i)=>{const a=from.clone();if(k=='local'){const g=(i%6)/6*PI*2;return[a,V(.9,4.5,a.z),V(.4*Math.cos(g),4.5,-29),V(Math.cos(g)*1.9,7.5,cz+2.2+Math.sin(g)*.6),V(Math.cos(g)*.9,9.6,cz+Math.sin(g)*.9),V(Math.cos(g)*.3,9.3,cz)]}
    if(k=='remote')return[a,V(.9,5,a.z+.5),V((i%3-1)*1.5,8,-12),V((i%3-1)*.5,10.2,-4),V(0,10.6,.4)]
    const b=out.node((i*13+7)%64,-1);return[a,V(1,4.6,a.z),V(0,5.4,(a.z+b.z)/2),V(-1,4.6,b.z),b]}
  const spawn=(k,from,i,retry)=>{const c=new T.CatmullRomCurve3(path(k,from,i));Q.push({k,c,t:0,i,d:retry?0:(i%12)*.11,v:(k=='remote'?.24:k=='cpu'?.42:.34)*(.92+R()*.16),retry})}
  const m4=new T.Matrix4(),pv=V(),tv=V(),q=new T.Quaternion(),zx=V(0,0,1),sc1=V(1,1,1)
  out.step=(dt,show)=>{if(sim.active){sim.t-=dt;if(sim.t<=0&&Q.length<22){sim.t=2.5;sim.wave++;for(let j=0;j<12;j++)spawn(sim.on?['local','remote','cpu'][j%3]:['cpu','remote'][j%2],out.node((sim.wave*11+j*5)%64),j+sim.wave*12)}}
    let changed=false;for(let i=Q.length;i--;){const f=Q[i];if(f.d>0){f.d-=dt;continue}f.t+=dt*f.v;if(f.k=='local'&&!sim.on&&f.t>.25){const p=f.c.getPointAt(Math.min(f.t,.999));Q.splice(i,1);sim.count.retry++;changed=true;const c=new T.CatmullRomCurve3([p,p.clone().add(V(.8,.9,1.2)),V(.4,6,-28),V(-1,4.8,-22),out.node((f.i*7)%64,-1)]);Q.push({k:'cpu',c,t:0,i:f.i,d:0,v:.42});continue}
      if(f.t>=1){sim.count[f.k]++;changed=true;Q.splice(i,1)}}
    fr.visible=show;for(let i=0;i<N;i++){const f=Q[i];if(!f||f.d>0){m4.makeScale(0,0,0)}else{const t=Math.min(f.t,.999);f.c.getPointAt(t,pv);f.c.getTangentAt(t,tv);q.setFromUnitVectors(zx,tv);const s=Math.min(1,t*12,(1-t)*12);m4.compose(pv,q,sc1.setScalar(Math.max(s,.01)));fr.setColorAt(i,COL[f.k])}fr.setMatrixAt(i,m4)}fr.instanceMatrix.needsUpdate=true;fr.instanceColor.needsUpdate=true;return changed}
  for(const m of[gold,cop,steel,glM,chM])m.envMap=scene.userData.env;G.traverse(o=>{const m=o.material;if(m&&m.metalness>.5&&!m.envMap){m.envMap=scene.userData.env;m.envMapIntensity=.7}});return out}
