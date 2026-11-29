/* Anatomy holograms for the STEM Festival AR app.
   Each organ is built in code (no model downloads), opens to show what is inside,
   then closes again. Tap the screen to hold an organ open. */
(function(){
const T = THREE;

/* ---------- shared open / close clock ---------- */
// f goes 0 (closed) -> 1 (open) -> 0 in a loop. Tap the screen to hold it open.
AFRAME.registerComponent('open-close', {
  schema:{closed:{default:2200}, open:{default:3800}, move:{default:1400}},
  init(){
    this.f=0; this.t=0; this.items=null;
    const mk=this.el.closest('a-marker,[data-card]');
    if(mk) mk.addEventListener('markerFound',()=>{ this.t=0; });
    if(!AFRAME._ocTap){ AFRAME._ocTap=true;
      let down=null;                                             // a tap (not a drag) toggles hold-open
      window.addEventListener('pointerdown',e=>{ down=[e.clientX,e.clientY]; });
      window.addEventListener('pointerup',e=>{ if(e.target.closest && e.target.closest('button')) return;
        if(down && Math.hypot(e.clientX-down[0],e.clientY-down[1])<10) AFRAME._ocHold=!AFRAME._ocHold; down=null; }); }
  },
  collect(){
    this.items=[...this.el.querySelectorAll('[oc]')].map(el=>{
      const [p,r]=(el.getAttribute('oc')+',0 0 0').split(',');
      const P=p.trim().split(/\s+/).map(Number), R=r.trim().split(/\s+/).map(Number);
      const o=el.object3D;
      return {o, bp:o.position.clone(), br:o.rotation.clone(), P, R:R.map(d=>d*Math.PI/180)};
    });
    this.labels=[...this.el.querySelectorAll('[oc-label]')];
  },
  tick(t,dt){
    if(!this.items) this.collect();
    const d=this.data, cyc=d.closed+d.move+d.open+d.move;
    this.t=(this.t+dt)%cyc;
    let target;
    if(AFRAME._ocHold) target=1;
    else { const x=this.t;
      target = x<d.closed ? 0 : x<d.closed+d.move ? (x-d.closed)/d.move : x<d.closed+d.move+d.open ? 1 : 1-(x-d.closed-d.move-d.open)/d.move; }
    const step=dt/d.move;                                        // never jump: glide toward the target
    const f = this.f + Math.max(-step, Math.min(step, target-this.f));
    this.f=f;
    const e=f*f*(3-2*f);                                         // smooth ease
    this.e=e;
    for(const it of this.items){
      it.o.position.set(it.bp.x+it.P[0]*e, it.bp.y+it.P[1]*e, it.bp.z+it.P[2]*e);
      it.o.rotation.set(it.br.x+it.R[0]*e, it.br.y+it.R[1]*e, it.br.z+it.R[2]*e);
    }
    for(const l of this.labels){ l.object3D.visible = e>0.8; }
  }
});
function openOf(el){ const oc=el.closest('[open-close]'); return oc && oc.components['open-close'] ? (oc.components['open-close'].e||0) : 0; }

/* ---------- materials & textures ---------- */
function tissue(color, o={}){
  return new T.MeshPhysicalMaterial(Object.assign({color, roughness:.42, metalness:0, clearcoat:.55, clearcoatRoughness:.3, envMapIntensity:.8}, o));
}
function bone(o={}){ return new T.MeshStandardMaterial(Object.assign({side:T.DoubleSide, color:0xe9dcc0, roughness:.62, metalness:0, map:noiseTex('#efe4cc','#c9b48c',2200), bumpMap:noiseTex('#888','#fff',3000), bumpScale:.004}, o)); }
const _tex={};
function canvasTex(key,w,h,draw,repeat){
  if(_tex[key]) return _tex[key];
  const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c); t.encoding=T.sRGBEncoding; t.anisotropy=4;
  if(repeat){ t.wrapS=t.wrapT=T.RepeatWrapping; t.repeat.set(repeat,repeat); }
  return _tex[key]=t;
}
function noiseTex(base,dot,n){
  return canvasTex('n'+base+dot+n,256,256,(g,w,h)=>{ g.fillStyle=base; g.fillRect(0,0,w,h);
    for(let i=0;i<n;i++){ g.globalAlpha=Math.random()*.35; g.fillStyle=dot; const r=Math.random()*2.2; g.beginPath(); g.arc(Math.random()*w,Math.random()*h,r,0,7); g.fill(); }
    g.globalAlpha=1; },2);
}
// brain folds (gyri): wandering grooves
function gyriTex(){
  return canvasTex('gyri',512,512,(g,w,h)=>{ g.fillStyle='#e7a9a4'; g.fillRect(0,0,w,h);
    g.lineCap='round'; g.lineJoin='round';
    for(let k=0;k<170;k++){ let x=Math.random()*w, y=Math.random()*h, a=Math.random()*6.28;
      g.strokeStyle=`rgba(120,40,45,${.35+Math.random()*.3})`; g.lineWidth=2+Math.random()*3; g.beginPath(); g.moveTo(x,y);
      for(let s=0;s<14;s++){ a+= (Math.random()-.5)*1.4; x+=Math.cos(a)*9; y+=Math.sin(a)*9; g.lineTo(x,y);} g.stroke(); }
  },1);
}
// paint a cross-section onto a canvas whose coordinates are the organ's own units (y up)
function sectionTex(key, minx,miny,maxx,maxy, paint){
  const w=maxx-minx, h=maxy-miny, S=1024/Math.max(w,h);
  return canvasTex(key, Math.ceil(w*S), Math.ceil(h*S), (g)=>{
    g.setTransform(S,0,0,-S,-minx*S,maxy*S); g.lineCap='round'; g.lineJoin='round'; paint(g,S);
  });
}
function ell(g,x,y,rx,ry,rot,fill,stroke,lw){ g.beginPath(); g.ellipse(x,y,rx,ry,rot||0,0,Math.PI*2); if(fill){g.fillStyle=fill; g.fill();} if(stroke){g.strokeStyle=stroke; g.lineWidth=lw; g.stroke();} }
function tracePts(g,pts){ g.beginPath(); pts.forEach((p,i)=> i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)); g.closePath(); }
function scalePts(pts,k,cx,cy){ return pts.map(p=>({x:cx+(p.x-cx)*k, y:cy+(p.y-cy)*k})); }

