/* The Axial A in 3D: the logo's own pixels as solid blocks, turning on an axis with an orbit around it.
   Small hand-written WebGL, no library, so it stays light on weak data. */
{
const ROWS = [[3,4,5],[2,3,4,5,6],[1,2,3,5,6,7],[1,2,6,7],[1,2,3,4,5,6,7],[1,2,6,7],[0,1,2,6,7,8],[0,1,7,8]];
const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

const VS = `attribute vec3 p,n,c,k;attribute vec4 o;uniform mat4 P;uniform float T,S,B,M,X,Y,Z,Q;uniform vec3 B0,B1,A0,A1,E0,E1,K0;varying vec3 N,C,W;varying float E,H;
mat2 r(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
void main(){vec3 q=p,m=n,w;
 if(o.w<.5){ /* a block of the A */
  float d=B*(.6+o.x*1.9);vec3 t=vec3(o.y,o.z,o.x-.5)*d*2.4;
  q.xy=r(d*o.y)*q.xy;m.xy=r(d*o.y)*m.xy;q.yz=r(d*o.z)*q.yz;m.yz=r(d*o.z)*m.yz;
  w=c*(1.+d*.42)+t+q;w.xz=r(S)*w.xz;m.xz=r(S)*m.xz;
 }else{ /* a piece on an orbit: c = radius, start angle, height */
  float a=c.y+T*o.x;
  if(o.w>1.5){ /* the arrowhead: its tip (z) always faces the way it is flying */
   vec3 u=vec3(cos(a),0.,sin(a)),g=vec3(-sin(a),0.,cos(a));q=u*p.x+vec3(0.,p.y,0.)+g*p.z;m=u*n.x+vec3(0.,n.y,0.)+g*n.z;
  }else{q.xz=r(T*o.y+c.y)*q.xz;m.xz=r(T*o.y+c.y)*m.xz;q.xy=r(T*o.y)*q.xy;m.xy=r(T*o.y)*m.xy;}
  w=vec3(cos(a)*c.x,c.z,sin(a)*c.x)+q;w.xy=r(o.z)*w.xy;m.xy=r(o.z)*m.xy;w.yz=r(-.2)*w.yz;m.yz=r(-.2)*m.yz;
 }
 w.y+=sin(T*.7)*.12;
 if(M<0.){w.y=-9.6-w.y;m.y=-m.y;}
 N=m;C=k;W=w;E=k.r<.2?1.:0.;H=0.;
 if(o.w<.5){ /* colour change: climbs the A from its feet to its head, block by block */
  float d=((c.y+3.5)/7.*.75+o.x*.25)*.7,j=smoothstep(d,d+.3,Q);H=4.*j*(1.-j);C=E>.5?mix(E0,E1,j):mix(B0,B1,j);
 }else if(o.w>1.5)C=K0;else if(E>.5)C=mix(A0,A1,Q);
 vec4 g=P*vec4(w.x,w.y,w.z-Z,1.);g.x+=X*g.w;g.y+=Y*g.w;gl_Position=g;}`;
const FS = `precision highp float;varying vec3 N,C,W;varying float E,H;uniform float M,Z;uniform vec3 L;
void main(){vec3 n=normalize(N),v=normalize(vec3(0.,1.,Z)-W);
 float a=max(dot(n,normalize(vec3(-.4,.55,.95))),0.),b=max(dot(n,normalize(vec3(1.,.05,-.15))),0.);
 float f=pow(1.-max(dot(n,v),0.),2.5);
 float s=pow(max(dot(reflect(-normalize(vec3(-.4,.55,.95)),n),v),0.),24.);
 vec3 c=C*(vec3(.1,.12,.16)+a*vec3(.96,.98,1.02))+L*(b*.75+f*.35)*mix(.34,1.,max(min(C.r,min(C.g,C.b)),1.-max(C.r,max(C.g,C.b))*1.4))+s*.22;
 c=mix(c,C*(.95+.3*a)+.04,E)+(L+.25)*H*.55;
 float g=1.;if(M<0.)g=.26*clamp(1.-(-4.8-W.y)/7.,0.,1.);
 gl_FragColor=vec4(c*g,g);}`;
const GV = `attribute vec3 p;uniform mat4 P;uniform float T,S,X,Y,Z,R;varying float F;
void main(){vec3 w=p;float s=sin(S),c=cos(S);w.xz=mat2(c,-s,s,c)*w.xz;F=clamp((w.z*sign(p.z)*0.+c*sign(p.z))*1.6,0.,1.);w.y+=sin(T*.7)*.12;
 vec4 g=P*vec4(w.x,w.y,w.z-Z,1.);g.x+=X*g.w;g.y+=Y*g.w;gl_Position=g;gl_PointSize=R/g.w;}`;
const GF = `precision mediump float;varying float F;uniform float G;uniform vec3 L;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(1.-d,0.),2.4)*.42*F*G;gl_FragColor=vec4(L*a,0.);}`;

const FACES = [[0,0,1],[0,0,-1],[0,1,0],[0,-1,0],[1,0,0],[-1,0,0]];
const block = (out, h, c, k, o) => { for (const n of FACES) {
  const u = n[0] ? [0,1,0] : [1,0,0], v = [n[1]*u[2]-n[2]*u[1], n[2]*u[0]-n[0]*u[2], n[0]*u[1]-n[1]*u[0]];
  for (const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])
    out.push(...[0,1,2].map(i => (n[i] + u[i]*a + v[i]*b) * h), ...n, ...c, ...k, ...o); } };

