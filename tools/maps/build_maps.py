"""Turn open boundary data into small drawn maps for the map games.
   usage: python build_maps.py [game ...]   writes play/maps/<game>.js and preview.html"""
import json, io, os, sys, math, heapq, collections
from match import games, match, PINS, HERE
OUT = r'C:\Users\Zoy\Desktop\ZyeemZia-Sites\zbzgames\play\maps'
W = 1000.0
# item -> (centre x, centre y, width) as fractions of the main map: drawn apart in its own little frame
INSETS = {
 'usa-states': {'Alaska': (0.12, 0.90, 0.24), 'Hawaii': (0.33, 0.97, 0.12)},
 'france-regions': {'Guadeloupe': (-0.09, 0.10, 0.09), 'Martinique': (-0.09, 0.29, 0.07), 'French Guiana': (-0.09, 0.50, 0.11), 'Réunion': (-0.09, 0.72, 0.08), 'Mayotte': (-0.09, 0.90, 0.06)},
 'spain-regions': {'Canary Islands': (0.16, 1.06, 0.30)},
 'japan-prefectures': {'Okinawa': (0.22, 0.24, 0.26)},
}
CREDIT = {'gb:BGD-ADM2': 'geoBoundaries (BBS, OCHA)', 'gb:NPL-ADM1': 'geoBoundaries (Survey Department of Nepal)', 'gb:IDN-ADM1': 'geoBoundaries, © OpenStreetMap contributors'}

def area(r): return sum(r[i][0] * r[i + 1 - len(r)][1] - r[i + 1 - len(r)][0] * r[i][1] for i in range(len(r))) / 2.0
def centroid(r):
    a = area(r)
    if abs(a) < 1e-12: return (sum(p[0] for p in r) / len(r), sum(p[1] for p in r) / len(r))
    cx = cy = 0
    for i in range(len(r)):
        x0, y0 = r[i]; x1, y1 = r[(i + 1) % len(r)]; c = x0 * y1 - x1 * y0
        cx += (x0 + x1) * c; cy += (y0 + y1) * c
    return (cx / (6 * a), cy / (6 * a))

def polys(f):
    g = f['geometry']
    return g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]

def projector(pts):
    """a projection fitted to these lon/lat points"""
    lons = [p[0] for p in pts]; lats = [p[1] for p in pts]
    la0, la1 = min(lats), max(lats); lo0 = (min(lons) + max(lons)) / 2; mid = (la0 + la1) / 2
    if abs(mid) < 23 or la1 - la0 < 3:
        k = math.cos(math.radians(mid))
        return lambda lon, lat: ((lon - lo0) * k, -lat)
    p1 = math.radians(la0 + (la1 - la0) / 6); p2 = math.radians(la1 - (la1 - la0) / 6)
    n = (math.sin(p1) + math.sin(p2)) / 2; C = math.cos(p1) ** 2 + 2 * n * math.sin(p1); r0 = math.sqrt(max(0, C - 2 * n * math.sin(math.radians(mid)))) / n
    def pr(lon, lat):
        r = math.sqrt(max(0, C - 2 * n * math.sin(math.radians(lat)))) / n; t = n * math.radians(lon - lo0)
        return (math.degrees(r * math.sin(t)), -math.degrees(r0 - r * math.cos(t)))
    return pr

def simplify(ring, pinned, tol):
    """drop points whose triangle with their neighbours is tiny (Visvalingam); pinned points stay"""
    n = len(ring)
    if n <= 4: return ring
    prev = list(range(-1, n - 1)); nxt = list(range(1, n + 1)); prev[0] = n - 1; nxt[n - 1] = 0
    alive = [True] * n; left = n
    def tri(i):
        a, b, c = ring[prev[i]], ring[i], ring[nxt[i]]
        return abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2.0
    h = [(tri(i), i) for i in range(n) if ring[i] not in pinned]
    heapq.heapify(h)
    while h and left > 4:
        a, i = heapq.heappop(h)
        if not alive[i]: continue
        cur = tri(i)
        if cur > a + 1e-9: heapq.heappush(h, (cur, i)); continue
        if cur > tol: break
        alive[i] = False; left -= 1
        p, q = prev[i], nxt[i]; nxt[p] = q; prev[q] = p
        for j in (p, q):
            if ring[j] not in pinned: heapq.heappush(h, (tri(j), j))
    return [ring[i] for i in range(n) if alive[i]]

