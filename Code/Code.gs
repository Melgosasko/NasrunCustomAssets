const HEAD = 'id,name,kr,game,par,nav,start,acc,done,drop,total,fx,log,code,kz,ko,kg,streak,got'.split(',');
const RUNS = ['когда','id','игрок','игра','секунды','HLTB','кроны','оценка','комментарий','обложка','итог'];
 [название, значок, плохой, кроны сразу]
const DICE = {
  c [['Заказ на чудовище','🐲',0,20],['Гром','⚡'],['Ведьмачье чутьё','🐺'],['Zoltan.gif','🪓'],['Аард','🔺'],['Масло против чудовищ','🧪'],['Белый мёд','🍯'],['Второе дыхание','🫁']],
  o [['Заказ на трупоеда','🦴',0,10],['Выгодная позиция','🏔️'],['Пурга','🌨️'],['Доспех Медведя','🐻'],['Wordle','🔤'],['Соломинки','🌾'],['Коровья лепёха','💩',1,-15],['Черешня','🍒',1],['Интоксикация','☠️',1],['Зараза','🦠',1],['Фисштех','🌿',1],['Тематический кудесник','🎭',1]],
  g [['Половинчатый','✂️',1],['Игни','🔥',1],['Дырявая кружка','🍺',1],['Туман','🌫️',1],['Спешка','⏳',1],['Разряженные кости','🪫',1],['Сундук с хламом','🧰',1],['Ржавая подкова','🧲',1]]
};

const DESC = 'Крон сразу +20Самая лёгкая сложностьЛюбые гайды, спидраны и глитчи; штурман может смотреть стримДруг помогает в коопе или становится вторым штурманомРеролл выпавшей игры+15% крон за игру, объявить до роллаСнимает негативный эффект или блокирует следующийТретья попытка+10 крон сразу+5 крон за каждое место в таблицеСледующий дроп не тратит слотБлокирует следующую потерю положительного эффектаWordle 1–2 попытки +25, 3–4 +15, 5 ничего, 6 −10, не угадал −25До 5 бросков d6. Бросок N проигран, если выпало N или меньше −25. Иначе можно забрать 5, 10, 20, 30 или 50−15 крон сразуДроп следующей игры −50 крон. Вместе с Пургой оба сгораютМаксимальная сложность, кроме режима с одной жизньюТеряешь случайный положительный эффектПоложительный эффект срабатывает с шансом 50% и тратится в любом случаеСледующая игра только из случайного жанраПоловина крон за следующую игруСгорает случайный положительный эффектНет заряженной костиНет разведкиТолько одна попыткаСледующая обычная кость d6 + 6, то есть пункты 7–12Игру выбирает соперник (соло самая длинная)Норма −10%'.split('');
const ALL = [].concat(DICE.c, DICE.o, DICE.g);