/* ---------- geometry helpers ---------- */
function mesh(geo,mat,x=0,y=0,z=0){ const m=new T.Mesh(geo,mat); m.position.set(x,y,z); return m; }
function rod(a,b,r,mat,r2){ // cylinder from point a to point b
  const A=new T.Vector3(...a), B=new T.Vector3(...b), d=B.clone().sub(A), L=d.length();
  const m=new T.Mesh(new T.CylinderGeometry(r2===undefined?r:r2, r, L, 14), mat);
  m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0), d.normalize()); return m;
}
function tube(points,r,mat){ return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),48,r,12,false),mat); }

/* An organ made by extruding its outline, cut in half along its middle.
   The front half swings open like a door to show the painted cross-section. */
function cutOrgan(shape, paint, key, outer, depth, bevel, hingeLeft){
  const half=depth/2, root=new T.Group();
  const geo=new T.ExtrudeGeometry(shape,{depth:half, bevelEnabled:true, bevelThickness:bevel, bevelSize:bevel*.85, bevelSegments:8, curveSegments:48});
  const face=new T.ShapeGeometry(shape,48); face.computeBoundingBox(); const bb=face.boundingBox;
  const w=bb.max.x-bb.min.x, h=bb.max.y-bb.min.y;
  const uv=face.attributes.uv, pos=face.attributes.position;
  for(let i=0;i<uv.count;i++) uv.setXY(i,(pos.getX(i)-bb.min.x)/w,(pos.getY(i)-bb.min.y)/h);
  const tex=sectionTex(key,bb.min.x,bb.min.y,bb.max.x,bb.max.y,(g,S)=>paint(g,S,shape.getPoints(96)));
  const faceMat=new T.MeshStandardMaterial({map:tex, roughness:.55, side:T.DoubleSide});
  // back half
  const back=new T.Group(); const bm=new T.Mesh(geo,outer); bm.scale.z=-1; bm.position.z=-bevel; back.add(bm);
  back.add(mesh(face,faceMat,0,0,.0015)); root.add(back);
  // front half on a hinge at its left (or right) edge
  const hx = hingeLeft===false ? bb.max.x : bb.min.x;
  const hinge=new T.Group(); hinge.position.x=hx; root.add(hinge);
  const front=new T.Group(); front.position.x=-hx; hinge.add(front);
  const fm=new T.Mesh(geo,outer); fm.position.z=bevel; front.add(fm);
  front.add(mesh(face,faceMat,0,0,-.0015));
  return {root, back, hinge, dir: hingeLeft===false?1:-1};
}

/* A rounded organ (ellipsoid) split into two halves with a painted cut face.
   axis 'x' = left/right halves (side cut), 'z' = front/back halves. */
function hemiOrgan(r, sx,sy,sz, outer, paintKey, paint, axis){
  const res={root:new T.Group(), a:new T.Group(), b:new T.Group()};
  const tex=canvasTex(paintKey,1024,1024,(g,w,h)=>{ g.setTransform(w/2,0,0,-h/2,w/2,h/2); g.lineCap='round'; paint(g); });
  const faceMat=new T.MeshStandardMaterial({map:tex, roughness:.55, side:T.DoubleSide});
  const halves = axis==='x' ? [[Math.PI/2],[Math.PI*1.5]] : [[0],[Math.PI]];
  [res.a,res.b].forEach((grp,i)=>{
    const s=new T.Mesh(new T.SphereGeometry(r,72,48,halves[i][0],Math.PI),outer);
    const disc=new T.Mesh(new T.CircleGeometry(r,72),faceMat);
    if(axis==='x') disc.rotation.y=Math.PI/2;
    grp.add(s); grp.add(disc); grp.scale.set(sx,sy,sz); res.root.add(grp);
  });
  return res;   // a = +x (or +z) half, b = -x (or -z) half
}

