
var BOOT_TAG = 'admin';
var RAW = 'https://raw.githubusercontent.com/Melgosasko/NasrunCustomAssets/main/';
var TOKEN = /^[\w-]+$/.test(BOOT_TAG) ? BOOT_TAG : '';

var TEX = {
  board: RAW + 'Textures/board-place.webp',
  bg: RAW + 'Textures/bg-day.webp',
  cubeGold: RAW + 'Textures/cube-gold.webp',
  cubeWhite: RAW + 'Textures/cube-white.webp',
  cubeGnus: RAW + 'Textures/cube-gnus.webp',
  poop: RAW + 'Textures/gnus-poop.webp',
  letter: RAW + 'Textures/letter.webp',
  crown: RAW + 'Textures/letter-crown.webp',
  settings: RAW + 'Textures/settings.svg',
  wolf: RAW + 'Textures/player-wolf.svg',
  arrow: RAW + 'Textures/effects-arrow.webp',
  frame: RAW + 'Textures/effect-slot-frame.webp'
};

var ART = {
  'Заказ на чудовище': 'contract_monster',
  'Заказ на трупоеда': 'contract_rotfiend',
  'Выгодная позиция': 'favourable_rank',
  'Тематический кудесник': 'personal_event',
  'Масло против чудовищ': 'petris_philter',
  'Пурга': 'purga',
  'Интоксикация': 'vampirism'
};
var ART_URL = {};
Object.keys(ART).forEach(function (k) { ART_URL[k] = RAW + 'Textures/Effects/' + ART[k] + '.webp'; });

var SKINS_FALLBACK = [
  {name: 'Goatred', url: RAW + 'Textures/Skins/Goatred.webp'},
  {name: 'Monstrik', url: RAW + 'Textures/Skins/Monstrik_Default.png'},
  {name: 'Slark', url: RAW + 'Textures/Skins/Slark_Default.png'}
];

var SFX = {
  click: RAW + 'Audio/ui/UI_Menu_Button_Paper_Click.mp4',
  tab: RAW + 'Audio/ui/UI_Menu_Arrow_Click.mp4',
  row: RAW + 'Audio/ui/UI_Menu_Participant_Click.mp4',
  item: RAW + 'Audio/ui/UI_Menu_Item_Click.mp4',
  back: RAW + 'Audio/ui/UI_Menu_Back_Click.mp4',
  rhomb: RAW + 'Audio/ui/UI_Rhombus_Click.mp4',
  start: RAW + 'Audio/sfx/SFX_Game_Start.mp4',
  done: RAW + 'Audio/sfx/SFX_Game_Finished.mp4',
  dropped: RAW + 'Audio/sfx/SFX_Game_Dropped.mp4',
  err: RAW + 'Audio/sfx/SFX_Error.mp4',
  coin: RAW + 'Audio/sfx/coin-collect.mp4',
  coinDrop: RAW + 'Audio/sfx/coin-drop.mp4',
  timerOn: RAW + 'Audio/sfx/SFX_Timer_On.mp4',
  timerOff: RAW + 'Audio/sfx/SFX_Timer_Off.mp4',
  itemOn: RAW + 'Audio/sfx/SFX_Item_Activated.mp4'
};

var S = null;
var view = {tab: 'players', right: 'card', sel: '', fx: ''};
var skinIdx = 0;
var skinned = {};
var clockSkew = 0;
var busy = false;

/* ---------- утилиты ---------- */
function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
    return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c];
  });
}
function num(v, d) { var n = Number(v); return isFinite(n) ? n : (d || 0); }
function hms(sec) {
  sec = Math.max(0, Math.floor(sec));
  var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
  return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
}
function hours(h) {
  h = num(h, 0);
  if (!h) return '—';
  var w = Math.floor(h), m = Math.round((h - w) * 60);
  if (m === 60) { w += 1; m = 0; }
  return w ? w + 'ч ' + (m < 10 ? '0' : '') + m + 'м' : m + 'м';
}
function nowMs() { return Date.now() - clockSkew; }
function player(id) { return (S && S.players || []).filter(function (p) { return String(p.id) === String(id); })[0] || null; }
function me() { return player(S.me); }
function fxMeta(name) { return (S && S.effects || []).filter(function (e) { return e.name === name; })[0] || {name: name, icon: '❔', text: '', details: '', category: 'positive', bad: false, immediate: 0}; }
function catOf(e) { return e.category === 'negative' ? 'neg' : (e.category === 'passive' ? 'pass' : 'pos'); }
function canAct(p) { return !!S && (S.admin || String(p.id) === String(S.me)); }
function secsOf(p) { return num(p.acc) + (p.start ? Math.max(0, (nowMs() - num(p.start)) / 1000) : 0); }
function skins() { return (S && S.skins && S.skins.length ? S.skins : SKINS_FALLBACK); }
function stat(p) {
  if (p.game) return 'играет: ' + p.game;
  if (p.log) return p.log;
  return p.online ? 'в сети' : 'оффлайн';
}
function rewards(p) {
  var s = secsOf(p);
  if (!s || !num(p.par)) return 0;
  return Math.round(Math.min(200, Math.max(50, 100 * num(p.par) * 3600 / s)));
}

