#!/usr/bin/env python3
"""Check lip sync in one close-up. Needs: pip install opencv-python-headless, ffmpeg.
usage: lipcheck.py VIDEO START SECONDS X,Y,W,H [strip.png]
X,Y,W,H = box round the NOSE in the first frame (bottom edge just above the mustache), in 720x1280 pixels.
Prints how far the mouth is from the voice. Minus = mouth moves before the voice. Aim for 0 to -33 ms.
The strip shows the mouth every 2 frames with a green voice meter on the left; always look at it too.
"""
import sys, subprocess, cv2, numpy as np
FPS = 30
v, a, d = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
x, y, w, h, *g = map(int, sys.argv[4].split(","))
dy, mh = g if g else (0, h)  # optional ,DY,MH: mouth window starts DY px under the box and is MH px tall (big mustache)
run = lambda *c: subprocess.run(["ffmpeg", "-v", "error", "-ss", str(a), "-t", str(d), "-i", v, *c, "-"], capture_output=True).stdout
fs = np.frombuffer(run("-vf", f"fps={FPS}", "-f", "rawvideo", "-pix_fmt", "bgr24"), np.uint8).reshape(-1, 1280, 720, 3)
s = np.frombuffer(run("-vn", "-ac", "1", "-ar", "16000", "-af", "highpass=250,lowpass=3500", "-f", "s16le"), np.int16) / 32768.
n = 16000 // FPS
k = len(s) // n
e = np.clip(20 * np.log10(np.sqrt((s[:k * n].reshape(k, n) ** 2).mean(1)) + 1e-3), -42, 0)
T = cv2.cvtColor(fs[0], cv2.COLOR_BGR2GRAY)[y:y + h, x:x + w]
m, st = [], []
for i, f in enumerate(fs):
    _, _, _, (mx, my) = cv2.minMaxLoc(cv2.matchTemplate(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), T, cv2.TM_CCOEFF_NORMED))
    c = f[my + h + dy:my + h + dy + mh, max(0, mx - w // 5):mx + w + w // 5]
    m.append((cv2.GaussianBlur(c, (9, 9), 0)[..., 2] < 62).mean())
    if i % 2 == 0:
        t = cv2.resize(c, (96, 90)); b = int(np.interp(e[min(i, k - 1)], [-42, -8], [0, 88])); t[90 - b:90, :7] = (0, 255, 0)
        cv2.putText(t, f"{a + i / FPS:.2f}", (10, 11), 0, .36, (0, 255, 255), 1); st.append(t)
m = np.array(m); k = min(k, len(m)); m, e = m[:k], e[:k]
z = lambda q: (q - q.mean()) / (q.std() + 1e-9)
r = [(float((z(m[j:]) * z(e[:k - j])).mean() if j >= 0 else (z(m[:j]) * z(e[-j:])).mean()), j) for j in range(-9, 10)]
c, j = max(r)
print(f"offset {j * 1000 // FPS:+d} ms, match {c:.2f} (at zero {r[9][0]:.2f}). Under 0.4 the number means little: trust the strip.")
if len(sys.argv) > 5:
    while len(st) % 20: st.append(np.zeros_like(st[0]))
    cv2.imwrite(sys.argv[5], np.vstack([np.hstack(st[i:i + 20]) for i in range(0, len(st), 20)]))