/* ---------- the organs ---------- */
const BUILD = {};

/* HEART: beating; front wall swings open to show the 4 chambers and valves */
BUILD.heart = function(ctx){
  const s=new T.Shape();
  s.moveTo(.05,-.58);
  s.bezierCurveTo(-.36,-.28,-.56,.03,-.46,.3);
  s.bezierCurveTo(-.38,.5,-.15,.56,-.02,.42);
  s.bezierCurveTo(.12,.56,.43,.52,.46,.27);
  s.bezierCurveTo(.51,0,.36,-.26,.05,-.58);
  const paint=(g,S,pts)=>{
    tracePts(g,pts); g.fillStyle='#7a1c1f'; g.fill();
    for(let i=0;i<220;i++){ g.strokeStyle=`rgba(40,0,0,${Math.random()*.18})`; g.lineWidth=1.2/S; const x=-.5+Math.random(), y=-.6+Math.random()*1.15, a=-.6+Math.random()*.3; g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.cos(a)*.12,y+Math.sin(a)*.12); g.stroke(); }
    const blue='#4b3d86', red='#c63c38', lining='#f0b0aa';
    ell(g,-.25,.22,.14,.12,.2,blue,lining,3/S);              // right atrium
    ell(g,-.17,-.13,.13,.21,-.35,blue,lining,3/S);           // right ventricle
    ell(g,.22,.26,.13,.1,-.2,red,lining,3/S);                // left atrium
    ell(g,.12,-.14,.1,.22,.32,red,lining,3/S);               // left ventricle (thick wall)
    g.strokeStyle='#fff6ec'; g.lineWidth=7/S;                // valves
    [[-.31,.08,-.15,.06],[.13,.13,.3,.15]].forEach(v=>{ g.beginPath(); g.moveTo(v[0],v[1]); g.quadraticCurveTo((v[0]+v[2])/2,v[1]-.05,v[2],v[3]); g.stroke(); });
    g.fillStyle='#e9c56b'; ell(g,-.02,.02,.012,.012,0,'#e9c56b');   // conduction node
  };
  const o=cutOrgan(s,paint,'heartSec',tissue(0x8e2224,{map:noiseTex('#9a2a2a','#4a0c0c',2500)}),.5,.13,true);
  // great vessels on top (stay with the back half)
  const aorta=tissue(0xb52a2c), vein=tissue(0x3f4f9a);
  const arch=new T.Mesh(new T.TorusGeometry(.17,.065,16,48,Math.PI),aorta); arch.position.set(.08,.48,-.02); o.back.add(arch);
  o.back.add(rod([.25,.48,-.02],[.27,.15,-.12],.065,aorta));
  o.back.add(rod([-.05,.38,.06],[-.1,.66,.08],.06,vein));     // pulmonary trunk
  o.back.add(rod([-.31,.36,-.02],[-.31,.74,-.03],.055,vein)); // superior vena cava
  ctx.hinge=o.hinge; ctx.hingeRot=-1.9;
  ctx.beat=o.root; ctx.root.add(o.root); o.root.rotation.z=-.22;
};

/* BRAIN: two hemispheres slide apart to show the inside (corpus callosum, thalamus) */
BUILD.brain = function(ctx){
  const outer=tissue(0xe8aaa6,{map:gyriTex(), bumpMap:gyriTex(), bumpScale:.012, clearcoat:.4});
  const paint=g=>{
    ell(g,0,0,1,1,0,'#c98a86');
    ell(g,0,0,.9,.9,0,'#d9a39d');
    ell(g,0,.02,.72,.62,0,'#f1e4dc');                                   // white matter
    g.strokeStyle='#ffffff'; g.lineWidth=.13; g.beginPath();            // corpus callosum
    g.moveTo(-.48,-.02); g.bezierCurveTo(-.45,.32,.35,.36,.42,.02); g.stroke();
    g.strokeStyle='#c9b8b0'; g.lineWidth=.02; g.beginPath(); g.moveTo(-.48,-.02); g.bezierCurveTo(-.45,.32,.35,.36,.42,.02); g.stroke();
    ell(g,-.02,.12,.32,.06,.05,'#6d4b4b');                              // ventricle
    ell(g,.05,-.14,.17,.12,0,'#c98f88','#a87470',.01);                  // thalamus
    ell(g,-.12,-.3,.07,.05,0,'#d4948c');                                // hypothalamus
    g.fillStyle='#d9b0a6'; g.beginPath(); g.moveTo(.02,-.25); g.lineTo(.16,-.25); g.lineTo(.2,-1); g.lineTo(-.02,-1); g.fill();  // midbrain to stem
  };
  const h=hemiOrgan(.5,.72,.66,1.02,outer,'brainSec',paint,'x');
  h.root.position.y=.08; ctx.root.add(h.root);
  // cerebellum and brain stem stay in the middle
  const cb=canvasTex('cereb',256,256,(g,w,hh)=>{ g.fillStyle='#d99a92'; g.fillRect(0,0,w,hh); g.strokeStyle='rgba(110,40,40,.6)'; g.lineWidth=2.5; for(let y=4;y<hh;y+=8){ g.beginPath(); g.moveTo(0,y); for(let x=0;x<=w;x+=16) g.lineTo(x,y+Math.sin(x*.08+y)*2); g.stroke(); } });
  const cere=mesh(new T.SphereGeometry(.2,48,32),tissue(0xd99a92,{map:cb,bumpMap:cb,bumpScale:.01}),0,-.2,-.3); cere.scale.set(1.35,.72,.95); ctx.root.add(cere);
  ctx.root.add(rod([0,-.12,-.1],[0,-.52,-.2],.075,tissue(0xe2b2a8),.085));
  ctx.split=[h.a,h.b,'x',.42, .22];
};

