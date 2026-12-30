import { createScene, TIMES } from './introScene.js';
import logo from './container-logo.webp';

// Renders the opening film picture by picture. See render.py.
const q = new URLSearchParams(location.search); const width = +q.get('w'), height = +q.get('h'), ratio = +(q.get('r') || 1);
const canvas = document.getElementById('c');
createScene(canvas, logo, { width, height, ratio }).then((s) => {
    canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
    window.TIMES = TIMES;
    window.cut = () => s.cut(); // no motion blur over a jump in time
    window.shot = (t) => { const place = s.pose(t); const url = canvas.toDataURL('image/jpeg', 0.96); return { place, url }; };
    window.maskShot = (t) => { s.pose(t, true); s.mask(); return canvas.toDataURL('image/png'); };
    window.ready = true;
}).catch((e) => { window.fail = String(e.stack || e); });
