/* Màn hình chào 3D của Nam Linh Educenter (three.js 0.188, giấy phép MIT).
   Nguồn của renderer/splash3d.js. Sửa file này rồi đóng gói lại:
     npm i --no-save three@0.188.0 esbuild@0.25
     npx esbuild tools/splash3d/splash3d.src.js --bundle --minify --format=iife --target=chrome100 --legal-comments=eof --outfile=renderer/splash3d.js
   NLSplash3D.play({ title, tagline, logo, duration, low }) → Promise, xong thì tự gỡ khỏi trang.
   Máy không có WebGL hoặc bật "giảm chuyển động" thì bỏ qua ngay. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const C = { ink: 0x15324e, sky: 0x2a6db5, skyLight: 0x5aa2d6, marker: 0xffcf3f, paper: 0xf1f5fa, coral: 0xe8604c, mint: 0x3cb48a };

const clamp01 = (t) => Math.min(1, Math.max(0, t));
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t) => { t = clamp01(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const easeOutBack = (t) => { t = clamp01(t); const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const phase = (t, a, b) => clamp01((t - a) / (b - a));
const MAX_WALL = 14; // giây giờ thật tối đa của cảnh chào, kể cả trên máy rất yếu

function css() {
  if (document.getElementById('nl-splash-css')) return;
  const s = document.createElement('style');
  s.id = 'nl-splash-css';
  s.textContent = `
#nl-splash{position:fixed;inset:0;z-index:20000;overflow:hidden;background:radial-gradient(120% 90% at 50% 38%,#24578f 0%,#163a63 42%,#0b1d33 100%);color:#fff;font-family:inherit;opacity:1;transition:opacity .7s cubic-bezier(.22,1,.36,1);user-select:none}
#nl-splash.is-out{opacity:0;pointer-events:none}
#nl-splash canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#nl-splash .nl-sp-text{position:absolute;left:0;right:0;bottom:11vh;text-align:center;pointer-events:none}
#nl-splash .nl-sp-title{margin:0;font-size:clamp(30px,5.2vw,60px);font-weight:800;letter-spacing:-.02em;line-height:1.1;text-shadow:0 6px 30px rgba(0,0,0,.45);opacity:0;transform:translateY(18px);filter:blur(6px);transition:opacity .9s cubic-bezier(.22,1,.36,1),transform .9s cubic-bezier(.22,1,.36,1),filter .9s cubic-bezier(.22,1,.36,1)}
#nl-splash .nl-sp-title b{color:#ffcf3f;-webkit-text-fill-color:#ffcf3f;font-weight:800}
#nl-splash .nl-sp-title{color:#6cb8f5;background:linear-gradient(180deg,#9fd6ff 0%,#5aa8ec 55%,#3d8fdc 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;text-shadow:none;filter:drop-shadow(0 6px 22px rgba(0,0,0,.45)) drop-shadow(0 0 18px rgba(90,168,236,.35))}
#nl-splash .nl-sp-tag{margin:10px 0 0;font-size:clamp(14px,1.8vw,20px);font-weight:500;color:#cfe2f5;letter-spacing:.02em;opacity:0;transform:translateY(12px);transition:opacity .9s cubic-bezier(.22,1,.36,1) .15s,transform .9s cubic-bezier(.22,1,.36,1) .15s}
#nl-splash .nl-sp-site{display:inline-block;margin-top:10px;padding:5px 14px;border:1px solid rgba(159,214,255,.45);border-radius:999px;background:rgba(255,255,255,.06);font-size:clamp(13px,1.5vw,17px);font-weight:600;letter-spacing:.03em;color:#9fd6ff;text-decoration:none;pointer-events:auto;opacity:0;transform:translateY(10px);transition:opacity .9s cubic-bezier(.22,1,.36,1) .35s,transform .9s cubic-bezier(.22,1,.36,1) .35s,background-color .15s ease}
#nl-splash .nl-sp-site:hover{background:rgba(255,255,255,.14)}
#nl-splash.show-text .nl-sp-title,#nl-splash.show-text .nl-sp-tag,#nl-splash.show-text .nl-sp-site{opacity:1;transform:none}
#nl-splash .nl-sp-bar{position:absolute;left:50%;bottom:6vh;width:min(260px,50vw);height:4px;margin-left:calc(min(260px,50vw)/-2);border-radius:99px;background:rgba(255,255,255,.16);overflow:hidden}
#nl-splash .nl-sp-bar i{position:absolute;inset:0;border-radius:inherit;background:linear-gradient(90deg,#5aa2d6,#ffcf3f);transform-origin:left center;transform:scaleX(0)}
#nl-splash .nl-sp-quote{position:absolute;left:50%;top:clamp(56px,9vh,96px);width:min(920px,calc(100vw - 32px));transform:translateX(-50%);margin:0;padding:clamp(14px,2.2vw,24px) clamp(16px,2.6vw,30px);border-left:5px solid #c8102e;border-radius:14px;background:rgba(8,22,40,.42);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 18px 50px rgba(0,0,0,.35);pointer-events:none;opacity:0;transition:opacity .6s ease}
#nl-splash.show-quote .nl-sp-quote{opacity:1}
#nl-splash .nl-sp-quote p{margin:0;text-wrap:balance;font-size:clamp(15px,2.05vw,25px);line-height:1.5;font-style:italic;font-weight:500;color:#fff;text-shadow:0 2px 12px rgba(0,0,0,.5)}
#nl-splash .nl-sp-quote .w{display:inline-block;white-space:nowrap;opacity:0;filter:blur(5px);transform:translateY(8px);transition:opacity .5s ease,filter .5s ease,transform .5s cubic-bezier(.22,1,.36,1);transition-delay:calc(var(--i)*var(--qstep,45ms))}
#nl-splash.show-quote .nl-sp-quote .w{opacity:1;filter:none;transform:none}
#nl-splash .nl-sp-quote footer{margin-top:8px;text-align:right;font-size:clamp(14px,1.6vw,19px);font-weight:700;color:#ffcf3f;opacity:0;transition:opacity .6s ease var(--qby,2.2s)}
#nl-splash.show-quote .nl-sp-quote footer{opacity:1}
#nl-splash .nl-sp-skip{position:absolute;top:calc(env(safe-area-inset-top,0px) + 16px);right:16px;bottom:auto;left:auto;width:auto;height:auto;min-width:0;min-height:0;line-height:1.2;padding:8px 16px;border:1px solid rgba(255,255,255,.35);border-radius:999px;background:rgba(255,255,255,.08);color:#fff;font:inherit;font-size:15px;font-weight:600;cursor:pointer;backdrop-filter:blur(6px);transition:background-color .15s ease,scale .15s cubic-bezier(.22,1,.36,1)}
#nl-splash .nl-sp-skip:hover{background:rgba(255,255,255,.18)}
#nl-splash .nl-sp-skip:active{scale:.96}
@media (max-width:600px){#nl-splash .nl-sp-skip{top:calc(env(safe-area-inset-top,0px) + 10px);right:12px;padding:5px 12px;font-size:13px}}`;
  document.head.append(s);
}

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
}

function isLowEnd() {
  const coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  const cores = navigator.hardwareConcurrency || 8;
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  return coarse || cores <= 4 || small;
}

/* Vật thể học tập. Mỗi hàm trả về một Group. */
function makeMaterials(low) {
  const m = {};
  m.pearl = new THREE.MeshPhysicalMaterial({ color: 0xf7fbff, roughness: 0.28, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.4, sheenColor: new THREE.Color(0x9cc8ef) });
  m.gold = new THREE.MeshStandardMaterial({ color: 0xffc44d, metalness: 1, roughness: 0.22 });
  m.sky = new THREE.MeshPhysicalMaterial({ color: C.sky, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 });
  m.skyLight = new THREE.MeshPhysicalMaterial({ color: C.skyLight, roughness: 0.3, clearcoat: 0.8 });
  m.ink = new THREE.MeshPhysicalMaterial({ color: C.ink, roughness: 0.35, clearcoat: 0.6 });
  m.marker = new THREE.MeshPhysicalMaterial({ color: C.marker, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 });
  m.coral = new THREE.MeshPhysicalMaterial({ color: C.coral, roughness: 0.25, clearcoat: 1 });
  m.mint = new THREE.MeshPhysicalMaterial({ color: C.mint, roughness: 0.3, clearcoat: 1 });
  m.paper = new THREE.MeshStandardMaterial({ color: 0xfdfcf7, roughness: 0.9 });
  m.wood = new THREE.MeshStandardMaterial({ color: 0xe9c08b, roughness: 0.7 });
  m.lead = new THREE.MeshStandardMaterial({ color: 0x2b2f36, roughness: 0.5, metalness: 0.2 });
  m.eraser = new THREE.MeshStandardMaterial({ color: 0xf29bb0, roughness: 0.8 });
  m.silver = new THREE.MeshStandardMaterial({ color: 0xd8dde4, metalness: 1, roughness: 0.25 });
  m.glow = new THREE.MeshBasicMaterial({ color: 0xbfe3ff });
  m.glass = low
    ? new THREE.MeshPhysicalMaterial({ color: 0xbfe0ff, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.55 })
    : new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, transmission: 1, thickness: 1.2, ior: 1.5, attenuationColor: new THREE.Color(0x8fc4f2), attenuationDistance: 2.2, clearcoat: 1 });
  return m;
}