def clean(r):
    out = []
    for p in r:
        if not out or out[-1] != p: out.append(p)
    while len(out) > 1 and out[0] == out[-1]: out.pop()
    ch = True
    while ch and len(out) > 2:          # spikes: A B A
        ch = False
        for i in range(len(out)):
            if out[i - 1] == out[(i + 1) % len(out)]:
                j = (i + 1) % len(out)
                for k in sorted((i, j), reverse=True): out.pop(k)
                ch = True; break
    return out if len(out) >= 3 else []

def dissolve(rings):
    """union of rings that share borders: shared edges cancel, the rest chain into rings"""
    edges = collections.Counter()
    for r in rings:
        for i in range(len(r)):
            a, b = r[i], r[(i + 1) % len(r)]
            if a != b: edges[(a, b)] += 1
    out = collections.defaultdict(list)
    for (a, b), c in edges.items():
        c -= edges.get((b, a), 0)
        for _ in range(max(0, c)): out[a].append(b)
    res = []
    while out:
        a = next(iter(out)); ring = [a]; cur = a
        while True:
            l = out.get(cur)
            if not l: break
            b = l.pop()
            if not l: del out[cur]
            if b == a: break
            ring.append(b); cur = b
        ring = clean(ring)
        if ring: res.append(ring)
    return res

def path(rings):
    d = []
    for r in rings:
        x, y = r[0]; s = 'M%d %d' % (x, y)
        for p in r[1:]:
            dx, dy = p[0] - x, p[1] - y; x, y = p
            if dy == 0: s += 'h%d' % dx
            elif dx == 0: s += 'v%d' % dy
            else: s += 'l%d %d' % (dx, dy) if dy >= 0 else 'l%d%d' % (dx, dy)
        d.append(s + 'z')
    return ''.join(d)

def label_point(rings):
    big = max(rings, key=lambda r: abs(area(r)))
    ys = [p[1] for p in big]; y0, y1 = min(ys), max(ys); best = None
    for k in range(1, 8):
        y = y0 + (y1 - y0) * k / 8.0 + 0.37; xs = []
        for r in rings:
            for i in range(len(r)):
                a, b = r[i], r[(i + 1) % len(r)]
                if (a[1] > y) != (b[1] > y): xs.append(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]))
        xs.sort()
        for i in range(0, len(xs) - 1, 2):
            w = xs[i + 1] - xs[i]; sc = w * (1 - abs(k - 4) * 0.12)
            if best is None or sc > best[0]: best = (sc, (xs[i] + xs[i + 1]) / 2, y)
    c = centroid(big)
    return (best[1], best[2]) if best else c

