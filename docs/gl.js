// Le moteur : un fond qui vit, du verre qui dévie vraiment la lumière, et les vraies images de Kiyomi posées dessus.
const VERT = `#version 300 es
in vec2 p; out vec2 v; void main(){ v=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
const VPLAN = `#version 300 es
in vec2 p; uniform vec4 c[4]; out vec2 v;
void main(){ vec2 q=p*.5+.5; v=vec2(q.x,1.-q.y); int i=int(q.x)+2*int(q.y); gl_Position=c[i]; }`;
const TETE = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
`;
// Le fond : deux peintures, un courant lent, l'onde de la souris, et un passage liquide de l'une à l'autre.
const FOND = TETE + `
uniform sampler2D a,b; uniform vec2 ra,rb,taille; uniform float t,mix_,haut; uniform vec4 onde[6]; uniform sampler2D br;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return texture(br,(i+f+.5)/256.).r; }
vec2 couvre(vec2 u,vec2 r){ float e=taille.x/taille.y,i=r.x/r.y; vec2 k=e>i?vec2(1.,i/e):vec2(e/i,1.); return (u-.5)*k*.9+.5; }
void main(){
  vec2 u=vec2(v.x,1.-v.y); float e=taille.x/taille.y; vec2 q=u*vec2(e,1.);
  vec2 d=vec2(n(q*1.6+vec2(t*.05,-t*.03)),n(q*1.6+vec2(7.-t*.04,t*.05)))-.5;
  d+=.5*(vec2(n(q*3.4-d*2.+t*.06),n(q*3.4+d*2.-t*.05+9.))-.5);
  vec2 w=d*.075;
  for(int i=0;i<6;i++){ if(onde[i].w<=0.) continue; vec2 z=q-onde[i].xy*vec2(e,1.); float l=length(z),r=onde[i].z,f=exp(-pow((l-r)*9.,2.))*onde[i].w; w+=z/max(l,.001)*f*.05; }
  w.y+=haut*.03;
  float m=0.; if(mix_>0.){ float g=u.y*.55+n(q*2.2+t*.1)*.45; m=smoothstep(-.14,.14,mix_*1.28-.14-(1.-g)); }
  float bord=m*(1.-m)*4.; w+=(d+vec2(0.,-.12))*bord*.5;
  vec3 x=m<.999?texture(a,couvre(u+w,ra)).rgb:vec3(0.), y=m>.001?texture(b,couvre(u+w,rb)).rgb:vec3(0.);
  vec3 c=mix(x,y,m)+bord*.10;
  o=vec4(c+(h(gl_FragCoord.xy)-.5)/190.,1.);
}`;
const TEXTE = TETE + `uniform sampler2D a; uniform float op; uniform vec4 uv; void main(){ o=texture(a,uv.xy+v*uv.zw)*op; }`;
const BAS = TETE + `uniform sampler2D a; uniform vec2 px; void main(){ o=.25*(texture(a,v+px*vec2(1,1))+texture(a,v+px*vec2(-1,1))+texture(a,v+px*vec2(1,-1))+texture(a,v+px*vec2(-1,-1))); }`;
const MONTE = TETE + `uniform sampler2D a; uniform vec2 px; void main(){ vec4 s=texture(a,v)*4.; s+=2.*(texture(a,v+px*vec2(1,0))+texture(a,v-px*vec2(1,0))+texture(a,v+px*vec2(0,1))+texture(a,v-px*vec2(0,1))); s+=texture(a,v+px)+texture(a,v-px)+texture(a,v+px*vec2(1,-1))+texture(a,v+px*vec2(-1,1)); o=s/16.; }`;
// L'image finale : le fond, la goutte de verre qui suit la souris, et le contour lumineux de l'écran.
const FINAL = TETE + `
uniform sampler2D a,f; uniform vec2 taille; uniform float voile,sombre,t,led,disp,force; uniform vec4 goutte; uniform vec2 vit; uniform vec3 pal[5];
float boite(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
vec3 tourne(float x){ x=fract(x)*5.; int i=int(x); return mix(pal[i],pal[(i+1)%5],smoothstep(0.,1.,fract(x))); }
void main(){
  vec2 s=vec2(v.x,1.-v.y)*taille; vec3 c=mix(texture(a,v).rgb,texture(f,v).rgb,voile);
  if(goutte.w>.01){
    vec2 z=s-goutte.xy; float l=length(vit)+.0001; vec2 dir=vit/l; float et=min(l*.018,.55); float k=dot(z,dir); z-=dir*k*(et/(1.+et)); 
    vec2 b=vec2(goutte.z*1.62,goutte.z*.78); float r=b.y; float d=boite(z,b,r);
    float ombre=exp(-max(boite(z-vec2(0.,goutte.z*.22),b,r),0.)/(goutte.z*.34))*.34; c*=1.-ombre*.5*goutte.w*step(0.,d);
    if(d<1.5){
      float ep=goutte.z*.74, x=clamp(-d/ep,0.,1.), he=sqrt(1.-(1.-x)*(1.-x)), pente=(1.-x)/max(he,.16);
      vec2 g=vec2(boite(z+vec2(1,0),b,r)-boite(z-vec2(1,0),b,r),boite(z+vec2(0,1),b,r)-boite(z-vec2(0,1),b,r)); g/=max(length(g),.001);
      vec2 off=-g*pente*goutte.z*.42*force; off=clamp(off,-goutte.z*1.5,goutte.z*1.5); off-=z*.09*(1.-pente*.16);
      vec2 P=vec2(1.,-1.)/taille; float q=.10*disp;
      vec3 w=vec3(texture(a,v+off*(1.-q)*P).r,texture(a,v+off*P).g,texture(a,v+off*(1.+q)*P).b);
      w=mix(w,texture(f,v+off*P).rgb,.10+.5*(1.-he)); w=mix(vec3(dot(w,vec3(.3,.59,.11))),w,1.22)*1.03+.02;
      float lum=dot(g,normalize(vec2(-.5,-.85))); float b1=smoothstep(3.2,0.,abs(d+1.6)); float b2=exp(d/(goutte.z*.10));
      w+=b1*(.16+.75*pow(max(lum,0.),2.)+.45*pow(max(-lum,0.),3.)); w+=b2*(.05+.24*max(lum,0.)); w-=b2*.10*max(-lum,0.);
      c=mix(c,w,smoothstep(.8,-.8,d)*goutte.w);
    }
  }
  c*=1.-sombre;
  if(led>.005){ float d=boite(s-taille*.5,taille*.5-3.,min(34.,taille.x*.05)); vec2 z=(s-taille*.5)/taille; vec3 k=tourne(atan(z.y,z.x)/6.2832+t*.07);
    c+=k*led*(exp(-abs(d)*.9)*1.25+exp(-max(-d,0.)/16.)*.5+exp(-max(-d,0.)/60.)*.24*smoothstep(128.,60.,-d)); }
  o=vec4(c,1.);
}`;
// Une vraie fenêtre de Kiyomi : ses pixels tels que le logiciel les dessine, et son verre recalculé avec le fond d'ici.
const PLAN = TETE + `
uniform sampler2D a,b,c3,net,flou; uniform vec2 ecran; uniform float op,mel,mel3,gl,ba,hb,verre,flouk,force,disp,plein,lod,rond,bas; uniform vec2 dim;
float bt(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float M(vec2 u){ return smoothstep(.04,.42,mix(textureLod(a,u,lod).a,textureLod(b,u,lod).a,mel)); }
void main(){
  vec4 x=texture(a,v); if(gl>=0.){ float bd=smoothstep(hb,hb+.02,v.y)*smoothstep(ba,ba-.02,v.y); vec2 p=vec2(v.x+gl,v.y); float i1=step(p.x,1.),i2=step(0.,p.x-1.); vec4 s=(texture(a,vec2(min(p.x,1.),p.y))*i1+texture(b,vec2(max(p.x-1.,0.),p.y))*i2)*smoothstep(0.,.05,v.x)*smoothstep(1.,.95,v.x); x=mix(mix(x,texture(b,v),gl),s,bd); } else if(mel>0.) x=mix(x,mel3>0.?mix(texture(b,v),texture(c3,v),mel3):texture(b,v),mel);
  if(plein>.5){ float d=bt((v-.5)*dim,dim*.5,rond),w=max(fwidth(d),.001); o=vec4(x.rgb,1.)*smoothstep(w,-w,d)*op; return; }
  if(bas>1.5) x*=smoothstep(.004,.03,v.y); else if(bas>.9) x*=smoothstep(.995,.955,v.y); else if(bas>.1) x*=smoothstep(.999,.984,v.y);
  if(verre<.5){ o=x*op; return; }
  float m=smoothstep(.26,.42,x.a),k=M(v); vec2 g=vec2(dFdx(k),dFdy(k)); float l=length(g); g=l>.0001?g/l*min(l*26.,1.):vec2(0.);
  vec2 u=gl_FragCoord.xy/ecran, off=-g*46.*force/ecran; float q=.22*disp;
  vec3 n=vec3(texture(net,u+off*(1.-q)).r,texture(net,u+off).g,texture(net,u+off*(1.+q)).b), f=vec3(texture(flou,u+off*(1.-q)).r,texture(flou,u+off).g,texture(flou,u+off*(1.+q)).b);
  vec3 w=mix(n,f,flouk); w=mix(vec3(dot(w,vec3(.3,.59,.11))),w,1.35)*1.05;
  o=vec4(x.rgb+w*(1.-x.a)*m,mix(x.a,1.,m))*op;
}`;
// Les LED, avec la formule de Kiyomi : les couleurs font 0,16 tour par seconde, la lueur vive 0,27.
const LED = TETE + `
uniform sampler2D a,b; uniform float op,mel,t,rond,n,clair; uniform vec2 dim,bar,moi; uniform vec3 pal[7];
float ch(float d,float x,float y){ return clamp((d-x)/(y-x),0.,1.); }
void main(){
  vec2 p=(v-.5)*dim, z=p-vec2(0.,moi.y), c=bar-rond; vec2 q=abs(z)-c; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-rond;
  if(d>34.||d<-10.) discard;
  float A=1.5707963*rond, X=2.*c.x, Y=2.*c.y, T=4.*A+2.*X+2.*Y, s;
  if(abs(z.x)<=c.x){ s=z.y>0.?A+Y+A+(c.x-z.x):3.*A+2.*Y+X+A+(z.x+c.x); }
  else if(abs(z.y)<=c.y){ s=z.x>0.?A+(z.y+c.y):3.*A+Y+X+(c.y-z.y); }
  else { vec2 w=abs(z)-c; float g=atan(w.y,w.x)*rond; s=z.x>0.?(z.y<0.?A-g:A+Y+g):(z.y>0.?A+Y+A+X+(A-g):3.*A+2.*Y+X+g); }
  s/=T; float k=fract(s-t*.16)*n; int i=int(k); vec3 l=mix(pal[i],pal[(i+1)%int(n)],fract(k));
  float w=pow(.5+.5*cos(6.2831853*(s-fract(t*.27))),2.), co=.72+.28*w, ha=(.42+.72*w)*clair;
  float e=d<-1.6?mix(0.,.2,ch(d,-10.,-1.6))*ha:d<-1.?mix(.2*ha,co,ch(d,-1.6,-1.)):d<.9?co:d<1.6?mix(co,min(.62*ha,1.),ch(d,.9,1.6)):d<5.?mix(.62,.34,ch(d,1.6,5.))*ha:d<11.?mix(.34,.14,ch(d,5.,11.))*ha:d<20.?mix(.14,.04,ch(d,11.,20.))*ha:mix(.04,0.,ch(d,20.,34.))*ha;
  float cr=(d<-1.?ch(d,-1.6,-1.):1.-ch(d,.9,1.6))*step(.99,clair); l=mix(l,l+(1.-l)*.22*w,cr);
  // Une icône grossie passe devant le contour.
  vec2 u=p/moi.x/vec2(1.,.18181818)+.5; float m=0.; if(u.y>0.&&u.y<1.){ m=texture(a,u).a; if(mel>0.) m=mix(m,texture(b,u).a,mel); } e*=1.-smoothstep(.86,.97,m);
  o=vec4(l*e,e)*op;
}`;
export class Moteur {
  constructor(c) {
    const g = this.g = c.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!g) throw new Error('webgl2');
    this.c = c; this.q = 1;
    const fait = (vs, fs) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); g.attachShader(p, o); } g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); const u = {}, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const x = g.getActiveUniform(p, i).name; u[x.replace('[0]', '')] = g.getUniformLocation(p, x); } return { p, u }; };
    this.pr = { fond: fait(VERT, FOND), texte: fait(VPLAN, TEXTE), bas: fait(VERT, BAS), monte: fait(VERT, MONTE), fin: fait(VERT, FINAL), plan: fait(VPLAN, PLAN), led: fait(VPLAN, LED) };
    const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    g.pixelStorei(g.UNPACK_ALIGNMENT, 1); this.vide = this.texture(); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([10, 12, 30, 255])); this.vide.w = this.vide.h = 1;
    this.toiles = [];
    const r = new Uint8Array(65536); let x = 7; for (let i = 0; i < 65536; i++) { x = (x * 1103515245 + 12345) & 0x7fffffff; r[i] = x >> 16; }
    this.bruit = this.texture(); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.REPEAT); g.texImage2D(g.TEXTURE_2D, 0, g.R8, 256, 256, 0, g.RED, g.UNSIGNED_BYTE, r);
  }
  texture(mip) { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); t.mip = mip; return t; }
  poser(t, i) { const g = this.g; g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, i instanceof HTMLCanvasElement); if (t.w == i.width && t.h == i.height) g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, i); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, i); t.w = i.width; t.h = i.height; if (t.mip) g.generateMipmap(g.TEXTURE_2D); return t; }
  oublier(t) { this.g.deleteTexture(t); }
  cible(w, h) { const g = this.g, t = this.texture(); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return { t, f, w, h }; }
  taille(w, h, d) { const g = this.g, W = Math.round(w * d * this.q), H = Math.round(h * d * this.q); this.w = w; this.h = h; if (this.c.width == W && this.c.height == H && this.net) return; this.c.width = W; this.c.height = H; for (const x of [this.net, ...this.toiles]) if (x) { g.deleteTexture(x.t); g.deleteFramebuffer(x.f); } this.net = this.cible(W, H); this.toiles = []; let [a, b] = [W, H]; for (let i = 0; i < 5; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.toiles.push(this.cible(a, b)); } }
  use(n, u) { const g = this.g, p = this.pr[n]; g.useProgram(p.p); let k = 0; for (const x in u) { const l = p.u[x], v = u[x]; if (l == null) continue; if (v instanceof WebGLTexture) { g.activeTexture(g.TEXTURE0 + k); g.bindTexture(g.TEXTURE_2D, v); g.uniform1i(l, k++); } else if (typeof v == 'number') g.uniform1f(l, v); else if (v.v3) g.uniform3fv(l, v.v3); else if (v.v4) g.uniform4fv(l, v.v4); else if (v.length == 2) g.uniform2f(l, v[0], v[1]); else if (v.length == 3) g.uniform3f(l, ...v); else if (v.length == 4) g.uniform4f(l, ...v); } g.activeTexture(g.TEXTURE0); }
  trait(f) { const g = this.g; g.bindFramebuffer(g.FRAMEBUFFER, f ? f.f : null); g.viewport(0, 0, f ? f.w : this.c.width, f ? f.h : this.c.height); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
  /// Quatre coins d'un rectangle tourné dans l'espace, vus avec un peu de perspective.
  coins(o) { const P = 1500, r = Math.PI / 180, [sx, cx, sy, cy, sz, cz] = [o.rx, o.ry, o.rz].flatMap(a => [Math.sin((a || 0) * r), Math.cos((a || 0) * r)]), out = new Float32Array(16), e = o.e || 1; o.pts = []; [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([a, b], i) => { let x = a * (o.pw || o.w) / 2 * e + (o.px || 0) * e, y = b * (o.ph || o.h) / 2 * e + (o.py || 0) * e, z = 0; [x, y] = [x * cz - y * sz, x * sz + y * cz]; [y, z] = [y * cx - z * sx, y * sx + z * cx]; [x, z] = [x * cy + z * sy, -x * sy + z * cy]; z += o.z || 0; const w = (P - z) / P, X = o.x - this.w / 2, Y = o.y - this.h / 2; out.set([(x + X * w) / (this.w / 2), -(y + Y * w) / (this.h / 2), 0, w], i * 4); o.pts.push([x / w + o.x, y / w + o.y]); }); return { v4: out }; }
  image(s) {
    const g = this.g, { net, toiles } = this; g.disable(g.BLEND);
    this.use('fond', { br: this.bruit, a: s.a, b: s.b, ra: [s.a.w, s.a.h], rb: [s.b.w, s.b.h], taille: [this.w, this.h], t: s.t, mix_: s.mix, haut: s.haut, onde: { v4: s.onde } }); this.trait(net);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    for (const x of s.textes) { this.use('texte', { a: x.t, op: x.op, uv: [0, 0, 1, 1], c: this.coins(x) }); this.trait(net); }
    g.disable(g.BLEND);
    let p = net; for (const x of toiles) { this.use('bas', { a: p.t, px: [.5 / x.w, .5 / x.h] }); this.trait(x); p = x; }
    for (let i = toiles.length - 2; i >= 1; i--) { this.use('monte', { a: toiles[i + 1].t, px: [1 / toiles[i + 1].w, 1 / toiles[i + 1].h] }); this.trait(toiles[i]); }
    const flou = toiles[1].t;
    this.use('fin', { a: net.t, f: flou, taille: [this.w, this.h], voile: s.voile, sombre: s.sombre, t: s.t, led: 0, disp: s.disp, force: s.force, goutte: s.goutte, vit: s.vit, pal: { v3: s.pal } }); 
    this.trait(null);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    for (const o of s.plans) { const c = this.coins(o); if (o.op < .004) continue; this.use('plan', { a: o.a, b: o.b || o.a, c3: o.b3 || o.b || o.a, mel3: o.b3 ? o.mel3 : 0, net: net.t, flou, ecran: [this.c.width, this.c.height], op: o.op, mel: o.b ? o.mel || 0 : 0, verre: o.verre ? 1 : 0, flouk: Math.min(1, s.flou * (o.flou || 1)), force: s.force * (this.c.width / this.w), disp: s.disp, plein: o.plein ? 1 : 0, gl: o.gl ?? -1, hb: o.band?.[0] || 0, ba: o.band?.[1] || 1, lod: o.lod || 3.2, rond: o.rond || 0, bas: o.bas || 0, dim: [o.w, o.h], c }); this.trait(null);
      if (o.led) { const L = o.led, k = o.w / 880, M = 44; this.use('led', { a: o.a, b: o.b || o.a, op: o.op, mel: o.b ? o.mel : 0, t: s.led_t, rond: Math.min(L.rond, L.h / 2), n: L.pal.length / 3, clair: L.clair ? .8 : 1, dim: [880 + 2 * M, 160 + 2 * M], bar: [L.l, L.h / 2], moi: [880, 153 - L.h / 2 - 80], pal: { v3: L.pal }, c: this.coins({ ...o, w: (880 + 2 * M) * k, h: (160 + 2 * M) * k }) }); this.trait(null); }
      for (const x of o.pieces || []) { const k = o.w / 880; this.use('texte', { a: x.t, op: o.op * x.op, uv: x.uv, c: this.coins({ ...o, px: (x.x - 440) * k, py: (x.y - 80) * k, pw: x.w * k, ph: x.h * k }) }); this.trait(null); } }
    if (s.led > .005) { g.blendFunc(g.ONE, g.ONE); g.enable(g.SCISSOR_TEST); this.use('fin', { a: this.vide0 ||= this.noir(), f: this.vide0, taille: [this.w, this.h], voile: 0, sombre: 0, t: s.t, led: s.led, disp: 0, force: 0, goutte: [0, 0, 0, 0], vit: [0, 0], pal: { v3: s.pal } }); const W = this.c.width, H = this.c.height, e = Math.ceil(130 * W / this.w); for (const r of [[0, 0, W, e], [0, H - e, W, e], [0, e, e, H - 2 * e], [W - e, e, e, H - 2 * e]]) { g.scissor(...r); this.trait(null); } g.disable(g.SCISSOR_TEST); }
  }
  noir() { const g = this.g, t = this.texture(); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); return t; }
}
/// Les images du logiciel sont reçues et préparées à côté, sans jamais arrêter l'animation.
const aide = new Worker('aide.js'), attente = new Map(); let num = 0;
aide.onmessage = e => { attente.get(e.data.n)?.(e.data.l); attente.delete(e.data.n); };
const demander = u => new Promise(r => { attente.set(++num, r); aide.postMessage({ n: num, u: new URL(u, location.href).href }); });
/// Une suite d'images. Les fichiers restent compressés ; seules celles d'alentour sont dépliées.
export class Suite {
  constructor(m, nom, n, parts = 1, mip = true) { this.m = m; this.parts = parts; this.nom = nom; this.n = n; this.f = []; this.d = new Map(); this.cours = new Set(); this.ta = m.texture(mip); this.tb = m.texture(mip); this.ka = this.kb = -1; this.max = 24; }
  /// En plusieurs morceaux entrelacés : dès le premier, le mouvement est là, un peu moins fin.
  charger() { return this.lance ||= (async () => { for (let j = 0; j < this.parts; j++) (await demander(`i/p/${this.nom}-${j}.json`)).forEach((x, i) => this.f[j + i * this.parts] = x); })(); }
  seule(u) { return this.lance ||= fetch(u).then(r => r.blob()).then(b => { this.f[0] = b; }).catch(() => { }); }
  deplier(k) { if (!this.f[k] || this.d.has(k) || this.cours.has(k) || this.cours.size > 4) return; this.cours.add(k); createImageBitmap(this.f[k], { premultiplyAlpha: 'premultiply' }).then(b => { this.d.set(k, b); this.max = Math.max(8, Math.min(30, 7e7 / (b.width * b.height * 4) | 0)); while (this.d.size > this.max) { let o = -1; for (const x of this.d.keys()) if (o < 0 || Math.abs(x - this.la) > Math.abs(o - this.la)) o = x; this.d.get(o).close(); this.d.delete(o); } }).catch(() => { }).finally(() => this.cours.delete(k)); }
  /// La plus proche image prête ; ses voisines se préparent, dans le sens où l'on va.
  voir(k) { this.charger(); const sens = k >= (this.la ?? k) ? 1 : -1; this.la = k; if (!this.f[k]) { let o = -1; for (const x in this.f) if (o < 0 || Math.abs(x - k) < Math.abs(o - k)) o = +x; if (o >= 0) k = o; } this.deplier(k); for (const i of [1, 2, 3, -1, 4]) this.deplier(k + i * sens); if (this.d.has(k)) return k; let o = -1; for (const x of this.d.keys()) if (o < 0 || Math.abs(x - k) < Math.abs(o - k)) o = x; return o; }
  prendre(k) { const v = this.voir(Math.max(0, Math.min(this.n - 1, Math.round(k)))); if (v >= 0 && v != this.ka) { this.m.poser(this.ta, this.d.get(v)); this.ka = v; } return this.ka < 0 ? null : this.ta; }
  /// Les deux images qui entourent une position, et le dosage entre elles.
  paire(k) { k = Math.max(0, Math.min(this.n - 1.001, k)); const a = Math.floor(k); let u = this.voir(a), v = this.d.has(a + 1) ? a + 1 : u; if (u < 0) return null; if (u == this.kb || v == this.ka && v != u) { [this.ta, this.tb] = [this.tb, this.ta]; [this.ka, this.kb] = [this.kb, this.ka]; } if (u != this.ka) { this.m.poser(this.ta, this.d.get(u)); this.ka = u; } if (v != u && v != this.kb) { this.m.poser(this.tb, this.d.get(v)); this.kb = v; } return [this.ta, v == u ? null : this.tb, v == u ? 0 : Math.max(0, Math.min(1, (k - a - .2) / .6))]; }
}