/* ---------- звук ---------- */
var audioOn = localStorage.getItem('nasrun.audio') !== '0';
var musicEl = null, ambientEl = null;
function play(key, vol) {
  if (!audioOn || !SFX[key]) return;
  try {
    var a = new Audio(SFX[key]);
    a.volume = Math.min(1, vol || num(S && S.config && S.config.uiVolume, .5));
    a.play().catch(function () {});
  } catch (e) {}
}
function syncMusic() {
  if (!S || !S.config) return;
  var c = S.config;
  if (c.musicUrl && !musicEl) {
    musicEl = new Audio(c.musicUrl);
    musicEl.loop = true;
    musicEl.volume = num(c.musicVolume, .2);
    musicEl.play().catch(function () {});
  } else if (musicEl && !c.musicUrl) { musicEl.pause(); musicEl = null; }
  if (musicEl) musicEl.volume = num(c.musicVolume, .2);
  if (c.ambientUrl && !ambientEl) {
    ambientEl = new Audio(c.ambientUrl);
    ambientEl.loop = true;
    ambientEl.volume = num(c.ambientVolume, .35);
    ambientEl.play().catch(function () {});
  } else if (ambientEl && !c.ambientUrl) { ambientEl.pause(); ambientEl = null; }
  if (ambientEl) ambientEl.volume = num(c.ambientVolume, .35);
  if (musicEl) musicEl.muted = !audioOn;
  if (ambientEl) ambientEl.muted = !audioOn;
}

/* ---------- сервер ---------- */
function api(action, id, v) {
  return new Promise(function (res, rej) {
    if (typeof google === 'undefined' || !google.script || !google.script.run) { rej(new Error('Нет связи с таблицей')); return; }
    google.script.run.withSuccessHandler(res).withFailureHandler(function (e) { rej(e); }).act(TOKEN, action, id, v);
  });
}
function load() {
  return new Promise(function (res, rej) {
    if (typeof google === 'undefined' || !google.script || !google.script.run) { rej(new Error('Нет связи с таблицей')); return; }
    google.script.run.withSuccessHandler(res).withFailureHandler(function (e) { rej(e); }).getState(TOKEN);
  });
}

function send(action, id, v) {
  if (busy) return Promise.resolve();
  busy = true;
  return api(action, id, v).then(function (res) {
    busy = false;
    apply(res);
    return res;
  }).catch(function (e) {
    busy = false;
    play('err');
    toast('Ошибка', (e && e.message) || 'Не получилось выполнить действие');
    throw e;
  });
}
function apply(res) {
  if (!res) return;
  clockSkew = Date.now() - num(res.now, Date.now());
  S = res;
  if (res.notice) showNotice(res.notice);
  render();
  syncMusic();
}