/* EYE: halves part sideways to show cornea, lens, retina and optic nerve */
BUILD.eye = function(ctx){
  const R=.38, sclera=tissue(0xf6f1ea,{clearcoat:.9, clearcoatRoughness:.1, map:canvasTex('veins',512,256,(g,w,h)=>{ g.fillStyle='#f6f1ea'; g.fillRect(0,0,w,h); for(let k=0;k<26;k++){ g.strokeStyle='rgba(190,40,40,.35)'; g.lineWidth=1+Math.random(); let x=Math.random()*w, y=h*.55+Math.random()*h*.45; g.beginPath(); g.moveTo(x,y); for(let s=0;s<8;s++){ x+=(Math.random()-.5)*20; y-=Math.random()*12; g.lineTo(x,y);} g.stroke(); } })});
  const paint=g=>{                                   // left of picture = front of eye
    ell(g,0,0,1,1,0,'#f4efe6');                      // sclera
    ell(g,0,0,.93,.93,0,'#6b2b2b');                  // choroid
    ell(g,0,0,.89,.89,0,'#e98d6a');                  // retina
    ell(g,0,0,.85,.85,0,'#eaf0f5');                  // vitreous
    g.globalAlpha=.25; for(let i=0;i<30;i++) ell(g,(Math.random()-.4)*1.2,(Math.random()-.5)*1.3,.02+Math.random()*.05,.01,Math.random()*3,'#b9c9d8'); g.globalAlpha=1;
    g.fillStyle='#f4efe6'; g.fillRect(-1,-.42,.2,.84);                 // front opening
    ell(g,-.95,0,.2,.45,0,'#d7ecfb','#9cc4e0',.012);                    // cornea
    ell(g,-.64,0,.11,.3,0,'#bcd8f0','#7fa9cf',.015);                    // lens
    g.fillStyle='#6b4226'; g.fillRect(-.8,.17,.05,.27); g.fillRect(-.8,-.44,.05,.27);   // iris
    g.fillStyle='#f0d58a'; g.fillRect(.84,-.14,.2,.28);                // optic nerve
    ell(g,.86,.2,.03,.03,0,'#b8484a');                                  // fovea area
  };
  const h=hemiOrgan(R,1,1,1,sclera,'eyeSec',paint,'x');
  // iris and pupil on the front, split with the halves
  const iris=tissue(0x5a3a22,{roughness:.6, clearcoat:1}), pupil=new T.MeshStandardMaterial({color:0x050505, roughness:.2});
  [[h.a,Math.PI/2],[h.b,Math.PI*1.5]].forEach(([grp,ph])=>{
    const ir=new T.Mesh(new T.SphereGeometry(R*1.004,48,12,ph,Math.PI,0,.45),iris); ir.rotation.x=Math.PI/2; grp.add(ir);
    const pu=new T.Mesh(new T.SphereGeometry(R*1.008,48,8,ph,Math.PI,0,.19),pupil); pu.rotation.x=Math.PI/2; grp.add(pu);
  });
  ctx.root.add(h.root);
  ctx.root.add(rod([0,0,-R*.9],[0,-.05,-R-.32],.075,tissue(0xf0d58a)));
  ctx.split=[h.a,h.b,'x',.36,.15];
};

