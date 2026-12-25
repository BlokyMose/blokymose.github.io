#!/usr/bin/env python3
"""Turns assets/AltarServerFlow-source.svg (exported from Affinity) into assets/art.js.
Run:  python3 tools/build-art.py
Re-export the artboard from Affinity as SVG over assets/AltarServerFlow-source.svg first if the art changes."""
import re, json, os
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
s = open(os.path.join(root, 'assets', 'AltarServerFlow-source.svg'), encoding='utf-8').read()
body = s[s.index('>', s.index('<svg')) + 1: s.rindex('</svg>')]
groups = {}
for m in re.finditer(r'<g id="([^"]+)"[^>]*>(.*?)</g>', body, re.S):
    groups[m.group(1)] = (m.group(0), m.group(2))
people = ['AltarServer', 'AltarServer1', 'Priest', 'Layman', 'Reader', 'Reader1', 'Reader2']
scene = body
for p in people:
    scene = scene.replace(groups[p][0], '')
scene = re.sub(r' affinity:id="[^"]*"', '', scene)
# the collection banner (money offering icon) is drawn off the page region; page uses it as a carry icon
banner = re.search(r'<g><path d="M410,563.*?</g>', scene, re.S)
banner_markup = banner.group(0) if banner else ''
if banner: scene = scene.replace(banner_markup, '')
# the chalice on the credence table: drawn as a movable prop so a server can carry it to the altar
chal = re.search(r'<g id="Chalice">.*?</g>', scene, re.S)
chalice_markup = chal.group(0) if chal else ''
if chal: scene = scene.replace(chalice_markup, '')
# the altar table: depth-sorted so the priest can stand behind it
al = re.search(r'<g id="altar">.*?</g>', scene, re.S)
altar_markup = al.group(0) if al else ''
if al: scene = scene.replace(altar_markup, '')
def span_group(s, anchor):   # the plain <g> (no id) that wraps a piece of furniture
    a = s.index(anchor); end = None
    for st in reversed([m.start() for m in re.finditer(r'<g>', s[:a])]):
        d = 0
        for m in re.finditer(r'<g[ >]|</g>', s[st:]):
            d += 1 if m.group(0).startswith('<g') else -1
            if d == 0: end = st + m.end(); break
        if end > a: return s[st:end]
# the credence table and the bell table are depth-sorted too (people stand behind or in front of them)
credence_markup = span_group(scene, '<rect x="128.329" y="70.775"'); scene = scene.replace(credence_markup, '')
bells_markup = span_group(scene, '<rect x="134.937" y="165.468"'); scene = scene.replace(bells_markup, '')
# the lectern next to the priest's chair: depth-sorted like the ambo
def grab(s, gid):   # balanced <g id=...>...</g>
    i = s.index('<g id="%s"' % gid); d = 0
    for m in re.finditer(r'<g[ >]|</g>', s[i:]):
        d += 1 if m.group(0).startswith('<g') else -1
        if d == 0: return s[i:i + m.end()]
lectern_markup = grab(scene, 'Lectern'); scene = scene.replace(lectern_markup, '')
book_markup = grab(scene, 'LiturgyBook'); scene = scene.replace(book_markup, '')   # a prop: a server carries it to the altar
# incense: the stand is depth-sorted furniture; censer and boat are props / carried items
stand_markup = grab(scene, 'thuriblePlace'); scene = scene.replace(stand_markup, '')
thurible_markup = grab(scene, 'thurible'); scene = scene.replace(thurible_markup, '')
boat_markup = grab(scene, 'incenseBoat'); scene = scene.replace(boat_markup, '')
# the ambo (lectern) is drawn separately so people can stand behind it (depth-sorted with them)
ambo = re.search(r'<g id="altar1">.*?</g>', scene, re.S).group(0)
scene = scene.replace(ambo, '')
# the "sing" label + swoosh live loose at the end of the artboard; the page draws them itself (as animated marks)
sing = re.search(r'<text x="([\d.]+)px" y="([\d.]+)px"[^>]*>sing</text><path d="([^"]+)"[^>]*/>', scene)
sing_data = None
if sing:
    sing_data = {'x': float(sing.group(1)), 'y': float(sing.group(2)), 'd': sing.group(3)}
    scene = scene.replace(sing.group(0), '')

def pts(markup):
    xs, ys = [], []
    for d in re.findall(r'd="([^"]+)"', markup):
        x = y = 0
        for cmd, args in re.findall(r'([MmLlCcZzHhVv])([^MmLlCcZzHhVv]*)', d):
            n = [float(v) for v in re.findall(r'-?\d+\.?\d*(?:e-?\d+)?', args)]
            if cmd == 'M': x, y = n[0], n[1]
            elif cmd == 'L': x, y = n[0], n[1]
            elif cmd == 'l':
                for i in range(0, len(n), 2): x += n[i]; y += n[i+1]
            elif cmd == 'c':
                for i in range(0, len(n), 6): x += n[i+4]; y += n[i+5]
            else: continue
            xs.append(x); ys.append(y)
    return xs, ys
chairs = {}
for k, (full, inner) in groups.items():
    if k.startswith('Chair'):
        xs, ys = pts(inner)
        chairs[k] = [round((min(xs)+max(xs))/2, 1), round((min(ys)+max(ys))/2, 1)]
print('chairs', chairs)

def person(markup_inner, fx, fy):
    """split into shadow / head / body, shift so feet = (0,0)"""
    shadow = re.search(r'<ellipse[^>]*fill-opacity:0\.2[^>]*/>', markup_inner).group(0)
    head = re.search(r'<circle[^>]*/>', markup_inner).group(0)
    # feet = centre of the shadow ellipse, so moving a sprite in Affinity never offsets the page
    fx = float(re.search(r'cx="([\d.]+)"', shadow).group(1)); fy = float(re.search(r'cy="([\d.]+)"', shadow).group(1))
    rest = markup_inner.replace(shadow, '').replace(head, '')
    hy = float(re.search(r'cy="([\d.]+)"', head).group(1))
    return {'shadow': shadow, 'head': head, 'body': rest, 'tx': -fx, 'ty': -fy, 'headCy': hy - fy}
art = {
  'scene': scene,
  'viewBox': [512, 953],
  'chairs': chairs,
  'server': person(groups['AltarServer'][1], 256, 610.333),
  'priest': person(groups['Priest'][1], 256, 702.244),
  'layman': person(groups['Layman'][1], 433, 599.333),
  'sing': sing_data,
  'ambo': ambo,
  'banner': banner_markup,
  'chalice': chalice_markup,
  'lectern': lectern_markup,
  'altar': altar_markup,
  'credence': credence_markup,
  'bells': bells_markup,
  'book': book_markup,
  'stand': stand_markup,
  'thurible': thurible_markup,
  'boat': boat_markup,
}
open(os.path.join(root, 'assets', 'art.js'), 'w', encoding='utf-8').write('window.ART = ' + json.dumps(art, ensure_ascii=False) + ';\n')
print('wrote art.js', len(scene))
