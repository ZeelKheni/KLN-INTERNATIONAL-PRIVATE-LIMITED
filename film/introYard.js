import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import groundMap from './port/ground.webp';
import groundNormal from './port/ground-n.webp';
import wearMap from './port/wear.webp';
import skyMap from './port/sky.hdr?url';
import detailMap from './port/detail.png';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { wornSteel, wetGround } from './look.js';

// The port around the KLN container. Every container has real ribs, posts, corner castings and door bolts.
const L = 12.19, W = 2.44, H = 2.59;
const load = (src, srgb = true) => new Promise((ok, no) => new THREE.TextureLoader().load(src, (t) => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; ok(t); }, undefined, no));
export const loadYard = async () => { const [ground, normal, wear, detail, sky] = await Promise.all([load(groundMap), load(groundNormal, false), load(wearMap), load(detailMap, false), new RGBELoader().loadAsync(skyMap)]); sky.mapping = THREE.EquirectangularReflectionMapping; return { ground, normal, wear, detail, sky }; };

// Invented shipping lines: names of real ones are trade marks and would suggest a partnership.
const LINES = [
    { name: 'NORVIKA', paint: '#8f2f22', ink: '#f2ece0' }, { name: 'OCEVIA', paint: '#1d3f63', ink: '#f4f4ef' }, { name: 'TERRANO', paint: '#a9672a', ink: '#fff4df' },
    { name: 'MARELLO', paint: '#1f5c50', ink: '#eef3ea' }, { name: 'POLARIN', paint: '#c9cbc6', ink: '#1c4b78' }, { name: 'SOLVANE', paint: '#5c1f2c', ink: '#f3e6d8' }, { name: '', paint: '#6d747a', ink: '#fff' },
];

const move = (g, x, y, z, ry = 0) => { if (ry) g.rotateY(ry); g.translate(x, y, z); return g; };
const plain = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.45 + uv.getX(i) * 0.05, 0.62 + uv.getY(i) * 0.05); g.translate(x, y, z); return g; };