/* KIDNEY: front half opens to show cortex, medulla pyramids and renal pelvis */
BUILD.kidney = function(ctx){
  const s=new T.Shape();
  s.moveTo(-.05,.5);
  s.bezierCurveTo(.3,.56,.43,.25,.41,0);
  s.bezierCurveTo(.39,-.3,.26,-.56,-.05,-.51);
  s.bezierCurveTo(-.28,-.48,-.33,-.25,-.19,-.12);
  s.bezierCurveTo(-.1,-.04,-.1,.06,-.19,.14);
  s.bezierCurveTo(-.33,.28,-.31,.47,-.05,.5);
  const paint=(g,S,pts)=>{
    tracePts(g,pts); g.fillStyle='#5e1a1c'; g.fill();
    tracePts(g,scalePts(pts,.94,.08,0)); g.fillStyle='#b4493f'; g.fill();        // cortex
    const c={x:-.04,y:0};
    [-1.15,-.7,-.25,.2,.65,1.1].forEach(a=>{                                     // pyramids (medulla)
      const bx=.06+Math.cos(a)*.27, by=Math.sin(a)*.36, px=-Math.sin(a)*.08, py=Math.cos(a)*.08;
      g.beginPath(); g.moveTo(bx+px,by+py); g.lineTo(bx-px,by-py); g.lineTo(c.x+Math.cos(a)*.11,c.y+Math.sin(a)*.14); g.closePath();
      g.fillStyle='#7c2128'; g.fill();
      g.strokeStyle='rgba(40,0,0,.35)'; g.lineWidth=1.5/S; for(let k=-2;k<=2;k++){ g.beginPath(); g.moveTo(bx+px*k/2.5,by+py*k/2.5); g.lineTo(c.x+Math.cos(a)*.12,c.y+Math.sin(a)*.15); g.stroke(); }
      g.strokeStyle='#e8cf7a'; g.lineWidth=12/S; g.beginPath(); g.moveTo(-.13,0); g.lineTo(c.x+Math.cos(a)*.12,c.y+Math.sin(a)*.15); g.stroke();   // calyces
    });
    ell(g,-.13,0,.08,.13,0,'#e8cf7a');                                            // renal pelvis
    g.fillStyle='#e8cf7a'; g.fillRect(-.24,-.03,.12,.06);
  };
  const o=cutOrgan(s,paint,'kidSec',tissue(0x8b2b28,{map:noiseTex('#933330','#4a1010',1800)}),.4,.12,false);
  o.back.add(tube([[-.16,-.04,0],[-.3,-.2,.02],[-.25,-.5,.03],[-.18,-.85,.02]],.035,tissue(0xe8cf7a)));   // ureter
  o.back.add(tube([[-.16,.06,.02],[-.36,.1,.04],[-.62,.12,.02]],.042,tissue(0xb52a2c)));                // renal artery
  o.back.add(tube([[-.16,.0,-.03],[-.36,-.02,-.04],[-.62,-.04,-.03]],.05,tissue(0x3f4f9a)));            // renal vein
  ctx.hinge=o.hinge; ctx.hingeRot=1.9; ctx.root.add(o.root);
};

/* TOOTH: a molar splits to show enamel, dentin, pulp and root canals */
BUILD.tooth = function(ctx){
  const s=new T.Shape();
  s.moveTo(-.3,.15);
  s.bezierCurveTo(-.35,.36,-.3,.48,-.2,.48); s.bezierCurveTo(-.12,.48,-.08,.4,0,.4);
  s.bezierCurveTo(.08,.4,.12,.48,.2,.48);   s.bezierCurveTo(.3,.48,.35,.36,.3,.15);
  s.bezierCurveTo(.28,0,.24,-.1,.22,-.15);  s.bezierCurveTo(.2,-.42,.16,-.58,.1,-.58);
  s.bezierCurveTo(.05,-.58,.04,-.3,.02,-.18); s.bezierCurveTo(0,-.15,-.02,-.15,-.02,-.18);
  s.bezierCurveTo(-.04,-.3,-.05,-.58,-.1,-.58); s.bezierCurveTo(-.16,-.58,-.2,-.42,-.22,-.15);
  s.bezierCurveTo(-.24,-.1,-.28,0,-.3,.15);
  const paint=(g,S,pts)=>{
    tracePts(g,pts); g.fillStyle='#e9d6a2'; g.fill();                               // dentin
    g.save(); tracePts(g,pts); g.clip();
    g.fillStyle='#fbf8f0'; g.fillRect(-1,.12,2,1);                                  // enamel cap
    tracePts(g,scalePts(pts,.84,0,.02)); g.fillStyle='#e9d6a2'; g.fill();
    g.fillStyle='#d8c08a'; g.globalAlpha=.6; g.fillRect(-1,-1,2,1.0); g.globalAlpha=1; // cementum tint
    tracePts(g,scalePts(pts,.84,0,.02)); g.fillStyle='#ecdaa8'; g.fill();
    g.restore();
    ell(g,0,.14,.14,.09,0,'#d9667a','#b34a5e',3/S);                                  // pulp chamber
    g.strokeStyle='#d9667a'; g.lineWidth=.035;
    [[-.08,.08,-.1,-.5],[.08,.08,.1,-.5]].forEach(c=>{ g.beginPath(); g.moveTo(c[0],c[1]); g.quadraticCurveTo(c[0]*1.3,-.2,c[2],c[3]); g.stroke(); });
    g.strokeStyle='#8c2f3c'; g.lineWidth=1.5/S;
    for(let i=0;i<40;i++){ const x=(Math.random()-.5)*.36, y=-.5+Math.random()*.5; g.beginPath(); g.moveTo(x,y); g.lineTo(x+(Math.random()-.5)*.03,y-.03); g.stroke(); }
  };
  const o=cutOrgan(s,paint,'toothSec',new T.MeshPhysicalMaterial({color:0xf6f1e4, roughness:.22, clearcoat:1, clearcoatRoughness:.08}),.42,.1,true);
  ctx.hinge=o.hinge; ctx.hingeRot=-1.9; ctx.root.add(o.root);
  // gum around the neck
  const gum=new T.Mesh(new T.TorusGeometry(.27,.07,16,48),tissue(0xd9707a)); gum.scale.set(1,.55,.75); gum.rotation.x=Math.PI/2; gum.position.y=-.06;
  ctx.gum=gum; ctx.root.add(gum);
};