/* ---------- отрисовка ---------- */
function render() {
  if (!S) return;
  if (!player(view.sel)) view.sel = (player(S.me) || S.players[0] || {}).id || '';
  renderNav();
  renderLeft();
  renderRight();
  renderShelf();
  renderLetter();
  renderChar();
}
function renderNav() {
  var tabs = [['players', 'Участники'], ['rules', 'Правила'], ['effects', 'Эффекты'], ['stats', 'Статистика']];
  var html = '<div class="grp">';
  html += '<button class="dia' + (S.admin ? '' : ' hide') + '" data-do="admin" aria-label="Админ-панель"><i>A</i></button>';
  html += '<button class="dia" data-do="help" aria-label="Как играть"><i>?</i></button>';
  html += '</div><div class="tabs">';
  tabs.forEach(function (t) {
    html += '<button class="tab' + (view.tab === t[0] ? ' on' : '') + '" data-do="tab" data-tab="' + t[0] + '"><span>' + t[1] + '</span></button>';
  });
  html += '</div><div class="grp">';
  html += '<button class="dia" data-do="sound" aria-label="Звук"><i>' + (audioOn ? '♪' : '×') + '</i></button>';
  html += '<button class="dia" data-do="settings" aria-label="Настройки"><img src="' + TEX.settings + '" alt=""></button>';
  html += '</div>';
  document.getElementById('nav').innerHTML = html;
}
function renderLeft() {
  var el = document.getElementById('left');
  if (view.tab === 'effects') { el.innerHTML = fxListHtml(); return; }
  el.innerHTML =
    '<div id="listWrap"><div class="sc" id="listRows">' + listHtml() + '</div>' +
    '<div id="listFoot">' + (S.admin ?
      '<button class="btn dark" data-do="add"><span>+ Игрок</span></button>' : '') +
      '<button class="btn dark" data-do="roll"><span>Кубики</span></button>' +
    '</div></div>';
}
function listHtml() {
  return S.players.map(function (p, i) {
    return '<button class="row' + (String(p.id) === String(view.sel) ? ' on' : '') + '" data-do="pick" data-id="' + esc(p.id) + '">' +
      '<span class="dm' + (p.online ? ' on' : '') + '"></span>' +
      '<span class="rk">' + (i + 1) + '</span>' +
      '<span class="nm"><b>' + esc(p.name) + '</b><i>' + esc(stat(p)) + '</i></span>' +
      '<span class="kr">' + num(p.kr) + '</span>' +
    '</button>';
  }).join('') || '<div class="props"><div class="empty">Пока никого нет</div></div>';
}
function fxListHtml() {
  var groups = [['positive', 'Положительные'], ['negative', 'Отрицательные'], ['passive', 'Пассивные']];
  var html = '<div id="fxListWrap"><div class="sc">';
  groups.forEach(function (g) {
    var list = S.effects.filter(function (e) { return e.category === g[0]; });
    if (!list.length) return;
    html += '<div class="fxGroup"><div class="fxGroupH">' + g[1] + '</div>';
    list.forEach(function (e) {
      html += '<button class="fxRow' + (view.fx === e.name ? ' on' : '') + '" data-do="fx" data-name="' + esc(e.name) + '">' +
        esc(e.name) + '<em>' + (e.immediate ? (e.immediate > 0 ? '+' : '') + e.immediate : '') + '</em></button>';
    });
    html += '</div>';
  });
  html += '</div></div>';
  return html;
}
function diceHtml(p) {
  return '<div class="dice">' +
    '<span class="die"><i style="background-image:url(' + TEX.cubeGold + ')"></i><b>x' + num(p.kz) + '</b></span>' +
    '<span class="die"><i style="background-image:url(' + TEX.cubeWhite + ')"></i><b>x' + num(p.ko) + '</b></span>' +
    '<span class="die"><i style="background-image:url(' + TEX.cubeGnus + ')"></i><b>x' + num(p.kg) + '</b></span>' +
    '<span class="slotc"><b>' + num(p.drop) + '/4</b><i></i></span>' +
  '</div>';
}
function renderRight() {
  var el = document.getElementById('right');
  var p = player(view.sel);
  if (view.tab === 'rules') { el.innerHTML = '<div id="rulesWrap">' + mdHtml(S.rules || '') + '</div>'; return; }
  if (view.tab === 'stats') { el.innerHTML = '<div id="statsWrap">' + statsHtml() + '</div>'; return; }
  if (!p) { el.innerHTML = '<div id="cardWrap"><div class="cardMid"><div class="overLine">Выберите игрока в списке слева</div></div></div>'; return; }
  if (view.right === 'profile') { el.innerHTML = profileHtml(p); return; }
  if (view.right === 'fx' && view.fx) { el.innerHTML = fxCss(p); return; }
  el.innerHTML = cardHtml(p);
}
function cardHtml(p) {
  var own = canAct(p), s = secsOf(p), k = rewards(p);
  var tools =
    '<div class="tools">' +
    '<button class="rnd' + (p.start ? ' on' : '') + '" data-do="timer" title="Старт / пауза"' + (own ? '' : ' disabled') + '><span>' + (p.start ? '❙❙' : '▶') + '</span></button>' +
    '<button class="rnd" data-do="finish" title="Пройдено"' + (own ? '' : ' disabled') + '><span>✓</span></button>' +
    '<button class="rnd" data-do="drop" title="Дроп"' + (own ? '' : ' disabled') + '><span>✕</span></button>' +
    '<button class="rnd" data-do="roll" title="Бросок кубиков"' + (own ? '' : ' disabled') + '><span>◈</span></button>' +
    '</div>';
  var mid;
  if (p.game) {
    mid = '<div class="gameNow">' +
      '<div class="gn">' + esc(p.game) + '</div>' +
      '<div class="gtime' + (p.start ? '' : ' paused') + '">' + hms(s) + '<em>' + (p.start ? 'идёт' : 'пауза') + '</em></div>' +
      '<div class="gmeta"><span>HLTB <b>' + hours(p.par) + '</b></span><span>Кроны за игру <b>+' + k + '</b></span>' +
      (p.nav ? '<span>Штурман <b>' + esc(p.nav) + '</b></span>' : '') +
      (p.release ? '<span>Релиз <b>' + esc(p.release) + '</b></span>' : '') + '</div>' +
      '<div class="gbar">' +
      '<button class="btn dark" data-do="timer"' + (own ? '' : ' disabled') + '><span>' + (p.start ? 'Пауза' : 'Старт') + '</span></button>' +
      '<button class="btn dark" data-do="finish"' + (own ? '' : ' disabled') + '><span>Пройдено</span></button>' +
      '<button class="btn dark" data-do="drop"' + (own ? '' : ' disabled') + '><span>Дроп</span></button>' +
      '<button class="btn" data-do="game"' + (own ? '' : ' disabled') + '><span>Сменить игру</span></button>' +
      '</div>' +
      (p.log ? '<div class="gnote">' + esc(p.log) + '</div>' : '') +
      '</div>';
  } else {
    mid = '<div class="overLine">' + esc(p.log || (own ? 'Ход свободен — выберите игру' : 'Игрок завершил ход')) + '</div>' +
      '<div class="wolfRow"><span class="dia3"><b></b><b></b><b></b></span>' +
      '<button class="wolfBtn" data-do="profile"><i></i><span>Игрок</span></button>' +
      '<span class="dia3"><b></b><b></b><b></b></span></div>' +
      '<div class="gbar" style="margin-top:26px">' +
      '<button class="btn dark" data-do="game"' + (own ? '' : ' disabled') + '><span>Выбрать игру</span></button>' +
      '<button class="btn" data-do="roll"' + (own ? '' : ' disabled') + '><span>Бросок кубиков</span></button>' +
      '</div>';
  }
  return '<div id="cardWrap">' +
    '<div class="cardTop"><div class="who"><h1 class="pname">' + esc(p.name) + '</h1>' + diceHtml(p) + '</div>' + tools + '</div>' +
    '<div class="cardMid">' + mid + '</div>' +
    '</div>';
}
function fxCss(p) {
  var e = fxMeta(view.fx);
  var active = (p.active || []).indexOf(e.name) >= 0;
  var inv = (p.fx || []).indexOf(e.name);
  var own = canAct(p);
  var label = active ? 'Активно' : 'Неактивно';
  var lead = String(e.text || '').trim();
  var details = String(e.details || '').trim();
  var body = (lead && lead !== details ? '<p class="lead">' + esc(lead) + '</p>' : '') + '<p>' + esc(details) + '</p>';
  if (e.immediate) body += '<p><b>' + (e.immediate > 0 ? '+' : '') + e.immediate + ' крон</b> начисляется автоматически в момент выпадения.</p>';
  return '<div id="fxWrap"><div id="fxBody"><div class="fxFrame">' +
    '<div class="fxHead"><h1 class="fxTitle">' + esc(e.name) + '</h1>' +
    '<button class="cross" data-do="fxclose" aria-label="Закрыть"></button></div>' +
    '<div class="fxText">' + body + '</div>' +
    '<div class="fxFoot">' +
    '<button class="btn" data-do="usefx" data-name="' + esc(e.name) + '"' + (own && inv >= 0 && p.game ? '' : ' disabled') + '><span>' + label + '</span></button>' +
    '<span class="cat ' + catOf(e) + '">' + (e.category === 'negative' ? 'Негативный' : e.category === 'passive' ? 'Пассивный' : 'Положительный') + '</span>' +
    '</div>' +
    (ART_URL[e.name] ? '<div class="fxArtSmall" style="background-image:url(' + ART_URL[e.name] + ')"></div>' : '') +
    '</div></div></div>';
}
function profileHtml(p) {
  var runs = (S.runs || []).filter(function (r) { return String(r.id) === String(p.id); });
  var time = num(p.total) + (p.start ? Math.max(0, (nowMs() - num(p.start)) / 1000) : 0);
  var stats = '<div class="profStats">' +
    '<span>Время в игре <b>' + hms(time) + '</b></span>' +
    '<span>Пройдено <b>' + num(p.done) + '</b></span>' +
    '<span>Дропы <b>' + num(p.drop) + '</b></span>' +
    '<span>Стрик <b>' + num(p.streak) + '</b></span>' +
    '<span>Кубики <b>' + num(p.kz) + ' / ' + num(p.ko) + ' / ' + num(p.kg) + '</b></span>' +
    '<span>Эффектов <b>' + (p.fx || []).length + '</b></span>' +
  '</div>';
  var list = runs.length ? runs.map(runHtml).join('') : '<div class="empty" style="font:400 16px/1.4 var(--f-text);color:#7a6a51;padding:18px 2px">Забегов ещё нет</div>';
  return '<div id="profWrap">' +
    '<div class="profHead"><div class="profId"><h1 class="pname">' + esc(p.name) + '</h1>' + diceHtml(p) + '</div>' +
    '<button class="profBack" data-do="back"><span>Назад</span><i></i></button></div>' +
    '<div class="profKr"><b>' + num(p.kr) + '</b> крон <span style="opacity:.6">· ' + (p.game ? 'в игре: ' + esc(p.game) : (p.online ? 'в сети' : 'оффлайн')) + '</span></div>' +
    stats +
    '<div class="profGames"><h2>Игры этого ивента</h2><div class="sc runList">' + list + '</div></div>' +
    '</div>';
}
function runHtml(r) {
  var kr = num(r.kr);
  return '<div class="run">' +
    '<div class="runCover' + (r.cover ? '' : ' empty') + '"' + (r.cover ? ' style="background-image:url(' + esc(r.cover) + ')"' : '') + '></div>' +
    '<div class="runMain"><b>' + esc(r.game || 'без названия') + '</b>' +
    '<i>' + hms(num(r.secs)) + ' · HLTB ' + hours(num(r.par) * 3600) + ' · ' + esc(r.res || '') + (r.release ? ' · ' + esc(r.release) : '') + '</i>' +
    (r.note ? '<em>' + esc(r.note) + '</em>' : '') + '</div>' +
    '<div class="runKr">' + (r.res === 'Дроп' ? 'дроп' : 'кроны за игру') +
    '<b class="' + (kr > 0 ? '' : 'zero') + '">' + (kr > 0 ? '+' : '') + kr + '</b></div>' +
  '</div>';
}
function renderShelf() {
  var el = document.getElementById('shelf');
  var p = player(view.sel);
  var show = p && (view.right === 'card' || view.right === 'fx') && view.tab !== 'rules' && view.tab !== 'stats';
  var box = document.getElementById('right');
  if (!show) { el.className = ''; el.innerHTML = ''; if (box) box.style.height = ''; return; }
  el.className = 'show';
  if (box) box.style.height = 'calc(682*var(--k) - 176px)';
  var inv = (p.fx || []).slice();
  var act = (p.active || []).slice();
  var tiles = [];
  act.forEach(function (n) {
    var e = fxMeta(n);
    tiles.push('<button class="prop" data-do="fx" data-name="' + esc(n) + '">' +
      '<span class="dot ' + catOf(e) + '"></span>' + artHtml(e) +
      '<span class="propName">' + esc(n) + '</span></button>');
  });
  inv.forEach(function (n) {
    var e = fxMeta(n);
    tiles.push('<button class="prop" data-do="fx" data-name="' + esc(n) + '">' + artHtml(e) +
      '<span class="propName">' + esc(n) + '</span></button>');
  });
  var head = 'Эффекты [' + String(act.length + inv.length).padStart(2, '0') + '|' + String(act.length).padStart(2, '0') + ']';
  el.innerHTML = '<div class="shelfHead"><span>' + head + '</span></div><div class="shelfLine"></div>' +
    '<div class="props">' + (tiles.join('') || '<span class="empty">Эффектов нет</span>') + '</div>';
}
function artHtml(e) {
  if (ART_URL[e.name]) return '<span class="propArt" style="background-image:url(' + ART_URL[e.name] + ')"></span>';
  return '<span class="propArt"><span class="propEmoji">' + esc(e.icon || '❔') + '</span></span>';
}
function renderLetter() {
  var el = document.getElementById('letter');
  el.innerHTML = '<img class="paperL" src="' + TEX.letter + '" alt="">' +
    '<img class="crown" src="' + TEX.crown + '" alt="">' +
    '<span class="cap"><span>Итоги</span></span>';
}
function renderChar() {
  var layer = document.getElementById('charLayer');
  var p = player(view.sel);
  var show = p && view.right === 'profile' && view.tab !== 'rules' && view.tab !== 'stats';
  layer.className = show ? 'show' : '';
  if (!show) return;
  var list = skins();
  if (!skinned[p.id]) skinned[p.id] = 0;
  var i = skinned[p.id] % list.length;
  document.getElementById('charImg').src = list[i].url;
  var rank = S.players.indexOf(p) + 1;
  document.getElementById('charRank').innerHTML =
    '<div class="st"><span class="dm' + (p.online ? ' on' : '') + '" style="width:14px;height:14px"></span>' +
    (p.online ? 'в сети' : 'оффлайн') + '</div><div class="num">#' + rank + '</div>';
  document.getElementById('charArrows').innerHTML =
    '<button class="dia tip" data-do="skin" data-d="-1" aria-label="Предыдущий образ"><i style="font-size:16px">‹</i><span class="tipB">Предыдущий образ</span></button>' +
    '<button class="dia tip" data-do="skin" data-d="1" aria-label="Следующий образ"><i style="font-size:16px">›</i><span class="tipB">Следующий образ</span></button>';
  document.getElementById('charSkin').innerHTML =
    '<button class="btn dark tip" data-do="skin" data-d="1"><span>Следующий облик</span>' +
    '<span class="tipB" style="left:0;transform:none">' + esc(list[i].name) + '</span></button>';
}
function mdHtml(src) {
  var lines = String(src || '').replace(/\r/g, '').split('\n');
  var out = [], list = null, para = [];
  function flushP() {
    if (para.length) { out.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; }
  }
  function flushL() { if (list) { out.push('</' + list + '>'); list = null; } }
  function inline(t) {
    return esc(t).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
  }
  lines.forEach(function (raw) {
    var line = raw.trim();
    if (!line) { flushP(); flushL(); return; }
    var h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) { flushP(); flushL(); out.push('<h' + h[1].length + '>' + inline(h[2]) + '</h' + h[1].length + '>'); return; }
    if (/^(-{3,}|\*{3,})$/.test(line)) { flushP(); flushL(); out.push('<hr>'); return; }
    var li = line.match(/^[-*]\s+(.*)$/);
    if (li) { flushP(); if (list !== 'ul') { flushL(); out.push('<ul>'); list = 'ul'; } out.push('<li>' + inline(li[1]) + '</li>'); return; }
    var ol = line.match(/^\d+[.)]\s+(.*)$/);
    if (ol) { flushP(); if (list !== 'ol') { flushL(); out.push('<ol>'); list = 'ol'; } out.push('<li>' + inline(ol[1]) + '</li>'); return; }
    flushL(); para.push(line);
  });
  flushP(); flushL();
  return '<div class="md">' + out.join('') + '</div>';
}
function statsHtml() {
  var p = S.players.slice();
  var totalSecs = p.reduce(function (a, x) { return a + num(x.total) + (x.start ? Math.max(0, (nowMs() - num(x.start)) / 1000) : 0); }, 0);
  var done = p.reduce(function (a, x) { return a + num(x.done); }, 0);
  var drops = p.reduce(function (a, x) { return a + num(x.drop); }, 0);
  var runs = (S.runs || []);
  var rated = runs.filter(function (r) { return r.rate; });
  var avg = rated.length ? rated.reduce(function (a, r) { return a + num(r.rate); }, 0) / rated.length : 0;
  var maxKr = Math.max.apply(null, p.map(function (x) { return num(x.kr); }).concat([1]));
  var rows = p.map(function (x, i) {
    return '<tr' + (String(x.id) === String(view.sel) ? ' class="hl"' : '') + '><td class="n">' + (i + 1) + '</td>' +
      '<td><b>' + esc(x.name) + '</b></td>' +
      '<td class="n">' + num(x.kr) + '</td>' +
      '<td>' + num(x.done) + '</td><td>' + num(x.drop) + '</td>' +
      '<td>' + hms(num(x.total)) + '</td>' +
      '<td><div class="bar"><span style="width:' + Math.round(num(x.kr) / maxKr * 100) + '%"></span></div></td></tr>';
  }).join('');
  var hist = (S.history || []).slice(0, 24).map(function (h) {
    var d = h.when ? new Date(h.when) : null;
    var t = d && isFinite(d.getTime()) ? d.toLocaleDateString('ru-RU', {day: '2-digit', month: '2-digit'}) + ' ' + d.toLocaleTimeString('ru-RU', {hour: '2-digit', minute: '2-digit'}) : '';
    return '<tr><td style="width:110px;opacity:.7">' + esc(t) + '</td><td><b>' + esc(h.player) + '</b></td>' +
      '<td>' + esc(h.effect) + '</td><td>' + esc(h.action) + '</td>' +
      '<td class="n">' + (num(h.kr) ? (num(h.kr) > 0 ? '+' : '') + num(h.kr) : '') + '</td>' +
      '<td style="opacity:.65">' + esc(h.target || h.game || '') + '</td></tr>';
  }).join('');
  return '<div class="sc"><div class="statTop">' +
    '<div class="statBox"><b>' + p.length + '</b><i>участников</i></div>' +
    '<div class="statBox"><b>' + done + '</b><i>пройдено</i></div>' +
    '<div class="statBox"><b>' + drops + '</b><i>дропов</i></div>' +
    '<div class="statBox"><b>' + Math.round(totalSecs / 3600) + '</b><i>часов в игре</i></div>' +
    '</div>' +
    '<table class="statTable"><thead><tr><th>#</th><th>Игрок</th><th>Кроны</th><th>Прошёл</th><th>Дроп</th><th>Время</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>' +
    (avg ? '<div class="profStats" style="margin-top:10px"><span>Средняя оценка игр <b>' + (Math.round(avg * 10) / 10) + '</b></span><span>Забегов <b>' + runs.length + '</b></span></div>' : '') +
    (hist ? '<div class="statH">История эффектов</div><table class="statTable"><tbody>' + hist + '</tbody></table>' : '') +
    '</div>';
}

