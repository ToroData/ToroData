import * as T from 'three'
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
export function tex(c,{srgb=true,rep,aniso=8}={}){const t=new T.CanvasTexture(c);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}t.anisotropy=aniso;return t}
function grain(x,w,h,a,r){const d=x.getImageData(0,0,w,h),p=d.data;for(let i=0;i<p.length;i+=4){const n=(r()-.5)*a;p[i]+=n;p[i+1]+=n;p[i+2]+=n}x.putImageData(d,0,0)}
// ashlar stone: returns colour + height canvases
export function stone(w,h,rows,base,seed){const r=rng(seed);const col=cv(w,h,()=>{}),hei=cv(w,h,()=>{});const a=col.getContext('2d'),b=hei.getContext('2d')
  a.fillStyle=`rgb(${base.map(v=>v*.74|0)})`;a.fillRect(0,0,w,h);b.fillStyle='#333';b.fillRect(0,0,w,h)
  const rh=h/rows;for(let j=0;j<rows;j++){let x=-(r()*rh*2);while(x<w){const bw=rh*(1.2+r()*1.7),k=.88+r()*.17,t=(r()-.5)*9
    a.fillStyle=`rgb(${(base[0]*k+t)|0},${(base[1]*k)|0},${(base[2]*k-t)|0})`;a.fillRect(x+1.2,j*rh+1.2,bw-2.4,rh-2.4)
    const g=150+r()*70|0;b.fillStyle=`rgb(${g},${g},${g})`;b.fillRect(x+1.5,j*rh+1.5,bw-3,rh-3);x+=bw}}
  for(let i=0;i<260;i++){const x=r()*w,y=r()*h,s=10+r()*60,g=a.createRadialGradient(x,y,0,x,y,s),d=r()<.6;g.addColorStop(0,d?'rgba(20,14,8,.10)':'rgba(255,240,215,.08)');g.addColorStop(1,'rgba(0,0,0,0)');a.fillStyle=g;a.fillRect(x-s,y-s,2*s,2*s)}
  grain(a,w,h,16,r);grain(b,w,h,40,r);return[col,hei]}
export function archPath(x,cx,y0,w,hs){x.beginPath();x.moveTo(cx-w/2,y0);x.lineTo(cx-w/2,y0-hs);x.arc(cx,y0-hs,w/2,Math.PI,0);x.lineTo(cx+w/2,y0);x.closePath()}
// one nave bay, 6 x 8 m: albedo and baked light
export function bay(){const W=768,H=1024;const[c,b]=stone(W,H,24,[176,162,142],3);const e=cv(W,H,(x)=>{
    x.fillStyle='#000';x.fillRect(0,0,W,H)
    for(const px of[0,W]){for(let k=0;k<3;k++){const g=x.createRadialGradient(px,H*1.0,10,px,H*.86,H*(.75-k*.2));g.addColorStop(0,`rgba(255,170,100,${.24+k*.1})`);g.addColorStop(.5,`rgba(170,92,48,.10)`);g.addColorStop(1,'rgba(0,0,0,0)');x.globalCompositeOperation='lighter';x.fillStyle=g;x.fillRect(0,0,W,H)}}
    x.globalCompositeOperation='multiply';x.drawImage(c,0,0);x.drawImage(c,0,0);x.globalCompositeOperation='source-over'
    // window
    archPath(x,W/2,H*.52,W*.27,H*.24);x.fillStyle='#05070a';x.fill();x.save();archPath(x,W/2,H*.505,W*.235,H*.235);x.clip()
    const g=x.createLinearGradient(0,H*.1,0,H*.52);g.addColorStop(0,'#5d86b8');g.addColorStop(.6,'#8fb0cf');g.addColorStop(1,'#e3b890');x.fillStyle=g;x.fillRect(0,0,W,H)
    x.strokeStyle='#07090d';x.lineWidth=7;x.beginPath();x.moveTo(W/2,0);x.lineTo(W/2,H);for(let y=H*.16;y<H*.52;y+=H*.06){x.moveTo(0,y);x.lineTo(W,y)}x.stroke();x.restore()})
  const x=c.getContext('2d');archPath(x,W/2,H*.53,W*.31,H*.25);x.lineWidth=18;x.strokeStyle='rgba(205,188,160,.9)';x.stroke()
  return{map:c,bump:b,emi:e}}
