/* Görünüm: duvar kiri, ıslak zemin yansımaları, parıltı, köşe karartması ve sinema rengi. Ağır kısımlar yalnız orta ve yüksek kalitede çalışır */
import * as THREE from 'three';

const NL = 6; // yerde yansıyan en yakın ışık sayısı
const siyah = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); siyah.needsUpdate = true;
/* döşenebilir gürültü: R iri leke, G orta, B ince, A dikey akıntı */
function gurultu() {
  const n = 256, D = new Uint8Array(n * n * 4); let s = 77; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  const oct = (a, b) => { const T = Array.from({ length: a * b }, r); return (x, y) => { const X = x * a / n, Y = y * b / n, i = Math.floor(X), j = Math.floor(Y), h = (t) => t * t * (3 - 2 * t), u = h(X - i), v = h(Y - j), q = (p, o) => T[(o % b) * a + p % a]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; }; };
  const F = [[4, 4], [8, 8], [16, 16], [32, 32], [64, 64], [128, 128]].map((q) => oct(...q)), S = [[12, 3], [24, 4], [48, 5]].map((q) => oct(...q));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = F.map((f) => f(x, y)), o = (y * n + x) * 4, k = (a) => Math.max(0, Math.min(255, ((a - .5) * 1.5 + .5) * 255)); D[o] = k(v[0] * .5 + v[1] * .3 + v[2] * .2); D[o + 1] = k(v[2] * .5 + v[3] * .3 + v[4] * .2); D[o + 2] = k(v[4] * .6 + v[5] * .4); D[o + 3] = k(S[0](x, y) * .45 + S[1](x, y) * .35 + S[2](x, y) * .2); }
  const t = new THREE.DataTexture(D, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
export const GU = {
  nT: { value: null }, tR: { value: siyah }, mR: { value: new THREE.Matrix4() }, su: { value: 0 }, par: { value: 0 }, ayna: { value: 0 },
  LP: { value: Array.from({ length: NL }, () => new THREE.Vector4(0, 3, 0, .3)) }, LC: { value: Array.from({ length: NL }, () => new THREE.Vector3()) },
};
const bas = (h, k) => { GU.nT.value || (GU.nT.value = gurultu()); for (const n of k) h.uniforms['g_' + n] = GU[n]; h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGw; varying vec3 vGn;').replace('#include <project_vertex>', '#include <project_vertex>\nvGw = (modelMatrix * vec4(transformed, 1.)).xyz; vGn = mat3(modelMatrix) * objectNormal;'); };
/* duvar: iri lekeler, yukarıdan süzülen akıntılar, tek düze renkleri kıran ton farkı. g: kir gücü */
export function kirli(m, g = .5, sol = 0, pur = .5) {
  m.onBeforeCompile = (h) => { bas(h, ['nT']); h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGw; varying vec3 vGn; uniform sampler2D g_nT; float gRo;').replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + gRo, .06, 1.);`).replace('#include <color_fragment>', `#include <color_fragment>${sol ? `
 diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .5, .2))), diffuseColor.rgb, ${(1 - sol).toFixed(2)}) * vec3(1.08, 1.1, 1.04);` : ''}
    { vec3 a = abs(vGn); vec2 q = a.y > .7 ? vGw.xz : a.x > a.z ? vGw.zy : vGw.xy; vec4 n = texture2D(g_nT, q * .083), k = texture2D(g_nT, q * vec2(.21, .055) + .3); float ak = a.y > .7 ? 0. : smoothstep(.52, .86, k.a) * .6; float le = smoothstep(.5, .92, n.r * .65 + n.g * .35) * .75 + (n.b - .5) * .22; diffuseColor.rgb *= mix(vec3(1.), vec3(.50, .43, .36), clamp((le + ak) * ${g.toFixed(2)}, 0., 1.)) * (.93 + .14 * n.g);
      /* pürüz: el değen yerler parlak, kirli yerler mat; dokunun koyu derzleri de mat kalır */
      gRo = ((n.b - .5) * .9 + (k.g - .5) * .7 + (le + ak) * .3 - .1) * ${pur.toFixed(2)};
      #ifdef USE_MAP
      gRo += (.42 - dot(sampledDiffuseColor.rgb, vec3(.3, .55, .15))) * ${(pur * .5).toFixed(2)};
      #endif
    }`); };
  m.customProgramCacheKey = () => 'kir' + pur + '_' + g + '_' + sol; return m;
}
/* zemin: su birikintileri gökyüzünü ve tabelaları yansıtır. Kiriş hesabı her kalitede, gerçek ayna yalnız yüksek kalitede. ic: iç mekân (birikinti yok, cilalı parlar) */
export function islak(m, g = 1, ic = 0) {
  m.onBeforeCompile = (h) => { bas(h, ['nT', 'tR', 'mR', 'su', 'par', 'ayna', 'LP', 'LC']);
    h.fragmentShader = h.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vGw; varying vec3 vGn; uniform sampler2D g_nT, g_tR; uniform mat4 g_mR; uniform float g_su, g_par, g_ayna; uniform vec4 g_LP[${NL}]; uniform vec3 g_LC[${NL}]; float gSu; vec4 gN;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      gN = texture2D(g_nT, vGw.xz * .061); { vec4 k = texture2D(g_nT, vGw.xz * .37); float b = gN.r * .7 + k.r * .3; ${ic ? 'gSu = .35;' : 'gSu = smoothstep(.66 - .34 * g_su, .82 - .3 * g_su, b) * smoothstep(0., .12, g_su) * step(.6, vGn.y);'} diffuseColor.rgb *= (.80 + .34 * k.g) * mix(vec3(1.), vec3(.66, .61, .55), smoothstep(.45, .85, gN.g) * ${ic ? '.35' : '.6'}); ${ic ? '' : 'diffuseColor.rgb *= mix(1., .5, gSu) * mix(1., .72, g_su);'} }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n{ vec4 k = texture2D(g_nT, vGw.xz * .37); roughnessFactor = clamp(roughnessFactor + (k.b - .5) * .5 + (gN.g - .55) * .55, .12, 1.); }\nroughnessFactor = mix(roughnessFactor, ${ic ? 'roughnessFactor' : '.07'}, gSu);`)
      .replace('#include <normal_fragment_maps>', `vec3 gDuz = normal;\n#include <normal_fragment_maps>\nnormal = normalize(mix(normal, gDuz, gSu * .9));`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
      if (g_par > .01 && vGn.y > .6) { vec3 vd = normalize(cameraPosition - vGw); float fr = .05 + .95 * pow(1. - max(vd.y, 0.), 3.6), pz = mix(1., .16, gSu); vec2 nb = (texture2D(g_nT, vGw.xz * .9).gb - .5) * pz + (texture2D(g_nT, vGw.xz * .23).rg - .5) * pz * .5; vec3 a = vec3(0.);
        if (g_ayna > .5) { vec4 q = g_mR * vec4(vGw, 1.); vec2 uv = q.xy / q.w * .5 + .5 + nb * .045; float lo = mix(3.4, .5, gSu); for (int i = -1; i <= 1; i++) a += textureLod(g_tR, uv + vec2(0., float(i) * .014 * (1.4 - gSu)), lo).rgb * .333; a = min(a, vec3(6.)); }
        else { vec2 e = vGw.xz + nb * .5 - cameraPosition.xz; float ch = cameraPosition.y - vGw.y; for (int i = 0; i < ${NL}; i++) { vec2 L = g_LP[i].xz - cameraPosition.xz; float d = length(L) + .01; L /= d; float al = dot(e, L), la = abs(L.x * e.y - L.y * e.x), cr = d * ch / (ch + g_LP[i].y - vGw.y + .01); if (al < .1) continue; float w = g_LP[i].w * al / d + .05 + .03 * al * pz, y = log(al / cr) * mix(1.5, 3.6, gSu); a += g_LC[i] * exp(-pow(max(0., la - w * .7) / w, 2.) * 2.2 - y * y); } a *= .55; }
        gl_FragColor.rgb += a * fr * mix(${ic ? '.35' : '.22 + .3 * g_su'}, 1., gSu) * g_par * ${g.toFixed(2)}; }`); };
  m.customProgramCacheKey = () => 'isl' + g + ic; return m;
}

/* ---------- yerde yansıyacak ışıklar: kameranın önündeki en parlak altı kaynak ---------- */
const kay = [], _d = new THREE.Vector3(); let sT = 0;
export const kaynak = (x, y, z, c, w = .3, k = 1, o = null) => { const q = { p: new THREE.Vector3(x, y, z), c: new THREE.Color(c), w, k, a: 0, o }; kay.push(q); return q; };
export const iki = []; // renkli nokta ışıklar (orta ve yüksek kalite)
export function kaynakUp(dt, cam, on) {
  sT -= dt; cam.getWorldDirection(_d); if (sT <= 0) { sT = .25; for (const q of kay) { const x = q.p.x - cam.position.x, z = q.p.z - cam.position.z, d = Math.hypot(x, z) + .1; q.s = d > 34 || q.o && !q.o() ? 0 : q.k * (.35 + Math.max(0, (x * _d.x + z * _d.z) / d)) / (d + 3); } kay.sort((a, b) => b.s - a.s); }
  for (let i = 0; i < kay.length; i++) { const q = kay[i]; q.a += ((i < NL && q.s > 0 ? 1 : 0) - q.a) * Math.min(1, dt * 5); } const L = kay.slice(0, NL);
  if (iki.length) for (const l of iki) { const ist = kay.filter((q) => q.k > .9 && q.k < 1.3 && q.s > 0).slice(0, 2), u = l.userData; if (!u.q || !ist.includes(u.q)) { u.a = Math.max(0, (u.a || 0) - dt * 2.5); if (!u.a) { u.q = ist.find((q) => !iki.some((m) => m.userData.q === q)) || null; if (u.q) { l.position.copy(u.q.p); l.position.y -= .5; l.color.copy(u.q.c); } } } else u.a = Math.min(1, (u.a || 0) + dt * 2.5); l.intensity = on * 7 * (u.a || 0); }
  L.forEach((q, i) => { GU.LP.value[i].set(q.p.x, q.p.y, q.p.z, q.w); GU.LC.value[i].set(q.c.r, q.c.g, q.c.b).multiplyScalar(q.a * q.k * on * 1.5); });
}

/* ---------- ışık huzmesi: lambadan inen, kenarı eriyen ışık konisi. Havayı taramaz, koni yüzünde tek adımda hesaplanır ---------- */
const HU = { a: { value: 0 }, t: { value: 0 }, nT: GU.nT }; let hM = null, hG = null; const _o = new THREE.Object3D(), _y = new THREE.Vector3(0, -1, 0);
export function huzme(L) { // L: [{ p: tepe, d: yön, h: boy, r: taban yarıçapı, k: güç }]
  GU.nT.value || (GU.nT.value = gurultu());
  if (!hM) { hG = new THREE.ConeGeometry(1, 1, 28, 1, true).translate(0, -.5, 0); hM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: HU,
    vertexShader: `attribute float guc; varying vec3 w; varying vec3 T; varying vec3 A; varying vec3 q; void main() { mat4 M = modelMatrix * instanceMatrix; vec4 p = M * vec4(position, 1.); w = p.xyz; T = M[3].xyz; A = -M[1].xyz; q = vec3(length(M[0].xyz), length(M[1].xyz), guc); gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `uniform float a, t; uniform sampler2D nT; varying vec3 w; varying vec3 T; varying vec3 A; varying vec3 q; void main() { vec3 e = normalize(A), v = normalize(w - cameraPosition), c = cross(v, e); float s = clamp(dot(w - T, e) / q.y, 0., 1.), d = abs(dot(c, T - cameraPosition)) / max(length(c), .08), f = clamp(1. - d / (q.x * s + .02), 0., 1.);
      float n = texture2D(nT, vec2(w.x + w.z, w.y) * .06 + vec2(t * .012, t * .005)).g; float g = f * f * (3. - 2. * f) * pow(1. - s, 1.25) * (.7 + .6 * n) * mix(smoothstep(.4, 2., distance(w, cameraPosition)), smoothstep(2., 11., distance(w, cameraPosition)), step(3., q.y)); gl_FragColor = vec4(vec3(1., .72, .42) * g * a * q.z, 1.); }` }); }
  const m = new THREE.InstancedMesh(hG.clone(), hM, L.length), G = new Float32Array(L.length); L.forEach((l, i) => { _o.position.copy(l.p); _o.quaternion.setFromUnitVectors(_y, l.d || _y); _o.scale.set(l.r, l.h, l.r); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); G[i] = l.k || 1; });
  m.geometry.setAttribute('guc', new THREE.InstancedBufferAttribute(G, 1)); m.frustumCulled = false; m.renderOrder = 4; return m;
}
/* nem: yağmur ve sis havayı görünür kılar */
export function huzmeUp(dt, on, nem, q) { if (!hM) return; HU.t.value = (HU.t.value + dt) % 900; HU.a.value = on * (.36 + .38 * Math.min(1, nem)); hM.visible = q > 0 && on > .03; }

