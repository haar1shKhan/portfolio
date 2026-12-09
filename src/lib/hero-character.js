/* eslint-disable */
/**
 * HeroCharacter — live, transparent, interactive hero image (WebGL, no dependencies).
 *
 *  - idle: breathing, shoulder lift, tiny head turn/nod, hair sway
 *  - blink: every few seconds (random interval, sometimes a double blink)
 *  - hover: head turns toward the cursor and shoulders counter-shift, faster and livelier;
 *           hair rides on the head (never distorted). The eye does NOT follow the mouse.
 *
 * Usage:
 *   import { HeroCharacter } from './hero-character.js';
 *   const hero = new HeroCharacter(document.querySelector('#hero-art'), {
 *     src: '/hero-section.webp',          // the transparent PNG/WebP (1536x1002)
 *     interactTarget: document.querySelector('.hero'),  // optional: area that listens to the mouse
 *   });
 *   // hero.destroy() when unmounting
 */

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main(){
  vUv = vec2(aPos.x*0.5+0.5, 0.5-aPos.y*0.5);
  gl_Position = vec4(aPos,0.,1.);
}`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2  uSize;     // source size in px
uniform float uTime;
uniform float uActive;   // 0..1 hover amount (eased)
uniform vec2  uLook;     // -1..1 cursor relative to head (eased)
uniform float uBlink;    // 0 open .. 1 closed

const float TAU = 6.2831853;
float sm(float a,float b,float x){ float t=clamp((x-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }

void main(){
  vec2 p = vUv*uSize;
  float ox=p.x, oy=p.y, t=uTime;
  vec2 d = vec2(0.);

  // ---- head: rigid (jaw + beard move WITH the skull), pivots at the base of the neck.
  //      influence fades out slowly down the neck so it bends instead of shearing.
  float wh = 1.-sm(600.,780.,oy);
  float th = radians(0.7)*sin(TAU*t/6.) + radians(1.7)*uLook.x*uActive;
  vec2 r = p-vec2(785.,760.);
  d.x += wh*((cos(th)-1.)*r.x - sin(th)*r.y);
  d.y += wh*(sin(th)*r.x + (cos(th)-1.)*r.y);
  d.y += wh*(1.6*sin(TAU*t/3.+.6) + 2.5*uLook.y*uActive);   // tiny nod (breath + cursor)

  // ---- torso / shoulders: breathing lift (left & right slightly out of phase),
  //      outward expansion, slow weight shift, tilt toward the cursor
  float wb = sm(630.,820.,oy)*clamp((1000.-oy)/420.,0.,1.);
  float side = clamp((ox-800.)/450.,-1.,1.);                 // -1 left shoulder .. +1 right
  float brL = sin(TAU*t/3.),  brR = sin(TAU*t/3.-.45);
  float br  = mix(brL, brR, side*.5+.5);
  float ws  = sm(620.,760.,oy)*(1.-sm(860.,1000.,oy))*abs(side);   // shoulder caps lift more
  d.y += -wb*3.2*br - ws*3.0*br;
  d.x += wb*(ox-800.)*.0030*br + wb*1.6*sin(TAU*t/6.+.8)       // expand + slow sway
        - wb*3.*uLook.x*uActive;
  d.y += wb*(ox-800.)*.0035*uLook.x*uActive;                  // shoulder line tilts toward cursor

  // ---- hair: idle sway only (it rides on the head; the mouse never bends it)
  float wr = pow(clamp((340.-oy)/260.,0.,1.),1.4);
  d.x += wr*5.*sin(TAU*t/3.-oy/55.+ox/110.);
  d.y += wr*2.*sin(TAU*t/6.+ox/90.);

  // ---- blink: the eye squashes onto the lower lid (source-space eye, so it follows the head)
  vec2 ps = p-d;
  vec4 c;
  if(uBlink>0.001){
    const float A = 0.2094;                      // eye axis tilt (12deg)
    vec2 ax = vec2(cos(A),sin(A)), pe = vec2(-sin(A),cos(A));
    vec2 E  = vec2(678.,309.);
    vec2 rel = ps-E;
    float lx = dot(rel,ax)/34., ly = dot(rel,pe)/19.;
    float w1 = 1.-smoothstep(.78,1.,length(vec2(lx,ly)));          // eye inside the lens
    // outer corner (lashes beyond the glasses rim): same lid, same squash
    float w2 = 1.-smoothstep(.78,1.,length(vec2((lx-1.75)/.62,ly/1.2)));
    float w  = max(w1,w2);
    float edge = min(-1.+2.*uBlink,.84) + .14*(1.-lx*lx)*uBlink;    // lid edge, bows down in the middle
    float lyS = max((ly-edge)/max(1.-edge,.05)*2.-1.,-1.);                  // squash the eye into what is left
    float lyU = mix(ly,lyS,w);
    c = texture2D(uTex,(E+ax*(lx*34.)+pe*(lyU*19.))/uSize);
    vec3 skin = vec3(.961,.941,.910);
    float lid = w*(1.-smoothstep(edge-.06,edge+.02,ly))*smoothstep(.0,.08,uBlink);
    c = mix(c, vec4(skin,1.), lid);
    // closed-eye lash line: thin, tapered, only appears as the lid nears the bottom
    float lnY = .5+.3*(1.-lx*lx);                         // lash line bows down in the middle
    float ln = w1*(1.-smoothstep(.06,.14,abs(ly-lnY)))*(1.-smoothstep(.55,1.,abs(lx)))*smoothstep(.55,1.,uBlink);
    c.rgb = mix(c.rgb, vec3(.14,.10,.12), ln*.9);
  } else {
    c = texture2D(uTex, ps/uSize);
  }
  gl_FragColor = c;                    // premultiplied alpha
}`;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export class HeroCharacter {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.opts = Object.assign({ src: '', interactTarget: canvas.parentElement || canvas, maxDpr: 2 }, opts);
    this.t0 = performance.now(); this.anim = 0;
    this.last = this.t0;
    this.running = false;
    this.visible = true;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // interaction state
    this.active = 0; this.activeTarget = 0;
    this.mouse = { x: 760, y: 350 };         // source px
    this.mouseVel = { x: 0, y: 0 };
    this.look = { x: 0, y: 0 }; this.lookTarget = { x: 0, y: 0 };
    this.wind = { x: 0, y: 0 }; this.windV = { x: 0, y: 0 };
    this.push = 0;
    this.blink = 0; this.blinkQueue = []; this.nextBlinkAt = 1.8;
    this.forceBlink = null;                   // debug hook

    this._onMove = this._onMove.bind(this);
    this._onLeave = this._onLeave.bind(this);
    this._loop = this._loop.bind(this);
    this._resize = this._resize.bind(this);

    this._init().catch((e) => console.error('HeroCharacter:', e));
  }

  async _init() {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = this.opts.src;
    await img.decode();
    if (this.destroyed) return;
    this.size = [img.naturalWidth, img.naturalHeight];

    const gl = this.canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) { this.opts.onFail?.(); return; }
    this.gl = gl;

    const sh = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    this.prog = prog;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    this.u = {};
    ['uTex', 'uSize', 'uTime', 'uActive', 'uLook', 'uBlink']
      .forEach((n) => (this.u[n] = gl.getUniformLocation(prog, n)));
    gl.uniform1i(this.u.uTex, 0);
    gl.uniform2f(this.u.uSize, this.size[0], this.size[1]);
    gl.clearColor(0, 0, 0, 0);

    this.canvas.style.aspectRatio = `${this.size[0]} / ${this.size[1]}`;
    this.canvas.style.width ||= '100%';
    this.canvas.style.height = 'auto';
    this.canvas.style.display = 'block';

    this._resize();
    this.ro = new ResizeObserver(this._resize); this.ro.observe(this.canvas);

    if (!this.reduced) {
      const tg = this.opts.interactTarget;
      tg.addEventListener('pointermove', this._onMove);
      tg.addEventListener('pointerleave', this._onLeave);
      tg.addEventListener('pointercancel', this._onLeave);
    }
    this.io = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible && !this.running) this._start();
    });
    this.io.observe(this.canvas);
    this._draw(0);
    this.opts.onReady?.();
    this._start();
  }

  _resize() {
    const dpr = Math.min(devicePixelRatio || 1, this.opts.maxDpr);
    const w = Math.min(Math.round(this.canvas.clientWidth * dpr), Math.round(this.size[0] * 1.5)) || this.size[0];
    const h = Math.round((w * this.size[1]) / this.size[0]);
    if (this.canvas.width !== w) { this.canvas.width = w; this.canvas.height = h; }
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    if (!this.running) this._draw(0);
  }

  _toSource(e) {
    const r = this.canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * this.size[0], y: ((e.clientY - r.top) / r.height) * this.size[1] };
  }

  _onMove(e) {
    const p = this._toSource(e);
    const now = performance.now();
    const dt = Math.max((now - (this._lastMoveT || now - 16)) / 1000, 0.001);
    this._lastMoveT = now;
    if (this.activeTarget === 0) { this.mouse = p; }       // enter: no velocity spike
    else {
      const vx = (p.x - this.mouse.x) / dt, vy = (p.y - this.mouse.y) / dt;
      this.mouseVel.x += (vx - this.mouseVel.x) * 0.35;
      this.mouseVel.y += (vy - this.mouseVel.y) * 0.35;
    }
    this.mouse = p;
    this.activeTarget = 1;
    this.lookTarget.x = clamp((p.x - 760) / 500, -1, 1);
    this.lookTarget.y = clamp((p.y - 350) / 400, -1, 1);
  }

  _onLeave() {
    this.activeTarget = 0;
    this.lookTarget.x = 0; this.lookTarget.y = 0;
  }

  _scheduleBlink(now) {
    const dur = 0.3;
    this.blinkQueue.push(now);
    if (Math.random() < 0.18) this.blinkQueue.push(now + dur + 0.05);   // occasional double blink
    this.nextBlinkAt = now + 2.6 + Math.random() * 3.2;                 // every ~3-6 s
  }

  _blinkValue(now) {
    if (this.forceBlink !== null) return this.forceBlink;
    if (this.reduced) return 0;
    if (now >= this.nextBlinkAt && this.blinkQueue.length === 0) this._scheduleBlink(now);
    let v = 0;
    for (const s of this.blinkQueue) {
      const x = now - s;
      if (x < 0) continue;
      const sm = (t) => t * t * (3 - 2 * t);
      if (x < 0.08) v = Math.max(v, sm(x / 0.08));                  // lid drops fast
      else if (x < 0.11) v = 1;                                      // brief hold
      else if (x < 0.29) v = Math.max(v, 1 - sm((x - 0.11) / 0.18)); // rises slower
    }
    this.blinkQueue = this.blinkQueue.filter((s) => now - s < 0.4);
    const e = v;
    return e;
  }

  _step(dt, now) {
    const k = (rate) => 1 - Math.exp(-dt * rate);
    this.active += (this.activeTarget - this.active) * k(10);
    this.look.x += (this.lookTarget.x - this.look.x) * k(10);
    this.look.y += (this.lookTarget.y - this.look.y) * k(10);
    this.anim += dt * (1 + 0.6 * this.active);       // idle motion runs ~1.6x faster while hovering
  }

  _draw(now) {
    const gl = this.gl, u = this.u;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.uTime, this.anim);
    gl.uniform1f(u.uActive, this.active);
    gl.uniform2f(u.uLook, this.look.x, this.look.y);
    gl.uniform1f(u.uBlink, this._blinkValue(now));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  _start() { if (this.running) return; this.running = true; this.last = performance.now(); requestAnimationFrame(this._loop); }

  _loop(ts) {
    if (!this.visible || document.hidden) { this.running = false; return; }
    const dt = Math.min((ts - this.last) / 1000, 0.05);
    this.last = ts;
    const now = (ts - this.t0) / 1000;
    if (this.reduced) this._draw(0);
    else { this._step(dt, now); this._draw(now); }
    requestAnimationFrame(this._loop);
  }

  destroy() {
    this.destroyed = true;
    this.running = false; this.visible = false;
    this.ro?.disconnect(); this.io?.disconnect();
    const tg = this.opts.interactTarget;
    tg.removeEventListener('pointermove', this._onMove);
    tg.removeEventListener('pointerleave', this._onLeave);
    tg.removeEventListener('pointercancel', this._onLeave);
    this.gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
