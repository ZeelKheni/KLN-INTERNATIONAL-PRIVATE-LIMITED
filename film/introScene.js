import * as THREE from 'three';
import { buildYard, loadYard } from './introYard';
import { createLook, wornSteel } from './look.js';

// A 40-foot container in its real size (metres). z = +L/2 is the end with the doors.
const L = 12.19, W = 2.44, H = 2.59;
const BLUE = '#067ab6', GOLD = '#D4AF37', DARK = '#111315';
const PORTAL = L / 2 - 1.7; // here the website begins

export const TIMES = { release: 1, hit: 1.45, knock: 1.86, bolts: 2.75, doors: 3.05, zoom: 3.35, end: 5.15 };

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const part = (t, a, b) => clamp((t - a) / (b - a));
const inOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const out = (x) => 1 - (1 - x) ** 3;
const mix = (a, b, x) => a + (b - a) * x;

const paper = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
};
const grain = (g, w, h, n, colours, size = 3) => { for (let i = 0; i < n; i++) { g.fillStyle = colours[i % colours.length]; g.fillRect(Math.random() * w, Math.random() * h, Math.random() * size + 0.5, Math.random() * size + 0.5); } };
const weather = (g, w, h, n) => { // rain streaks and a little rust near the floor
    for (let i = 0; i < n; i++) {
        const x = Math.random() * w, y = Math.random() * h * 0.7, l = h * (0.1 + Math.random() * 0.4);
        const s = g.createLinearGradient(0, y, 0, y + l); const dark = Math.random() > 0.4;
        s.addColorStop(0, dark ? 'rgba(4,28,48,.16)' : 'rgba(255,255,255,.08)'); s.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = s; g.fillRect(x, y, 1 + Math.random() * w * 0.0016, l);
    }
    const f = g.createLinearGradient(0, h * 0.8, 0, h); f.addColorStop(0, 'rgba(60,35,20,0)'); f.addColorStop(1, 'rgba(60,35,20,.28)'); g.fillStyle = f; g.fillRect(0, h * 0.8, w, h * 0.2);
    grain(g, w, h, n * 2, ['rgba(110,58,28,.35)', 'rgba(10,40,64,.3)'], w * 0.0016);
};
const hazard = (g, x, y, w, h) => {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#f2c21a'; g.fillRect(x, y, w, h); g.fillStyle = DARK;
    for (let i = x - h; i < x + w + h; i += h * 1.1) { g.beginPath(); g.moveTo(i, y + h); g.lineTo(i + h * 0.55, y + h); g.lineTo(i + h * 1.55, y); g.lineTo(i + h, y); g.fill(); }
    g.restore();
};

const sideTexture = (logo, big) => paper(big ? 4096 : 2048, big ? 870 : 435, (g, w, h) => {
    g.fillStyle = BLUE; g.fillRect(0, 0, w, h);
    g.fillStyle = GOLD; g.fillRect(0, h * 0.045, w, h * 0.075); g.fillRect(0, h * 0.885, w, h * 0.075);
    const lh = h * 0.68, lw = lh * (logo.width / logo.height);
    g.drawImage(logo, w * 0.1, h * 0.165, lw, lh);
    g.font = `900 ${h * 0.56}px "Arial Black", Arial, Helvetica, sans-serif`; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = h * 0.028; g.strokeStyle = DARK; g.fillStyle = '#fff';
    const x = w * 0.1 + lw + w * 0.015; g.strokeText('KLN', x, h * 0.52); g.fillText('KLN', x, h * 0.52);
    g.save(); g.translate(w * 0.955, h * 0.17); g.rotate(Math.PI / 2); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
    g.font = `700 ${h * 0.062}px Arial, sans-serif`; g.fillText('KLN INTERNATIONAL', 0, 0); g.font = `600 ${h * 0.046}px Arial, sans-serif`; g.fillText('SURAT, INDIA', 0, h * 0.075); g.restore();
    weather(g, w, h, 420);
});
const doorTexture = (right) => paper(560, 1200, (g, w, h) => {
    g.fillStyle = BLUE; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; g.textAlign = 'center';
    if (right) { g.font = '800 92px Arial, sans-serif'; g.fillText('KLN', w / 2, h * 0.17); g.font = '700 34px Arial, sans-serif'; g.fillText('INTERNATIONAL', w / 2, h * 0.215); g.fillText('SURAT, INDIA', w / 2, h * 0.3); }
    else { g.font = '700 30px Arial, sans-serif'; g.fillStyle = '#cfd6da'; g.fillRect(w * 0.12, h * 0.66, w * 0.2, h * 0.075); }
    weather(g, w, h, 130);
});