/* CELL: an animal cell splits to show nucleus, mitochondria, ER and Golgi */
BUILD.cell = function(ctx){
  const outer=tissue(0xc9a3d9,{map:noiseTex('#cfa9df','#8f5fb0',2600), transmission:0, clearcoat:.8});
  const paint=g=>{
    ell(g,0,0,1,1,0,'#9b6fb3'); ell(g,0,0,.96,.96,0,'#f3e6f6');
    g.strokeStyle='#d38bb9'; g.lineWidth=.025;                                       // endoplasmic reticulum
    for(let k=0;k<4;k++){ g.beginPath(); for(let a=-.4;a<2.6;a+=.05){ const r=.4+k*.06+Math.sin(a*14)*.015; const x=.05+Math.cos(a)*r, y=.05+Math.sin(a)*r; a===-.4?g.moveTo(x,y):g.lineTo(x,y);} g.stroke(); }
    ell(g,.05,.05,.3,.28,0,'#7b4fa8','#4b2a6b',.025);                                // nucleus
    ell(g,.1,.1,.09,.08,0,'#4b2a6b');                                                 // nucleolus
    for(let i=0;i<40;i++) ell(g,.05+(Math.random()-.5)*.45,.05+(Math.random()-.5)*.42,.008,.008,0,'#5d3a86');
    [[-.55,-.35,.8],[.55,-.4,-.5],[-.6,.35,-.3],[.6,.35,.6],[0,-.7,0]].forEach(m=>{  // mitochondria
      ell(g,m[0],m[1],.14,.07,m[2],'#f08a3c','#b85a1c',.012);
      g.strokeStyle='#ffd0a0'; g.lineWidth=.008; for(let k=-2;k<=2;k++){ const c=Math.cos(m[2]), s=Math.sin(m[2]); g.beginPath(); g.moveTo(m[0]+c*k*.045-s*.05,m[1]+s*k*.045+c*.05); g.lineTo(m[0]+c*k*.045+s*.02,m[1]+s*k*.045-c*.02); g.stroke(); }
    });
    g.strokeStyle='#e0a040'; g.lineWidth=.03;                                         // Golgi
    for(let k=0;k<4;k++){ g.beginPath(); g.arc(.45,-.05,.12+k*.045,2.2,4.1); g.stroke(); }
    [[-.3,-.6],[.3,-.65],[-.7,0]].forEach(l=>ell(g,l[0],l[1],.05,.05,0,'#7fcf8a','#3f8f4a',.01));  // lysosomes
    ell(g,-.35,.62,.12,.09,0,'#bfe3f5','#7fb3d0',.01);                                 // vacuole
    for(let i=0;i<120;i++){ const a=Math.random()*6.28, r=.35+Math.random()*.55; ell(g,Math.cos(a)*r,Math.sin(a)*r,.006,.006,0,'#6d3f8f'); } // ribosomes
  };
  const h=hemiOrgan(.5,1,.78,.9,outer,'cellSec',paint,'x');
  ctx.root.add(h.root); ctx.split=[h.a,h.b,'x',.46,.2];
};

/* LUNGS: breathing; each lung swings out to show the bronchial tree */
BUILD.lungs = function(ctx){
  const lt=noiseTex('#e4a3a3','#8a4a5a',4000);
  const lungMat=tissue(0xe3a1a3,{map:lt, bumpMap:lt, bumpScale:.01, clearcoat:.35});
  const airway=tissue(0xf1e2d8,{clearcoat:.2});
  // trachea with cartilage rings
  ctx.root.add(rod([0,.36,0],[0,.82,0],.055,airway));
  for(let y=.4;y<.8;y+=.055){ const r=new T.Mesh(new T.TorusGeometry(.058,.012,8,24),airway); r.rotation.x=Math.PI/2; r.position.y=y; ctx.root.add(r); }
  // bronchial tree
  const branch=(a,dir,len,rad,depth)=>{
    const b=[a[0]+dir[0]*len,a[1]+dir[1]*len,a[2]+dir[2]*len];
    ctx.root.add(rod(a,b,rad,airway,rad*.8));
    if(depth===0) return;
    const sp=.55;
    [[1,0],[-1,.3]].forEach(([s,tw])=>{
      const nd=new T.Vector3(dir[0]+s*sp*Math.sign(dir[0]||1)*.6, dir[1]-.2, dir[2]+s*sp*.6*(tw?1:-1)).normalize();
      branch(b,[nd.x,nd.y,nd.z],len*.72,rad*.72,depth-1);
    });
  };
  ctx.root.add(rod([0,.38,0],[-.17,.26,0],.045,airway)); ctx.root.add(rod([0,.38,0],[.17,.26,0],.045,airway));
  branch([-.17,.26,0],[-.45,-.88,0],.2,.038,3);
  branch([.17,.26,0],[.45,-.88,0],.2,.038,3);
  // two lungs on hinges at the airway
  ctx.lungs=[];
  [-1,1].forEach(s=>{
    const hinge=new T.Group(); hinge.position.set(s*.08,.42,0);
    const l=new T.Mesh(new T.SphereGeometry(.3,56,40),lungMat); l.scale.set(.85,1.55,.95); l.position.set(s*.22,-.32,0);
    hinge.add(l); ctx.root.add(hinge); ctx.lungs.push([hinge,s,l]);
  });
  // diaphragm
  const dia=new T.Mesh(new T.SphereGeometry(.55,48,24,0,Math.PI*2,0,Math.PI/2),tissue(0x9a3b2e,{side:T.DoubleSide}));
  dia.scale.set(1,.32,.6); dia.position.y=-.47; ctx.root.add(dia); ctx.dia=dia;
};