/* ---------- уведомления ---------- */
var toastTimer = null;
function toast(title, text, extra) {
  var el = document.getElementById('toast');
  el.innerHTML = (extra && extra.art ? '<span class="tart" style="background-image:url(' + extra.art + ')"></span>' : '') +
    '<div><div class="ttt">' + esc(title) + '</div><div class="txx">' + esc(text) + '</div></div>' +
    (extra && extra.kr ? '<div class="tkr' + (extra.kr < 0 ? ' neg' : '') + '">' + (extra.kr > 0 ? '+' : '') + extra.kr + '</div>' : '');
  el.className = 'show';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.className = ''; }, 4200);
}
function showNotice(n) {
  var art = ART_URL[n.effect];
  if (!art) { var e = fxMeta(n.effect); art = null; }
  play(n.kind === 'roll' ? 'item' : 'itemOn');
  toast(n.title || 'Эффект', n.text || n.effect || '', {art: art, kr: num(n.kr)});
}

/* ---------- модалки ---------- */
function modal(html, opts) {
  var scrim = document.getElementById('scrim');
  scrim.innerHTML = '<div class="modal">' + html + '</div>';
  scrim.className = 'show';
  scrim.onclick = function (e) { if (e.target === scrim && !(opts && opts.sticky)) closeModal(); };
  var first = scrim.querySelector('input,select,textarea');
  if (first) setTimeout(function () { first.focus(); }, 40);
}
function closeModal() {
  var scrim = document.getElementById('scrim');
  scrim.className = '';
  scrim.innerHTML = '';
}