function shadowAll(g) { g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; }

function atom(m, seg) {
  const g = new THREE.Group();
  const nucleus = new THREE.Group();
  [[0, 0, 0, m.coral], [0.16, 0.08, 0.05, m.sky], [-0.12, 0.1, -0.08, m.coral], [0.05, -0.15, 0.1, m.sky], [-0.06, -0.06, -0.16, m.coral]].forEach(([x, y, z, mat]) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.17, seg, seg), mat); s.position.set(x, y, z); nucleus.add(s);
  });
  g.add(nucleus);
  const electrons = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Group();
    ring.rotation.set(Math.PI / 2 + (i - 1) * 0.9, i * 1.05, 0);
    ring.add(new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.018, 12, seg * 3), m.silver));
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.075, seg, seg), m.glow);
    ring.add(e); electrons.push({ e, off: i * 2.1 });
    g.add(ring);
  }
  g.userData.tick = (t) => electrons.forEach(({ e, off }) => { const a = t * 2.4 + off; e.position.set(Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0); });
  return g;
}

function dna(m, seg) {
  const g = new THREE.Group();
  const n = 13;
  const rung = new THREE.CylinderGeometry(0.022, 0.022, 1, 8);
  const ball = new THREE.SphereGeometry(0.085, seg, seg);
  for (let i = 0; i < n; i++) {
    const y = (i - (n - 1) / 2) * 0.17;
    const a = i * 0.55;
    const p1 = new THREE.Vector3(Math.cos(a) * 0.32, y, Math.sin(a) * 0.32);
    const p2 = new THREE.Vector3(Math.cos(a + Math.PI) * 0.32, y, Math.sin(a + Math.PI) * 0.32);
    const b1 = new THREE.Mesh(ball, m.sky); b1.position.copy(p1);
    const b2 = new THREE.Mesh(ball, m.marker); b2.position.copy(p2);
    const r = new THREE.Mesh(rung, i % 2 ? m.mint : m.coral);
    r.position.copy(p1).add(p2).multiplyScalar(0.5);
    r.scale.y = p1.distanceTo(p2);
    r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
    g.add(b1, b2, r);
  }
  g.rotation.z = 0.35;
  return g;
}