export const buildYard = ({ scene, maps, ribbed, paper, small, look }) => {
    let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const flat = (g) => { const n = g.toNonIndexed(); n.computeVertexNormals(); return n; };

    // sky and ground
    scene.background = maps.sky; 
    const g1 = maps.ground, n1 = maps.normal; g1.repeat.set(30, 30); n1.repeat.set(30, 30);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), wetGround(new THREE.MeshStandardMaterial({ map: g1, normalMap: n1, normalScale: new THREE.Vector2(1.1, 1.1), roughness: 0.86, metalness: 0 }), maps.detail, look.mirror)); look.hide.push(floor); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const worn = paper(64, 1024, (g, w, h) => { g.fillStyle = '#e3b23a'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { g.globalAlpha = 0.25 + rnd() * 0.7; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 9, 1 + rnd() * 16); } });
    const mark = (w, l, x, z, turn = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), new THREE.MeshStandardMaterial({ map: worn, transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false })); m.rotation.set(-Math.PI / 2, 0, turn); m.position.set(x, 0.006, z); m.receiveShadow = true; scene.add(m); };
    mark(0.13, 34, -2.2, 0); mark(0.13, 34, 2.2, 0); mark(0.13, 34, 5.8, 0); mark(0.13, 34, -5.8, 0); for (let i = 0; i < 3; i++) mark(0.13, 11.6, 0, 16.2 - i * 16.6, Math.PI / 2);
    const slot = (text, x, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.75), new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -3, map: paper(256, 128, (g, w, h) => { g.fillStyle = '#ece6d6'; g.font = '700 104px Arial, sans-serif'; g.textAlign = 'center'; g.fillText(text, w / 2, 102); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { g.globalAlpha = rnd() * 0.8; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 6, 1 + rnd() * 6); } }) })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.007, z); m.receiveShadow = true; scene.add(m); };
    slot('B 14', -4, 9.4); slot('B 15', 4, 9.4); slot('B 13', 8, 4);

    // one container as three meshes: painted steel, bare steel, black parts
    const paint = [], bare = [], black = [];
    const side = () => flat(ribbed(L - 0.3, H - 0.2, small ? 0.42 : 0.278, 0.034));
    paint.push(move(side(), 0, H / 2 + 0.01, W / 2 - 0.012), move(side(), 0, H / 2 + 0.01, -W / 2 + 0.012, Math.PI));
    const end = flat(ribbed(W - 0.2, H - 0.24, 0.25, 0.045)); paint.push(move(end, -L / 2 + 0.03, H / 2, 0, -Math.PI / 2));
    const top = flat(ribbed(L - 0.3, W - 0.12, 0.6, 0.02)); top.rotateX(-Math.PI / 2); paint.push(move(top, 0, H - 0.03, 0));
    [1, -1].forEach((s) => {
        paint.push(plain(L - 0.2, 0.08, 0.075, 0, H - 0.06, s * (W / 2 - 0.036)), plain(L - 0.2, 0.16, 0.06, 0, 0.1, s * (W / 2 - 0.03)));
        [1, -1].forEach((e) => { paint.push(plain(0.15, H - 0.2, 0.14, e * (L / 2 - 0.075), H / 2, s * (W / 2 - 0.07))); [0.06, H - 0.06].forEach((y) => { bare.push(plain(0.18, 0.12, 0.17, e * (L / 2 - 0.085), y, s * (W / 2 - 0.08))); black.push(plain(0.085, 0.055, 0.012, e * (L / 2 - 0.085), y, s * (W / 2 + 0.002)), plain(0.012, 0.05, 0.075, e * (L / 2 + 0.001), y, s * (W / 2 - 0.085))); }); });
        [1.05, -1.05].forEach((x) => black.push(plain(0.36, 0.1, 0.02, x, 0.1, s * (W / 2 - 0.005))));
    });
    [1, -1].forEach((e) => { paint.push(plain(0.13, 0.12, W - 0.24, e * (L / 2 - 0.07), H - 0.07, 0), plain(0.13, 0.14, W - 0.24, e * (L / 2 - 0.07), 0.09, 0)); });
    [-1, 1].forEach((s) => { // doors
        const g = ribbed(H - 0.32, W / 2 - 0.16, 0.44, 0.03, 0.36); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXY(i, -p.getY(i), p.getX(i)); paint.push(move(flat(g), L / 2 - 0.02, H / 2 + 0.01, s * (W / 4 - 0.03), Math.PI / 2));
        black.push(plain(0.02, H - 0.28, 0.025, L / 2 - 0.004, H / 2, s * 0.012));
        [0.28, 0.76].forEach((k) => { const z = s * (W / 2 - 0.14) * k; const rod = new THREE.CylinderGeometry(0.02, 0.02, H - 0.22, small ? 5 : 8).toNonIndexed(); bare.push(move(rod, L / 2 + 0.045, H / 2, z)); [-1.1, -0.35, 0.4, 1.1].forEach((y) => bare.push(plain(0.06, 0.055, 0.09, L / 2 + 0.03, H / 2 + y, z))); bare.push(plain(0.02, 0.034, 0.4, L / 2 + 0.075, H * 0.27, z + s * 0.12)); });
        [0.4, 1, 1.6, 2.2].forEach((y) => paint.push(plain(0.05, 0.1, 0.11, L / 2 + 0.01, y, s * (W / 2 - 0.09))));
    });
    black.push(plain(L - 0.3, 0.05, W - 0.12, 0, 0.12, 0));
    const strip = (list) => mergeGeometries(list.map((g) => { const n = g.index ? g.toNonIndexed() : g; Object.keys(n.attributes).forEach((k) => { if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); }); return n; }));

    // where they stand: a wall of doors behind, long sides at the left and at the right
    const spots = []; const stack = (x, z, turn, high) => { let line = Math.floor(rnd() * LINES.length); for (let k = 0; k < high; k++) { if (rnd() > 0.45) line = Math.floor(rnd() * LINES.length); spots.push({ x: x + (rnd() - 0.5) * 0.07, z: z + (rnd() - 0.5) * 0.16, turn: turn + (rnd() - 0.5) * 0.006, k, line }); } };
    const quarter = Math.PI / 2; const cols = small ? 7 : 13;
    for (let i = -cols; i <= cols; i++) { stack(i * 2.78 - 1, -23.5 - L / 2, -quarter, [4, 5, 3, 4, 2, 5, 4][(i + 28) % 7]); if (!small && i % 2) stack(i * 2.78 - 1, -38 - L / 2, -quarter, 5); }
    [-15.5, -18.4].forEach((x, r) => { for (let i = 0; i < 3; i++) stack(x, 14.5 - i * 13.1, quarter, [3, 4, 4][i] + r); });
    [18.5, 21.4].forEach((x, r) => { for (let i = 0; i < 3; i++) stack(x, 7 - i * 13.1, -quarter, [2, 4, 3][i] + r); });

    const o = new THREE.Object3D(), c = new THREE.Color(), hsl = {};
    const spread = (geo, mat, list, tint) => { const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((s, i) => { o.position.set(s.x, s.k * (H + 0.025), s.z); o.rotation.y = s.turn; o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (tint) { c.set(LINES[s.line].paint).getHSL(hsl); c.setHSL(hsl.h + (rnd() - 0.5) * 0.015, hsl.s * (0.72 + rnd() * 0.25), Math.min(0.8, hsl.l * (0.86 + rnd() * 0.34))); m.setColorAt(i, c); } }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };
    spread(strip(paint), wornSteel(new THREE.MeshStandardMaterial({ map: maps.wear, roughness: 0.5, metalness: 0.15 }), maps.detail, { rust: 0.55, dirt: 1 }), spots, true);
    spread(strip(bare), wornSteel(new THREE.MeshStandardMaterial({ color: '#8d8a84', map: maps.wear, roughness: 0.45, metalness: 0.7 }), maps.detail), spots).castShadow = false;
    spread(strip(black), new THREE.MeshStandardMaterial({ color: '#0d0e10', roughness: 0.9 }), spots).castShadow = false;

    // names, painted on the ribs and on the right door
    LINES.forEach((line, id) => {
        const list = spots.filter((s) => s.line === id); if (!line.name || !list.length) return;
        const rub = (g, w, h) => { g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 700; i++) { g.globalAlpha = rnd() * 0.55; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 14); } };
        const long = paper(1024, 200, (g, w, h) => { g.fillStyle = line.ink; g.font = '900 150px "Arial Black", Arial, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(line.name, w / 2, h / 2 + 6, w * 0.96); rub(g, w, h); });
        const mat = (map) => new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.65, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
        const a = flat(ribbed(small ? 6.7943 : 6.9128, 1.3, small ? 0.42464 : 0.276512, 0.034)), b = a.clone();
        const both = mergeGeometries([move(a, 0, H / 2 + 0.1, W / 2 - 0.007), move(b, 0, H / 2 + 0.1, -W / 2 + 0.007, Math.PI)]);
        spread(both, mat(long), list).castShadow = false;
        const code = paper(256, 256, (g, w) => { g.fillStyle = line.ink; g.textAlign = 'center'; g.font = '800 46px Arial, sans-serif'; g.fillText(line.name, w / 2, 52, 240); g.font = '600 25px Arial, sans-serif'; ['MAX GROSS  30 480 KG', 'TARE  3 750 KG', 'NET  26 730 KG', 'CU. CAP.  67.7 CU.M'].forEach((t, i) => g.fillText(t, w / 2, 116 + i * 34, 236)); });
        const p = new THREE.PlaneGeometry(0.86, 0.86).toNonIndexed(); spread(move(p, L / 2 + 0.012, H * 0.7, -W / 4 + 0.03, quarter), mat(code), list).castShadow = false;
    });

    // dark, soft ground where the stacks stand
    const soft = paper(256, 64, (g) => { const s = g.createLinearGradient(0, 0, 0, 64); s.addColorStop(0, 'rgba(8,7,6,.75)'); s.addColorStop(1, 'rgba(8,7,6,0)'); g.fillStyle = s; g.fillRect(0, 0, 256, 64); });
    const edge = (w, x, z, turn) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.5), new THREE.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.set(-quarter, 0, turn); m.position.set(x, 0.01, z); scene.add(m); };
    edge((2 * cols + 1) * 2.78, -1, -22.8, 0); edge(39, -13.55, 1.4, quarter); edge(39, 16.55, -6, -quarter);

    // ship-to-shore cranes at the quay, light masts
    const crane = (x, z, s = 1, colour = '#3c5f86') => {
        const parts = []; const bar = (ax, ay, az, bx, by, bz, t) => { const d = new THREE.Vector3(bx - ax, by - ay, bz - az), g = new THREE.BoxGeometry(t, d.length(), t).toNonIndexed(); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2); parts.push(g); };
        [-9, 9].forEach((a) => { bar(a, 0, 0, a, 40, 0, 1.3); bar(a, 0, 22, a, 40, 22, 1.3); bar(a, 40, 0, a * 0.35, 62, 6, 0.9); bar(a, 40, 22, a * 0.35, 62, 6, 0.6); bar(a, 14, 0, a, 14, 22, 1); bar(a, 14, 0, a, 38, 22, 0.45); bar(a, 38, 0, a, 38, 22, 1.1); bar(a * 0.3, 39, -20, a * 0.3, 39, 62, 0.8); bar(a * 0.3, 42.5, -20, a * 0.3, 42.5, 62, 0.5); for (let i = 0; i < 20; i++) bar(a * 0.3, i % 2 ? 39 : 42.5, -20 + i * 4.1, a * 0.3, i % 2 ? 42.5 : 39, -15.9 + i * 4.1, 0.25); bar(a * 0.35, 62, 6, a * 0.3, 42.5, 52, 0.28); bar(a * 0.35, 62, 6, a * 0.3, 42.5, 32, 0.28); bar(a * 0.35, 62, 6, a * 0.3, 42, -18, 0.3); });
        [0, 22].forEach((q) => { bar(-9, 14, q, 9, 14, q, 1.1); bar(-9, 38, q, 9, 38, q, 1.3); }); bar(-3.2, 62, 6, 3.2, 62, 6, 0.9); const house = new THREE.BoxGeometry(6, 5, 11).toNonIndexed(); house.translate(0, 45, -10); parts.push(house);
        const m = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshStandardMaterial({ color: colour, roughness: 0.7, metalness: 0.1 })); m.scale.setScalar(s); m.position.set(x, 0, z); m.rotation.y = -0.5; scene.add(m);
    };
    crane(-46, -104, 0.92); crane(-4, -112, 0.92); crane(38, -104, 0.92, '#a24a32');
    [[-12, -20], [13.5, -20]].forEach(([x, z]) => { const g = mergeGeometries([new THREE.CylinderGeometry(0.1, 0.19, 24, 10).toNonIndexed().translate(0, 12, 0), new THREE.BoxGeometry(2.6, 0.16, 0.5).toNonIndexed().translate(0, 24, 0), ...[-1, -0.35, 0.35, 1].map((k) => new THREE.BoxGeometry(0.5, 0.35, 0.3).toNonIndexed().translate(k, 23.7, 0.3))]); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#8b9094', roughness: 0.5, metalness: 0.5 })); m.position.set(x, 0, z); m.castShadow = true; scene.add(m); });
    // concrete barriers with warning paint
    const stripe = paper(256, 64, (g, w, h) => { g.fillStyle = '#8f8a80'; g.fillRect(0, 0, w, h); g.fillStyle = '#a8842c'; for (let i = -2; i < 9; i += 2) { g.beginPath(); g.moveTo(i * 32, h); g.lineTo(i * 32 + 32, h); g.lineTo(i * 32 + 64, 0); g.lineTo(i * 32 + 32, 0); g.fill(); } g.globalAlpha = 0.35; for (let i = 0; i < 500; i++) { g.fillStyle = i % 2 ? '#5a5046' : '#d8d2c6'; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 4, 1 + rnd() * 4); } });
    const cut = new THREE.Shape([[-0.3, 0], [-0.3, 0.08], [-0.17, 0.3], [-0.1, 0.82], [0.1, 0.82], [0.17, 0.3], [0.3, 0.08], [0.3, 0]].map(([x, y]) => new THREE.Vector2(x, y)));
    const wall = new THREE.ExtrudeGeometry(cut, { depth: 3.6, bevelEnabled: false }); wall.translate(0, 0, -1.8); { const p = wall.attributes.position, u = wall.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getZ(i) / 3.6 + 0.5, p.getY(i) / 0.82); }
    const block = new THREE.InstancedMesh(wall, new THREE.MeshStandardMaterial({ map: stripe, roughness: 0.92 }), 8);
    for (let i = 0; i < 8; i++) { o.position.set(i < 4 ? -11.9 : 14.6, 0, 9 - (i % 4) * 5.4); o.rotation.y = (i % 3) * 0.02; o.updateMatrix(); block.setMatrixAt(i, o.matrix); } block.castShadow = block.receiveShadow = true; block.frustumCulled = false; scene.add(block);
};
