#!/usr/bin/env python3
"""Make portrait (9:16) cuts of the hero videos for phones.

Each video gets keyframes of where the subject is, as a percent of the frame
width. The crop window follows those points, holding still between scenes and
jumping at each scene cut, so the person working stays in the middle of a phone
screen. Output: build/media/video/<name>-portrait.mp4 (540x960).
"""
import os, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_W, SRC_H = 1920, 1080
CROP_W = round(SRC_H * 9 / 16 / 2) * 2  # 608

# (time in seconds, subject centre as % of width). A repeated time is a hard cut.
KEYS = {
    'home': ('8e89ceb3d17630a627c3a60e50d6225c', [
        (0, 54), (4.3, 54),
        (4.32, 22), (8.58, 22),
        (8.6, 76), (10, 78), (11.5, 82), (13, 84)]),
    'pressure-washing': ('fbf274be948ffbf938bf667e2bf1837f', [
        (0, 21), (4.98, 21),
        (5.0, 75), (6, 76), (7, 81), (8, 84), (10, 84)]),
    'gutter-cleaning': ('64d0a94b41b8a31605a88ff7402b6351', [
        (0, 79), (0.5, 73), (1, 65), (1.5, 58), (2, 48), (2.5, 42), (3, 36),
        (3.5, 32), (4, 29), (5, 29), (5.5, 31), (6.5, 33), (8, 36)]),
    'window-cleaning': ('b1d4b823d8243bd04ce6814db70ae3db', [
        (0, 62), (1, 64), (2, 63), (4, 61), (6, 63), (7, 66), (8.5, 71)]),
}


def x_px(pct):
    x = SRC_W * pct / 100 - CROP_W / 2
    return max(0, min(SRC_W - CROP_W, x))


def expr(keys):
    # piecewise linear in t, built from the last segment backwards
    out = f'{x_px(keys[-1][1]):.1f}'
    for (t0, p0), (t1, p1) in reversed(list(zip(keys, keys[1:]))):
        a, b = x_px(p0), x_px(p1)
        seg = f'{a:.1f}' if t1 - t0 < 0.05 or a == b else f'{a:.1f}+({b - a:.1f})*(t-{t0})/{t1 - t0:.3f}'
        out = f'if(lt(t,{t1}),{seg},{out})'
    return out


if __name__ == '__main__':
    os.makedirs(os.path.join(ROOT, 'build/media/video'), exist_ok=True)
    for name, (blob, keys) in KEYS.items():
        src = os.path.join(ROOT, 'src/blobs', blob + '.mp4')
        dst = os.path.join(ROOT, 'build/media/video', name + '-portrait.mp4')
        vf = f"fps=30,crop={CROP_W}:{SRC_H}:'{expr(keys)}':0,scale=540:960"
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-an', '-vf', vf,
                        '-c:v', 'libx264', '-preset', 'slow', '-crf', '30', '-profile:v', 'high',
                        '-pix_fmt', 'yuv420p', '-movflags', '+faststart', dst], check=True)
        print(name, os.path.getsize(dst) // 1024, 'KB')