function globe(m, seg) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.55, seg * 2, seg * 2), m.sky));
  const lines = new THREE.LineBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.7 });
  for (let k = -2; k <= 2; k++) {
    const r = Math.cos((k * Math.PI) / 6) * 0.565, y = Math.sin((k * Math.PI) / 6) * 0.565;
    const pts = []; for (let i = 0; i <= 64; i++) { const a = (i / 64) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); }
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lines));
  }
  for (let k = 0; k < 6; k++) {
    const pts = []; for (let i = 0; i <= 64; i++) { const a = (i / 64) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * 0.565, Math.sin(a) * 0.565, 0)); }
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lines); l.rotation.y = (k * Math.PI) / 6; g.add(l);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.02, 10, seg * 3), m.gold);
  ring.rotation.x = Math.PI / 2; ring.rotation.y = 0.35; g.add(ring);
  g.rotation.z = 0.4;
  return g;
}

function pencil(m) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.3, 6), m.marker); g.add(body);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 6), m.wood); cone.position.y = -0.79; cone.rotation.x = Math.PI; g.add(cone);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 12), m.lead); tip.position.y = -0.9; tip.rotation.x = Math.PI; g.add(tip);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.12, 16), m.silver); band.position.y = 0.71; g.add(band);
  const er = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.14, 16), m.eraser); er.position.y = 0.84; g.add(er);
  g.rotation.set(0.3, 0, -0.9);
  return g;
}