def build(gid, s):
    res, miss, unused = match(gid, s)
    assert not miss, (gid, miss)
    insets = INSETS.get(gid, {})
    raw = {}                                   # item -> list of rings (lon, lat), holes included
    for it, fl in res.items():
        rs = []
        for f in fl:
            for poly in polys(f):
                for k, ring in enumerate(poly):
                    r = [(p[0], p[1]) for p in ring]
                    if r and r[0] == r[-1]: r.pop()
                    if len(r) >= 3:
                        if (area(r) > 0) != (k == 0): r.reverse()      # outer rings one way, holes the other
                        rs.append(r)
        raw[it] = rs
    # a country that crosses the date line (Russia, Alaska) is unwrapped
    for it, rs in raw.items():
        lons = [p[0] for r in rs for p in r]
        if lons and max(lons) - min(lons) > 180:
            side = 1 if sum(1 for x in lons if x > 0) >= len(lons) / 2 else -1
            raw[it] = [[(x + 360 if side > 0 and x < 0 else x - 360 if side < 0 and x > 0 else x, y) for x, y in r] for r in rs]
    if gid == 'russia-districts':
        raw = {it: [[(x + 360 if x < 0 else x, y) for x, y in r] for r in rs] for it, rs in raw.items()}
    main = [it for it in raw if it not in insets]
    # far-away specks would shrink the whole map: keep the core
    allr = [(it, r) for it in main for r in raw[it]]
    tot = sum(abs(area(r)) for _, r in allr) or 1
    core = [r for _, r in allr if abs(area(r)) > tot * 0.004] or [r for _, r in allr]
    xs = [p[0] for r in core for p in r]; ys = [p[1] for r in core for p in r]
    mx, my = (max(xs) - min(xs)) * 0.15, (max(ys) - min(ys)) * 0.15
    box = (min(xs) - mx, min(ys) - my, max(xs) + mx, max(ys) + my)
    inside = lambda r: box[0] <= centroid(r)[0] <= box[2] and box[1] <= centroid(r)[1] <= box[3]
    for it in main:
        keep = [r for r in raw[it] if inside(r)]
        if keep: raw[it] = keep
    pins = {it: PINS[(gid, it)] for it in s['items'] if (gid, it) in PINS}
    pr = projector([p for it in main for r in raw[it] for p in r])
    P = {it: [[pr(*p) for p in r] for r in raw[it]] for it in main}
    xs = [p[0] for rs in P.values() for r in rs for p in r]; ys = [p[1] for rs in P.values() for r in rs for p in r]
    x0, y0 = min(xs), min(ys); sc = W / (max(xs) - x0); H = (max(ys) - y0) * sc
    if H > 1250: sc *= 1250 / H; H = 1250
    Wm = (max(xs) - x0) * sc
    Q = {it: [[((x - x0) * sc, (y - y0) * sc) for x, y in r] for r in rs] for it, rs in P.items()}
    pinpt = {it: ((pr(*ll)[0] - x0) * sc, (pr(*ll)[1] - y0) * sc) for it, ll in pins.items()}
    frames = []
    for it, (fx, fy, fw) in insets.items():
        p2 = projector([p for r in raw[it] for p in r])
        rs = [[p2(*p) for p in r] for r in raw[it]]
        ax = [p[0] for r in rs for p in r]; ay = [p[1] for r in rs for p in r]
        k = fw * Wm / (max(ax) - min(ax)); cx, cy = fx * Wm, fy * H
        ox, oy = cx - (max(ax) - min(ax)) * k / 2, cy - (max(ay) - min(ay)) * k / 2
        Q[it] = [[((x - min(ax)) * k + ox, (y - min(ay)) * k + oy) for x, y in r] for r in rs]
        pad = 10
        frames.append([ox - pad, oy - pad, (max(ax) - min(ax)) * k + 2 * pad, (max(ay) - min(ay)) * k + 2 * pad])
    # whole numbers: shared borders land on the same points
    Q = {it: [c for c in (clean([(int(round(x)), int(round(y))) for x, y in r]) for r in rs) if c] for it, rs in Q.items()}
    Q = {it: dissolve(rs) if len(res[it]) > 1 else rs for it, rs in Q.items()}
    # corners where three places meet must not move
    nb = collections.defaultdict(set)
    for rs in Q.values():
        for r in rs:
            for i in range(len(r)): nb[r[i]].add(r[i - 1]); nb[r[i]].add(r[(i + 1) % len(r)])
    pinned = set(p for p, v in nb.items() if len(v) > 2)
    # neighbours get different shades
    owner = collections.defaultdict(set)
    for it, rs in Q.items():
        for r in rs:
            for i in range(len(r)): owner[frozenset((r[i], r[(i + 1) % len(r)]))].add(it)
    adj = collections.defaultdict(set)
    for v in owner.values():
        for x in v: adj[x] |= v - {x}
    shade = {}
    for k, it in enumerate(sorted(s['items'], key=lambda x: -len(adj[x]))):
        usedc = set(shade[n] for n in adj[it] if n in shade)
        free = [c for c in range(5) if c not in usedc] or [0]
        shade[it] = free[k % len(free)] if not adj[it] else free[0]
    items = {}
    for it in s['items']:
        if it in pinpt: items[it] = ['', round(pinpt[it][0]), round(pinpt[it][1]), 0, shade[it]]; continue
        rs = [simplify(r, pinned, 1.3) for r in Q[it]]
        rs = [r for r in rs if len(r) >= 3]
        big = max(rs, key=lambda r: abs(area(r)))
        rs = [r for r in rs if r is big or abs(area(r)) >= 7]
        lx, ly = label_point(rs)
        items[it] = [path(rs), round(lx), round(ly), round(math.sqrt(abs(area(big)))), shade[it]]
    ax = [0, Wm] + [f[0] for f in frames] + [f[0] + f[2] for f in frames]; ay = [0, H] + [f[1] for f in frames] + [f[1] + f[3] for f in frames]
    vb = [int(math.floor(min(ax))) - 6, int(math.floor(min(ay))) - 6, 0, 0]; vb[2] = int(math.ceil(max(ax))) + 6 - vb[0]; vb[3] = int(math.ceil(max(ay))) + 6 - vb[1]
    src = sorted(set(CREDIT.get(a, 'Natural Earth') for a in __import__('match').ADMIN[gid]))
    return {'vb': vb, 'fr': [[round(v) for v in f] for f in frames], 'by': ', '.join(src), 'it': items}

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    only = sys.argv[1:]; prev = []
    for gid, sets in games.items():
        if only and gid not in only: continue
        data = {}
        for s in sets:
            if s['map']: data[s['label']] = build(gid, s)
        js = '/* ZBZGames\u2122 map shapes. Outlines: %s.  Copyright \u00a9 ZyeemZia */\nwindow.ZBZ_MAP=%s;\n' % ('; '.join(sorted(set(d['by'] for d in data.values()))), json.dumps(data, ensure_ascii=False, separators=(',', ':')))
        io.open(os.path.join(OUT, gid + '.js'), 'w', encoding='utf-8', newline='\n').write(js)
        print('%-26s %6.1f KB  %s' % (gid, len(js.encode('utf-8')) / 1024.0, ' | '.join('%s %dx%d' % (k, d['vb'][2], d['vb'][3]) for k, d in data.items())))
        for k, d in data.items():
            n = len(d['it'])
            prev.append('<figure><figcaption>%s / %s</figcaption><svg viewBox="%s" style="width:420px;background:#0b1730">%s%s</svg></figure>' % (gid, k, ' '.join(map(str, d['vb'])),
                ''.join('<rect x="%d" y="%d" width="%d" height="%d" fill="none" stroke="#567"/>' % tuple(f) for f in d['fr']),
                ''.join(('<path d="%s" fill="hsl(%d 60%% 45%%)" stroke="#fff" stroke-width="1.2" fill-rule="evenodd"><title>%s</title></path>' % (v[0], i * 360 // n, nm) if v[0] else '') + '<circle cx="%d" cy="%d" r="%d" fill="#000" opacity=".6"/>' % (v[1], v[2], 4 if v[0] else 12) for i, (nm, v) in enumerate(d['it'].items()))))
    io.open(os.path.join(HERE, 'preview.html'), 'w', encoding='utf-8').write('<body style="background:#111;color:#ccc;font:14px sans-serif;display:flex;flex-wrap:wrap;gap:8px">' + ''.join(prev))