/* ---------- ayna: sahne zemin düzleminde ters çevrilip yarım çözünürlükte çizilir ---------- */
const mc = new THREE.PerspectiveCamera(), pl = new THREE.Plane(), v4 = new THREE.Vector4(), q4 = new THREE.Vector4(), S1 = new THREE.Matrix4().makeScale(1, -1, 1); let mt = null;
export function ayna(R, sc, cam, y) {
  const s = R.getDrawingBufferSize(new THREE.Vector2()), w = Math.max(2, s.x >> 1), h = Math.max(2, s.y >> 1); if (!mt) mt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); if (mt.width !== w || mt.height !== h) mt.setSize(w, h);
  mc.near = cam.near; mc.far = 90; mc.matrixAutoUpdate = false; mc.projectionMatrix.copy(cam.projectionMatrix); mc.matrixWorld.copy(cam.matrixWorld).premultiply(S1); mc.matrixWorld.elements[13] += 2 * y; mc.matrixWorld.multiply(S1); mc.matrixWorldInverse.copy(mc.matrixWorld).invert(); mc.matrixWorldAutoUpdate = false; mc.matrixWorld.decompose(mc.position, mc.quaternion, mc.scale);
  // eğik kesme düzlemi: yerin altında kalanlar görüntüye girmez
  GU.mR.value.multiplyMatrices(mc.projectionMatrix, mc.matrixWorldInverse); pl.set(new THREE.Vector3(0, 1, 0), -y - .02).applyMatrix4(mc.matrixWorldInverse); v4.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const P = mc.projectionMatrix.elements; q4.set((Math.sign(v4.x) + P[8]) / P[0], (Math.sign(v4.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); v4.multiplyScalar(2 / v4.dot(q4)); P[2] = v4.x; P[6] = v4.y; P[10] = v4.z + 1; P[14] = v4.w; mc.projectionMatrixInverse.copy(mc.projectionMatrix).invert();
  GU.tR.value = siyah; const o = R.getRenderTarget(), a = R.autoClear, p = GU.par.value; GU.par.value = 0; R.autoClear = true; R.setRenderTarget(mt); R.render(sc, mc); R.setRenderTarget(o); R.autoClear = a; GU.par.value = p; GU.tR.value = mt.texture; GU.ayna.value = 1;
}
export const aynaKapat = () => { GU.ayna.value = 0; GU.tR.value = siyah; };

/* ---------- son işlem: parıltı, temas karartması, köşe karartması, tane ---------- */
export class Son {
  constructor(R) { this.R = R; this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.c = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.s = new THREE.Scene(); this.s.add(this.q); this.w = this.h = 0; this.sz = new THREE.Vector2();
    const M = (f, u, tm) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: !!tm, uniforms: u, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;' + f });
    this.mE = M('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i&1),float(i>>1))*2.-1.;c+=min(texture2D(t,u+o*p).rgb,vec3(8.));}c*=.25;float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.85,1.9,m),1.);}', { t: { value: null }, p: { value: new THREE.Vector2() } });
    this.mB = M('uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}', { t: { value: null }, d: { value: new THREE.Vector2() } });
    this.mO = M(`uniform sampler2D t;uniform vec2 p,nf,k;float Z(vec2 q){float z=texture2D(t,q).r;return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}
      vec3 P(vec2 q){q=(floor(q/p)+.5)*p;float z=Z(q);return vec3((q*2.-1.)*k*z,z);}
      void main(){vec2 u=u+p*.25;vec3 c=P(u);if(c.z>40.){gl_FragColor=vec4(1.);return;}vec3 a=P(u+vec2(p.x,0.))-c,a2=c-P(u-vec2(p.x,0.)),b=P(u+vec2(0.,p.y))-c,b2=c-P(u-vec2(0.,p.y));a=abs(a.z)<abs(a2.z)?a:a2;b=abs(b.z)<abs(b2.z)?b:b2;vec3 n=normalize(cross(b,a));float h=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)*6.283,o=0.,R=.6;
      for(int i=0;i<ORN;i++){float f=(float(i)+.5)/float(ORN),g=h+float(i)*2.4;vec2 q=u+vec2(cos(g),sin(g))*f*R/(c.z*k)*.5;vec3 v=P(q)-c;float d=length(v)+.001;o+=max(0.,dot(v/d,n)-.12)*smoothstep(R*1.6,R*.2,d);}gl_FragColor=vec4(vec3(clamp(1.-o/float(ORN)*2.3,0.,1.)),1.);}`, { t: { value: null }, p: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2() }, k: { value: new THREE.Vector2() } });
    this.mF = M(`uniform sampler2D t,a,b,o,d;uniform vec2 p;uniform float ao,bl,z;void main(){vec3 c=texture2D(t,u).rgb;if(ao>.5){float s=0.,w=0.,e=texture2D(d,u).r;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
#ifdef HAFIF
if(i*i+j*j==2)continue;
#endif
vec2 q=u+vec2(float(i),float(j))*p*2.;float k=exp(-abs(texture2D(d,q).r-e)*6000.*(1.-e)*30.)+.0001;s+=texture2D(o,q).r*k;w+=k;}c*=mix(1.,s/w,.85);}c+=(texture2D(a,u).rgb*.15+texture2D(b,u).rgb*.2)*bl;gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      vec2 v=u-.5;gl_FragColor.rgb*=1.-dot(v,v)*.48;
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy+z,vec2(12.99,78.23)))*43758.5)-.5)*.02;}`, { t: { value: null }, a: { value: null }, b: { value: null }, o: { value: null }, d: { value: null }, p: { value: new THREE.Vector2() }, ao: { value: 0 }, bl: { value: 1 }, z: { value: 0 } }, 1);
  }
  boy(sm, ao) { const s = this.R.getDrawingBufferSize(this.sz), w = s.x, h = s.y; if (w === this.w && h === this.h && this.k === sm + ao * 10) return; this.at(); this.w = w; this.h = h; this.k = sm + ao * 10; const T = (a, b, o) => new THREE.WebGLRenderTarget(Math.max(1, a | 0), Math.max(1, b | 0), Object.assign({ type: THREE.HalfFloatType, depthBuffer: false }, o)); this.A = T(w, h, { samples: sm, depthBuffer: true, depthTexture: ao ? new THREE.DepthTexture(w, h, THREE.UnsignedIntType) : null }); this.b1 = [T(w / 4, h / 4), T(w / 4, h / 4)]; this.b2 = [T(w / 16, h / 16), T(w / 16, h / 16)]; const bol = ao > 1 ? 2 : 3; this.o = ao ? T(w / bol, h / bol, { type: THREE.UnsignedByteType }) : null; this.mO.defines = { ORN: ao > 1 ? 12 : 6 }; this.mF.defines = ao > 1 ? {} : { HAFIF: 1 }; this.mO.needsUpdate = this.mF.needsUpdate = true; }
  at() { for (const t of [this.A, ...(this.b1 || []), ...(this.b2 || []), this.o]) if (t) { t.depthTexture && t.depthTexture.dispose(); t.dispose(); } this.A = null; this.w = 0; }
  gec(m, t) { this.q.material = m; this.R.setRenderTarget(t); this.R.render(this.s, this.c); }
  basla(q) { this.boy(q > 1 ? 4 : 2, q > 1 ? 2 : 1); this.R.setRenderTarget(this.A); this.R.autoClear = true; this.R.clear(); }
  bitir(cam, bl = 1) { const R = this.R, s = R.shadowMap.needsUpdate, a = R.autoClear; R.shadowMap.needsUpdate = false; R.autoClear = false; const w = this.w, h = this.h, E = this.mE.uniforms, B = this.mB.uniforms, F = this.mF.uniforms, bu = (A, x, y) => { B.t.value = A[0].texture; B.d.value.set(x, 0); this.gec(this.mB, A[1]); B.t.value = A[1].texture; B.d.value.set(0, y); this.gec(this.mB, A[0]); };
    E.t.value = this.A.texture; E.p.value.set(1 / w, 1 / h); this.gec(this.mE, this.b1[0]); bu(this.b1, 4 / w, 4 / h); E.t.value = this.b1[0].texture; B.t.value = this.b1[0].texture; B.d.value.set(8 / w, 0); this.gec(this.mB, this.b2[0]); bu(this.b2, 16 / w, 16 / h); bu(this.b2, 24 / w, 24 / h);
    if (this.o) { const O = this.mO.uniforms, t = Math.tan(cam.fov * Math.PI / 360); O.t.value = this.A.depthTexture; O.p.value.set(1 / w, 1 / h); O.nf.value.set(cam.near, cam.far); O.k.value.set(t * cam.aspect, t); this.gec(this.mO, this.o); F.o.value = this.o.texture; F.d.value = this.A.depthTexture; F.p.value.set(1 / w, 1 / h); } F.ao.value = this.o ? 1 : 0;
    F.t.value = this.A.texture; F.a.value = this.b1[0].texture; F.b.value = this.b2[0].texture; F.bl.value = bl; F.z.value = Math.random() * 90; this.gec(this.mF, null); R.autoClear = a; R.shadowMap.needsUpdate = s; }
}
/* tüm kaliteler için ortak renk: ACES, hafif S eğrisi, soğuk gölge ve sıcak ışık */
export const TON = 'vec3 CustomToneMapping( vec3 color ) { color = ACESFilmicToneMapping( color ); float l = dot( color, vec3( .2126, .7152, .0722 ) ); float s = max( color.r, max( color.g, color.b ) ) - min( color.r, min( color.g, color.b ) ); color = max( mix( vec3( l ), color, 1.3 - .24 * s ), 0. ); color = mix( color, color * color * ( 3. - 2. * color ), .2 ); return saturate( color * mix( vec3( .93, .99, 1.08 ), vec3( 1.05, 1.005, .94 ), smoothstep( .02, .55, l ) ) ); }';

/* neon yazı: duvara asılan ışıklı tüp */
const nT = {}; export function neon(s, c, w = 1.6) {
  const k = s + c; if (!nT[k]) { const v = document.createElement('canvas'); v.width = 1024; v.height = 256; const x = v.getContext('2d'); x.font = '700 150px "Baloo 2",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = c; for (const [b, l, a] of [[60, 10, .5], [26, 9, .8], [0, 11, 1]]) { x.shadowColor = c; x.shadowBlur = b; x.globalAlpha = a; x.lineWidth = l; x.strokeText(s, 512, 136, 960); } x.shadowBlur = 0; x.strokeStyle = '#fff1e4'; x.lineWidth = 3.5; x.strokeText(s, 512, 136, 960); const t = new THREE.CanvasTexture(v); t.colorSpace = THREE.SRGBColorSpace; nT[k] = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.7, 1.7, 1.7) }); }
  return new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), nT[k]);
}
