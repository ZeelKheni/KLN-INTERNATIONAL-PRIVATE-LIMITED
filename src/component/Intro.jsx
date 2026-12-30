import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Volume2, VolumeX } from 'lucide-react';
import { calm, lockScroll, ScrollTrigger } from '@/lib/scroll';
import wideFilm from '../assets/film/wide.mp4';
import tallFilm from '../assets/film/tall.mp4';
import wideStill from '../assets/film/wide.webp';
import tallStill from '../assets/film/tall.webp';
import wideDoor from '../assets/film/wide.json';
import tallDoor from '../assets/film/tall.json';
import './intro.css';

const KEY = 'kln-intro';
const PREVIEW = import.meta.env.MODE === 'preview'; // the preview copy plays it again at every reload
let played = false;
const seen = () => { if (PREVIEW) return played; try { return !!sessionStorage.getItem(KEY); } catch { return played; } };
const remember = () => { played = true; try { sessionStorage.setItem(KEY, '1'); } catch { /* storage is off */ } };

// Once in a visit, only on the home page, and never for visitors who asked for less motion or to save data.
export const introWanted = () => {
    const yes = typeof window !== 'undefined' && !calm() && !navigator.connection?.saveData && !seen();
    if (yes) window.history.scrollRestoration = 'manual'; // after a reload the browser would jump back to the middle of the page
    return yes;
};

const mix = (a, b, k) => a + (b - a) * k;
const PATIENCE = 6000; // a slow connection gets the page, not a wait

// The film shows a container that falls, opens and comes nearer. It was rendered beforehand (folder /film), so it
// costs no more than any video. The website itself is laid over the doorway: `door` says where it is in each picture.
const Intro = ({ onStart, onDone }) => {
    const video = useRef(null);
    const keys = useRef(null);
    const film = useRef({});
    const [tall] = useState(() => window.innerWidth / window.innerHeight < 0.9);
    const [mute, setMute] = useState(true);
    const { fps, size, times, door } = tall ? tallDoor : wideDoor;

    useEffect(() => {
        let alive = true, frame = 0, started = false, opened = false;
        const el = video.current; const page = document.getElementById('root'); const html = document.documentElement;
        html.classList.add('intro-on'); window.scrollTo(0, 0); const lock = setTimeout(() => lockScroll(true), 0);
        const top = () => { if (window.scrollY) window.scrollTo(0, 0); }; window.addEventListener('scroll', top);
        const clear = () => { page.style.transform = ''; page.style.clipPath = ''; page.style.visibility = ''; };

        const finish = () => { if (!alive) return; alive = false; remember(); el.pause(); clear(); onDone(); };
        const place = (t) => {
            const d = door[Math.min(Math.round(t * fps), Math.round(times.end * fps))];
            if (!d) { page.style.visibility = 'hidden'; return; }
            const vw = window.innerWidth, vh = window.innerHeight, k = Math.max(vw / size[0], vh / size[1]);
            const w = size[0] * k, h = size[1] * k, ox = (vw - w) / 2, oy = (vh - h) / 2;
            const [x0, y0, x1, y1] = [ox + d.r[0] * w, oy + d.r[1] * h, ox + d.r[2] * w, oy + d.r[3] * h];
            const rw = (x1 - x0) / vw, rh = (y1 - y0) / vh, s = Math.min(1, mix(Math.min(rw, rh), Math.max(rw, rh), d.f)), f = s < 1 ? 1 : 0;
            const x = f * ((x0 + x1) / 2 - (vw * s) / 2), y = f * ((y0 + y1) / 2 - (vh * s) / 2);
            page.style.visibility = '';
            page.style.transform = f ? `translate(${x}px,${y}px) scale(${s})` : '';
            page.style.clipPath = `polygon(${d.p.map(([a, b]) => `${((ox + a * w - x) / s).toFixed(1)}px ${((oy + b * h - y) / s).toFixed(1)}px`).join(',')})`;
        };
        const step = (t) => {
            if (!alive) return;
            if (!opened && t > times.doors - 0.35) { opened = true; onStart(); }
            keys.current.style.opacity = t > times.zoom + 0.5 ? 0 : 1;
            place(t);
            if (t >= times.end - 0.5 / fps) finish(); else next();
        };
        // The browser says which picture of the film is on the screen, so page and film move together.
        const next = () => { frame = el.requestVideoFrameCallback ? el.requestVideoFrameCallback((_, m) => step(m.mediaTime)) : requestAnimationFrame(() => step(el.currentTime)); };
        place(0);

        const play = async () => {
            el.muted = false;
            try { await el.play(); } catch { // browsers allow sound only after a click
                if (!alive) return;
                el.muted = true;
                try { await el.play(); } catch { finish(); return; } // for example a phone in low power mode
            }
            if (!alive) return;
            started = true; setMute(el.muted);
        };
        film.current = {
            skip: finish,
            sound: () => { if (el.muted) { el.currentTime = 0; opened = false; el.muted = false; setMute(false); el.play().catch(() => {}); } else { el.muted = true; setMute(true); } },
        };
        const slow = setTimeout(() => { if (!started) finish(); }, PATIENCE);
        // If the film stops for want of data, the visitor also gets the page.
        let stuck = 0; const stall = () => { clearTimeout(stuck); if (started) stuck = setTimeout(finish, 2500); }; const go = () => clearTimeout(stuck);
        el.addEventListener('waiting', stall); el.addEventListener('playing', go);
        el.addEventListener('error', finish); el.addEventListener('ended', finish);
        const key = (e) => e.key === 'Escape' && finish(); window.addEventListener('keydown', key);
        next(); play();

        return () => {
            alive = false; clearTimeout(lock); clearTimeout(slow); clearTimeout(stuck); el.removeEventListener('waiting', stall); el.removeEventListener('playing', go); el.removeEventListener('error', finish); el.removeEventListener('ended', finish);
            if (el.cancelVideoFrameCallback) el.cancelVideoFrameCallback(frame); else cancelAnimationFrame(frame);
            window.removeEventListener('keydown', key); window.removeEventListener('scroll', top); window.history.scrollRestoration = 'auto';
            clear(); html.classList.remove('intro-on'); lockScroll(false); requestAnimationFrame(() => ScrollTrigger.refresh());
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return createPortal(
        <>
            <div className="intro" role="img" aria-label="A KLN container lands, opens, and the website appears">
                <video ref={video} src={tall ? tallFilm : wideFilm} poster={tall ? tallStill : wideStill} playsInline preload="auto" disablePictureInPicture />
            </div>
            <div ref={keys} className="intro-keys">
                <button type="button" onClick={() => film.current.sound?.()}>{mute ? <><VolumeX size={20} /> Play with sound</> : <><Volume2 size={20} /> Sound on</>}</button>
                <button type="button" onClick={() => film.current.skip?.()}>Skip</button>
            </div>
        </>, document.body,
    );
};

export default Intro;
