"""Card art for the arcade home page: photographs every game, started, in a headless browser and
saves play/art/<id>.webp (480x300). Local tool, run by hand after a game's look changes:

    cd zbzgames && python -m http.server 8765 --bind 127.0.0.1      (in another terminal)
    python -X utf8 tools/make_art.py [id ...]                        (no ids = every game)

Needs Chrome and Pillow. Then rebuild with tools/build_arcade.py."""
import os, sys, subprocess, tempfile, shutil
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageStat

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = next(p for p in [r'C:\Program Files\Google\Chrome\Application\chrome.exe',
                          r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
                          r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'] if os.path.exists(p))
OUT = os.path.join(ROOT, 'play', 'art')
TMP = tempfile.mkdtemp(prefix='zbzart')

def shoot(gid):
    png = os.path.join(TMP, gid + '.png')
    for budget in (8000, 16000, 30000):
        try:
          subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--window-size=640,400',
                          f'--virtual-time-budget={budget}', f'--user-data-dir={os.path.join(TMP, "p-" + gid)}',
                          f'--screenshot={png}', f'http://127.0.0.1:8765/tools/_shot.html?id={gid}'],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)
        except subprocess.TimeoutExpired:
            pass
        # A nearly flat picture means the game had not started yet: try again with more time.
        if os.path.exists(png) and ImageStat.Stat(Image.open(png).convert('L')).stddev[0] > 14:
            break
    if not os.path.exists(png):
        return gid, 0
    im = Image.open(png).convert('RGB').resize((480, 300), Image.LANCZOS)
    dst = os.path.join(OUT, gid + '.webp')
    im.save(dst, 'WEBP', quality=72, method=6)
    return gid, os.path.getsize(dst)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    have = set(os.listdir(OUT)) if '--missing' in sys.argv else set()
    ids = [a for a in sys.argv[1:] if a != '--missing'] or sorted(f[:-3] for f in os.listdir(os.path.join(ROOT, 'play', 'games')) if f.endswith('.js') and f[:-3] + '.webp' not in have)
    total = 0
    with ThreadPoolExecutor(2) as ex:
        for gid, size in ex.map(shoot, ids):
            total += size
            print(gid, size if size else 'FAILED', flush=True)
    shutil.rmtree(TMP, ignore_errors=True)
    print(len(ids), 'games,', total // 1024, 'KB')