function openGame(p) {
  var opts = S.players.filter(function (x) { return x.id !== p.id; })
    .map(function (x) { return '<option value="' + esc(x.name) + '"' + (x.name === p.nav ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('');
  modal('<button class="cross close" data-do="mclose"></button>' +
    '<h2>' + (p.game ? 'Сменить игру' : 'Выбрать игру') + '</h2>' +
    '<div class="cols">' +
    '<div><label>Игра</label><input id="gName" value="' + esc(p.game) + '" placeholder="Название игры" autocomplete="off"></div>' +
    '<div><label>HLTB, часов</label><input id="gPar" value="' + (num(p.par) || '') + '" placeholder="12.5" inputmode="decimal"></div>' +
    '<div><label>Штурман</label><select id="gNav"><option value="">— нет —</option>' + opts + '</select></div>' +
    '<div><label>Релиз / год</label><input id="gRel" value="' + esc(p.release || '') + '" placeholder="2024"></div>' +
    '</div>' +
    '<div class="mrow" style="margin-top:14px;color:#6a5a44;font-size:14px">Пул: ' + num(S.config.poolCount) + ' игр' +
    (S.config.pointauc ? ' · колесо <a href="' + esc(S.config.pointauc) + '" target="_blank" style="color:#5b4527">pointauc</a>' : '') + '</div>' +
    '<div class="msgErr" id="mErr"></div>' +
    '<div class="foot"><button class="mini" data-do="mclose">Отмена</button>' +
    '<button class="btn dark" data-do="gsave" data-id="' + esc(p.id) + '"><span>Сохранить</span></button></div>');
}
function openFinish(p) {
  var s = secsOf(p), k = rewards(p);
  modal('<button class="cross close" data-do="mclose"></button>' +
    '<h2>Пройдено</h2>' +
    '<div class="mrow" style="font:400 16px/1.4 var(--f-text)">Время <b style="font-family:var(--f-disp)">' + hms(s) + '</b> · HLTB ' + hours(p.par) +
    ' · награда <b style="font-family:var(--f-disp);color:#2b6b3a">+' + k + ' крон</b></div>' +
    '<div class="cols">' +
    '<div><label>Оценка 1–10</label><input id="fRate" value="' + (p.rate || '') + '" placeholder="8" inputmode="decimal"></div>' +
    '<div><label>Релиз</label><input id="fRel" value="' + esc(p.release || '') + '" placeholder="2024"></div>' +
    '</div>' +
    '<label style="margin-top:10px">Комментарий</label><textarea id="fNote" maxlength="300" placeholder="Пара слов об игре"></textarea>' +
    '<div class="msgErr" id="mErr"></div>' +
    '<div class="foot"><button class="mini" data-do="mclose">Отмена</button>' +
    '<button class="btn dark" data-do="fsave" data-id="' + esc(p.id) + '"><span>Зачесть</span></button></div>');
}
function openRoll(p) {
  var can = {c: num(p.kz), o: num(p.ko), g: num(p.kg)};
  var others = S.players.filter(function (x) { return x.id !== p.id; });
  var tgt = others.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.name) + '</option>'; }).join('');
  modal('<button class="cross close" data-do="mclose"></button>' +
    '<h2>Бросок</h2>' +
    '<div class="dicePick" id="dPick">' +
    '<button data-do="rPick" data-type="c"' + (can.c ? '' : ' disabled') + '><img src="' + TEX.cubeGold + '"><b>Жёлтый</b><i>только хорошее · ' + can.c + '</i></button>' +
    '<button data-do="rPick" data-type="o"' + (can.o ? '' : ' disabled') + '><img src="' + TEX.cubeWhite + '"><b>Белый</b><i>что угодно · ' + can.o + '</i></button>' +
    '<button data-do="rPick" data-type="g"' + (can.g ? '' : ' disabled') + '><img src="' + TEX.cubeGnus + '"><b>Гнусный</b><i>гадость · ' + can.g + '</i></button>' +
    '</div>' +
    '<div id="rTargetWrap" style="display:none"><label>Кому гадость</label><select id="rTarget">' + (tgt || '<option value="">нет соперников</option>') + '</select></div>' +
    '<div class="msgErr" id="mErr"></div>' +
    '<div class="foot"><button class="mini" data-do="mclose">Отмена</button>' +
    '<button class="btn dark" data-do="rRoll" data-id="' + esc(p.id) + '" disabled><span>Бросить</span></button></div>');
  window._rollType = '';
}
function openAdmin() {
  var pl = S.players.map(function (x) {
    return '<div class="plRow"><b>' + esc(x.name) + '</b>' +
      '<span style="font-family:var(--f-disp);font-weight:600">' + num(x.kr) + ' кр</span>' +
      '<span style="font-size:13px;color:#6a5a44">' + num(x.kz) + '/' + num(x.ko) + '/' + num(x.kg) + '</span>' +
      '<span style="display:flex;gap:4px"><button class="mini" data-do="admGive" data-id="' + esc(x.id) + '" data-col="kz">+ж</button>' +
      '<button class="mini" data-do="admGive" data-id="' + esc(x.id) + '" data-col="ko">+б</button>' +
      '<button class="mini" data-do="admGive" data-id="' + esc(x.id) + '" data-col="kg">+г</button></span>' +
      '<button class="mini danger" data-do="admDel" data-id="' + esc(x.id) + '">×</button></div>';
  }).join('');
  var c = S.adminSettings || {};
  modal('<button class="cross close" data-do="mclose"></button>' +
    '<h2>Админ</h2><div class="scroll">' +
    '<div class="mrow"><input id="aName" placeholder="Имя нового игрока" style="flex:1"><button class="mini" data-do="admAdd">Добавить</button></div>' +
    '<div class="mrow"><input id="aAdj" placeholder="Кроны ± игроку" style="flex:1" inputmode="numeric">' +
    '<select id="aWho" style="width:220px">' + S.players.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.name) + '</option>'; }).join('') + '</select>' +
    '<button class="mini" data-do="admAdj">Начислить</button></div>' +
    '<div class="adminSec"><h3>Игроки</h3>' + pl + '</div>' +
    '<div class="adminSec"><h3>Настройки</h3>' +
    '<label>Пул игр (Название | HLTB)</label><textarea id="sPool" style="min-height:90px">' + esc(c.pool || '') + '</textarea>' +
    '<div class="cols"><div><label>pointauc</label><input id="sPoint" value="' + esc(c.pointauc || '') + '"></div>' +
    '<div><label>Информация пула</label><input id="sInfo" value="' + esc(c.poolInfo || '') + '"></div>' +
    '<div><label>Музыка (URL)</label><input id="sMusic" value="' + esc(c.musicUrl || '') + '"></div>' +
    '<div><label>Эмбиент (URL)</label><input id="sAmb" value="' + esc(c.ambientUrl || '') + '"></div>' +
    '<div><label>Клик (URL)</label><input id="sClick" value="' + esc(c.clickUrl || '') + '"></div>' +
    '<div><label>Громкость музыки</label><input id="sMV" value="' + num(c.musicVolume, .2) + '" inputmode="decimal"></div>' +
    '<div><label>Громкость эмбиента</label><input id="sAV" value="' + num(c.ambientVolume, .35) + '" inputmode="decimal"></div>' +
    '<div><label>Громкость интерфейса</label><input id="sUV" value="' + num(c.uiVolume, .5) + '" inputmode="decimal"></div></div>' +
    '<div class="foot" style="justify-content:flex-start;margin-top:10px"><button class="btn dark" data-do="admSave"><span>Сохранить настройки</span></button></div>' +
    '</div></div>' +
    '<div class="msgErr" id="mErr"></div>');
}