/* Arrowhead: a sharp tip, four swept-back wings and a notch behind, so it reads as an arrow from every side */
const arrow = (out, s, c, k, o) => {
  const tip = [0,0,1.15], notch = [0,0,-.22], ring = [...Array(8)].map((_, i) => { const a = i*Math.PI/4, w = i % 2 ? .2 : .66; return [Math.cos(a)*w, Math.sin(a)*w, i % 2 ? -.3 : -.72]; });
  const tri = (a, b, d, back) => { const u = b.map((v,i) => v-a[i]), v = d.map((x,i) => x-a[i]); let n = [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]]; const l = Math.hypot(...n);
    const side = back ? -n[2] : n[0]*(b[0]+d[0]) + n[1]*(b[1]+d[1]); n = n.map(x => x/l*(side < 0 ? -1 : 1));
    for (const q of [a,b,d]) out.push(...q.map(x => x*s), ...n, ...c, ...k, ...o); };
  ring.forEach((p, i) => { const q = ring[(i+1) % 8]; tri(tip, p, q); tri(notch, p, q, true); });
};

function build(orbit) {
  const d = [], white = [.96,.97,1], cyan = [0,.76,.93];
  ROWS.forEach((r, y) => r.forEach(x => { for (const z of [-.5,.5])
    block(d, .4375, [x - 4, 3.5 - y, z], y === 2 && (x === 3 || x === 5) ? cyan : white, [rnd(), rnd()*2-1, rnd()*2-1, 0]); }));
  if (orbit) {
    for (let i = 0; i < 150; i++) { const s = rnd(); block(d, .035 + s*s*s*.13, [6.3 + rnd()*1.2, rnd()*6.283, (rnd()-.5)*.3], s > .86 ? cyan : [.55,.6,.68], [.16, .5 + rnd(), .26, 1]); }
    for (let i = 0; i < 46; i++) block(d, .11 * (1 - i/46) + .012, [7.9, 1 - i*.028, 0], cyan, [.62, .4, -.42, 1]);
    arrow(d, .82, [7.9, 1.05, 0], white, [.62, 0, -.42, 2]);
  }
  return new Float32Array(d);
}

/* The colour journey. The list lives in content.js; the first entry is the logo itself and stays longest. */
const rgb = h => [1,3,5].map(i => parseInt(h.slice(i, i+2), 16) / 255), mix = (a, b, t) => a.map((v, i) => v + (b[i]-v)*t);
const NIGHT = { body: "#F5F7FF", accent: "#00C2EE", eyes: "#00C2EE" }, DAY = { body: "#1C232C", accent: "#00B4E0", eyes: "#00C2EE" };
const isDay = () => document.documentElement.dataset.bsTheme === "light";
const TOUR = [isDay() ? DAY : NIGHT, ...(typeof SITE !== "undefined" && SITE.colours || [])].map(c => ({ b: rgb(c.body), a: rgb(c.accent), e: rgb(c.eyes) }));
const HOME = 5, STAY = 3, CHANGE = 1.8, LAP = HOME + (TOUR.length-1)*STAY + TOUR.length*CHANGE;
const colourAt = t => { t %= LAP; for (let i = 0; ; i++) { const hold = i ? STAY : HOME, next = TOUR[(i+1) % TOUR.length];
  if (t < hold || TOUR.length < 2) return [TOUR[i], next, 0]; t -= hold; if (t < CHANGE) return [TOUR[i], next, t/CHANGE]; t -= CHANGE; if (i >= TOUR.length-1) return [TOUR[0], TOUR[0], 0]; } };

const home = () => { const c = isDay() ? DAY : NIGHT; TOUR[0] = { b: rgb(c.body), a: rgb(c.accent), e: rgb(c.eyes) }; };

