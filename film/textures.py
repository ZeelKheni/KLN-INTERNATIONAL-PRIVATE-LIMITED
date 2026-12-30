"""Makes film/port/detail.png, a tile that repeats without a seam: R = small height of the paint (orange peel, dents, scratches), G = where rust starts, B = dirt that ran down with the rain."""
import numpy as np, cv2
N = 1024; r = np.random.default_rng(7); fx = np.fft.fftfreq(N)[None] * N; fy = np.fft.fftfreq(N)[:, None] * N
def noise(lo, hi, p=0.0, sx=1, sy=1):
    k = np.hypot(fx * sx, fy * sy); w = np.where((k >= lo) & (k <= hi), np.maximum(k, 1) ** -p, 0)
    a = np.fft.ifft2(np.fft.fft2(r.standard_normal((N, N))) * w).real; return (a - a.mean()) / a.std()
def unit(a, s=2.6): return np.clip(a / (2 * s) + .5, 0, 1)
dents = noise(2, 9, 1.0); peel = noise(120, 330, .4); fine = noise(300, 512)
scr = np.zeros((N, N), np.float32)
for _ in range(240):
    x, y = r.uniform(0, N, 2); a = r.normal(0, .5) + (r.random() > .7) * np.pi / 2; l = r.uniform(12, 150) ; d = np.array([np.cos(a), np.sin(a)]) * l
    for ox in (-N, 0, N):
        for oy in (-N, 0, N): cv2.line(scr, (int(x + ox), int(y + oy)), (int(x + ox + d[0]), int(y + oy + d[1])), float(r.uniform(.3, 1)), 1, cv2.LINE_AA)
R = np.clip(.5 + .16 * dents + .035 * peel + .02 * fine - .3 * scr, 0, 1)
rust = noise(3, 400, 1.15) + .35 * noise(40, 400, .6); G = np.clip(unit(rust) + .22 * scr, 0, 1)
run = noise(6, 300, .8, 1, 14); B = unit(run)
cv2.imwrite('film/port/detail.png', (np.dstack([B, G, R]) * 255).astype('uint8'))