export function facade(){const W=1024,H=1024;const[c,b]=stone(W,H,46,[158,148,134],11);const e=cv(W,H,x=>{x.fillStyle='#000';x.fillRect(0,0,W,H);x.globalCompositeOperation='lighter'
    for(const u of[.06,.3,.7,.94]){const g=x.createRadialGradient(u*W,H,4,u*W,H*.9,H*.62);g.addColorStop(0,'rgba(255,182,118,.55)');g.addColorStop(.35,'rgba(190,112,62,.2)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H)}
    x.globalCompositeOperation='multiply';x.drawImage(c,0,0)});return{map:c,bump:b,emi:e}}
export function rose(){const S=512;return cv(S,S,x=>{x.fillStyle='#050505';x.fillRect(0,0,S,S);x.translate(S/2,S/2);const cols=['#f0a24c','#d9683a','#7ea6d8','#f3d08a','#b64a3a','#5f86b8'];
    const petal=(r0,r1,n,o,ci)=>{for(let i=0;i<n;i++){x.save();x.rotate((i+o)/n*Math.PI*2);const w=Math.tan(Math.PI/n)*.78;x.beginPath();x.moveTo(r0,-r0*w);x.lineTo(r1-16,-(r1-16)*w);x.quadraticCurveTo(r1+8,0,r1-16,(r1-16)*w);x.lineTo(r0,r0*w);x.closePath();x.fillStyle=cols[(i*ci+ci)%cols.length];x.fill();x.restore()}}
    petal(60,150,12,0,1);petal(165,248,24,.5,5);x.beginPath();x.arc(0,0,48,0,7);x.fillStyle='#f7dca0';x.fill();for(let i=0;i<8;i++){x.rotate(Math.PI/4);x.beginPath();x.arc(28,0,9,0,7);x.fillStyle='#c6563a';x.fill()}})}
export function chip(){const S=2048,r=rng(5);const draw=(em)=>cv(S,S,x=>{x.fillStyle=em?'#000':'#1b2430';x.fillRect(0,0,S,S);const n=7,d=S/(n+1)
    const ln=(a,b,c,e,w,col)=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(c,e);x.stroke()}
    const pos=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++)pos.push([(i+1)*d,(j+1)*d,i,j])
    for(const[a,b,i,j]of pos){const q=(i%2==0||j%2==0);if(!q)continue
      if(i<n-1&&j%2==0){ln(a,b,a+d,b,em?5:16,em?'#3c6ea8':'#9db0c4')}
      if(j<n-1&&i%4==(j%4<2?0:2)){ln(a,b,a,b+d,em?5:16,em?'#3c6ea8':'#9db0c4')}}
    for(const[a,b,i,j]of pos){if(j%2&&i%4!=(j%4<2?0:2))continue
      // resonator meander
      x.strokeStyle=em?'#22405f':'#8193a8';x.lineWidth=em?2:5;x.beginPath();let y=b+42;x.moveTo(a+40,y);for(let k=0;k<5;k++){x.lineTo(a+104,y);x.arc(a+104,y+7,7,-Math.PI/2,Math.PI/2);y+=14;x.lineTo(a+46,y);x.arc(a+46,y+7,7,-Math.PI/2,Math.PI/2,true);y+=14}x.stroke()
      x.fillStyle=em?'#0a1826':'#0d131b';x.fillRect(a-46,b-46,92,92);x.fillStyle=em?'#16304c':'#c3cfdb'
      x.fillRect(a-34,b-34,68,29);x.fillRect(a-34,b+5,68,29);x.fillStyle=em?'#ffd59a':'#e8eef5';x.fillRect(a-4,b-6,8,12)
      if(em){const g=x.createRadialGradient(a,b,0,a,b,58);g.addColorStop(0,'rgba(255,190,110,.95)');g.addColorStop(.3,'rgba(120,150,220,.25)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(a-60,b-60,120,120)}}
    x.strokeStyle=em?'#14283d':'#6f8196';x.lineWidth=4;for(let i=0;i<46;i++){const t=(i+.5)/46*S;x.strokeRect(t-9,18,18,40);x.strokeRect(t-9,S-58,18,40);x.strokeRect(18,t-9,40,18);x.strokeRect(S-58,t-9,40,18)}})
  return[draw(false),draw(true)]}
export function edges(){return cv(64,256,(x,w,h)=>{const r=rng(8);for(let y=0;y<h;y+=2){const k=205+r()*45|0;x.fillStyle=`rgb(${k},${k-5},${k-16})`;x.fillRect(0,y,w,2)}})}
export function tabletop(){const[c]=[cv(1024,1024,(x,w,h)=>{const r=rng(21);x.fillStyle='#d9d2c5';x.fillRect(0,0,w,h)
  for(let i=0;i<500;i++){const a=r()*w,b=r()*h,s=30+r()*150;for(const ox of[0,w,-w])for(const oy of[0,h,-h]){const g=x.createRadialGradient(a+ox,b+oy,0,a+ox,b+oy,s);g.addColorStop(0,i%2?'rgba(96,84,70,.05)':'rgba(255,248,232,.06)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(a+ox-s,b+oy-s,2*s,2*s)}}
  for(let i=0;i<2600;i++){x.fillStyle=r()<.5?'rgba(70,60,50,.22)':'rgba(255,250,240,.3)';const s=.6+r()*1.8;x.fillRect(r()*w,r()*h,s,s)}grain(x,w,h,12,r)})];return c}
export function glow(){return cv(128,128,(x,w)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.3,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w)})}
