(function () {
'use strict';

/* ---------- UI strings ---------- */
var STR = {
  ja: {
    title: 'ミサの侍者の動き',
    edit: '編集', done: '編集を終える', settings: '設定', setServers: '侍者の人数', setLang: '言語 / Language', setEdit: '流れの編集', setThurible: '香炉(献香)', on: 'あり', off: 'なし', close: '閉じる', updated: '更新日時', pathsOn: '動線:表示', pathsOff: '動線:非表示',
    step: 'ステップ', sub: 'サブステップ', bgTag: '並行', all: '全ステップ', comingSoon: '準備中', laity: '信徒(朗読者・奉納者)',
    disclaimer: 'これは標準的な流れの一例です。実際の動きやベルの回数などは、教会の習慣と司祭の指示に従ってください。',
    bow: '礼', kneel: '跪く', sit: '着席', bell: 'ベル',
    ed: {
      step: '選択中のサブステップ', titleJ: 'タイトル(日本語)', titleE: 'タイトル(英語)',
      descJ: '説明(日本語)', descE: '説明(英語)', cautJ: '注意(日本語)', cautE: '注意(英語)',
      dur: '長さ(秒)', bg: '次のステップと並行して再生(バックグラウンド)', actors: '登場人物の動き', pose: '姿勢', carry: '持ち物', face: '向き(地点名 または x,y)', delay: '動き出す遅れ(秒)',
      moves: '経路(地点名 または x,y を ; で区切る)', addActor: '+ 人物を追加…',
      pick: '地図で選ぶ', picking: '選択中…', clear: '経路を消す', fx: 'ベルなどの効果', addFx: '効果を追加',
      add: '後ろに追加', dup: '複製', del: '削除', up: '上へ', down: '下へ',
      export: '書き出し', import: '読み込み', reset: '初期状態に戻す', confirmDel: 'このサブステップを削除しますか?',
      confirmReset: '編集内容を破棄して初期状態に戻しますか?', badImport: '読み込めませんでした。',
      pickHint: '地図をクリックすると経路に地点が追加されます', unchanged: '(変更なし)',
      note: '編集内容はこのブラウザに自動保存されます。公開用にするには「書き出し」で flows/flow-2.js を保存し、リポジトリのファイルと置き換えてください。地図上の点線の円は名前付き地点です。',
      global: 'ファイル'
    }
  },
  en: {
    title: 'Altar Server Movements at Mass',
    edit: 'Edit', done: 'Done editing', settings: 'Settings', setServers: 'Number of servers', setLang: 'Language / 言語', setEdit: 'Flow editor', setThurible: 'Thurible', on: 'On', off: 'Off', close: 'Close', updated: 'Updated', pathsOn: 'Paths: on', pathsOff: 'Paths: off',
    step: 'Step', sub: 'Sub-step', bgTag: 'in background', all: 'All steps', comingSoon: 'Coming soon', laity: 'Laity (readers, gift bearers)',
    disclaimer: 'This is one standard flow. Follow your parish\'s customs and the priest\'s instructions for actual movements, the number of bell rings, and so on.',
    bow: 'Bow', kneel: 'Kneel', sit: 'Sit', bell: 'Bell',
    ed: {
      step: 'Selected step', titleJ: 'Title (Japanese)', titleE: 'Title (English)',
      descJ: 'Description (Japanese)', descE: 'Description (English)', cautJ: 'Caution (Japanese)', cautE: 'Caution (English)',
      dur: 'Duration (seconds)', bg: 'Play in the background (alongside the next steps)', actors: 'Who moves', pose: 'Pose', carry: 'Carrying', face: 'Facing (spot name or x,y)', delay: 'Start delay (seconds)',
      moves: 'Route (spot names or x,y, separated by ;)', addActor: '+ Add a person…',
      pick: 'Pick on map', picking: 'Picking…', clear: 'Clear route', fx: 'Effects (bells)', addFx: 'Add effect',
      add: 'Add after', dup: 'Duplicate', del: 'Delete', up: 'Move up', down: 'Move down',
      export: 'Export', import: 'Import', reset: 'Reset to default', confirmDel: 'Delete this sub-step?',
      confirmReset: 'Discard your edits and reset to the default flow?', badImport: 'Could not read that file.',
      pickHint: 'Click the map to add a waypoint to the route', unchanged: '(unchanged)',
      note: 'Edits are saved automatically in this browser. To publish them, press Export to save flows/flow-2.js and replace the file in the repository. Dotted circles on the map are the named spots.',
      global: 'File'
    }
  }
};

var POSES = ['stand', 'sit', 'kneel', 'bow'];
var POSE_LABEL = {
  ja: { stand: '立つ', sit: '座る', kneel: '跪く', bow: '礼' },
  en: { stand: 'Stand', sit: 'Sit', kneel: 'Kneel', bow: 'Bow' }
};
var CARRIES = ['none', 'bread', 'wine', 'water', 'cruets', 'gifts', 'money', 'bowl', 'napkin', 'ciborium', 'chalice', 'book', 'bell', 'thurible', 'boat', 'lavabo', 'host'];
var POSE_PARAMS = {
  stand: { sy: 1, hd: 0 },
  sit:   { sy: 0.88, hd: 3 },
  kneel: { sy: 0.78, hd: 7 },
  bow:   { sy: 0.93, hd: 13 }
};
var BASE_SPEED = 3;           // "1×" plays at 3× the authored timing
var FURN = [   // furniture that people can stand behind or in front of: depth line, art, and the area whose props are drawn with it
  { key: '@altar', el: 'altarEl', y: 150, art: 'altar', box: [157, 112, 354, 140] },
  { key: '@credence', el: 'credenceEl', y: 93, art: 'credence', box: [126, 38, 155, 93] },
  { key: '@bells', el: 'bellsEl', y: 176, art: 'bells', box: null },
  { key: '@stand', el: 'standEl', y: 218, art: 'stand', box: [90, 170, 140, 232] }   // censer stand, thurible mode only
];
var ALTAR_Y = 150;           // people whose feet are above this line stand behind the altar
var LECTERN_Y = 90;          // the small lectern by the priest's chair
var AMBO_Y = 172;            // people with feet above this line stand behind the ambo
function svgAmbo() { return document.getElementById('amboEl'); }
var SC = 0.85;               // size of the people relative to the art
var VB_W = 512, VB_H = 953;  // artboard size from Affinity

/* ---------- state ---------- */
var state = {
  lang: load('lang') || 'ja',
  servers: 2,
  thurible: load('thurible') === '1',
  collapsed: {}, gopen: {}, t: 0, playing: false, speed: 1,
  edit: false, showPaths: true, pick: null
};
var DEFAULT_FLOWS = JSON.parse(JSON.stringify(window.FLOWS || {}));
var flow, TL = [], total = 0, ACT = [], GRP = [];
// steps and step groups marked when:'thurible' / when:'plain' only exist with the thurible on / off
function visible(x) { return !x.when || x.when === (state.thurible ? 'thurible' : 'plain'); }
var curIdx = -1, formIdx = -1;

function load(k) { try { return localStorage.getItem('asf.' + k); } catch (e) { return null; } }
function save(k, v) { try { localStorage.setItem('asf.' + k, v); } catch (e) {} }
function del(k) { try { localStorage.removeItem('asf.' + k); } catch (e) {} }
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function T(o) { return (o && (o[state.lang] || o.ja || o.en)) || ''; }
function S() { return STR[state.lang]; }
function $(id) { return document.getElementById(id); }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function lerp(a, b, k) { return a + (b - a) * k; }
function ease(x) { var s = x * x * (3 - 2 * x); return lerp(x, s, 0.5); }
function fmt(t) { t = Math.max(0, Math.round(t)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function lerpAngle(a, b, k) { var d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + d * k; }

function loadFlow(n) {
  var saved = load('flow.' + n);
  if (saved) {
    try { var o = JSON.parse(saved); if (o && o.version === DEFAULT_FLOWS[n].version) return o; } catch (e) {}
  }
  return clone(DEFAULT_FLOWS[n]);
}
function saveFlow() { save('flow.' + state.servers, JSON.stringify(flow)); }

/* ---------- timeline ---------- */
function toPt(tok) {
  if (Array.isArray(tok) && tok.length >= 2) return { x: +tok[0], y: +tok[1] };
  if (typeof tok === 'string') {
    tok = tok.trim();
    var sp = flow.spots[tok];
    if (sp) return { x: sp[0], y: sp[1] };
    var m = tok.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
    if (m) return { x: +m[1], y: +m[2] };
  }
  return null;
}
function mkPath(pts) {
  var cum = [0], len = 0;
  for (var i = 1; i < pts.length; i++) {
    len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    cum.push(len);
  }
  return { pts: pts, cum: cum, len: len };
}
function segAt(p, d) {
  for (var i = 1; i < p.pts.length; i++) if (d <= p.cum[i] && p.cum[i] > p.cum[i - 1]) return i;
  return p.pts.length - 1;
}
function along(p, d) {
  if (p.len <= 0) return { x: p.pts[0].x, y: p.pts[0].y };
  d = clamp(d, 0, p.len);
  var i = segAt(p, d);
  var seg = p.cum[i] - p.cum[i - 1] || 1;
  var k = (d - p.cum[i - 1]) / seg;
  return { x: lerp(p.pts[i - 1].x, p.pts[i].x, k), y: lerp(p.pts[i - 1].y, p.pts[i].y, k) };
}
function dirAt(p, d) {
  var i = segAt(clamp(d, 0, p.len) >= 0 ? p : p, clamp(d, 0, p.len));
  return Math.atan2(p.pts[i].y - p.pts[i - 1].y, p.pts[i].x - p.pts[i - 1].x);
}
var BG_ACTORS = {};
function stepTouches(s, id) { return (s.moves && s.moves[id] && s.moves[id].length) || (s.pose && id in s.pose) || (s.carry && id in s.carry) || (s.face && id in s.face); }
function build() {
  ACT = flow.actors;
  var cur = {}, pose = {}, carry = {}, face = {}, props = {}, camName = 'full';
  ACT.forEach(function (a) {
    cur[a.id] = toPt(a.start) || { x: 0, y: 0 };
    pose[a.id] = 'stand'; carry[a.id] = 'none'; face[a.id] = -Math.PI / 2;
  });
  var t = 0, bgClock = 0, prevBg = false; TL = []; BG_ACTORS = {};
  GRP = (flow.groups || []).filter(visible);
  flow.steps.forEach(function (s, src) {
    if (!visible(s)) return;
    var i = TL.length;
    var isBg = !!s.bg, t0 = isBg ? (prevBg ? bgClock : t) : t;
    var st = { i: i, src: src, bg: isBg, start: t0, dur: Math.max(0.5, +s.dur || 1), step: s, paths: {}, delay: {}, faceStart: clone(face), faceEnd: {}, prevPose: clone(pose), prevCarry: clone(carry) };
    (s.props || []).forEach(function (pr) { if (pr.at) props[pr.id] = pr; else delete props[pr.id]; });
    st.props = clone(props);
    st.camFrom = camName; if (s.cam) camName = s.cam; st.cam = camName;
    ACT.forEach(function (a) {
      var pts = [cur[a.id]];
      // movesThurible: a different route with the thurible on, where the servers set off from somewhere else
      ((state.thurible && s.movesThurible && s.movesThurible[a.id]) || (s.moves && s.moves[a.id]) || []).forEach(function (tok) { var q = toPt(tok); if (q) pts.push(q); });
      var path = mkPath(pts);
      st.paths[a.id] = path;
      st.delay[a.id] = +((s.delay && s.delay[a.id]) || 0) || 0;
      var end = pts[pts.length - 1], fe = face[a.id];
      if (path.len > 0) fe = dirAt(path, path.len);
      if (s.face && s.face[a.id]) { var ft = toPt(s.face[a.id]); if (ft) fe = Math.atan2(ft.y - end.y, ft.x - end.x); }
      st.faceEnd[a.id] = fe; face[a.id] = fe;
      cur[a.id] = end;
      if (s.pose && s.pose[a.id]) pose[a.id] = s.pose[a.id];
      if (s.carry && s.carry[a.id]) carry[a.id] = s.carry[a.id];
    });
    st.pose = clone(pose); st.carry = clone(carry);
    // hand-overs: an item that leaves one actor and appears on another flies across instead of teleporting
    st.xfer = {};
    ACT.forEach(function (a) {
      var now = carry[a.id];
      if (!now || now === 'none' || now === st.prevCarry[a.id]) return;
      for (var q = 0; q < ACT.length; q++) {
        var g = ACT[q].id;
        if (g !== a.id && st.prevCarry[g] === now && carry[g] !== now) { st.xfer[a.id] = g; break; }
      }
    });
    if (isBg) {
      bgClock = t0 + st.dur; prevBg = true;
      ACT.forEach(function (a) { if (stepTouches(s, a.id)) BG_ACTORS[a.id] = true; });
    } else { t += st.dur; prevBg = false; }
    st.end = t0 + st.dur; TL.push(st);
  });
  total = Math.max(t, bgClock);
}
function idxAt(t) {   // background sub-steps never become 'the current step'
  for (var i = TL.length - 1; i >= 0; i--) if (!TL[i].bg && t >= TL[i].start) return i;
  return 0;
}
// which step drives this actor right now: normally the current one, but actors of a background chain follow it
function ownerStep(id, t, st) {
  if (!BG_ACTORS[id]) return st;
  var run = null, last = null;
  for (var i = 0; i < TL.length; i++) {
    var s = TL[i];
    if (t < s.start || !stepTouches(s.step, id)) continue;
    if (s.bg && t < s.end) run = s;                       // a background step still playing wins
    if (!last || s.start >= last.start) last = s;         // else the latest step that touched this actor
  }
  return run || last || st;
}
function stepDelta(d) {
  var i = idxAt(state.t);
  do { i += d; } while (i >= 0 && i < TL.length && TL[i].bg);
  return clamp(i, 0, TL.length - 1);
}

/* ---------- scene (the Affinity art) ---------- */
var NS = 'http://www.w3.org/2000/svg';
var scene = {};
var LABEL_POS = [
  ['tabernacle', 256, 76], ['altar', 256, 171], ['ambo', 84, 199], ['belltable', 146, 193],
  ['credence', 141, 36], ['gifttable', 341, 613], ['priestchair', 60, 24], ['entrance', 256, 940]
];
var LABELS = {
  ja: { altar: '祭壇', ambo: '朗読台', tabernacle: '聖櫃', credence: '小卓', belltable: 'ベル台', gifttable: '奉納台', priestchair: '司祭席', entrance: '▲ 入口' },
  en: { altar: 'Altar', ambo: 'Ambo', tabernacle: 'Tabernacle', credence: 'Credence', belltable: 'Bells', gifttable: 'Gift table', priestchair: 'Priest chair', entrance: '▲ Entrance' }
};
function buildScene() {
  var svg = $('stage');
  svg.setAttribute('viewBox', CAMS.full.join(' '));
  svg.setAttribute('style', 'fill-rule:evenodd;clip-rule:evenodd;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:1.5;');
  var h = '<style>.lbl{font:700 12px system-ui,"Hiragino Sans","Noto Sans JP",sans-serif;fill:#6b4a33;paint-order:stroke;stroke:#fff;stroke-width:3px;stroke-linejoin:round;pointer-events:none;text-anchor:middle}.spotlbl{font:9px system-ui,sans-serif;fill:#4a2f1d;paint-order:stroke;stroke:#fff;stroke-width:2px;pointer-events:none}</style>';
  h += window.ART.scene;
  LABEL_POS.forEach(function (l) { h += '<text class="lbl" data-k="' + l[0] + '" x="' + l[1] + '" y="' + l[2] + '"></text>'; });
  h += '<g id="spotsLayer"></g><g id="pathsLayer"></g><g id="propsLayer"></g><g id="actorsLayer"><g id="amboEl">' + (window.ART.ambo || '') + '</g><g id="lecternEl">' + (window.ART.lectern || '') + '</g>' + FURN.map(function (f) { return '<g id="' + f.el + '">' + (window.ART[f.art] || '') + '<g class="fprops"></g></g>'; }).join('') + '</g><g id="marksLayer"></g>';
  svg.innerHTML = h;
  scene.marks = svg.querySelector('#marksLayer');
  scene.paths = svg.querySelector('#pathsLayer');
  scene.actors = svg.querySelector('#actorsLayer');
  scene.props = svg.querySelector('#propsLayer');
  scene.spots = svg.querySelector('#spotsLayer');
}
function updateLabels() {
  var m = LABELS[state.lang];
  [].forEach.call($('stage').querySelectorAll('.lbl'), function (e) { e.textContent = m[e.getAttribute('data-k')] || ''; });
}

/* ---------- actors ---------- */
var actorEls = {};
function carryIcon(kind) {
  switch (kind) {
    case 'bread': return carryIcon('ciborium');   // the yellow cup (ciborium) holds the bread
    case 'wine': return '<g transform="scale(0.95) translate(-367.6,-552)"><g><path d="M369.55,545.958c1.053,0 1.908,0.855 1.908,1.908l0,9.433c0,1.053 -0.855,1.908 -1.908,1.908l-3.817,0c-1.053,0 -1.908,-0.855 -1.908,-1.908l0,-9.433c0,-1.053 0.855,-1.908 1.908,-1.908l3.817,0Z" style="fill:#fff;fill-opacity:0.77;"/><path d="M369.802,552.583c0.914,0 1.656,0.742 1.656,1.656l0,3.312c0,0.914 -0.742,1.656 -1.656,1.656l-4.321,0c-0.914,0 -1.656,-0.742 -1.656,-1.656l0,-3.312c0,-0.914 0.742,-1.656 1.656,-1.656l4.321,0Z" style="fill:#ffe695;fill-opacity:0.77;"/><path d="M370.906,545.958c0.305,0 0.552,0.247 0.552,0.552l0,1.104c0,0.305 -0.247,0.552 -0.552,0.552l-8.437,0c-0.305,0 -0.552,-0.247 -0.552,-0.552l0,-1.104c0,-0.305 0.247,-0.552 0.552,-0.552l8.437,0Z" style="fill:#dcdcdc;"/></g></g>';
    case 'water': return '<g transform="scale(0.95) translate(-358,-552)"><g><path d="M357.008,545.958c1.053,0 1.908,0.855 1.908,1.908l0,9.433c0,1.053 -0.855,1.908 -1.908,1.908l-3.817,0c-1.053,0 -1.908,-0.855 -1.908,-1.908l0,-9.433c0,-1.053 0.855,-1.908 1.908,-1.908l3.817,0Z" style="fill:#fff;;"/><path d="M357.26,552.583c0.914,0 1.656,0.742 1.656,1.656l0,3.312c0,0.914 -0.742,1.656 -1.656,1.656l-4.321,0c-0.914,0 -1.656,-0.742 -1.656,-1.656l0,-3.312c0,-0.914 0.742,-1.656 1.656,-1.656l4.321,0Z" style="fill:#95dfff;;"/><path d="M358.365,545.958c0.305,0 0.552,0.247 0.552,0.552l0,1.104c0,0.305 -0.247,0.552 -0.552,0.552l-8.437,0c-0.305,0 -0.552,-0.247 -0.552,-0.552l0,-1.104c0,-0.305 0.247,-0.552 0.552,-0.552l8.437,0Z" style="fill:#dcdcdc;"/></g></g>';
    case 'cruets': return '<g transform="scale(0.85) translate(-361,-553)"><path d="M369.938,553.583c1.138,0 2.062,0.924 2.062,2.062l0,4.125c0,1.138 -0.924,2.062 -2.062,2.062l-17.875,0c-1.138,0 -2.062,-0.924 -2.062,-2.062l0,-4.125c0,-1.138 0.924,-2.062 2.062,-2.062l17.875,0Z" style="fill:#fff;fill-opacity:0.77;"/><g><path d="M357.008,545.958c1.053,0 1.908,0.855 1.908,1.908l0,9.433c0,1.053 -0.855,1.908 -1.908,1.908l-3.817,0c-1.053,0 -1.908,-0.855 -1.908,-1.908l0,-9.433c0,-1.053 0.855,-1.908 1.908,-1.908l3.817,0Z" style="fill:#fff;fill-opacity:0.77;"/><path d="M357.26,552.583c0.914,0 1.656,0.742 1.656,1.656l0,3.312c0,0.914 -0.742,1.656 -1.656,1.656l-4.321,0c-0.914,0 -1.656,-0.742 -1.656,-1.656l0,-3.312c0,-0.914 0.742,-1.656 1.656,-1.656l4.321,0Z" style="fill:#95dfff;fill-opacity:0.77;"/><path d="M358.365,545.958c0.305,0 0.552,0.247 0.552,0.552l0,1.104c0,0.305 -0.247,0.552 -0.552,0.552l-8.437,0c-0.305,0 -0.552,-0.247 -0.552,-0.552l0,-1.104c0,-0.305 0.247,-0.552 0.552,-0.552l8.437,0Z" style="fill:#dcdcdc;"/></g><g><path d="M369.55,545.958c1.053,0 1.908,0.855 1.908,1.908l0,9.433c0,1.053 -0.855,1.908 -1.908,1.908l-3.817,0c-1.053,0 -1.908,-0.855 -1.908,-1.908l0,-9.433c0,-1.053 0.855,-1.908 1.908,-1.908l3.817,0Z" style="fill:#fff;fill-opacity:0.77;"/><path d="M369.802,552.583c0.914,0 1.656,0.742 1.656,1.656l0,3.312c0,0.914 -0.742,1.656 -1.656,1.656l-4.321,0c-0.914,0 -1.656,-0.742 -1.656,-1.656l0,-3.312c0,-0.914 0.742,-1.656 1.656,-1.656l4.321,0Z" style="fill:#ffe695;fill-opacity:0.77;"/><path d="M370.906,545.958c0.305,0 0.552,0.247 0.552,0.552l0,1.104c0,0.305 -0.247,0.552 -0.552,0.552l-8.437,0c-0.305,0 -0.552,-0.247 -0.552,-0.552l0,-1.104c0,-0.305 0.247,-0.552 0.552,-0.552l8.437,0Z" style="fill:#dcdcdc;"/></g></g>';
    case 'gifts': return '<g transform="translate(-8,0)">'+carryIcon('bread')+'</g><g transform="translate(8,0)">'+carryIcon('wine')+'</g>';
    case 'money': return '<g transform="scale(.75) translate(-403,-573)">' + (window.ART.banner || '') + '</g>';
    case 'lavabo': return '<g transform="translate(0,-5)">' + carryIcon('bowl') + '</g><g transform="translate(0,7)">' + carryIcon('napkin') + '</g>';
    case 'bowl': return '<g transform="scale(1.25) translate(-144.185,-41)"><ellipse cx="144.185" cy="40.53" rx="7.565" ry="3.783" fill="#d9d5c8"/><ellipse cx="144.185" cy="41.092" rx="6.789" ry="2.683" fill="#a8e2ee"/><path d="M150.501,38.448c0.79,0.597 1.25,1.313 1.25,2.082c0,2.088 -3.39,3.783 -7.565,3.783c-4.175,0 -7.565,-1.695 -7.565,-3.783c0,-0.769 0.46,-1.485 1.25,-2.082c-0.416,0.377 -0.649,0.797 -0.649,1.24c0,1.623 3.121,2.941 6.965,2.941c3.844,0 6.965,-1.318 6.965,-2.941c0,-0.443 -0.232,-0.863 -0.649,-1.24Z" fill="#cfcbbd"/></g>';
    case 'napkin': return '<rect x="-11" y="-3" width="22" height="6" fill="#e4e2d1"/>';
    case 'book': return '<g transform="scale(.6) translate(-68,-56)">' + (window.ART.book || '') + '</g>';
    case 'chalice': return '<g transform="scale(.8) translate(-142,-60)">' + (window.ART.chalice || '') + '</g>';
    case 'ciborium': return '<g transform="scale(0.95) translate(-340.1,-553.5)"><g id="Ciborium"><path d="M332.166,546.029c-0.088,-3.096 16.003,-2.431 15.939,0c-0.313,11.919 -15.626,11.037 -15.939,0Z" style="fill:#ffee8c;"/><ellipse cx="340.129" cy="545.52" rx="8.033" ry="3" style="fill:#fff8cd;"/><rect x="339.332" y="551.722" width="1.606" height="9.108" style="fill:#ffee8c;"/><path d="M340.135,558.553c2.513,0 4.554,1.096 4.554,1.724c0,0.628 -2.041,0.553 -4.554,0.553c-2.513,0 -4.554,0.075 -4.554,-0.553c0,-0.628 2.041,-1.724 4.554,-1.724Z" style="fill:#ffee8c;"/></g></g>';
    case 'thurible': return '<g transform="scale(.8) translate(-102,-207)">' + (window.ART.thurible || '') + '</g>';
    case 'boat': return '<g transform="translate(-125.5,-186)">' + (window.ART.boat || '') + '</g>';
    case 'host': return '<circle r="9" fill="#fff" stroke="#C9A24A" stroke-width="2"/><path d="M0,-5 V5 M-4,-1 H4" stroke="#C9A24A" stroke-width="1.5"/>';
    case 'bell': return '<path d="M-6,5 Q-6,-7 0,-7 Q6,-7 6,5 Z" fill="#F5C842" stroke="#B88A1B" stroke-width="1.2"/><circle cy="7" r="2" fill="#B88A1B"/>';
  }
  return '';
}
function buildActors() {
  Array.prototype.slice.call(scene.actors.children).forEach(function (c) { if (c.id !== 'amboEl' && c.id !== 'lecternEl' && !FURN.some(function (f) { return f.el === c.id; })) scene.actors.removeChild(c); });
  lastOrder = '';
  actorEls = {};
  ACT.forEach(function (a) {
    var P = a.role === 'priest' ? window.ART.priest : a.role === 'server' ? window.ART.server : window.ART.layman;
    var tr = 'translate(' + P.tx + ',' + P.ty + ')';
    var g = document.createElementNS(NS, 'g');
    var ring = a.role === 'layman' ? '' : '<ellipse cx="0" cy="0" rx="19" ry="7.5" fill="none" stroke="' + a.color + '" stroke-width="3" opacity=".9"/>';
    var letter = a.role === 'server' ? '<text x="0" y="-14" text-anchor="middle" font-size="15" font-weight="700" fill="#555" font-family="system-ui,sans-serif">' + esc(a.id) + '</text>' : '';
    g.innerHTML =
      ring +
      '<g transform="scale(' + SC + ')">' +
        '<g transform="' + tr + '">' + P.shadow + '</g>' +
        '<g class="body"><g transform="' + tr + '">' + P.body + '</g>' + letter + '</g>' +
        '<g class="head"><g transform="' + tr + '">' + P.head + '</g></g>' +
      '</g>' +
      '<g class="carry" transform="translate(23,-24)"></g>' +
      '<path class="aim" d="M-16,-6 L0,-6 L0,-14 L18,0 L0,14 L0,6 L-16,6 Z" fill="#55C13A" stroke="#fff" stroke-width="2" opacity="0"/>' +
      '<circle class="fx" cx="0" cy="-30" r="8" fill="none" stroke="#E6A100" stroke-width="3" opacity="0"/>' +
      '<g class="bub" opacity="0"><rect x="-30" y="-77" width="60" height="19" rx="9.5" fill="#2B2118" opacity=".88"/><text x="0" y="-63.5" text-anchor="middle" font-size="11" fill="#fff" font-family="system-ui,\'Hiragino Sans\',\'Noto Sans JP\',sans-serif"></text></g>';
    scene.actors.appendChild(g);
    actorEls[a.id] = {
      g: g, arrow: g.querySelector('.arrow'), aim: g.querySelector('.aim'), body: g.querySelector('.body'), head: g.querySelector('.head'), carry: g.querySelector('.carry'),
      fx: g.querySelector('.fx'), bub: g.querySelector('.bub'), bubT: g.querySelector('.bub text'), bubR: g.querySelector('.bub rect'),
      carryKind: '', bubTxt: '', headCy: P.headCy
    };
  });
}

/* floating marks: the music and "singing begins" messages, in the same style as the bell's */
var marksEls = [];
/* props that stay on the floor (e.g. the money offering) */
var lastPropIdx = -1;
function propsIdx(t) {   // a running background step owns the props shown while it plays
  for (var i = TL.length - 1; i >= 0; i--) if (TL[i].bg && t >= TL[i].start && t < TL[i].start + TL[i].dur) return i;
  return idxAt(t);
}
function buildProps() {
  var st = TL[lastPropIdx = propsIdx(state.t)]; var h = '', fh = {};
  if (st && st.props) Object.keys(st.props).forEach(function (k) {
    var pr = st.props[k], p = toPt(pr.at), g; if (!p) return;
    if (pr.kind === 'book') g = '<g transform="translate(' + p.x + ',' + p.y + ') scale(' + (pr.scale || 1) + ') translate(-68,-56)">' + (window.ART.book || '') + '</g>';
    else if (pr.kind === 'thurible' || pr.kind === 'boat') g = '<g transform="translate(' + (p.x - (pr.kind === 'boat' ? 125.5 : 102)) + ',' + (p.y - (pr.kind === 'boat' ? 186 : 204)) + ')">' + (window.ART[pr.kind] || '') + '</g>';   // hung where Affinity has them
    else if (pr.kind === 'chalice') g = '<g transform="translate(' + (p.x - 142) + ',' + (p.y - 69) + ')">' + (window.ART.chalice || '') + '</g>';
    else if (pr.kind === 'banner' || !pr.kind) g = '<g transform="translate(' + p.x + ',' + p.y + ')"><ellipse rx="7" ry="3" fill="#000" opacity=".15"/><g transform="translate(0,-12) scale(.9) translate(-403,-573)">' + (window.ART.banner || '') + '</g></g>';
    else g = '<g transform="translate(' + p.x + ',' + p.y + ') scale(.55)">' + carryIcon(pr.kind) + '</g>';
    var f = FURN.filter(function (f) { return f.box && p.x >= f.box[0] && p.x <= f.box[2] && p.y >= f.box[1] && p.y <= f.box[3]; })[0];
    if (f) fh[f.el] = (fh[f.el] || '') + g; else h += g;   // things lying on furniture are drawn (and sorted) with it
  });
  scene.props.innerHTML = h;
  FURN.forEach(function (f) { var e = document.querySelector('#' + f.el + ' .fprops'); if (e) e.innerHTML = fh[f.el] || ''; });
}
function buildMarks() {
  scene.marks.innerHTML = '';
  marksEls = [];
  var st = TL[curIdx]; if (!st) return;
  (st.step.marks || []).forEach(function (m) {
    var p = toPt(m.at) || { x: 0, y: 0 };
    var g = document.createElementNS(NS, 'g');
    g.innerHTML = '<circle cy="0" r="8" fill="none" stroke="#E6A100" stroke-width="3"/><rect y="-9.5" height="19" rx="9.5" fill="#2B2118" opacity=".88"/>' +
      '<text y="4" text-anchor="middle" font-size="11" fill="#fff" font-family="system-ui,\'Hiragino Sans\',\'Noto Sans JP\',sans-serif"></text>';
    scene.marks.appendChild(g);
    marksEls.push({ g: g, m: m, p: p, ring: g.querySelector('circle'), box: g.querySelector('rect'), txt: g.querySelector('text') });
  });
}
function updateMarks(st) {
  var rt = state.t - st.start;
  marksEls.forEach(function (e) {
    var from = +e.m.from || 0;
    var on = rt >= from && rt < (e.m.to === undefined ? st.dur : +e.m.to);
    e.g.setAttribute('opacity', on ? 1 : 0);
    if (!on) return;
    e.g.setAttribute('transform', 'translate(' + e.p.x + ',' + e.p.y + ')');
    var lb = '\u266B ' + T(e.m.label);
    if (e.txt.textContent !== lb) {
      e.txt.textContent = lb;
      var w = Math.max(60, e.txt.getComputedTextLength() + 20);
      e.box.setAttribute('x', (-w / 2).toFixed(1)); e.box.setAttribute('width', w.toFixed(1));
    }
    var sec = (rt - from) / BASE_SPEED, k = (sec % 0.8) / 0.8;   // seconds at 1x
    e.ring.setAttribute('r', (8 + k * 30).toFixed(1)); e.ring.setAttribute('opacity', (1 - k).toFixed(2));
    e.txt.setAttribute('fill', e.m.blink && sec % 0.4 >= 0.2 ? '#FFD83D' : '#fff');
  });
}
function poseK(st, t) {
  var tw = Math.min(1, st.dur * 0.3);
  return ease(clamp((t - st.start) / tw, 0, 1));
}
var CAMS = { full: [0, 0, 512, 720], altar: [20, 20, 360, 480] };   // stage views; steps switch with a 'cam' name, with a smooth move
var camKey = '';
function camBox(n) { return (flow.cams && flow.cams[n]) || CAMS[n] || CAMS.full; }
function updateCam(st) {
  var a = camBox(st.camFrom), b = camBox(st.cam), k = ease(clamp((state.t - st.start) / 1.6, 0, 1)), v = [];
  for (var i = 0; i < 4; i++) v.push((a[i] + (b[i] - a[i]) * k).toFixed(1));
  var s = v.join(' ');
  if (s !== camKey) { camKey = s; $('stage').setAttribute('viewBox', s); }
}
// incensing: two quick swings out to the right and back, a short pause, and so on, three times
var KNOCK = 0.36, REST = 0.5, SET = KNOCK * 2 + REST;   // seconds at 1x
function censerAngle(sec, repeat) {
  if (repeat) sec %= SET * 3;                       // walking round the altar: keep going
  if (sec < 0 || sec >= SET * 3 - REST) return 0;
  var u = sec % SET;
  return u < KNOCK * 2 ? -48 * Math.sin(Math.PI * (u % KNOCK) / KNOCK) : 0;
}
var lastOrder = '';
function render() {
  var idx = idxAt(state.t), st = TL[idx];
  if (!st) return;
  updateCam(st);
  var u = (state.t - st.start) / st.dur;
  var order = [], posMap = {};
  ACT.forEach(function (a) {
    var el = actorEls[a.id]; if (!el) return;
    var ss = ownerStep(a.id, state.t, st);
    // bells, words, arrows and lifts belong to the step being played (or a background step still running),
    // not to the last step that happened to move this person
    var cue = ss.bg && state.t < ss.end ? ss : st;
    var path = ss.paths[a.id];
    var delay = ss.delay[a.id] || 0;
    var win = Math.max(0.1, ss.dur * 0.92 - delay);
    var mu = clamp((state.t - ss.start - delay) / win, 0, 1);
    var d = ease(mu) * path.len;
    var p = along(path, d);
    var moving = path.len > 1 && mu > 0 && mu < 1;
    var bob = moving ? Math.sin(d / 7) * 1.6 : 0;
    var k = poseK(ss, state.t);
    var p0 = POSE_PARAMS[ss.prevPose[a.id]] || POSE_PARAMS.stand;
    var p1 = POSE_PARAMS[ss.pose[a.id]] || POSE_PARAMS.stand;
    var sy = lerp(p0.sy, p1.sy, k), hd = lerp(p0.hd, p1.hd, k);
    var poseName = k > 0.5 ? ss.pose[a.id] : ss.prevPose[a.id];
    el.g.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ',' + (p.y + bob).toFixed(1) + ')');
    el.body.setAttribute('transform', 'scale(1,' + sy.toFixed(3) + ')');
    el.head.setAttribute('transform', 'translate(0,' + (el.headCy * (sy - 1) + hd).toFixed(1) + ')');
    // facing arrow on the ring
    var ang;
    if (path.len > 1) { ang = mu <= 0 ? ss.faceStart[a.id] : mu < 1 ? dirAt(path, d) : ss.faceEnd[a.id]; }
    else ang = lerpAngle(ss.faceStart[a.id], ss.faceEnd[a.id], k);
    if (el.arrow) el.arrow.setAttribute('transform', 'translate(' + (19 * Math.cos(ang)).toFixed(1) + ',' + (7.5 * Math.sin(ang)).toFixed(1) + ') rotate(' + (ang * 180 / Math.PI).toFixed(0) + ')');
    // carry
    var ck = ss.carry[a.id] || 'none';
    if (el.carryKind !== ck) { el.carryKind = ck; el.carry.innerHTML = ck === 'none' ? '' : carryIcon(ck); }
    // bubble + fx
    var label = '', ringK = 0, rt = 0;
    var fxs = cue.step.fx || [];
    for (var i = 0; i < fxs.length; i++) {
      var f = fxs[i];
      if (f.who !== a.id) continue;
      if (f.kind === 'say') {   // words spoken, shown as a bubble from 'at' for 'for' units
        var said = state.t - (cue.start + (+f.at || 0));
        if (said >= 0 && said < (+f['for'] || 4)) { label = T(f.text); break; }
        continue;
      }
      rt = state.t - (cue.start + (+f.at || 0));
      if (rt >= 0 && rt < 1.6) { label = '🔔 ' + S().bell; ringK = rt / 1.6; break; }
    }
    if (!label && !moving && poseName && poseName !== 'stand' && poseName !== 'sit') label = S()[poseName] || '';
    if (el.bubTxt !== label) {
      el.bubTxt = label; el.bubT.textContent = label;
      var bw = Math.max(60, label ? el.bubT.getComputedTextLength() + 20 : 0);   // widen for spoken words
      el.bubR.setAttribute('x', (-bw / 2).toFixed(1)); el.bubR.setAttribute('width', bw.toFixed(1));
    }
    el.bub.setAttribute('opacity', label ? 1 : 0);
    if (ringK > 0) { el.fx.setAttribute('r', (8 + ringK * 30).toFixed(1)); el.fx.setAttribute('opacity', (1 - ringK).toFixed(2)); }
    else el.fx.setAttribute('opacity', 0);
    // a step can point out which way someone is aiming, e.g. incensing the people (screen degrees: 90 = down)
    var aim = cue.step.aim && cue.step.aim[a.id];
    if (aim !== undefined) el.aim.setAttribute('transform', 'translate(' + (52 * Math.cos(aim * Math.PI / 180)).toFixed(1) + ',' + (-14 + 52 * Math.sin(aim * Math.PI / 180)).toFixed(1) + ') rotate(' + aim + ')');
    el.aim.setAttribute('opacity', aim !== undefined ? 1 : 0);
    order.push({ id: a.id, y: p.y });
    posMap[a.id] = { x: p.x, y: p.y + bob, ss: ss, cue: cue };
  });
  ACT.forEach(function (a) {
    var el = actorEls[a.id]; if (!el || !posMap[a.id]) return;
    var ss = posMap[a.id].ss, cue = posMap[a.id].cue, from = ss.xfer && ss.xfer[a.id];
    var hold = [23, -24], me = posMap[a.id];
    // the censer hangs close to whoever holds it; higher only behind the ambo, which would otherwise hide it
    if (ss.carry[a.id] === 'thurible') hold = me.y < AMBO_Y && me.x > 55 && me.x < 112 ? [20, -44] : [17, -24];
    if (cue.step.raise === a.id) {   // lifted high over the head, e.g. the elevation
      var up = ease(clamp((state.t - cue.start) / 1.2, 0, 1));
      hold = [lerp(hold[0], 0, up), lerp(hold[1], +cue.step.raiseY || -76, up)];
    }
    var tr = 'translate(' + hold[0].toFixed(1) + ',' + hold[1].toFixed(1) + ')';
    var lifted = cue.step.raise === a.id && !cue.step.raiseY;   // raiseY: a lower lift, e.g. drinking
    if (lifted) tr += ' scale(' + lerp(1, 1.6, up).toFixed(2) + ')';
    el.carry.style.filter = lifted ? 'drop-shadow(0 0 1.5px #3a2600) drop-shadow(0 0 1.5px #3a2600)' : '';   // stands out against the tabernacle
    if (from && posMap[from]) {
      var win = Math.min(ss.dur * 0.6, 2.0), k = ease(clamp((state.t - ss.start) / win, 0, 1));
      tr = 'translate(' + (hold[0] + (posMap[from].x - posMap[a.id].x) * (1 - k)).toFixed(1) + ',' + (hold[1] + (posMap[from].y - posMap[a.id].y) * (1 - k)).toFixed(1) + ')';
    }
    if (cue.step.swing === a.id && ss.carry[a.id] === 'thurible') tr += ' rotate(' + censerAngle((state.t - cue.start) / BASE_SPEED, a.role === 'priest' && ss.paths[a.id].len > 1).toFixed(1) + ' 0 -21)';
    if (el.carryTr !== tr) { el.carryTr = tr; el.carry.setAttribute('transform', tr); }
  });
  order.push({ id: '@ambo', y: AMBO_Y });
  order.push({ id: '@lectern', y: LECTERN_Y });
  FURN.forEach(function (f) { order.push({ id: f.key, y: f.y }); });
  order.sort(function (a, b) { return a.y - b.y; });
  var key = order.map(function (o) { return o.id; }).join(',');
  if (key !== lastOrder) { lastOrder = key; order.forEach(function (o) { scene.actors.appendChild(o.id === '@ambo' ? svgAmbo() : o.id === '@lectern' ? document.getElementById('lecternEl') : /^@(altar|credence|bells|stand)$/.test(o.id) ? document.getElementById(FURN.filter(function (f) { return f.key === o.id; })[0].el) : actorEls[o.id].g); }); }
  if (idx !== curIdx) { curIdx = idx; onStepChange(); buildMarks(); buildProps(); }
  else if (propsIdx(state.t) !== lastPropIdx) buildProps();
  updateMarks(st);
  $('scrub').value = state.t;
  $('timeLbl').textContent = fmt(state.t) + ' / ' + fmt(total);
}

function drawPaths() {
  var st = TL[curIdx];
  var h = '';
  if (st && state.showPaths) {
    ACT.forEach(function (a) {
      var p = st.paths[a.id]; if (!p || p.len < 1) return;
      var pts = p.pts.map(function (q) { return q.x + ',' + q.y; }).join(' ');
      var e = p.pts[p.pts.length - 1];
      h += '<polyline points="' + pts + '" fill="none" stroke="' + a.color + '" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>';
      h += '<circle cx="' + e.x + '" cy="' + e.y + '" r="5" fill="' + a.color + '" stroke="#fff" stroke-width="1.5"/>';
    });
  }
  scene.paths.innerHTML = h;
  drawSpots();
}
function drawSpots() {
  var h = '';
  if (state.edit) {
    Object.keys(flow.spots).forEach(function (k) {
      var s = flow.spots[k];
      h += '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="3.5" fill="none" stroke="#4a2f1d" stroke-dasharray="2 2"/><text class="spotlbl" x="' + (s[0] + 5) + '" y="' + (s[1] + 3) + '">' + esc(k) + '</text>';
    });
  }
  scene.spots.innerHTML = h;
}

/* ---------- guide ---------- */
function onStepChange() {
  renderGuide();
  drawPaths();
  var sec = secOf(curIdx), grp = grpOf(curIdx), redo = false;
  if (sec >= 0 && state.collapsed[sec]) { state.collapsed[sec] = false; redo = true; }
  if (redo || !$('stepList').children.length) renderList();
  var li = $('stepList').querySelectorAll('li[data-i]');
  for (var i = 0; i < li.length; i++) li[i].classList.toggle('cur', +li[i].dataset.i === curIdx);
  var lg = $('stepList').querySelectorAll('li.grp');
  for (var q = 0; q < lg.length; q++) { var cb = lg[q].querySelector('.chev-btn'); lg[q].classList.toggle('curg', !!cb && +cb.dataset.grp === grp); }
  var curEl = $('stepList').querySelector('li.cur'); if (curEl && curEl.scrollIntoView && state.playing) curEl.scrollIntoView({ block: 'nearest' });
  if (state.edit && formIdx !== curIdx) renderEditor();
}
function renderGuide() {
  var st = TL[curIdx]; if (!st) return;
  var s = st.step;
  var g = grpOf(curIdx), gS = startMap(GRP), nG = GRP.length;
  if (g >= 0) {
    var first = 0; for (var q = 0; q <= curIdx; q++) if (gS[q] !== undefined) first = q;
    var cnt = 0; for (var r = 0; r < TL.length; r++) if (grpOf(r) === g) cnt++;
    $('stepNo').textContent = S().step + ' ' + (g + 1) + ' / ' + nG + ' \u300C' + T(GRP[g].title) + '\u300D \u00B7 ' + S().sub + ' ' + (curIdx - first + 1) + ' / ' + cnt;
  } else $('stepNo').textContent = S().sub + ' ' + (curIdx + 1) + ' / ' + TL.length;
  $('stepTime').textContent = fmt(st.start) + ' – ' + fmt(st.end);
  $('stepTitle').textContent = T(s.title);
  $('stepDesc').textContent = T(s.desc);
  var cau = T(s.caution);
  $('stepCaution').hidden = !cau;
  $('cautionText').textContent = cau;
}
/* the step list has three levels: sections (flow.sections) > steps (flow.groups) > sub-steps (flow.steps) */
function startMap(list) {
  var m = {};
  (list || []).filter(visible).forEach(function (s, k) {
    var src = -1;
    for (var j = 0; j < flow.steps.length; j++) if (flow.steps[j].id === s.from) { src = j; break; }
    if (src < 0) return;
    for (var i = 0; i < TL.length; i++) if (TL[i].src >= src) { m[i] = k; break; }
  });
  return m;
}
function levelOf(map, i) {
  var cur = -1;
  for (var j = 0; j <= i; j++) if (map[j] !== undefined) cur = map[j];
  return cur;
}
function secOf(i) { return levelOf(startMap(flow.sections), i); }
function grpOf(i) { return levelOf(startMap(GRP), i); }
function renderList() {
  var h = '', secS = startMap(flow.sections), grpS = startMap(GRP);
  var hasG = GRP.length > 0;
  var gcount = {}, scount = {}, g = -1, sc = -1;
  TL.forEach(function (st, i) {
    if (secS[i] !== undefined) sc = secS[i];
    if (grpS[i] !== undefined) { g = grpS[i]; if (sc >= 0) scount[sc] = (scount[sc] || 0) + 1; }
    if (g >= 0) gcount[g] = (gcount[g] || 0) + 1;
    if (!hasG && sc >= 0) scount[sc] = (scount[sc] || 0) + 1;
  });
  var curSec = -1, curGrp = -1, stepNo = 0, subNo = 0;
  TL.forEach(function (st, i) {
    if (secS[i] !== undefined) {
      curSec = secS[i];
      var col = !!state.collapsed[curSec];
      h += '<li class="sec' + (col ? ' col' : '') + '"><button class="sec-h" data-sec="' + curSec + '" aria-expanded="' + (!col) + '"><span class="chev">\u25BE</span><span>' + esc(T(flow.sections[curSec].title)) + '</span><span class="cnt">' + (scount[curSec] || 0) + '</span></button></li>';
    }
    var secHide = curSec >= 0 && state.collapsed[curSec];
    if (grpS[i] !== undefined) {
      curGrp = grpS[i]; stepNo++; subNo = 0;
      var open = !!state.gopen[curGrp];
      if (gcount[curGrp] === 1) {   // a step with a single sub-step is just one row
        h += '<li data-i="' + i + '" class="grp single' + (i === curIdx ? ' cur' : '') + (secHide ? ' hid' : '') + '"><button data-play="' + i + '"><span class="n">' + stepNo + '</span><span>' + esc(T(GRP[curGrp].title)) + '</span><span class="tm">' + fmt(st.start) + '</span></button></li>';
        subNo = 1; return;
      }
      h += '<li class="grp' + (open ? '' : ' col') + (secHide ? ' hid' : '') + (curGrp === grpOf(curIdx) ? ' curg' : '') + '"><div class="grp-row"><button class="chev-btn" data-grp="' + curGrp + '" aria-expanded="' + open + '" aria-label="sub-steps"><span class="chev">\u25BE</span></button><button class="grp-h" data-play="' + i + '"><span class="n">' + stepNo + '</span><span>' + esc(T(GRP[curGrp].title)) + '</span><span class="tm">' + fmt(st.start) + '</span></button></div></li>';
    }
    subNo++;
    var hide = secHide || (hasG && curGrp >= 0 && !state.gopen[curGrp]);
    h += '<li data-i="' + i + '" class="sub ' + (i === curIdx ? 'cur ' : '') + (hide ? 'hid' : '') + '"><button data-i="' + i + '"><span class="n">' + (hasG ? stepNo + '.' + subNo : i + 1) + '</span><span>' + esc(T(st.step.title)) + (st.bg ? ' <em class="bgtag">' + S().bgTag + '</em>' : '') + '</span><span class="tm">' + fmt(st.start) + '</span></button></li>';
  });
  $('stepList').innerHTML = h;
}
function renderLegend() {
  var h = ACT.filter(function (a) { return a.legend !== false; }).map(function (a) { return '<span><i style="background:' + a.color + '"></i>' + esc(T(a.name)) + '</span>'; }).join('');
  if (ACT.some(function (a) { return a.legend === false; })) h += '<span><i style="background:#777"></i>' + esc(S().laity) + '</span>';
  $('legend').innerHTML = h;
}
function renderTicks() {
  var h = '';
  TL.forEach(function (st) { if (st.i > 0 && !st.bg) h += '<i style="left:' + (st.start / total * 100) + '%"></i>'; });
  $('ticks').innerHTML = h;
  $('scrub').max = total;
}
function renderStatic() {
  var s = S();
  document.documentElement.lang = state.lang;
  $('title').textContent = s.title;
  document.title = s.title + ' / ' + (state.lang === 'ja' ? 'Altar Server Flow' : '侍者の動き');
  $('editBtn').textContent = state.edit ? s.done : s.edit;
  $('editBtn').classList.toggle('on', state.edit);
  $('doneBtn').textContent = s.done;
  $('doneBtn').hidden = !state.edit;
  $('settingsBtn').textContent = '⚙ ' + s.settings;
  $('settingsTitle').textContent = s.settings;
  $('settingsClose').setAttribute('aria-label', s.close);
  $('setServersLbl').textContent = s.setServers;
  $('setLangLbl').textContent = s.setLang;
  $('setEditLbl').textContent = s.setEdit;
  // the server's "last modified" time of this page, i.e. when it was last published
  $('updated').textContent = s.updated + ': ' + new Date(document.lastModified).toLocaleString(state.lang === 'ja' ? 'ja-JP' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  $('setThuribleLbl').textContent = s.setThurible;
  [].forEach.call($('thuribleSeg').children, function (b) { var on = b.dataset.th === '1'; b.textContent = on ? s.on : s.off; b.classList.toggle('on', on === state.thurible); });
  $('standEl').style.display = state.thurible ? '' : 'none';
  $('pathsBtn').textContent = state.showPaths ? s.pathsOn : s.pathsOff;
  $('listHead').textContent = s.all;
  $('disclaimer').textContent = s.disclaimer;
  [].forEach.call($('langSeg').children, function (b) { b.classList.toggle('on', b.getAttribute('data-lang') === state.lang); });
  var seg = '';
  [2, 3, 4, 5].forEach(function (n) {
    var ok = !!DEFAULT_FLOWS[n];
    seg += '<button data-n="' + n + '" class="' + (n === state.servers ? 'on' : '') + '"' + (ok ? '' : ' disabled title="' + esc(s.comingSoon) + '"') + '>' + n + (state.lang === 'ja' ? '人' : '') + '</button>';
  });
  $('serversSeg').innerHTML = seg;
  $('playBtn').textContent = state.playing ? '⏸' : '▶';
  updateLabels(); renderLegend(); renderList();
}

/* ---------- editor ---------- */
function curStep() { return TL[curIdx] && TL[curIdx].step; }
function opt(v, cur, label) { return '<option value="' + v + '"' + (v === cur ? ' selected' : '') + '>' + esc(label) + '</option>'; }
function actorActive(s, id) {
  return (s.moves && id in s.moves) || (s.pose && id in s.pose) || (s.carry && id in s.carry) || (s.face && id in s.face) || (s.delay && id in s.delay);
}
function renderEditor() {
  var s = curStep(); if (!s) return;
  formIdx = curIdx;
  var E = S().ed;
  s.title = s.title || {}; s.desc = s.desc || {}; s.caution = s.caution || {};
  s.moves = s.moves || {}; s.pose = s.pose || {}; s.carry = s.carry || {}; s.face = s.face || {}; s.delay = s.delay || {}; s.fx = s.fx || [];
  var h = '<h3>' + E.step + ': ' + (curIdx + 1) + ' / ' + TL.length + '</h3>';
  h += '<div class="ed-actions">' +
    '<button class="btn small" data-op="add">' + E.add + '</button><button class="btn small" data-op="dup">' + E.dup + '</button>' +
    '<button class="btn small" data-op="up">' + E.up + '</button><button class="btn small" data-op="down">' + E.down + '</button>' +
    '<button class="btn small danger" data-op="del">' + E.del + '</button></div>';
  h += '<div class="ed-two"><div class="ed-row"><label>' + E.titleJ + '</label><input type="text" data-f="title.ja" value="' + esc(s.title.ja || '') + '"></div>' +
       '<div class="ed-row"><label>' + E.titleE + '</label><input type="text" data-f="title.en" value="' + esc(s.title.en || '') + '"></div></div>';
  h += '<div class="ed-row"><label>' + E.descJ + '</label><textarea data-f="desc.ja">' + esc(s.desc.ja || '') + '</textarea></div>';
  h += '<div class="ed-row"><label>' + E.descE + '</label><textarea data-f="desc.en">' + esc(s.desc.en || '') + '</textarea></div>';
  h += '<div class="ed-row"><label>' + E.cautJ + '</label><textarea data-f="caution.ja">' + esc(s.caution.ja || '') + '</textarea></div>';
  h += '<div class="ed-row"><label>' + E.cautE + '</label><textarea data-f="caution.en">' + esc(s.caution.en || '') + '</textarea></div>';
  h += '<div class="ed-row"><label>' + E.dur + '</label><input type="number" min="0.5" step="0.5" data-f="dur" value="' + (+s.dur || 1) + '"></div>';
  h += '<div class="ed-row"><label><input type="checkbox" data-f="bg"' + (s.bg ? ' checked' : '') + '> ' + E.bg + '</label></div>';
  h += '<h3>' + E.actors + '</h3>';
  var inactive = [];
  ACT.forEach(function (a) {
    if (!actorActive(s, a.id)) { inactive.push(a); return; }
    var mv = (s.moves[a.id] || []).map(function (t) { return Array.isArray(t) ? t.join(',') : t; }).join('; ');
    h += '<div class="ed-actor"><div class="hd"><i style="background:' + a.color + '"></i>' + esc(T(a.name)) + '</div>' +
      '<div class="ln"><div class="ed-row"><label>' + E.pose + '</label><select data-pose="' + a.id + '">' + opt('', s.pose[a.id] || '', E.unchanged) +
      POSES.map(function (p) { return opt(p, s.pose[a.id] || '', POSE_LABEL[state.lang][p]); }).join('') + '</select></div>' +
      '<div class="ed-row"><label>' + E.carry + '</label><select data-carry="' + a.id + '">' + opt('', s.carry[a.id] || '', E.unchanged) +
      CARRIES.map(function (c) { return opt(c, s.carry[a.id] || '', c); }).join('') + '</select></div></div>' +
      '<div class="ln"><div class="ed-row"><label>' + E.face + '</label><input type="text" data-face="' + a.id + '" value="' + esc(s.face[a.id] || '') + '"></div>' +
      '<div class="ed-row"><label>' + E.delay + '</label><input type="number" min="0" step="0.5" data-delay="' + a.id + '" value="' + (+s.delay[a.id] || 0) + '"></div></div>' +
      '<div class="ed-row"><label>' + E.moves + '</label><input type="text" data-moves="' + a.id + '" value="' + esc(mv) + '"></div>' +
      '<div class="mv"><button class="btn small' + (state.pick === a.id ? ' on' : '') + '" data-pick="' + a.id + '">' + (state.pick === a.id ? E.picking : E.pick) + '</button>' +
      '<button class="btn small" data-clear="' + a.id + '">' + E.clear + '</button></div></div>';
  });
  if (inactive.length) {
    h += '<div class="ed-row"><select data-addactor="1"><option value="">' + E.addActor + '</option>' + inactive.map(function (a) { return opt(a.id, '', T(a.name)); }).join('') + '</select></div>';
  }
  h += '<h3>' + E.fx + '</h3>';
  s.fx.forEach(function (f, i) {
    h += '<div class="ed-fx"><select data-fxwho="' + i + '">' + ACT.map(function (a) { return opt(a.id, f.who, T(a.name)); }).join('') + '</select>' +
      '<input type="number" step="0.5" min="0" data-fxat="' + i + '" value="' + (+f.at || 0) + '"><button class="btn small danger" data-fxdel="' + i + '">×</button></div>';
  });
  h += '<button class="btn small" data-op="addfx">' + E.addFx + '</button>';
  h += '<h3>' + E.global + '</h3><div class="ed-actions"><button class="btn small" data-op="export">' + E.export + '</button><button class="btn small" data-op="import">' + E.import + '</button><button class="btn small danger" data-op="reset">' + E.reset + '</button></div>';
  h += '<p class="ed-note">' + E.note + '</p>';
  $('editor').innerHTML = h;
}
function afterEdit(rebuildForm) {
  var i = curIdx, local = state.t - TL[i].start;
  saveFlow(); build();
  i = Math.min(i, TL.length - 1);
  state.t = TL[i].start + Math.min(local, TL[i].dur - 0.01);
  total = TL[TL.length - 1].end;
  renderTicks(); renderList(); curIdx = -1; lastOrder = ''; render();
  if (rebuildForm) renderEditor();
}
function setPath(obj, path, val) { var p = path.split('.'); var o = obj; for (var i = 0; i < p.length - 1; i++) { o[p[i]] = o[p[i]] || {}; o = o[p[i]]; } o[p[p.length - 1]] = val; }
function onEditInput(e) {
  var t = e.target, s = curStep(); if (!s) return;
  if (t.dataset.f) { var v = t.dataset.f === 'dur' ? Math.max(0.5, +t.value || 1) : t.dataset.f === 'bg' ? !!t.checked : t.value; setPath(s, t.dataset.f, v); afterEdit(false); }
  else if (t.dataset.moves) {
    var arr = t.value.split(';').map(function (x) { return x.trim(); }).filter(Boolean);
    s.moves[t.dataset.moves] = arr; afterEdit(false);
  }
  else if (t.dataset.pose) { if (t.value) s.pose[t.dataset.pose] = t.value; else delete s.pose[t.dataset.pose]; afterEdit(false); }
  else if (t.dataset.carry) { if (t.value) s.carry[t.dataset.carry] = t.value; else delete s.carry[t.dataset.carry]; afterEdit(false); }
  else if (t.dataset.face) { if (t.value.trim()) s.face[t.dataset.face] = t.value.trim(); else delete s.face[t.dataset.face]; afterEdit(false); }
  else if (t.dataset.delay) { var dv = Math.max(0, +t.value || 0); if (dv) s.delay[t.dataset.delay] = dv; else delete s.delay[t.dataset.delay]; afterEdit(false); }
  else if (t.dataset.addactor) { if (t.value) { s.moves[t.value] = s.moves[t.value] || []; afterEdit(true); } }
  else if (t.dataset.fxwho !== undefined) { s.fx[+t.dataset.fxwho].who = t.value; afterEdit(false); }
  else if (t.dataset.fxat !== undefined) { s.fx[+t.dataset.fxat].at = +t.value || 0; afterEdit(false); }
}
function newStep() {
  return { id: 'step' + Date.now().toString(36), dur: 8, title: { ja: '新しいステップ', en: 'New step' }, desc: { ja: '', en: '' }, caution: { ja: '', en: '' }, moves: {}, pose: {}, carry: {}, face: {}, delay: {}, fx: [] };
}
function gotoStep(i) { i = clamp(i, 0, TL.length - 1); state.t = TL[i].start + 0.001; render(); }
function onEditClick(e) {
  var b = e.target.closest('button'); if (!b) return;
  var s = curStep(), E = S().ed;
  if (b.dataset.pick) { state.pick = state.pick === b.dataset.pick ? null : b.dataset.pick; updatePick(); renderEditor(); return; }
  if (b.dataset.clear) { s.moves[b.dataset.clear] = []; afterEdit(true); return; }
  if (b.dataset.fxdel !== undefined) { s.fx.splice(+b.dataset.fxdel, 1); afterEdit(true); return; }
  var op = b.dataset.op; if (!op) return;
  var i = curIdx, at = flow.steps.indexOf(s);
  var changed = function (to) { saveFlow(); build(); renderTicks(); renderList(); curIdx = -1; gotoStep(to); };
  if (op === 'add') { var ns = newStep(); if (s.when) ns.when = s.when; flow.steps.splice(at + 1, 0, ns); changed(i + 1); }
  else if (op === 'dup') { var c = clone(s); c.id = c.id + '-copy'; flow.steps.splice(at + 1, 0, c); changed(i + 1); }
  else if (op === 'del') { if (TL.length > 1 && confirm(E.confirmDel)) { flow.steps.splice(at, 1); changed(Math.max(0, Math.min(i, TL.length - 2))); } }
  else if (op === 'up' || op === 'down') {
    var j = op === 'up' ? i - 1 : i + 1;
    if (j >= 0 && j < TL.length) { var other = TL[j].src; flow.steps[at] = flow.steps[other]; flow.steps[other] = s; changed(j); }
  }
  else if (op === 'addfx') { s.fx.push({ who: 'B', at: 1, kind: 'bell' }); afterEdit(true); }
  else if (op === 'export') exportFlow();
  else if (op === 'import') $('importFile').click();
  else if (op === 'reset') { if (confirm(E.confirmReset)) { del('flow.' + state.servers); setServers(state.servers); } }
}
function exportFlow() {
  var txt = 'window.FLOWS = window.FLOWS || {};\nwindow.FLOWS[' + state.servers + '] = ' + JSON.stringify(flow, null, 1) + ';\n';
  var blob = new Blob([txt], { type: 'text/javascript' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'flow-' + state.servers + '.js';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
}
function importFlow(file) {
  var r = new FileReader();
  r.onload = function () {
    try {
      var txt = String(r.result); var a = txt.indexOf('{'), b = txt.lastIndexOf('}');
      var obj = JSON.parse(txt.slice(a, b + 1));
      if (!obj.steps || !obj.actors || !obj.spots) throw new Error('bad');
      obj.version = DEFAULT_FLOWS[state.servers].version;
      flow = obj; saveFlow(); state.t = 0; build(); curIdx = -1; lastOrder = '';
      renderStatic(); buildActors(); renderTicks(); render(); if (state.edit) renderEditor();
    } catch (err) { alert(S().ed.badImport); }
  };
  r.readAsText(file);
}
function updatePick() {
  var on = !!state.pick;
  document.querySelector('.stage').classList.toggle('picking', on);
  var h = $('pickHint'); h.hidden = !on;
  if (on) h.textContent = S().ed.pickHint + ' — ' + T((ACT.filter(function (a) { return a.id === state.pick; })[0] || {}).name);
}
function onStageClick(e) {
  if (!state.pick || !state.edit) return;
  var svg = $('stage'), pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  var p = pt.matrixTransform(svg.getScreenCTM().inverse());
  var s = curStep(); s.moves = s.moves || {}; s.moves[state.pick] = s.moves[state.pick] || [];
  s.moves[state.pick].push(Math.round(p.x) + ',' + Math.round(p.y));
  afterEdit(true);
}

/* ---------- controls ---------- */
function setServers(n) {
  if (!DEFAULT_FLOWS[n]) return;
  state.servers = n; flow = loadFlow(n); build();
  state.t = 0; curIdx = -1; lastOrder = '';
  renderStatic(); buildActors(); renderTicks(); render();
  if (state.edit) renderEditor();
}
function setPlaying(p) { state.playing = p; $('playBtn').textContent = p ? '⏸' : '▶'; if (p && state.t >= total - 0.05) state.t = 0; last = 0; }
var last = 0;
function loop(ts) {
  if (state.playing) {
    if (last) { state.t += Math.min(0.1, (ts - last) / 1000) * state.speed * BASE_SPEED; }
    last = ts;
    if (state.t >= total) { state.t = total - 0.001; setPlaying(false); }
    render();
  } else last = 0;
  requestAnimationFrame(loop);
}
function bind() {
  $('playBtn').onclick = function () { setPlaying(!state.playing); };
  $('prevBtn').onclick = function () { var st = TL[idxAt(state.t)]; gotoStep(state.t - st.start > 1.5 ? st.i : stepDelta(-1)); };
  $('nextBtn').onclick = function () { gotoStep(stepDelta(1)); };
  $('scrub').addEventListener('input', function () { state.t = +this.value; render(); });
  $('speed').onchange = function () { state.speed = +this.value; };
  $('stepList').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.play !== undefined) { gotoStep(+b.dataset.play); setPlaying(true); return; }
    if (b.dataset.sec !== undefined) { var k = +b.dataset.sec; state.collapsed[k] = !state.collapsed[k]; renderList(); return; }
    if (b.dataset.grp !== undefined) { var gk = +b.dataset.grp; state.gopen[gk] = !state.gopen[gk]; renderList(); return; }
    gotoStep(+b.dataset.i);
  });
  $('langSeg').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    state.lang = b.dataset.lang; save('lang', state.lang);
    renderStatic(); renderGuide(); if (state.edit) renderEditor(); if (state.pick) updatePick();
  });
  $('thuribleSeg').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    state.thurible = b.dataset.th === '1'; save('thurible', state.thurible ? '1' : '0');
    setServers(state.servers);   // rebuild the timeline from the start
  });
  $('serversSeg').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && !b.disabled) setServers(+b.dataset.n); });
  $('settingsBtn').onclick = function () { $('settings').showModal(); };
  $('settingsClose').onclick = function () { $('settings').close(); };
  $('settings').addEventListener('click', function (e) { if (e.target === this) this.close(); });   // tap outside
  $('doneBtn').onclick = function () { $('editBtn').onclick(); };
  $('editBtn').onclick = function () {
    $('settings').close();
    state.edit = !state.edit;
    if (state.edit) setPlaying(false); else { state.pick = null; updatePick(); }
    $('editor').hidden = !state.edit; $('guide').hidden = state.edit;
    renderStatic(); drawSpots();
    if (state.edit) { formIdx = -1; renderEditor(); }
  };
  $('pathsBtn').onclick = function () { state.showPaths = !state.showPaths; $('pathsBtn').textContent = state.showPaths ? S().pathsOn : S().pathsOff; drawPaths(); };
  $('editor').addEventListener('input', onEditInput);
  $('editor').addEventListener('change', onEditInput);
  $('editor').addEventListener('click', onEditClick);
  $('stage').addEventListener('click', onStageClick);
  $('importFile').addEventListener('change', function () { if (this.files[0]) importFlow(this.files[0]); this.value = ''; });
  document.addEventListener('keydown', function (e) {
    if ($('settings').open) return;
    var tg = e.target.tagName;
    if (tg === 'INPUT' && e.target.type !== 'range' || tg === 'TEXTAREA' || tg === 'SELECT') return;
    if (e.code === 'Space') { e.preventDefault(); setPlaying(!state.playing); }
    else if (e.key === 'ArrowRight') gotoStep(stepDelta(1));
    else if (e.key === 'ArrowLeft') gotoStep(stepDelta(-1));
  });
}

/* ---------- init ---------- */
buildScene();
flow = loadFlow(state.servers);
build();
bind();
renderStatic(); buildActors(); renderTicks(); render();
requestAnimationFrame(loop);
})();