/* SKULL: the top of the skull lifts to show the brain; the jaw opens and closes */
BUILD.skull = function(ctx){
  const b=bone(), dark=new T.MeshStandardMaterial({color:0x1a1410, roughness:.9});
  const sx=.82, sy=.86, sz=1, R=.4;
  const lower=mesh(new T.SphereGeometry(R,64,40,0,Math.PI*2,Math.PI*.36,Math.PI*.36),b); lower.scale.set(sx,sy,sz); ctx.root.add(lower);
  const cap=new T.Group(); cap.position.set(0,.1,-.25); ctx.root.add(cap);
  const capM=mesh(new T.SphereGeometry(R,64,32,0,Math.PI*2,0,Math.PI*.36),b,0,-.1,.25); capM.scale.set(sx,sy,sz); cap.add(capM);
  const brain=mesh(new T.SphereGeometry(R*.93,64,40,0,Math.PI*2,0,Math.PI*.55),tissue(0xe8aaa6,{map:gyriTex(),bumpMap:gyriTex(),bumpScale:.01})); brain.scale.set(sx,sy,sz); ctx.root.add(brain);
  // face
  const face=mesh(new T.SphereGeometry(.2,48,32),b,0,-.2,.18); face.scale.set(1.25,.85,.9); ctx.root.add(face);
  [-1,1].forEach(s=>{
    const so=mesh(new T.SphereGeometry(.085,32,24),dark,s*.13,-.03,.31); so.scale.set(1.05,.95,.55); ctx.root.add(so);
    const ch=mesh(new T.SphereGeometry(.07,24,16),b,s*.21,-.12,.22); ch.scale.set(1.2,.7,1); ctx.root.add(ch);
  });
  const nose=mesh(new T.ConeGeometry(.045,.1,3),dark,0,-.14,.345); nose.rotation.set(0,0,Math.PI); ctx.root.add(nose);
  const tooth=new T.BoxGeometry(.032,.045,.03), enamel=new T.MeshPhysicalMaterial({color:0xf7f2e4,roughness:.25,clearcoat:1});
  for(let i=0;i<10;i++){ const a=(i/9-.5)*2.2; ctx.root.add(mesh(tooth,enamel,Math.sin(a)*.14,-.32,.12+Math.cos(a)*.15)); }
  // jaw on a hinge
  const jaw=new T.Group(); jaw.position.set(0,-.24,-.02); ctx.root.add(jaw);
  const arc=new T.Mesh(new T.TorusGeometry(.16,.045,16,40,Math.PI),b); arc.rotation.x=Math.PI/2; arc.rotation.z=Math.PI; arc.position.set(0,-.17,.1); arc.scale.set(1.05,1.2,1); jaw.add(arc);
  jaw.add(rod([-.17,-.17,.1],[-.2,0,0],.035,b)); jaw.add(rod([.17,-.17,.1],[.2,0,0],.035,b));
  for(let i=0;i<10;i++){ const a=(i/9-.5)*2.2; jaw.add(mesh(tooth,enamel,Math.sin(a)*.15,-.13,.1+Math.cos(a)*.16)); }
  ctx.cap=cap; ctx.jaw=jaw; ctx.root.position.y=.05;
};

