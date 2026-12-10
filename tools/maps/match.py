"""Match every map-game item to boundary features. Shared by the report and the build."""
import json, io, os, re, unicodedata, collections
HERE = os.path.dirname(os.path.abspath(__file__))
games = json.load(io.open(os.path.join(HERE, 'games.json'), encoding='utf-8'))
_fs = None
_gb = {}
def feats():
    global _fs
    if _fs is None:
        _fs = collections.defaultdict(list)
        for f in json.load(io.open(os.path.join(HERE, 'admin1.geojson'), encoding='utf-8'))['features']:
            _fs[f['properties']['admin']].append(f)
    return _fs
def source(a):
    if a.startswith('gb:'):
        if a not in _gb:
            d = json.load(io.open(os.path.join(HERE, 'gb', a[3:] + '.geojson'), encoding='utf-8'))['features']
            for f in d: f['properties'] = {'name': f['properties']['shapeName'], 'admin': a}
            _gb[a] = d
        return _gb[a]
    return feats().get(a, [])

def norm(s):
    if not s: return ''
    s = str(s).replace('Đ', 'D').replace('đ', 'd').replace('Ð', 'D').replace('ı', 'i').replace('ø', 'o').replace('ł', 'l')
    s = unicodedata.normalize('NFKD', s)
    s = ''.join(c for c in s if not unicodedata.combining(c)).lower()
    s = re.sub(r"\b(province|state|region|oblast|prefecture|governorate|zone|district|division|city|emirate|of|the|and|de|del|la|el|al|ash|ar|y)\b", ' ', s.replace('&', ' '))
    return re.sub(r'[^a-z0-9]', '', s)

def names(p):
    out = set()
    for k in ('name', 'name_en', 'gn_name', 'woe_name', 'woe_label', 'name_local'):
        if p.get(k): out.add(norm(str(p[k]).split(',')[0]))
    for a in str(p.get('name_alt') or '').split('|'): out.add(norm(a))
    out.discard('')
    return out
def strict(p): return {norm(p.get('name')), norm(p.get('name_en'))} - {''}

G = {}
exec(io.open(os.path.join(HERE, 'rules.py'), encoding='utf-8').read(), G)
ADMIN, RULES, ALIAS, PINS, SKIP = G['ADMIN'], G['RULES'], G['ALIAS'], G.get('PINS', {}), G.get('SKIP', {})

def pick(fl, w):
    """features for one selector"""
    if w.startswith('='): return [f for f in fl if f['properties'].get('name') == w[1:]]
    if w.startswith('iso:'): return [f for f in fl if f['properties'].get('iso_3166_2') == w[4:]]
    if w.startswith('@'): return [f for f in fl if f['properties'].get('admin') == w[1:]]
    if ':' in w and w.split(':')[0] in ('region', 'geonunit', 'region_sub'):
        k, v = w.split(':', 1); return [f for f in fl if norm(f['properties'].get(k)) == norm(v)]
    n = norm(w)
    ex = [f for f in fl if n in strict(f['properties'])]
    return ex or [f for f in fl if n in names(f['properties'])]

def match(gid, s):
    """returns ({item: [features]}, [unmatched], [unused features])"""
    skip = set(SKIP.get(gid, []))
    fl = [f for a in ADMIN[gid] for f in source(a) if f['properties'].get('name') not in skip and f['properties'].get('name')]
    rule = RULES.get((gid, s['label']))
    res, miss, used = {}, [], set()
    for it in s['items']:
        want = None if (isinstance(rule, tuple) and rule[0] == 'list') else ALIAS.get((gid, it))
        if want is None and isinstance(rule, tuple) and rule[0] == 'list':
            other = [x for x in games[gid] if x['label'] == rule[1]][0]
            want = [n for n, g in zip(other['items'], other['g']) if g == it]
        if want is None and isinstance(rule, tuple) and rule[0] == 'prop': want = ['%s:%s' % (rule[1], rule[2].get(it, it))]
        if want is None and callable(rule): want = None; got = [f for f in fl if rule(it, f['properties'])]
        elif want is None: got = pick(fl, it)
        else:
            got = []
            for w in want:
                w2 = ALIAS.get((gid, w), [w])
                g2 = [f for x in w2 for f in pick(fl, x)]
                if not g2: miss.append(it + ' <- ' + w)
                got += g2
        got = [f for i, f in enumerate(got) if all(f is not g for g in got[:i])]
        if not got and (gid, it) not in PINS: miss.append(it)
        for f in got: used.add(id(f))
        res[it] = got
    return res, miss, [f for f in fl if id(f) not in used]

if __name__ == '__main__':
    import sys
    only = sys.argv[1:]
    for gid, sets in games.items():
        if only and gid not in only: continue
        for s in sets:
            if not s['map']: continue
            res, miss, unused = match(gid, s)
            cnt = collections.Counter(id(f) for v in res.values() for f in v)
            dup = sum(1 for c in cnt.values() if c > 1)
            multi = {k: len(v) for k, v in res.items() if len(v) > 1}
            print('%s / %s: %d items, miss %d, unused %d, shared %d' % (gid, s['label'], len(s['items']), len(miss), len(unused), dup))
            if miss: print('   MISS:', miss)
            if unused: print('   UNUSED:', [(f['properties']['name'], f['properties'].get('region')) for f in unused][:40])
            if multi and only: print('   MULTI:', multi)
