"""Continent maps for World Atlas: every country as a shape, other land in grey.
   usage: node world_dump.js && python world_maps.py"""
import json, io, os, math, collections
from build_maps import area, projector, simplify, clean, path, label_point, polys, OUT, HERE, W
world = json.load(io.open(os.path.join(HERE, 'world.json'), encoding='utf-8'))      # {continent: [[cc, name], ...]}
feats = json.load(io.open(os.path.join(HERE, 'admin0_10m.geojson'), encoding='utf-8'))['features']
WIN = {  # lon0, lat0, lon1, lat1
 'Africa': (-26, -36, 60, 38.5), 'Asia': (25, -11.5, 148, 56), 'Europe': (-25, 34, 46, 71.5),
 'North America': (-168, 6.5, -52, 73), 'South America': (-83, -56.5, -33, 13.5), 'Oceania': (111, -48, 212, 21),
}
FIX = {'Somaliland': 'SO'}

def clip(r, x0, y0, x1, y1):
    """keep the part of a ring inside a rectangle"""
    for edge in range(4):
        if not r: break
        inside = [lambda p: p[0] >= x0, lambda p: p[0] <= x1, lambda p: p[1] >= y0, lambda p: p[1] <= y1][edge]
        def cross(a, b):
            if edge < 2:
                x = x0 if edge == 0 else x1; t = (x - a[0]) / (b[0] - a[0]); return (x, a[1] + t * (b[1] - a[1]))
            y = y0 if edge == 2 else y1; t = (y - a[1]) / (b[1] - a[1]); return (a[0] + t * (b[0] - a[0]), y)
        out = []
        for i in range(len(r)):
            a, b = r[i - 1], r[i]
            if inside(b):
                if not inside(a): out.append(cross(a, b))
                out.append(b)
            elif inside(a): out.append(cross(a, b))
        r = out
    return r

def build(cont):
    lo0, la0, lo1, la1 = WIN[cont]
    want = {cc: n for cc, n in world[cont]}
    edge = [(lo0 + (lo1 - lo0) * i / 20.0, la) for la in (la0, la1) for i in range(21)] + [(lo, la0 + (la1 - la0) * i / 20.0) for lo in (lo0, lo1) for i in range(21)]
    pr = projector(edge)
    ex = [pr(*p) for p in edge]
    raw = []; lab = {}
    for f in feats:
        p = f['properties']; cc = p['ISO_A2_EH'] if p['ISO_A2_EH'] != '-99' else p['ISO_A2']
        cc = FIX.get(p['NAME'], cc)
        if p['TYPE'] in ('Dependency', 'Lease') and cc in want: cc = '-'
        if cc in want: lab.setdefault(cc, (p['LABEL_X'], p['LABEL_Y']))
        for poly in polys(f):
            for k, ring in enumerate(poly):
                r = [(x + 360 if (cont == 'Oceania' and x < 0) else x, y) for x, y in ring]
                if r[0] == r[-1]: r.pop()
                xs = [q[0] for q in r]; ys = [q[1] for q in r]
                if max(xs) < lo0 - 15 or min(xs) > lo1 + 15 or max(ys) < la0 - 12 or min(ys) > la1 + 12: continue
                if max(xs) - min(xs) > 300: continue
                raw.append((cc, [pr(*pt) for pt in r], (sum(xs) / len(xs), sum(ys) / len(ys))))
    # the frame: the listed countries, no wider than the window
    own = [q for cc, r, c in raw if cc in want and lo0 <= c[0] <= lo1 and la0 <= c[1] <= la1 for q in r]
    bx0 = max(min(q[0] for q in own), min(q[0] for q in ex)); bx1 = min(max(q[0] for q in own), max(q[0] for q in ex))
    by0 = max(min(q[1] for q in own), min(q[1] for q in ex)); by1 = min(max(q[1] for q in own), max(q[1] for q in ex))
    mx = (bx1 - bx0) * .02; bx0 -= mx; bx1 += mx; by0 -= mx; by1 += mx
    sc = W / (bx1 - bx0); H = (by1 - by0) * sc
    px = lambda lon, lat: ((pr(lon, lat)[0] - bx0) * sc, (pr(lon, lat)[1] - by0) * sc)
    shapes = collections.defaultdict(list); bg = []
    for cc, r, c in raw:
        q = clip([((x - bx0) * sc, (y - by0) * sc) for x, y in r], -4, -4, W + 4, H + 4)
        q = clean([(int(round(x)), int(round(y))) for x, y in q])
        if len(q) >= 3: (shapes[cc] if cc in want else bg).append(q)
    nb = collections.defaultdict(set)
    for rs in list(shapes.values()) + [bg]:
        for r in rs:
            for i in range(len(r)): nb[r[i]].add(r[i - 1]); nb[r[i]].add(r[(i + 1) % len(r)])
    pinned = set(p for p, v in nb.items() if len(v) > 2)
    owner = collections.defaultdict(set)
    for cc, rs in shapes.items():
        for r in rs:
            for i in range(len(r)): owner[frozenset((r[i], r[(i + 1) % len(r)]))].add(cc)
    adj = collections.defaultdict(set)
    for v in owner.values():
        for x in v: adj[x] |= v - {x}
    shade = {}
    for k, cc in enumerate(sorted(want, key=lambda x: -len(adj[x]))):
        used = set(shade[n] for n in adj[cc] if n in shade); free = [c for c in range(5) if c not in used] or [0]
        shade[cc] = free[0] if adj[cc] else free[k % len(free)]
    items = {}; pins = 0
    for cc, name in world[cont]:
        rs = [r for r in (simplify(r, pinned, 1.2) for r in shapes.get(cc, [])) if len(r) >= 3 and abs(area(r)) > 0.5]
        if not rs:
            x, y = px(lab[cc][0] + (360 if cont == 'Oceania' and lab[cc][0] < 0 else 0), lab[cc][1]) if cc in lab else (0, 0)
            assert cc in lab, (cont, cc, name)
            items[name] = ['', round(x), round(y), 0, shade[cc]]; pins += 1; print('     pin', name, round(x), round(y)); continue
        big = max(rs, key=lambda r: abs(area(r)))
        rs = [r for r in rs if r is big or abs(area(r)) >= 6]
        lx, ly = label_point(rs)
        items[name] = [path(rs), round(lx), round(ly), round(math.sqrt(abs(area(big)))), shade[cc]]
    bgs = [r for r in (simplify(r, pinned, 1.6) for r in bg) if len(r) >= 3 and abs(area(r)) >= 10]
    print('  %-14s %d countries, %d as pins, %d other shapes, %dx%d' % (cont, len(items), pins, len(bgs), W, H))
    return {'vb': [0, 0, int(W), int(round(H))], 'fr': [], 'by': 'Natural Earth', 'bg': path(bgs), 'it': items}

if __name__ == '__main__':
    data = {c: build(c) for c in world}
    js = '/* ZBZGames™ map shapes. Outlines: Natural Earth.  Copyright © ZyeemZia */\nwindow.ZBZ_MAP=%s;\n' % json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    io.open(os.path.join(OUT, 'world-atlas.js'), 'w', encoding='utf-8', newline='\n').write(js)
    print('world-atlas %.1f KB' % (len(js.encode('utf-8')) / 1024.0))
