"""Play tests for the whole arcade in a headless browser (fast, and it does not need a visible window).

    cd zbzgames && python -m http.server 8765 --bind 127.0.0.1      (in another terminal)
    python -X utf8 tools/run_tests.py [--size 390x780] [id ...]      (no ids = every game, both sizes)

Prints one line per failure and a summary. Needs Chrome."""
import os, sys, re, json, subprocess, tempfile, shutil
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = next(p for p in [r'C:\Program Files\Google\Chrome\Application\chrome.exe',
                          r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
                          r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'] if os.path.exists(p))
TMP = tempfile.mkdtemp(prefix='zbztest')

def run(job):
    gid, w, h = job
    out = ''
    for budget in (400000, 1500000):
        try:
            out = subprocess.run([CHROME, '--headless=new', '--disable-gpu', f'--window-size={max(w, 800)},{h + 100}',
                                  f'--virtual-time-budget={budget}', f'--user-data-dir={os.path.join(TMP, f"p-{gid}-{w}")}',
                                  '--dump-dom', f'http://127.0.0.1:8765/tools/_auto.html?id={gid}&w={w}&h={h}'],
                                 capture_output=True, timeout=900).stdout.decode('utf-8', 'replace')
        except subprocess.TimeoutExpired:
            out = ''
        m = re.search(r'RESULT(.*?)END', out, re.S)
        if m:
            try:
                r = json.loads(m.group(1).replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>'))
            except ValueError:
                r = {'ok': False, 'notes': ['unreadable result'], 'errors': []}
            # The little local server sometimes refuses a connection under load: that is not a game fault.
            if 'start card is incomplete' in json.dumps(r.get('errors')) and budget == 400000:
                continue
            return gid, w, h, r
    return gid, w, h, {'ok': False, 'notes': ['NO RESULT (did not finish)'], 'errors': []}

if __name__ == '__main__':
    args = sys.argv[1:]
    sizes = [(390, 780), (1280, 800)]
    if '--size' in args:
        i = args.index('--size'); w, h = args[i + 1].split('x'); sizes = [(int(w), int(h))]; del args[i:i + 2]
    ids = args or sorted(f[:-3] for f in os.listdir(os.path.join(ROOT, 'play', 'games')) if f.endswith('.js'))
    jobs = [(g, w, h) for (w, h) in sizes for g in ids]
    bad = 0
    with ThreadPoolExecutor(2) as ex:
        for gid, w, h, r in ex.map(run, jobs):
            if not r.get('ok') or r.get('errors'):
                bad += 1
                print('FAIL', gid, f'{w}x{h}', json.dumps(r.get('notes'))[:300], json.dumps(r.get('errors'))[:400], flush=True)
    shutil.rmtree(TMP, ignore_errors=True)
    print(len(jobs), 'runs,', bad, 'failed')