/* SKIN: layers lift apart: epidermis, dermis (hair, sweat gland, nerves), fat */
BUILD.skin = function(ctx){
  const W=.9, D=.9;
  const fatT=canvasTex('fat',512,256,(g,w,h)=>{ g.fillStyle='#e8c860'; g.fillRect(0,0,w,h); for(let i=0;i<120;i++){ ell(g,Math.random()*w,Math.random()*h,10+Math.random()*16,8+Math.random()*12,0,'#f5dc84','#c9a23a',2); } });
  const dermT=noiseTex('#e7a49a','#b8625a',3000);
  const fat=mesh(new T.BoxGeometry(W,.3,D),tissue(0xf0d070,{map:fatT, clearcoat:.4}),0,.15,0);
  const derm=new T.Group(); derm.position.y=.3; const dm=mesh(new T.BoxGeometry(W,.28,D),tissue(0xe7a49a,{map:dermT}),0,.14,0); derm.add(dm);
  const epi=new T.Group(); epi.position.y=.58; const em=mesh(new T.BoxGeometry(W,.06,D),tissue(0xd9a27e,{map:noiseTex('#dca784','#8a5a3a',3500), roughness:.7, clearcoat:.2}),0,.03,0); epi.add(em);
  // hairs grow from follicles in the dermis up through the epidermis
  const hair=new T.MeshStandardMaterial({color:0x2a1a10, roughness:.5}), bulb=tissue(0xc98a6a);
  [[-.25,-.2],[.05,.15],[.28,-.1],[-.1,.3]].forEach(([x,z])=>{
    derm.add(mesh(new T.SphereGeometry(.035,16,12),bulb,x,.05,z));
    derm.add(rod([x,.05,z],[x+.05,.75,z],.011,hair,.006));
  });
  // sweat gland coil and duct
  const gland=new T.Mesh(new T.TorusKnotGeometry(.045,.012,80,8,3,7),tissue(0xf2d4c8)); gland.position.set(.2,.07,.25); derm.add(gland);
  derm.add(rod([.2,.1,.25],[.22,.36,.25],.01,tissue(0xf2d4c8)));
  // blood vessels in the fat
  fat.add(tube([[-.45,0,-.2],[-.1,.05,-.1],[.15,-.03,.05],[.45,.02,.2]],.022,tissue(0xb52a2c)));
  fat.add(tube([[-.45,-.06,-.05],[-.05,-.02,.05],[.2,-.08,.15],[.45,-.04,.35]],.024,tissue(0x3f4f9a)));
  derm.add(tube([[-.45,.03,.1],[-.2,.08,0],[.1,.05,-.2],[.45,.08,-.3]],.01,tissue(0xf3e07a)));   // nerve
  ctx.root.add(fat); ctx.root.add(derm); ctx.root.add(epi);
  ctx.layers=[[derm,.22],[epi,.48]];
};

/* SPINE: vertebrae and discs spread apart to show how the backbone is built */
BUILD.spine = function(ctx){
  const b=bone(), disc=tissue(0xdfe9f2,{clearcoat:.6}), cord=tissue(0xf3e07a);
  ctx.verts=[];
  for(let i=0;i<7;i++){
    const v=new T.Group(); const y=i*.17;
    v.add(mesh(new T.CylinderGeometry(.13,.135,.1,32),b));                    // body
    const ring=new T.Mesh(new T.TorusGeometry(.075,.03,12,32),b); ring.rotation.x=Math.PI/2; ring.position.z=-.2; v.add(ring);
    v.add(rod([0,0,-.27],[0,-.06,-.45],.028,b,.018));                           // spinous process
    v.add(rod([-.06,0,-.2],[-.24,.02,-.22],.025,b)); v.add(rod([.06,0,-.2],[.24,.02,-.22],.025,b));  // transverse
    v.position.y=y; v.userData.y=y; ctx.root.add(v); ctx.verts.push(v);
    if(i<6){ const d=mesh(new T.CylinderGeometry(.12,.12,.05,32),disc,0,y+.085,0); d.userData.y=y+.085; d.userData.i=i+.5; ctx.root.add(d); ctx.verts.push(d); }
    v.userData.i=i;
  }
  ctx.cord=rod([0,-.1,-.2],[0,1.15,-.2],.045,cord); ctx.root.add(ctx.cord);
  ctx.root.position.y=-.1;
};

/* ---------- the component ---------- */
AFRAME.registerComponent('anatomy', {
  schema:{kind:{default:'heart'}},
  init(){
    this.ctx={root:new T.Group()};
    BUILD[this.data.kind](this.ctx);
    this.el.setObject3D('mesh',this.ctx.root);
  },
  tick(t){
    const c=this.ctx, e=openOf(this.el), T1=t/1000;
    if(c.hinge){ c.hinge.rotation.y=c.hingeRot*e; c.hinge.position.z=e*.08; }
    if(c.beat){ const p=Math.pow(Math.max(0,Math.sin(T1*7.5)),6); c.beat.scale.setScalar(1+.035*p); }
    if(c.split){ const [a,b,ax,d,tilt]=c.split;
      if(ax==='x'){ a.position.x=d*e; b.position.x=-d*e; a.position.z=.12*e; b.position.z=.12*e; a.rotation.z=-tilt*e*.4; b.rotation.z=tilt*e*.4; a.rotation.y=1.05*e; b.rotation.y=-1.05*e; } }
    if(c.lungs){ const br=1+.05*Math.sin(T1*1.6);
      c.lungs.forEach(([h,s,l])=>{ h.rotation.z=s*e*1.05; h.position.x=s*(.08+.06*e); l.scale.set(.85*br,1.55*(1+.03*Math.sin(T1*1.6)),.95*br); });
      c.dia.position.y=-.47-.03*Math.sin(T1*1.6); }
    if(c.cap){ c.cap.position.y=.1+.12*e; c.cap.rotation.x=-1.15*e; c.jaw.rotation.x=.42*e; }
    if(c.layers){ c.layers.forEach(([g,d])=>{ g.position.y = (g===c.layers[0][0]?.3:.58) + d*e; }); }
    if(c.gum){ c.gum.visible = e<.3; }
    if(c.verts){ c.verts.forEach(v=>{ v.position.y=v.userData.y + v.userData.i*.075*e; }); c.cord.position.x=-.0; c.cord.scale.y=1+.36*e; c.cord.position.y=.525+.2*e; }
  }
});
})();