function book(m) {
  const g = new THREE.Group();
  const half = (side) => {
    const h = new THREE.Group();
    const cover = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.04, 0.86, 2, 0.02), m.ink); cover.position.set(side * 0.31, 0, 0); h.add(cover);
    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.07, 0.8), m.paper); pages.position.set(side * 0.3, 0.05, 0); h.add(pages);
    h.rotation.z = side * 0.22;
    return h;
  };
  g.add(half(-1), half(1));
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.86, 12), m.ink); spine.rotation.x = Math.PI / 2; g.add(spine);
  g.rotation.set(0.9, 0.3, 0);
  return g;
}

function cap(m) {
  const g = new THREE.Group();
  const board = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.06, 0.95, 2, 0.02), m.ink); board.rotation.y = Math.PI / 4; g.add(board);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.3, 32), m.ink); crown.position.y = -0.17; g.add(crown);
  const btn = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 16), m.gold); btn.position.y = 0.05; g.add(btn);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 8), m.gold); cord.position.set(0.3, -0.03, 0); cord.rotation.z = Math.PI / 2 - 0.1; g.add(cord);
  const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.28, 10), m.gold); tassel.position.set(0.6, -0.17, 0); g.add(tassel);
  g.rotation.set(0.35, 0, 0.12);
  return g;
}

function cube(m) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.62, 0.62, 4, 0.1), m.skyLight));
  g.rotation.set(0.6, 0.7, 0);
  return g;
}

function gem(m) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 0), m.glass));
  return g;
}

function medallion(m, logoTex, seg) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.22, seg * 4), m.pearl);
  body.rotation.x = Math.PI / 2; g.add(body);
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.07, 24, seg * 4), m.gold); g.add(bezel);
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.16, seg * 4), new THREE.MeshPhysicalMaterial({ map: logoTex, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.06 }));
  face.position.z = 0.112; g.add(face);
  const backFace = new THREE.Mesh(new THREE.CircleGeometry(1.16, seg * 4), m.sky); backFace.position.z = -0.112; backFace.rotation.y = Math.PI; g.add(backFace);
  return g;
}

function bokehTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'); const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function play(opts) {
  const o = Object.assign({ title: 'Nam Linh <b>Educenter</b>', tagline: 'Văn hóa 6–12 · Kỹ năng số · Ôn thi THPT', logo: 'logo-3d.jpg', duration: 8, low: null, quote: null, quoteBy: '', site: 'https://namlinh.com.vn' }, opts || {});
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve('reduced');
  if (!webglOK()) return Promise.resolve('no-webgl');
  const low = o.low == null ? isLowEnd() : !!o.low;
  css();

  return new Promise((resolve) => {
    const root = document.createElement('div');
    root.id = 'nl-splash';
    root.setAttribute('role', 'presentation');
    root.innerHTML = `<div class="nl-sp-text"><p class="nl-sp-title">${o.title}</p><p class="nl-sp-tag"></p></div><div class="nl-sp-bar"><i></i></div><button type="button" class="nl-sp-skip">Bỏ qua ›</button>`;
    root.querySelector('.nl-sp-tag').textContent = o.tagline;
    // Địa chỉ website dưới dòng giới thiệu; bấm vào thì mở trình duyệt, cảnh chào vẫn chạy tiếp.
    if (o.site && /^https:\/\//.test(o.site)) {
      const a = document.createElement('a');
      a.className = 'nl-sp-site'; a.href = o.site; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = o.site.replace(/^https:\/\//, '').replace(/\/$/, '');
      root.querySelector('.nl-sp-text').append(a);
    }
    // Câu trích dẫn đặt phía trước cảnh 3D, các từ hiện dần lần lượt.
    if (o.quote) {
      const q = document.createElement('blockquote'); q.className = 'nl-sp-quote';
      const para = document.createElement('p');
      const words = String(o.quote).trim().split(/\s+/);
      const step = Math.max(25, Math.min(60, Math.round(2400 / words.length)));
      q.style.setProperty('--qstep', step + 'ms');
      q.style.setProperty('--qby', ((words.length * step) / 1000 + 0.3).toFixed(2) + 's');
      // Ba từ cuối đi liền một khối (ví dụ "của các em.") để không còn một chữ nằm trơ trọi ở dòng cuối;
      // các dòng còn lại được chia đều nhờ text-wrap: balance.
      const tail = words.length > 4 ? 3 : 1;
      const groups = words.slice(0, words.length - tail).map((w) => [w]).concat([words.slice(words.length - tail)]);
      let k = 0;
      groups.forEach((g) => { const sp = document.createElement('span'); sp.className = 'w'; sp.style.setProperty('--i', String(k)); k += g.length; sp.textContent = g.join('\u00a0'); para.append(sp, ' '); });
      q.append(para);
      if (o.quoteBy) { const f = document.createElement('footer'); f.textContent = o.quoteBy; q.append(f); }
      root.append(q);
    }
    document.body.append(root);
    const bar = root.querySelector('.nl-sp-bar i');

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) { root.remove(); resolve('no-webgl'); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1.25 : 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = !low;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    root.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0e2540, 9, 22);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.85;

    const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 60);

    // Ánh sáng: đèn chính đổ bóng, đèn viền xanh, đèn ấm, và một đèn quét qua mặt huy hiệu.
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(4, 7, 6); key.castShadow = !low;
    key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = -7; key.shadow.camera.right = 7; key.shadow.camera.top = 7; key.shadow.camera.bottom = -7; key.shadow.radius = 6; key.shadow.bias = -0.0005;
    scene.add(key);
    const rim = new THREE.PointLight(0x6fb6ff, 40, 20); rim.position.set(-5, 2, -3); scene.add(rim);
    const warm = new THREE.PointLight(0xffd27a, 18, 16); warm.position.set(4, -1, 4); scene.add(warm);
    const sweep = new THREE.PointLight(0xffffff, 0, 8); sweep.position.set(-6, 1, 2.6); scene.add(sweep);

    // Sàn bóng mờ trong sương để có bóng đổ và phản chiếu nhẹ như sân khấu.
    const floor = new THREE.Mesh(new THREE.CircleGeometry(16, 64), new THREE.MeshStandardMaterial({ color: 0x1d4d85, roughness: 0.78, metalness: 0.05, envMapIntensity: 0.3 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -2.3; floor.receiveShadow = true; scene.add(floor);

    const seg = low ? 16 : 32;
    const mats = makeMaterials(low);
    const logoTex = new THREE.TextureLoader().load(o.logo);
    logoTex.colorSpace = THREE.SRGBColorSpace; logoTex.anisotropy = 4;
    const medal = shadowAll(medallion(mats, logoTex, seg));
    scene.add(medal);

    // Các vật thể học tập bay vào quanh huy hiệu.
    // Vị trí xếp vòng quanh huy hiệu, chừa khoảng giữa phía dưới cho dòng chữ.
    // pp: chỗ đặt khi màn hình dựng đứng (điện thoại), tính theo tỉ lệ ngang/dọc của màn hình.
    const defs = [
      { make: () => cap(mats), pos: [-1.75, 1.95, 0.4], pp: [0.24, 0.41], s: 0.8 },
      { make: () => pencil(mats), pos: [1.8, 1.95, 0.6], pp: [0.76, 0.41], s: 0.75 },
      { make: () => atom(mats, seg), pos: [-3.3, 0.95, -0.6], pp: [0.17, 0.55], s: 1.0 },
      { make: () => globe(mats, seg), pos: [3.3, 1.0, -0.9], pp: [0.83, 0.55], s: 1.0 },
      { make: () => gem(mats), pos: [-2.25, -0.2, 1.3], pp: [0.37, 0.73], s: 0.7 },
      { make: () => cube(mats), pos: [2.3, -0.15, 1.2], pp: [0.63, 0.73], s: 0.65 },
      { make: () => dna(mats, seg), pos: [-3.5, -1.25, -0.2], pp: [0.19, 0.69], s: 1.0 },
      { make: () => book(mats), pos: [3.4, -1.3, 0.1], pp: [0.81, 0.69], s: 1.05 },
    ];
    const items = defs.map((d, i) => {
      const g = shadowAll(d.make());
      const wrap = new THREE.Group(); wrap.add(g); scene.add(wrap);
      const target = new THREE.Vector3(...d.pos);
      const from = target.clone().multiplyScalar(2.6).add(new THREE.Vector3(0, 0, -8));
      return { wrap, inner: g, target, from, d, s: d.s, delay: 0.15 + i * 0.12, spin: (i % 2 ? 1 : -1) * (0.25 + (i % 3) * 0.1), bob: i * 0.9, baseRot: g.rotation.clone() };
    });

    // Bụi sáng bay lơ lửng (bokeh).
    const N = low ? 110 : 260;
    const pos = new Float32Array(N * 3); const vel = new Float32Array(N);
    for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 16; pos[i * 3 + 1] = (Math.random() - 0.5) * 9; pos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2; vel[i] = 0.1 + Math.random() * 0.25; }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.12, map: bokehTexture(), color: 0xa9d4ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
    scene.add(pts);

    // Con trỏ làm máy quay lệch nhẹ (thị sai).
    const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e) => { ptr.tx = (e.clientX / window.innerWidth - 0.5) * 2; ptr.ty = (e.clientY / window.innerHeight - 0.5) * 2; };
    window.addEventListener('pointermove', onMove, { passive: true });
    // Bố cục theo khung màn hình:
    // - Màn hình ngang: xếp vòng rộng quanh huy hiệu; màn hình hơi hẹp thì lùi máy quay ra.
    // - Màn hình dựng đứng (điện thoại): máy quay lùi ra cho bề ngang thấy được khoảng 5,2 đơn vị,
    //   các vật thể xếp theo tỉ lệ màn hình (pp) nên không bị cắt ở hai mép,
    //   chừa phía trên cho câu trích dẫn và phía dưới cho tên app.
    let fitK = 1, lookY = 0, medalY = o.quote ? -0.22 : 0.3, itemK = 1, portrait = false;
    const TAN = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      portrait = camera.aspect < 0.85;
      if (portrait) {
        const W = 2.6, H = W / camera.aspect;
        fitK = H / TAN / 7.1; lookY = 0; itemK = 0.8;
        medalY = (0.5 - 0.53) * 2 * H;
        items.forEach((it) => {
          it.target.set((it.d.pp[0] - 0.5) * 2 * W, (0.5 - it.d.pp[1]) * 2 * H, 0);
          it.from.copy(it.target).multiplyScalar(1.8).add(new THREE.Vector3(0, 0, -8));
        });
      } else {
        fitK = camera.aspect >= 1.6 ? 1 : Math.pow(1.6 / camera.aspect, 0.9);
        lookY = 0.05 - 0.25 * (fitK - 1); itemK = 1;
        medalY = o.quote ? -0.22 : 0.3;
        items.forEach((it) => {
          it.target.set(...it.d.pos);
          it.from.copy(it.target).multiplyScalar(2.6).add(new THREE.Vector3(0, 0, -8));
        });
      }
      scene.fog.near = 7.6 * fitK + 1.5; scene.fog.far = 7.6 * fitK + 15;
    };
    onResize();
    window.addEventListener('resize', onResize);

    const D = o.duration;
    // Đồng hồ cảnh chạy theo giờ thật, nhưng một lần máy khựng hẳn (trên 0,1 giây, ví dụ lúc app đang nạp)
    // chỉ tính 1/30 giây, nên cảnh không nhảy cóc rồi tắt sớm. Máy chậm đều (khoảng 10 khung/giây) vẫn chạy đúng giờ.
    // Dù thế nào, quá MAX_WALL giây giờ thật kể từ khung đầu thì cảnh tự tắt.
    let start = null, last = null, t = 0, outAt = null, done = false, raf = 0;
    const finish = (why) => {
      if (outAt != null) return;
      outAt = performance.now();
      root.classList.add('is-out');
      setTimeout(() => cleanup(why), 720);
    };
    const cleanup = (why) => {
      if (done) return; done = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove); window.removeEventListener('resize', onResize); document.removeEventListener('keydown', onKey, true);
      scene.traverse((ob) => { if (ob.geometry) ob.geometry.dispose(); const mt = ob.material; if (mt) (Array.isArray(mt) ? mt : [mt]).forEach((x) => { if (x.map) x.map.dispose(); x.dispose(); }); });
      envRT.dispose(); pmrem.dispose(); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss();
      root.remove();
      resolve(why);
    };
    root.querySelector('.nl-sp-skip').addEventListener('click', (e) => { e.stopPropagation(); finish('skip'); });
    // Phím bấm khi đang chào chỉ dùng để bỏ qua, không lọt xuống hộp thoại của app bên dưới.
    const onKey = (e) => {
      if (done) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish('skip');
    };
    document.addEventListener('keydown', onKey, true);

    let textShown = false, quoteShown = false;
    // Có câu trích dẫn ở trên thì huy hiệu nhỏ lại và hạ xuống, nằm gọn giữa câu trích dẫn và dòng tên app.
    const medalScale = o.quote ? 0.72 : 1;
    const tmp = new THREE.Vector3();
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (start == null) { start = now; last = now; }
      const dt = (now - last) / 1000; last = now;
      t += dt > 0.1 ? 1 / 30 : dt;
      const outT = outAt == null ? 0 : (now - outAt) / 700;

      // Máy quay: lùi xa rồi tiến lại gần, cuối cùng lao vào khi chuyển sang app.
      ptr.x += (ptr.tx - ptr.x) * 0.05; ptr.y += (ptr.ty - ptr.y) * 0.05;
      const dolly = (15 - 7.4 * easeOutCubic(t / 2.6) - 0.5 * easeInOut(phase(t, 2.6, D))) * fitK;
      const push = 4.5 * easeInOut(outT);
      const sway = portrait ? 0.2 : 0.5;
      camera.position.set(Math.sin(t * 0.25) * sway + ptr.x * 0.6, lookY + 0.9 - 0.5 * easeOutCubic(t / 2.6) - ptr.y * 0.35, dolly - push);
      camera.lookAt(0, lookY, 0);

      // Huy hiệu lật vào, xoay chậm, có ánh sáng quét ngang.
      const mi = easeOutBack(phase(t, 0.2, 1.8));
      medal.scale.setScalar((0.55 + 0.45 * mi) * medalScale);
      medal.rotation.y = -Math.PI * 1.15 * (1 - easeOutCubic(phase(t, 0.2, 2.0))) + Math.sin(t * 0.6) * 0.12;
      medal.rotation.x = Math.sin(t * 0.8) * 0.05;
      medal.position.y = Math.sin(t * 1.1) * 0.06 + medalY;
      const sw = phase(t, 1.5, 2.9);
      sweep.position.x = -6 + 12 * easeInOut(sw);
      sweep.intensity = 30 * Math.sin(Math.PI * sw);

      items.forEach((it) => {
        const p = easeOutCubic(phase(t, it.delay, it.delay + 1.5));
        tmp.copy(it.from).lerp(it.target, p);
        tmp.y += Math.sin(t * 1.3 + it.bob) * 0.09;
        it.wrap.position.copy(tmp);
        it.wrap.scale.setScalar(it.s * itemK * (0.2 + 0.8 * p));
        it.inner.rotation.y = it.baseRot.y + t * it.spin + (1 - p) * 4;
        it.inner.rotation.x = it.baseRot.x + Math.sin(t * 0.7 + it.bob) * 0.15;
        if (it.inner.userData.tick) it.inner.userData.tick(t);
      });

      const arr = pg.attributes.position.array;
      for (let i = 0; i < N; i++) { arr[i * 3 + 1] += vel[i] * 0.004; if (arr[i * 3 + 1] > 4.5) arr[i * 3 + 1] = -4.5; }
      pg.attributes.position.needsUpdate = true;
      pts.material.opacity = 0.75 * easeOutCubic(phase(t, 0.3, 2));

      if (!quoteShown && t > 0.5) { quoteShown = true; root.classList.add('show-quote'); }
      if (!textShown && t > 2.6) { textShown = true; root.classList.add('show-text'); }
      bar.style.transform = `scaleX(${clamp01(t / D)})`;
      if ((t >= D || (now - start) / 1000 >= MAX_WALL) && outAt == null) finish('done');

      renderer.render(scene, camera);
    };
    // Dịch sẵn shader trước khi chạy đồng hồ để khung đầu không bị khựng.
    try { renderer.compile(scene, camera); } catch (e) { /* bỏ qua */ }
    raf = requestAnimationFrame(frame);
  });
}

// Máy này có chạy được cảnh chào không (có WebGL, không bật giảm chuyển động).
function canPlay() {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return webglOK();
}

window.NLSplash3D = { play, canPlay };