function setup() {
  sheet_(); rules_();
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('KEY')) props.setProperty('KEY', Utilities.getUuid().slice(0, 8));
  Logger.log('Ключ админки key=' + props.getProperty('KEY'));
}
function doGet(e) {
  const t = HtmlService.createTemplateFromFile('Player');
  t.token = String(e.parameter.key  e.parameter.me  '').replace([^w-]g, '');
  t.base = ScriptApp.getService().getUrl();
  return t.evaluate().setTitle('NASRUN 2027').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
function tab_(name, head, rows) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let s = book.getSheetByName(name);
  if (!s) {
    s = book.insertSheet(name);
    const data = [head].concat(rows  []);
    s.getRange(1, 1, data.length, head.length).setValues(data);
  } else if (s.getLastColumn()  head.length) s.getRange(1, 1, 1, head.length).setValues([head]);
  return s;
}
const sheet_ = () = tab_('Игроки', HEAD);
const rows_ = s = s.getDataRange().getValues().slice(1).filter(r = r[0]);
const url_ = u = ^https[^s'()]+$.test(u)  String(u)  '';
const text_ = (v, n) = String(v  '').replace(^[=+-@]+, '').slice(0, n  80);
const secs_ = p = Number(p.acc  0) + (p.start  (Date.now() - p.start)  1000  0);
const games_ = () = tab_('Игры', ['название','часов HLTB','обложка (https)']);
const game_ = n = rows_(games_()).find(r = String(r[0]).toLowerCase() === String(n).toLowerCase());

function settings_() {
  const s = tab_('Картинки', ['что','ссылка (https)'], [['фон',''], ['вывеска',''], ['правила','']]);
  if (!rows_(s).some(r = r[0] === 'правила')) s.appendRow(['правила', '']);
  const out = {};
  rows_(s).forEach(r = out[r[0]] = String(r[1]).trim());
  return out;
}
 MD-файл ссылка на Google Диск или прямая https-ссылка
function rules_() {
  const src = settings_()['правила'];
  if (!src) return '';
  const cache = CacheService.getScriptCache(), hit = cache.get(src);
  if (hit) return hit;
  try {
    const drive = src.match(drive.google.com(filedopenid=)([w-]+));
    const md = drive  DriveApp.getFileById(drive[1]).getBlob().getDataAsString()  UrlFetchApp.fetch(src).getContentText();
    if (md.length  30000) cache.put(src, md, 60);
    return md;
  } catch (e) { return 'Не удалось прочитать файл правил ' + e.message; }
}
function read_() {
  return sheet_().getDataRange().getValues().slice(1)
    .map((r, i) = Object.assign({ row i + 2 }, Object.fromEntries(HEAD.map((h, j) = [h, r[j] === undefined  ''  r[j]]))))
    .filter(p = p.id);
}
function save_(p) { sheet_().getRange(p.row, 1, 1, HEAD.length).setValues([HEAD.map(h = p[h])]); }
function who_(token) {
  if (!token) return null;
  if (token === PropertiesService.getScriptProperties().getProperty('KEY')) return { admin true };
  const p = read_().find(x = x.code === token);
  return p  { id p.id }  null;
}

function getState(token) {
  const w = who_(token)  {};
  const effects = rows_(tab_('Эффекты', ['название','значок','описание','картинка или webm','webm в окне'],
      ALL.map((e, i) = [e[0], e[1], DESC[i], '', ''])))
    .map(r = ({ name r[0], icon r[1], text r[2], img url_(r[3]), anim url_(r[4]), bad !!(ALL.find(e = e[0] === r[0])  [])[2] }));
  const s = settings_();
  const players = read_().map(p = {
    if (w.admin && !p.code) { p.code = Utilities.getUuid().slice(0, 8); save_(p); }
    p.fx = String(p.fx).split(';').filter(Boolean);
    const gm = p.game && game_(p.game);
    p.cover = gm  url_(gm[2])  '';
    const cache = CacheService.getScriptCache();
    if (w.id === p.id) cache.put('seen' + p.id, '1', 90);
    p.online = !!cache.get('seen' + p.id);
    if (!w.admin) delete p.code;
    return p;
  }).sort((a, b) = b.kr - a.kr);
  const runs = rows_(tab_('Забеги', RUNS)).map(r = ({ id r[1], game r[3], secs r[4], par r[5], kr r[6], rate r[7], note r[8], cover url_(r[9]), res r[10] })).reverse();
  return {
    players players, effects effects, runs runs, now Date.now(), admin !!w.admin, me w.id  '',
    skins rows_(tab_('Образы', ['ник','картинка или webm'])).map(r = ({ name r[0], url url_(r[1]) })),
    art { bg url_(s['фон']), logo url_(s['вывеска']), on url_(s['ромбик активный']), off url_(s['ромбик неактивный']) }, rules rules_()
  };
}

function act(token, action, id, v) {
  const w = who_(token);
  if (!w  (!w.admin && (action === 'add'  action === 'adj'  action === 'del'  action === 'give'  id !== w.id))) throw new Error('Это не ваш игрок');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (action === 'add') {
      sheet_().appendRow(['p' + Date.now(), text_(v), 0, '', 0, '', 0, 0, 0, 0, 0, '', '', Utilities.getUuid().slice(0, 8), 0, 0, 0, 0, 0]);
    } else if (action === 'del') {
      const d = read_().find(x = x.id === id);
      if (d) sheet_().deleteRow(d.row);
    } else {
      const list = read_(), p = list.find(x = x.id === id);
      if (!p) throw new Error('Выберите игрока');
      const fx = String(p.fx).split(';').filter(Boolean);
      const num = k = Number(p[k])  0;
      const end = (res, kr) = {
        const gm = game_(p.game);
        tab_('Забеги', RUNS).appendRow([new Date(), p.id, p.name, text_(p.game), Math.round(secs_(p)), num('par'), kr, text_(v.rate, 4), text_(v.note, 300), gm  gm[2]  '', res]);
        p.total = num('total') + secs_(p);
        p.log = res + ' ' + text_(p.game) + (kr  ', +' + kr + ' крон'  '');
        p.game = p.nav = ''; p.par = p.acc = p.start = 0;
      };
      if (action === 'game') {
        p.game = text_(v.game); p.nav = text_(v.nav); p.par = Number(v.par)  0;
        const gm = p.game && game_(p.game);
        if (!p.par && gm) p.par = Number(gm[1])  0;
        else if (p.par && p.game && !gm) games_().appendRow([p.game, p.par, '']);
      }
      if (action === 'timer') {
        if (p.start) { p.acc = secs_(p); p.start = 0; } else p.start = Date.now();
      }
      if (action === 'finish') {
        const s = secs_(p);
        if (!s  !p.par) throw new Error('Нужны HLTB и время на таймере');
        const k = Math.round(Math.min(200, Math.max(50, 100  p.par  3600  s)));
        const nav = list.find(x = x.name === p.nav && x.id !== p.id);
        if (nav) { nav.kr = Number(nav.kr) + Math.round(k  0.3); save_(nav); }
        p.kr = num('kr') + k; p.done = num('done') + 1; p.streak = num('streak') + 1;
        p.kz = num('kz') + 1; p.ko = num('ko') + 1;
        if (p.streak % 2 === 0) p.kg = num('kg') + 1;
        end('Пройдено', k);
      }
      if (action === 'drop') {
        if (!p.game) throw new Error('Нет игры');
        p.drop = num('drop') + 1; p.streak = 0; p.ko = num('ko') + 1;
        end('Дроп', 0);
      }
      if (action === 'adj') p.kr = num('kr') + (Number(v)  0);
      if (action === 'give' && ['kz', 'ko', 'kg'].indexOf(v.col) = 0) p[v.col] = Math.max(0, num(v.col) + (Number(v.n)  0));
      if (action === 'use') fx.splice(Number(v), 1);
      p.fx = fx.join(';');
      if (action === 'roll') {
        const col = { c 'kz', o 'ko', g 'kg' }[v.type];
        if (!col  num(col)  1) throw new Error('Нет бросков этого кубика');
        const t = v.type === 'g'  list.find(x = x.id === v.target)  p;
        if (!t) throw new Error('Выберите цель');
        p[col] = num(col) - 1;
        const set = DICE[v.type], e = set[Math.floor(Math.random()  set.length)];
        const tfx = String(t.fx).split(';').filter(Boolean);
        if (e[3]) t.kr = Number(t.kr) + e[3];
        else if (tfx.indexOf(e[0])  0) tfx.push(e[0]);
        t.fx = tfx.join(';');
        p.log = 'Выпало ' + e[0] + (t !== p  ' → ' + t.name  '');
        if (v.type === 'g') { t.got = Number(t.got  0) + 1; if (t !== p) save_(t); }
      }
      save_(p);
    }
  } finally {
    lock.releaseLock();
  }
  return getState(token);
}