// A steel sheet with ribs. `along` is the length with ribs, `across` the other side.
const ribbed = (along, across, pitch, depth, flat = 0.27) => {
    const pts = []; const n = Math.round(along / pitch); const p = along / n;
    for (let i = 0; i < n; i++) { const s = i * p; pts.push([s, 0], [s + p * flat, 0], [s + p * 0.5, -depth], [s + p * (0.5 + flat), -depth]); }
    pts.push([along, 0]);
    const pos = [], uv = [], idx = [];
    for (let i = 0; i < pts.length - 1; i++) {
        const [a, za] = pts[i], [b, zb] = pts[i + 1], k = pos.length / 3;
        pos.push(a - along / 2, -across / 2, za, b - along / 2, -across / 2, zb, b - along / 2, across / 2, zb, a - along / 2, across / 2, za);
        uv.push(a / along, 0, b / along, 0, b / along, 1, a / along, 1); idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    return g;
};

const loadImage = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

export const createScene = async (canvas, logoSrc, { width, height, ratio = 1 }) => {
    const [logo, maps] = await Promise.all([loadImage(logoSrc), loadYard()]);
    const small = false;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0, 0);
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 400);
    // golden hour: the sun of the photographed sky stands behind the stacks on the right, the port lamps fill the shade
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(maps.sky).texture; scene.environmentIntensity = 0.62;
    const SUN = new THREE.Vector3(15, 15, -20); const turn = Math.atan2(SUN.z, SUN.x) - (215.86 / 180 - 1) * Math.PI; scene.environmentRotation.y = turn; scene.backgroundRotation.y = turn; scene.backgroundIntensity = 0.62;
    const sun = new THREE.DirectionalLight('#ffbf78', 12); sun.position.copy(SUN).multiplyScalar(2.2); sun.target.position.set(0, 0, 0); sun.castShadow = true;
    sun.shadow.mapSize.setScalar(4096); Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 30, bottom: -26, near: 1, far: 130 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
    scene.add(sun, sun.target);
    const flood = (x, y, z, tx, ty, tz, c, k, angle = 0.6) => { const l = new THREE.SpotLight(c, k, 0, angle, 0.9, 2); l.position.set(x, y, z); l.target.position.set(tx, ty, tz); scene.add(l, l.target); return l; };
    flood(-9, 11, 24, 0, 1, 5, '#bcd4ff', 1500); flood(12, 9, 20, 0, 1.4, 5, '#ffe2bd', 900);
    const look = createLook(renderer, scene, camera, sun, { width, height });

    const steel = (o, w = { rust: -0.85, dirt: 0.4, bump: 0.8 }) => wornSteel(new THREE.MeshStandardMaterial({ roughness: 0.32, metalness: 0.2, ...o }), maps.detail, w);
    const blue = steel({ color: BLUE }), deep = steel({ color: '#056890' }), dark = steel({ color: '#15181b', roughness: 0.8, metalness: 0.1 }), zinc = steel({ color: '#c3cbd0', roughness: 0.34, metalness: 0.85 });
    const cast = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
    const block = (w, h, d, mat, x, y, z, parent) => { const m = cast(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)); m.position.set(x, y, z); parent.add(m); return m; };

    buildYard({ scene, maps, ribbed, paper, small, look });

    // the container: the group turns around its lower edge
    const box = new THREE.Group(); scene.add(box);
    const sideMap = sideTexture(logo, renderer.capabilities.maxTextureSize >= 4096 && !small); const sideMat = steel({ map: sideMap });
    const sideGeo = ribbed(L - 0.3, H - 0.2, 0.278, 0.024);
    [1, -1].forEach((s) => { const m = cast(new THREE.Mesh(sideGeo, sideMat)); m.rotation.y = (s * Math.PI) / 2; m.position.set(s * (W / 2 - 0.012), H / 2 + 0.01, 0); box.add(m); });
    const roof = cast(new THREE.Mesh(ribbed(L - 0.3, W - 0.12, 0.42, 0.025), blue)); roof.rotation.set(-Math.PI / 2, 0, Math.PI / 2); roof.position.y = H - 0.03; box.add(roof);
    const back = cast(new THREE.Mesh(ribbed(W - 0.2, H - 0.24, 0.25, 0.045), blue)); back.rotation.y = Math.PI; back.position.set(0, H / 2, -L / 2 + 0.03); box.add(back);
    [1, -1].forEach((s) => {
        block(0.075, 0.075, L - 0.2, blue, s * (W / 2 - 0.036), H - 0.06, 0, box); block(0.06, 0.16, L - 0.2, blue, s * (W / 2 - 0.03), 0.1, 0, box);
        [1, -1].forEach((e) => {
            block(0.14, H - 0.2, 0.15, blue, s * (W / 2 - 0.07), H / 2, e * (L / 2 - 0.075), box);
            [0.06, H - 0.06].forEach((y) => { block(0.17, 0.12, 0.18, deep, s * (W / 2 - 0.08), y, e * (L / 2 - 0.085), box); block(0.012, 0.055, 0.085, dark, s * (W / 2 + 0.001), y, e * (L / 2 - 0.085), box); block(0.075, 0.05, 0.012, dark, s * (W / 2 - 0.085), y, e * (L / 2 + 0.001), box); });
        });
        block(0.02, 0.1, 0.36, dark, s * (W / 2 - 0.005), 0.1, 1.05, box); block(0.02, 0.1, 0.36, dark, s * (W / 2 - 0.005), 0.1, -1.05, box);
    });
    [1, -1].forEach((e) => { block(W - 0.24, 0.12, 0.13, blue, 0, H - 0.07, e * (L / 2 - 0.07), box); block(W - 0.24, 0.14, 0.13, blue, 0, 0.09, e * (L / 2 - 0.07), box); });
    block(W - 0.1, 0.05, L - 0.2, dark, 0, 0.11, 0, box); // the underside
    const warn = steel({ map: paper(256, 32, (g, w, h) => hazard(g, 0, 0, w, h)) });
    [1, -1].forEach((s) => { const a = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.06), warn); a.position.set(s * (W / 2 - 0.42), H - 0.07, L / 2 + 0.002); box.add(a); [1, -1].forEach((e) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.055), warn); b.rotation.y = (s * Math.PI) / 2; b.position.set(s * (W / 2 + 0.004), H - 0.06, e * (L / 2 - 0.46)); box.add(b); }); });

    // inside, down to the place where the website begins
    const inner = steel({ color: '#d9d2c4', roughness: 0.8, metalness: 0.05 });
    const depth = L / 2 - PORTAL + 0.1;
    [1, -1].forEach((s) => { const m = new THREE.Mesh(ribbed(depth, H - 0.2, 0.278, 0.036), inner); m.rotation.y = (-s * Math.PI) / 2; m.position.set(s * (W / 2 - 0.1), H / 2, L / 2 - depth / 2 - 0.03); m.receiveShadow = true; box.add(m); });
    const wood = paper(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#9a6536', '#a9713f', '#8e5a2f', '#a26a39'][i % 4]; g.fillRect((i * w) / 8, 0, w / 8 - 2, h); } grain(g, w, h, 5000, ['rgba(50,26,10,.25)', 'rgba(255,220,170,.12)'], 7); });
    const boards = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.14, depth), new THREE.MeshStandardMaterial({ map: wood, roughness: 0.85 })); boards.rotation.x = -Math.PI / 2; boards.position.set(0, 0.165, L / 2 - depth / 2 - 0.02); boards.receiveShadow = true; box.add(boards);
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.14, depth), inner); ceiling.rotation.x = Math.PI / 2; ceiling.position.set(0, H - 0.125, L / 2 - depth / 2); box.add(ceiling);
    const lamp = new THREE.PointLight('#ffe3b5', 0, 7, 1.4); lamp.position.set(0, H * 0.75, PORTAL + 0.5); box.add(lamp);

    // The window to the website: it wipes the canvas clean, so the page behind shows through.
    const hole = { w: W - 0.2, h: H - 0.29, y: (H - 0.125 + 0.165) / 2 };
    const portal = new THREE.Mesh(new THREE.PlaneGeometry(hole.w, hole.h), new THREE.ShaderMaterial({ vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }', fragmentShader: 'void main() { gl_FragColor = vec4( .15, .008, .032, 0. ); }' })); portal.position.set(0, hole.y, PORTAL); portal.renderOrder = 5; box.add(portal);

    const doors = [-1, 1].map((s) => {
        const hinge = new THREE.Group(); hinge.position.set(s * (W / 2 - 0.13), 0, L / 2 + 0.005); box.add(hinge);
        const w = W / 2 - 0.145, h = H - 0.3, cx = (-s * w) / 2, cy = H / 2 + 0.01; const map = doorTexture(s > 0);
        const skin = steel({ map });
        const g = ribbed(h - 0.1, w - 0.08, 0.44, 0.03, 0.36); // ribs run from left to right
        const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i); p.setXY(i, -b, a); u.setXY(i, 1 - u.getY(i), a / (h - 0.1) + 0.5); } g.computeVertexNormals();
        const panel = cast(new THREE.Mesh(g, skin)); panel.position.set(cx, cy, 0.012); hinge.add(panel);
        const rear = new THREE.Mesh(g, steel({ color: '#066f99', side: THREE.BackSide })); rear.position.copy(panel.position); hinge.add(rear);
        block(w, 0.06, 0.06, blue, cx, cy + h / 2 - 0.03, 0, hinge); block(w, 0.06, 0.06, blue, cx, cy - h / 2 + 0.03, 0, hinge); block(0.055, h, 0.06, blue, cx - w / 2 + 0.028, cy, 0, hinge); block(0.055, h, 0.06, blue, cx + w / 2 - 0.028, cy, 0, hinge);
        block(0.022, h + 0.02, 0.05, dark, -s * (w + 0.002), cy, 0.004, hinge); block(w, 0.02, 0.05, dark, cx, cy + h / 2 + 0.01, 0, hinge); block(w, 0.02, 0.05, dark, cx, cy - h / 2 - 0.01, 0, hinge);
        [0.12, 0.38, 0.64, 0.9].forEach((k) => block(0.13, 0.1, 0.05, deep, s * 0.02, cy - h / 2 + h * k, 0.025, hinge));
        const bolts = [0.27, 0.74].map((k) => {
            const x = -s * w * k; const rod = new THREE.Group(); rod.position.set(x, cy, 0.085); hinge.add(rod);
            const bar = cast(new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, h + 0.1, 14), zinc)); rod.add(bar);
            [-1, 1].forEach((e) => block(0.075, 0.07, 0.05, zinc, 0, e * (h / 2 + 0.01), -0.01, rod));
            const grip = block(0.4, 0.034, 0.02, zinc, -s * 0.19, -h * 0.24, 0.025, rod); grip.castShadow = true;
            [-0.42, -0.14, 0.16, 0.42].forEach((e) => block(0.085, 0.05, 0.075, zinc, x, cy + h * e, 0.06, hinge));
            return rod;
        });
        return { hinge, bolts, s };
    });

    // soft dark patch where the steel stands on the ground
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.7, L * 1.16), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, map: paper(128, 512, (g, w, h) => { g.filter = 'blur(14px)'; g.fillStyle = 'rgba(16,10,6,.85)'; g.fillRect(w * 0.2, h * 0.07, w * 0.6, h * 0.86); }) })); patch.rotation.x = -Math.PI / 2; patch.position.y = 0.012; patch.renderOrder = 1; scene.add(patch);

    // crane frame with four ropes
    const crane = new THREE.Group(); scene.add(crane); const yellow = steel({ color: '#f0ad1e', roughness: 0.5 });
    [1, -1].forEach((s) => { block(0.22, 0.26, L * 0.94, yellow, s * 0.55, 0.42, 0, crane); block(W, 0.24, 0.26, yellow, 0, 0.3, s * (L / 2 - 0.12), crane); [1, -1].forEach((e) => { block(0.13, 0.32, 0.13, dark, e * (W / 2 - 0.09), 0.1, s * (L / 2 - 0.09), crane); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 40, 8), dark); r.position.set(e * 0.55, 20.9, s * 1.6); crane.add(r); }); });
    block(1.7, 0.5, 2.6, yellow, 0, 0.72, 0, crane);

    // dust that jumps up when the steel hits the ground
    const puff = paper(128, 128, (g) => { const s = g.createRadialGradient(64, 64, 0, 64, 64, 64); s.addColorStop(0, 'rgba(255,240,216,.75)'); s.addColorStop(0.5, 'rgba(240,218,188,.3)'); s.addColorStop(1, 'rgba(240,218,188,0)'); g.fillStyle = s; g.fillRect(0, 0, 128, 128); });
    const dust = Array.from({ length: small ? 34 : 60 }, (_, i) => {
        const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0, rotation: i })); const side = i % 3; const u = Math.random() * 2 - 1;
        m.userData = { x: side === 0 ? u * 1.3 : (i % 2 ? 1 : -1) * 1.3, z: side === 0 ? L / 2 + 0.1 : (u * L) / 2, dx: side === 0 ? u : (i % 2 ? 1 : -1) * (1 + Math.random() * 1.6), dz: side === 0 ? 1 + Math.random() * 1.8 : u, up: 0.3 + Math.random() * 0.8, size: 0.8 + Math.random() * 1.6 };
        m.renderOrder = 8; scene.add(m); return m;
    });

    const resize = () => { const w = width, h = height; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    resize();

    const white = new THREE.MeshBasicMaterial({ color: '#fff', toneMapped: false, side: THREE.DoubleSide }), black = new THREE.MeshBasicMaterial({ color: '#000', toneMapped: false, side: THREE.DoubleSide });
    const eye = new THREE.Vector3(), aim = new THREE.Vector3(), v = new THREE.Vector3();
    // Sets everything for the time t and tells where the website must stand: { x, y, s } in pixels.
    const pose = (t, dry) => {
        const T = TIMES; let y = 0, tilt = 0, roll = 0, turn = 0; const hang = 3.5;
        if (t < T.release) { const k = out(part(t, 0, T.release * 0.92)); y = mix(12, hang, k); roll = Math.sin(t * 4.4) * 0.035 * (1 - k * 0.6); turn = Math.sin(t * 2.6) * 0.03; }
        else if (t < T.hit) { const k = part(t, T.release, T.hit); y = hang * (1 - k * k); tilt = 0.02 * k; roll = mix(-0.012, 0.012, k); }
        else if (t < T.knock) { const k = part(t, T.hit, T.knock); y = 0.2 * 4 * k * (1 - k); tilt = 0.02 * (1 - k); roll = 0.012 * (1 - k); }
        else { const k = part(t, T.knock, T.knock + 0.25); y = 0.045 * 4 * k * (1 - k); }
        box.position.set(0, y + Math.abs(tilt) * L * 0.5 + Math.abs(roll) * W * 0.5, 0); box.rotation.set(tilt, turn, roll);
        crane.position.set(0, t < T.release ? box.position.y + H : hang + H + 12 * part(t, T.release + 0.15, T.release + 1.5) ** 2, 0); crane.rotation.set(0, turn, t < T.release ? roll : 0); crane.visible = t < T.release + 1.6;

        patch.material.opacity = 0.8 * (1 - clamp(y / 3.4)) ** 2;

        const b = inOut(part(t, T.bolts, T.bolts + 0.32));
        doors.forEach(({ hinge, bolts, s }, i) => { bolts.forEach((r) => { r.rotation.y = s * -1.25 * b * (1 - 0.6 * part(t, T.doors, T.doors + 1)); }); hinge.rotation.y = s * 2.15 * inOut(part(t, T.doors + (s < 0 ? 0.1 : 0) + i * 0, T.doors + 1.15 + (s < 0 ? 0.1 : 0))); });
        const on = part(t, T.doors - 0.1, T.doors + 0.5); lamp.intensity = 15 * on; look.air.uLamp.value = 7 * on; look.air.uOpen.value = part(t, T.doors, T.doors + 0.9) * 1.25;

        const d = t - T.hit; look.air.uDust.value = d > 0 ? 1.5 * Math.min(1, d * 14) * Math.exp(-2.1 * d) : 0; look.air.uDustAge.value = d > 0 ? 1.6 * (1 - Math.exp(-1.1 * d)) : 0; box.updateMatrixWorld(); look.air.uBox.value.copy(box.matrixWorld).invert();
        dust.forEach((m) => { const q = m.userData, k = d > 0 ? clamp(d / 1.5) : 0, e = out(k); m.material.opacity = d > 0 ? 0.16 * (1 - k) ** 1.4 : 0; m.visible = m.material.opacity > 0.004; m.position.set(q.x + q.dx * e * 1.7, 0.15 + q.up * e, q.z + q.dz * e * 1.7); m.scale.setScalar(q.size * (0.4 + e * 1.9)); });

        // camera: first from the corner, then in front of the doors, then through them
        const wide = clamp(1.62 / camera.aspect, 1, 2.6); const walk = inOut(part(t, 1.95, 3.35)); const go = part(t, T.zoom, T.end) ** 1.9;
        const front = L / 2 + 5.4 * clamp(1.15 / camera.aspect, 1, 2.1);
        eye.set(mix(9.4 * (wide * 0.55 + 0.45), 0, walk), mix(2.15 + wide * 0.35, 1.5, walk), mix(L / 2 + 4.1 * wide, front, walk));
        aim.set(mix(0.4, 0, walk), mix(1.75, hole.y, walk), mix(L / 2 - 2.9, PORTAL, walk));
        if (t < T.hit + 0.2) aim.y += Math.max(0, Math.min(y, 5)) * 0.5;
        eye.lerp(v.set(0, hole.y, PORTAL + 0.32), go); aim.y = mix(aim.y, hole.y, go); aim.z = mix(aim.z, PORTAL - 4, go);
        const shake = (d > 0 ? 0.13 * Math.exp(-7 * d) : 0) + (t > T.knock ? 0.035 * Math.exp(-9 * (t - T.knock)) : 0);
        eye.x += Math.sin(t * 91) * shake; eye.y += Math.cos(t * 77) * shake;
        camera.position.copy(eye); camera.lookAt(aim); camera.updateMatrixWorld();
        if (!dry) look.render(t);

        const vw = width, vh = height; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        box.updateMatrixWorld();
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, c]) => { v.set((a * hole.w) / 2, hole.y + (c * hole.h) / 2, PORTAL).applyMatrix4(box.matrixWorld).project(camera); const px = ((v.x + 1) / 2) * vw, py = ((1 - v.y) / 2) * vh; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); });
        // where the window to the website stands (0 to 1 of the picture) and how far the page has to fill it instead of fitting in it
        return { rect: [x0 / vw, y0 / vh, x1 / vw, y1 / vh], fill: part(go, 0.02, 0.6) };
    };

    return {
        pose, resize, cut: () => look.reset(),
// a picture that shows only where the window to the website is visible: white on black
        mask: () => { const keep = []; scene.traverse((n) => { if (n.isMesh || n.isSprite) { keep.push([n, n.material, n.visible]); if (n.isSprite || (n.material.transparent && n !== portal)) n.visible = n === portal; else n.material = n === portal ? white : black; } }); const bg = scene.background, fog = scene.fog; scene.background = null; scene.fog = null; renderer.setClearColor(0, 1); renderer.shadowMap.enabled = false; renderer.setRenderTarget(null); renderer.render(scene, camera); keep.forEach(([n, m, v]) => { n.material = m; n.visible = v; }); scene.background = bg; scene.fog = fog; renderer.shadowMap.enabled = true; },
        dispose: () => { scene.traverse((n) => { n.geometry?.dispose(); const m = n.material; if (m) { m.map?.dispose(); m.dispose(); } }); scene.background?.dispose(); scene.environment?.dispose(); pm.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
    };
};