/* ---------- действия ---------- */
function doAction(node) {
  var a = node.getAttribute('data-do');
  if (!a) return;
  var p = player(view.sel);
  var id = node.getAttribute('data-id');

  if (a === 'tab') {
    view.tab = node.getAttribute('data-tab');
    view.right = view.tab === 'players' ? 'card' : view.tab;
    if (view.tab === 'effects' && !view.fx) view.fx = (S.effects[0] || {}).name || '';
    closeModal();
    play('tab');
    render();
    return;
  }
  if (a === 'pick') {
    view.sel = id;
    view.right = view.tab === 'players' ? 'card' : view.right;
    play('row');
    render();
    return;
  }
  if (a === 'profile') { view.right = 'profile'; play('rhomb'); render(); return; }
  if (a === 'back') { view.right = 'card'; play('back'); render(); return; }
  if (a === 'fx') { view.fx = node.getAttribute('data-name'); view.right = 'fx'; play('item'); render(); return; }
  if (a === 'fxclose') { view.right = view.tab === 'effects' ? 'fx' : 'card'; play('back'); render(); return; }
  if (a === 'usefx') {
    var name = node.getAttribute('data-name');
    if (!p) return;
    var idx = (p.fx || []).indexOf(name);
    if (idx < 0) { closeModal(); return; }
    send('use', p.id, idx).then(function () { view.right = 'card'; });
    return;
  }
  if (a === 'game') { if (p) openGame(p); return; }
  if (a === 'gsave') {
    var target = player(id);
    var name2 = document.getElementById('gName').value.trim();
    if (!name2) { document.getElementById('mErr').textContent = 'Введите название игры'; return; }
    send('game', id, {
      game: name2,
      par: document.getElementById('gPar').value,
      nav: document.getElementById('gNav').value,
      release: document.getElementById('gRel').value
    }).then(function () { closeModal(); play('start'); }).catch(function () {});
    return;
  }
  if (a === 'timer') {
    if (!p) return;
    play(p.start ? 'timerOff' : 'timerOn');
    send('timer', p.id, null);
    return;
  }
  if (a === 'finish') { if (p) openFinish(p); return; }
  if (a === 'fsave') {
    send('finish', id, {
      rate: document.getElementById('fRate').value,
      note: document.getElementById('fNote').value,
      release: document.getElementById('fRel').value
    }).then(function () { closeModal(); play('done'); }).catch(function () {});
    return;
  }
  if (a === 'drop') {
    if (!p) return;
    if (!p.game) { play('err'); toast('Дроп', 'Сначала выберите игру'); return; }
    play('dropped');
    send('drop', p.id, null);
    return;
  }
  if (a === 'roll') { var t = p || me(); if (t) openRoll(t); return; }
  if (a === 'rPick') {
    var type = node.getAttribute('data-type');
    window._rollType = type;
    Array.prototype.forEach.call(document.querySelectorAll('#dPick button'), function (b) { b.classList.toggle('on', b === node); });
    document.getElementById('rTargetWrap').style.display = type === 'g' ? '' : 'none';
    var rb = document.querySelector('[data-do="rRoll"]');
    if (rb) rb.disabled = false;
    play('click');
    return;
  }
  if (a === 'rRoll') {
    if (!window._rollType) return;
    var tgt = document.getElementById('rTarget');
    send('roll', id, {type: window._rollType, target: window._rollType === 'g' && tgt ? tgt.value : id})
      .then(function () { closeModal(); }).catch(function () {});
    return;
  }
  if (a === 'skin') {
    var d = Number(node.getAttribute('data-d')) || 1;
    var who = p || me();
    if (!who) return;
    var list = skins();
    skinned[who.id] = ((skinned[who.id] || 0) + d + list.length) % list.length;
    play('rhomb');
    renderChar();
    return;
  }
  if (a === 'sound') {
    audioOn = !audioOn;
    localStorage.setItem('nasrun.audio', audioOn ? '1' : '0');
    syncMusic();
    play('click');
    renderNav();
    return;
  }
  if (a === 'settings') { play('click'); if (S.admin) openAdmin(); else toast('Аудио', audioOn ? 'Звук включён' : 'Звук выключен'); return; }
  if (a === 'admin') { if (S.admin) { play('click'); openAdmin(); } return; }
  if (a === 'help') { view.tab = 'rules'; view.right = 'rules'; play('tab'); render(); return; }
  if (a === 'totals') { play('click'); toast('Итоги', 'Таблица итогов появится в конце сезона'); return; }
  if (a === 'mclose') { play('back'); closeModal(); return; }
  if (a === 'add') {
    modal('<button class="cross close" data-do="mclose"></button><h2>Новый игрок</h2>' +
      '<div class="mrow"><input id="aName" placeholder="Имя" style="flex:1"></div><div class="msgErr" id="mErr"></div>' +
      '<div class="foot"><button class="mini" data-do="mclose">Отмена</button><button class="btn dark" data-do="admAdd"><span>Добавить</span></button></div>');
    return;
  }
  if (a === 'admAdd') {
    var nm = (document.getElementById('aName') || {}).value || '';
    if (!nm.trim()) { var er = document.getElementById('mErr'); if (er) er.textContent = 'Введите имя'; return; }
    send('add', '', nm.trim()).then(function () { closeModal(); play('rhomb'); }).catch(function () {});
    return;
  }
  if (a === 'admDel') {
    var victim = player(id);
    if (!victim) return;
    if (!confirm('Удалить игрока ' + victim.name + '?')) return;
    send('del', id, null).then(function () { play('back'); }).catch(function () {});
    return;
  }
  if (a === 'admGive') {
    send('give', id, {col: node.getAttribute('data-col'), n: 1}).then(function () { play('coin'); }).catch(function () {});
    return;
  }
  if (a === 'admAdj') {
    var val = document.getElementById('aAdj').value;
    var who2 = document.getElementById('aWho').value;
    if (!val || !who2) return;
    send('adj', who2, num(val, 0)).then(function () { play(num(val) > 0 ? 'coin' : 'coinDrop'); }).catch(function () {});
    return;
  }
  if (a === 'admSave') {
    var cfg = {
      pool: document.getElementById('sPool').value,
      pointauc: document.getElementById('sPoint').value,
      poolInfo: document.getElementById('sInfo').value,
      musicUrl: document.getElementById('sMusic').value,
      ambientUrl: document.getElementById('sAmb').value,
      clickUrl: document.getElementById('sClick').value,
      musicVolume: document.getElementById('sMV').value,
      ambientVolume: document.getElementById('sAV').value,
      uiVolume: document.getElementById('sUV').value
    };
    send('settings', '', cfg).then(function () { play('click'); toast('Настройки', 'Сохранено'); }).catch(function () {});
    return;
  }
}