function start(cv) {
  const gl = cv.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) { cv.classList.add("flat"); return; }
  const make = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v],[gl.FRAGMENT_SHADER, f]]) {
    const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.linkProgram(p); const u = {}; for (const n of "P T S B M X Y Z R G Q B0 B1 A0 A1 E0 E1 L K0".split(" ")) u[n] = gl.getUniformLocation(p, n); return { p, u }; };
  const main = make(VS, FS), glow = make(GV, GF), orbit = cv.dataset.mode !== "build";
  const data = build(orbit), vb = gl.createBuffer(), eb = gl.createBuffer(), count = data.length / 16;
  gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, eb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,1.5,1, 1,1.5,1, -1,1.5,-1, 1,1.5,-1]), gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  let W = 0, H = 0, yaw = 0, vel = 0, down = null, seen = false, raf = 0, clock = 0, last = 0;
  const size = () => { const r = Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.75 : 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W*r; cv.height = H*r; };
  const bindMain = () => { gl.bindBuffer(gl.ARRAY_BUFFER, vb); let o = 0; for (const [n, s] of [["p",3],["n",3],["c",3],["k",3],["o",4]]) { const l = gl.getAttribLocation(main.p, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 64, o); o += s*4; } };
  function draw() {
    const wide = W > 860 && orbit, t = still ? 1.2 : clock, s0 = t*.3 - .42, spin = (still ? -.4 : s0 - .4*Math.sin(2*s0) - .12) + yaw;
    const b = cv.getBoundingClientRect(), mid = (b.top + b.height/2) / innerHeight;
    const ex = orbit || still ? 0 : Math.min(1, Math.max(0, (mid - .56) * 1.9));
    const Z = orbit ? (wide ? 25 : Math.max(24, 31 - W/60)) : 21, f = 1/Math.tan(.3), a = W/H, k = orbit && !wide ? Math.min(1, a*1.02) : Math.min(1, a*1.05);
    const P = [f*k/a,0,0,0, 0,f*k,0,0, 0,0,-1.02,-1, 0,0,-2.02,0], X = wide ? .47 : 0, Y = wide ? .07 : orbit ? .06 : 0;
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const set = q => { gl.useProgram(q.p); gl.uniformMatrix4fv(q.u.P, false, P); for (const [n, v] of [["T",t],["S",spin],["B",ex],["X",X],["Y",Y],["Z",Z]]) if (q.u[n]) gl.uniform1f(q.u[n], v); };
    const [c0, c1, q] = orbit && !still ? colourAt(t) : [TOUR[0], TOUR[0], 0], L = mix(c0.a, c1.a, q); tint(L);
    set(main); for (const [n, v] of [["B0",c0.b],["B1",c1.b],["A0",c0.a],["A1",c1.a],["E0",c0.e],["E1",c1.e],["L",L],["K0",isDay() ? rgb(DAY.body) : [.96,.97,1]]]) gl.uniform3fv(main.u[n], v); gl.uniform1f(main.u.Q, q); bindMain(); gl.disable(gl.BLEND);
    if (orbit) { gl.uniform1f(main.u.M, -1); gl.drawArrays(gl.TRIANGLES, 0, count); gl.clear(gl.DEPTH_BUFFER_BIT); }
    gl.uniform1f(main.u.M, 1); gl.drawArrays(gl.TRIANGLES, 0, count);
    set(glow); gl.uniform3fv(glow.u.L, mix(c0.e, c1.e, q)); for (let i = 1; i < 6; i++) gl.disableVertexAttribArray(i);
    gl.bindBuffer(gl.ARRAY_BUFFER, eb); const l = gl.getAttribLocation(glow.p, "p"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 0, 0);
    gl.uniform1f(glow.u.R, cv.height*f*k*2.1); gl.uniform1f(glow.u.G, (1 - ex) * (isDay() ? .45 : 1)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.disable(gl.DEPTH_TEST); gl.drawArrays(gl.POINTS, 0, 4); gl.enable(gl.DEPTH_TEST);
  }
  const room = cv.closest("[data-tint]"); let shown = "";
  const tint = a => { const css = a.map(v => Math.round(v*255)).join(" "); if (room && css !== shown) room.style.setProperty("--tint", shown = css); };
  const tick = now => { raf = 0; const dt = Math.min(.05, (now - last)/1000 || 0); last = now; if (!down) { clock += dt; yaw += vel; vel *= .94; } draw(); if (seen && !still && !document.hidden) raf = requestAnimationFrame(tick); };
  const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  new ResizeObserver(() => { size(); go(); }).observe(cv);
  new IntersectionObserver(e => { seen = e[e.length-1].isIntersecting; if (seen) go(); }).observe(cv);
  document.addEventListener("visibilitychange", go);
  addEventListener("axial-theme", () => { home(); go(); });
  cv.addEventListener("pointerdown", e => { down = e.clientX; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", e => { if (down === null) return; vel = (e.clientX - down)*.008; yaw += vel; down = e.clientX; go(); });
  for (const n of ["pointerup","pointercancel"]) cv.addEventListener(n, () => { down = null; go(); });
}
document.querySelectorAll("canvas.a3d").forEach(start);
}