document.getElementById('stage').addEventListener('click', function (e) {
  var node = e.target.closest('[data-do]');
  if (node) { e.preventDefault(); doAction(node); }
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') closeModal();
});

/* ---------- таймер сцены ---------- */
function resize() {
  var s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
  document.getElementById('stage').style.setProperty('--s', s);
}
window.addEventListener('resize', resize);

function tick() {
  var p = player(view.sel);
  if (!p) return;
  if (p.game) {
    var el = document.querySelector('#right .gtime');
    if (el && p.start) el.firstChild.nodeValue = hms(secsOf(p));
  }
  var pr = document.querySelector('#profWrap .profStats b');
  if (pr && view.right === 'profile') {
    var total = num(p.total) + (p.start ? Math.max(0, (nowMs() - num(p.start)) / 1000) : 0);
    pr.textContent = hms(total);
  }
}

/* ---------- запуск ---------- */
function bootError(msg) {
  var el = document.getElementById('boot');
  el.className = '';
  el.textContent = msg;
  el.style.fontSize = '18px';
  el.style.letterSpacing = '1px';
}
function start() {
  resize();
  var v = document.getElementById('bgv');
  v.src = RAW + 'Background/Background.webm';
  v.addEventListener('error', function () { v.classList.add('fallback'); });
  play('start', .2);
  load().then(function (res) {
    apply(res);
    document.getElementById('boot').className = 'hide';
    setInterval(function () { if (!busy) refresh(); }, 10000);
    setInterval(tick, 1000);
  }).catch(function (e) {
    bootError((e && e.message) || 'Нет связи с таблицей');
  });
}
function refresh() {
  return load().then(function (res) {
    if (document.getElementById('scrim').className === 'show') return;
    apply(res);
  }).catch(function () {});
}
start();
