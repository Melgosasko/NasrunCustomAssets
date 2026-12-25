const HEAD = 'id,name,kr,game,par,nav,start,acc,done,drop,total,fx,log,code,kz,ko,kg,streak,got,release'.split(',');
const RUNS = ['когда','id','игрок','игра','секунды','HLTB','кроны','оценка','комментарий','обложка','итог','эффекты','релиз'];
const HISTORY = ['когда','id','игрок','эффект','действие','кроны','игра','цель'];
const ACTIVE = ['id','игрок','эффект','когда','игра'];
const EFFECT_HEAD = ['название','значок','описание','картинка или webm','webm в окне','раздел','подробно','кроны'];
const GAME_HEAD = ['название','часов HLTB','обложка (https)'];
const RULES_TEXT = `# NASRUN 2027: как играть

NASRUN 2027 — это сезонное соревнование по скоростному прохождению игр. Игроки проходят игры из общего пула, получают за это кроны и обменивают их на эффекты: одни помогают, другие мешают. Побеждает тот, у кого в конце сезона больше крон. Правила ниже описывают, как устроен один круг, откуда берутся кроны, как работает командный режим.

## Суть

Проходим игры на скорость. Чем быстрее относительно времени HLTB, тем больше крон. У кого больше крон в конце сезона, тот победил.

## Один круг

1. Крутим колесо (pointauc.com) по пулу игр.
2. Игрок в «Управлении» вписывает игру и часы HLTB, жмёт «Сохранить игру».
3. Разведка: до 30 минут пробной игры и один гайд.
4. «Старт / пауза» и вперёд. Паузу можно ставить хоть на неделю.
5. Прошёл: оценка, комментарий, «Пройдено». Бросил (можно после 30 минут): «Дроп».
6. Кидаешь накопленные кубики.

## Крон за игру

100 × время HLTB ÷ твоё время, не меньше 50 и не больше 200. Дроп даёт 0.

## Командный режим

Пилот играет и стримит в Discord, гайды не смотрит. Штурман читает гайды вслух и не видит экран пилота. Штурман получает 30% крон пилота.

## Кубики

- Прохождение: жёлтый (только хорошее) и белый (что угодно).
- Дроп: белый.
- 2 прохождения подряд: чёрный, гадость на любого игрока.

## Честность

Без читов, трейнеров и модов на геймплей. Сложность средняя. Глитчи запрещены, если заранее не договорились.

Исключения задаются эффектами: «Гром» разрешает самую лёгкую сложность, «Интоксикация» требует максимальную (кроме режима с одной жизнью), а «Ведьмачье чутьё» снимает запрет на гайды, спидраны и глитчи на одну игру. Все такие послабления действуют только там, где эффект явно это разрешает.
`;

const EFFECTS = [
  {name:'Заказ на чудовище', icon:'🐲', dice:'c', category:'positive', immediate:20, text:'Крон сразу +20', details:'Срабатывает автоматически в момент выпадения: сразу начисляет +20 крон и показывает уведомление. В инвентарь не попадает.'},
  {name:'Гром', icon:'⚡', dice:'c', category:'positive', text:'Самая лёгкая сложность', details:'Позволяет проходить текущую игру на самой лёгкой доступной сложности. Действует только на ту игру, к которой привязан активный эффект; после завершения или дропа игры сгорает.'},
  {name:'Ведьмачье чутьё', icon:'🐺', dice:'c', category:'positive', text:'Любые гайды, спидраны и глитчи; штурман может смотреть стрим', details:'Снимает обычные ограничения на разведку и источники помощи: можно пользоваться любыми гайдами, спидранами и глитчами, а штурман может смотреть стрим. Эффект действует на текущую игру.'},
  {name:'Zoltan.gif', icon:'🪓', dice:'c', category:'positive', text:'Друг помогает в коопе или становится вторым штурманом', details:'На текущую игру можно взять помощника: друг играет в кооперативе либо становится вторым штурманом рядом с основным. Помощник не получает отдельные кроны, если ведущий не решит иначе.'},
  {name:'Аард', icon:'🔺', dice:'c', category:'positive', text:'Реролл выпавшей игры', details:'Позволяет один раз перекрутить выпавшую игру из пула. Результат реролла обязателен; использовать эффект нужно до старта таймера.'},
  {name:'Масло против чудовищ', icon:'🧪', dice:'c', category:'positive', text:'+15% крон за игру, объявить до ролла', details:'Увеличивает итоговые кроны за текущую игру на 15%. Об использовании нужно объявить ведущему до броска кубиков или до начала игры, чтобы бонус не потерялся.'},
  {name:'Белый мёд', icon:'🍯', dice:'c', category:'positive', text:'Снимает негативный эффект или блокирует следующий', details:'При применении снимает один отрицательный активный эффект с текущей игры. Если отрицательных эффектов сейчас нет, «Белый мёд» остаётся защитой и блокирует следующий полученный негативный эффект.'},
  {name:'Второе дыхание', icon:'🫁', dice:'c', category:'passive', text:'Третья попытка', details:'Даёт дополнительную, третью попытку на текущую игру: после двух провалов или дропов можно попробовать ещё раз без потери слота. Эффект расходуется, когда попытка действительно понадобилась.'},
  {name:'Заказ на трупоеда', icon:'🦴', dice:'o', category:'positive', immediate:10, text:'Крон сразу +10', details:'Срабатывает автоматически в момент выпадения: сразу начисляет +10 крон и показывает уведомление. В инвентарь не попадает.'},
  {name:'Выгодная позиция', icon:'🏔️', dice:'o', category:'passive', text:'+5 крон за каждое место в таблице', details:'Пассивный бонус на текущую игру: после её завершения добавляет +5 крон за каждое место, которое игрок занимает в таблице на момент расчёта. Точный порядок начисления фиксирует ведущий.'},
  {name:'Пурга', icon:'🌨️', dice:'o', category:'passive', text:'Следующий дроп не тратит слот', details:'Следующий дроп не считается использованным слотом и не обнуляет прогресс. Если на игроке одновременно висит «Черешня», оба эффекта сгорают при попытке использовать дроп.'},
  {name:'Доспех Медведя', icon:'🐻', dice:'o', category:'passive', text:'Блокирует следующую потерю положительного эффекта', details:'Защищает один положительный эффект от потери или сгорания. Когда другой эффект должен забрать положительный эффект, «Доспех Медведя» тратится вместо него.'},
  {name:'Wordle', icon:'🔤', dice:'o', category:'positive', text:'Wordle: 1–2 попытки +25, 3–4 +15, 5 ничего, 6 −10, не угадал −25', details:'Мини-игра на угадывание слова из пяти букв. Угадал за 1–2 попытки — +25 крон, за 3–4 — +15, за 5 — без бонуса, за 6 — −10 крон. Если слово не угадано, −25 крон. Результат применяется после подтверждения ведущим.'},
  {name:'Соломинки', icon:'🌾', dice:'o', category:'positive', text:'До 5 бросков d6. Бросок N проигран, если выпало N или меньше: −25. Иначе можно забрать 5, 10, 20, 30 или 50', details:'Игрок делает до пяти бросков шестигранника. На N-м броске попытка проиграна, если выпало N или меньше; тогда итог −25 крон. Если все нужные броски удачны, можно забрать один из призов: 5, 10, 20, 30 или 50 крон — чем больше приз, тем выше риск.'},
  {name:'Коровья лепёха', icon:'💩', dice:'o', category:'negative', immediate:-15, text:'−15 крон сразу', details:'Срабатывает автоматически в момент выпадения: сразу списывает 15 крон и показывает уведомление. В инвентарь не попадает.'},
  {name:'Черешня', icon:'🍒', dice:'o', category:'negative', text:'Дроп следующей игры −50 крон. Вместе с Пургой оба сгорают', details:'Если следующая игра будет дропнута, итоговый штраф составит −50 крон. Если одновременно активна «Пурга», при попытке использовать дроп оба эффекта сгорают без штрафа.'},
  {name:'Интоксикация', icon:'☠️', dice:'o', category:'negative', text:'Максимальная сложность, кроме режима с одной жизнью', details:'Текущую игру нужно проходить на максимальной доступной сложности. Исключение — режим с одной жизнью: его включать нельзя. Эффект действует на текущую игру.'},
  {name:'Зараза', icon:'🦠', dice:'o', category:'negative', text:'Теряешь случайный положительный эффект', details:'При применении один случайный активный положительный эффект текущей игры сгорает. Если положительных активных эффектов нет, «Зараза» просто занимает слот до конца игры.'},
  {name:'Фисштех', icon:'🌿', dice:'o', category:'passive', text:'Положительный эффект срабатывает с шансом 50% и тратится в любом случае', details:'Пока эффект активен, каждый положительный эффект текущей игры срабатывает только с вероятностью 50%. Проверка делается при применении; эффект тратится даже при неудачном броске.'},
  {name:'Тематический кудесник', icon:'🎭', dice:'o', category:'passive', text:'Следующая игра только из случайного жанра', details:'Следующая игра должна быть из одного случайного жанра, который объявляет ведущий. Если игрок уже выбрал игру из другого жанра, её нужно заменить.'},
  {name:'Половинчатый', icon:'✂️', dice:'g', category:'negative', text:'Половина крон за следующую игру', details:'Кроны за следующую завершённую игру начисляются в половинном размере. Применяется к первой игре, которая будет доведена до результата «Пройдено» или «Дроп».'},
  {name:'Игни', icon:'🔥', dice:'g', category:'negative', text:'Сгорает случайный положительный эффект', details:'При применении сгорает один случайный активный положительный эффект текущей игры. Если таких нет, «Игни» остаётся на игре до завершения.'},
  {name:'Дырявая кружка', icon:'🍺', dice:'g', category:'negative', text:'Нет заряженной кости', details:'На следующую игру игрок не получает заряженную кость: доступны только обычные броски. Эффект действует на текущую игру и сгорает после её завершения.'},
  {name:'Туман', icon:'🌫️', dice:'g', category:'negative', text:'Нет разведки', details:'Разведка — это до 30 минут пробной игры и один гайд перед стартом. «Туман» запрещает и то и другое: игрок начинает игру сразу, без пробного запуска и без гайда.'},
  {name:'Спешка', icon:'⏳', dice:'g', category:'negative', text:'Только одна попытка', details:'На текущую игру даётся только одна попытка. После дропа или провала повторно вернуться к этой игре в рамках слота нельзя.'},
  {name:'Разряженные кости', icon:'🪫', dice:'g', category:'negative', text:'Следующая обычная кость d6 + 6, то есть пункты 7–12', details:'Следующий обычный бросок кубика d6 считается как d6 + 6: результат будет от 7 до 12. Заряженные и гнусные кубики это правило не меняет.'},
  {name:'Сундук с хламом', icon:'🧰', dice:'g', category:'negative', text:'Игру выбирает соперник (соло — самая длинная)', details:'Игру выбирает соперник. Если игрок играет соло, берётся самая длинная игра из доступного пула. Выбранную игру нужно сохранить в карточке игрока.'},
  {name:'Ржавая подкова', icon:'🧲', dice:'g', category:'negative', text:'Норма −10%', details:'Итоговые кроны за следующую игру уменьшаются на 10%. Сначала считается обычная награда, затем вычитается штраф.'}
];

const DICE = {
  c: EFFECTS.filter(e => e.dice === 'c'),
  o: EFFECTS.filter(e => e.dice === 'o'),
  g: EFFECTS.filter(e => e.dice === 'g')
};
const ALL = EFFECTS;

const DEFAULT_SETTINGS = {
  'фон': '',
  'вывеска': '',
  'правила': '',
  'ромбик активный': '',
  'ромбик неактивный': '',
  'ссылка pointauc': '',
  'пул игр': '',
  'информация пула': '',
  'ссылка музыка': '',
  'ссылка эмбиент': '',
  'ссылка клик': '',
  'громкость музыки': '0.2',
  'громкость эмбиента': '0.35',
  'громкость интерфейса': '0.5',
  'ивент на паузе': '0'
};

function setup() {
  sheet_();
  tab_('Игры', GAME_HEAD);
  tab_('Образы', ['ник', 'картинка или webm']);
  tab_('Эффекты', EFFECT_HEAD, EFFECTS.map(e => [e.name, e.icon, e.text, '', '', e.category, e.details, e.immediate || '']));
  tab_('Активные эффекты', ACTIVE);
  tab_('История эффектов', HISTORY);
  settings_();
  rules_();
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('KEY')) props.setProperty('KEY', Utilities.getUuid().slice(0, 8));
  Logger.log('Ключ админки key=' + props.getProperty('KEY'));
}

function doGet(e) {
  const t = HtmlService.createTemplateFromFile('Player');
  const params = (e && e.parameter) || {};
  t.token = String(params.key || params.me || '').replace(/[^\w-]/g, '');
  t.base = ScriptApp.getService().getUrl();
  return t.evaluate().setTitle('NASRUN 2027').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function tab_(name, head, rows) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let s = book.getSheetByName(name);
  if (!s) {
    s = book.insertSheet(name);
    const data = [head].concat(rows || []);
    s.getRange(1, 1, data.length, head.length).setValues(data);
  } else if (s.getLastColumn() < head.length) {
    s.getRange(1, 1, 1, head.length).setValues([head]);
  }
  return s;
}

const sheet_ = () => tab_('Игроки', HEAD);
const rows_ = s => s.getDataRange().getValues().slice(1).filter(r => r[0] !== '' && r[0] !== null && r[0] !== undefined);
const url_ = u => {
  const s = String(u == null ? '' : u).trim();
  return /^https?:\/\/[^\s'()]+$/i.test(s) ? s : '';
};
const text_ = (v, n) => String(v == null ? '' : v).replace(/^[=+\-@]/, '').trim().slice(0, n || 80);
const num_ = (v, d) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : (d || 0);
};
const clamp_ = (v, min, max, def) => {
  const n = Number(v);
  if (!Number.isFinite(n)) return def;
  return Math.min(max, Math.max(min, n));
};
const rate_ = v => {
  const s = String(v == null ? '' : v).trim().replace(',', '.');
  if (!s) return '';
  const n = Number(s);
  if (!Number.isFinite(n)) return '';
  return String(Math.round(clamp_(n, 1, 10, 10) * 10) / 10);
};
const secs_ = p => num_(p.acc) + (p.start ? (Date.now() - Number(p.start)) / 1000 : 0);
const iso_ = v => {
  if (!v) return '';
  const d = v instanceof Date ? v : new Date(v);
  return Number.isFinite(d.getTime()) ? d.toISOString() : String(v);
};
const split_ = v => String(v == null ? '' : v).split(';').map(x => x.trim()).filter(Boolean);

function rowsObj_(s) {
  const data = s.getDataRange().getValues();
  if (!data.length) return [];
  const head = data.shift().map(h => String(h == null ? '' : h).trim());
  return data.filter(r => r.some(v => v !== '' && v !== null && v !== undefined)).map(r => {
    const o = {};
    head.forEach((h, i) => { o[h] = r[i] === undefined || r[i] === null ? '' : r[i]; });
    return o;
  });
}

const games_ = () => tab_('Игры', GAME_HEAD);
const game_ = n => rows_(games_()).find(r => String(r[0]).toLowerCase() === String(n).toLowerCase());

function settings_() {
  const s = tab_('Картинки', ['что', 'ссылка (https)']);
  const out = {};
  rows_(s).forEach(r => {
    const k = String(r[0] == null ? '' : r[0]).trim();
    if (k) out[k] = r[1] === undefined || r[1] === null ? '' : String(r[1]);
  });
  Object.keys(DEFAULT_SETTINGS).forEach(k => {
    if (!(k in out)) {
      s.appendRow([k, DEFAULT_SETTINGS[k]]);
      out[k] = DEFAULT_SETTINGS[k];
    }
  });
  return out;
}

function setSetting_(key, value) {
  const s = tab_('Картинки', ['что', 'ссылка (https)']);
  const data = s.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0] || '').trim() === key) {
      s.getRange(i + 1, 2).setValue(value);
      return;
    }
  }
  s.appendRow([key, value]);
}

function parsePool_(csv) {
  const out = [];
  String(csv || '').split(/\r?\n/).forEach(line => {
    line = line.trim();
    if (!line) return;
    const parts = line.split('|');
    const name = parts[0].trim();
    if (!name) return;
    const hours = num_(String(parts[1] || '').replace(',', '.'), 0);
    out.push({name: name, hours: hours});
  });
  return out;
}

function rules_() {
  const src = settings_()['правила'] || '';
  const drive = src.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/);
  if (drive) {
    try { return DriveApp.getFileById(drive[1]).getBlob().getDataAsString(); } catch (e) {}
  }
  if (src.indexOf('\n') >= 0 && src.length > 80) return src;
  return RULES_TEXT;
}

function read_() {
  return sheet_().getDataRange().getValues().slice(1)
    .map((r, i) => Object.assign({row: i + 2}, Object.fromEntries(HEAD.map((h, j) => [h, r[j] === undefined || r[j] === null ? '' : r[j]]))))
    .filter(p => p.id);
}
function save_(p) {
  sheet_().getRange(p.row, 1, 1, HEAD.length).setValues([HEAD.map(h => p[h] === undefined || p[h] === null ? '' : p[h])]);
}
function who_(token) {
  if (!token) return null;
  if (token === PropertiesService.getScriptProperties().getProperty('KEY')) return {admin: true};
  const p = read_().find(x => String(x.code) === String(token));
  return p ? {id: p.id} : null;
}

function normCategory_(v, def) {
  const s = String(v == null ? '' : v).trim().toLowerCase();
  if (/^(negative|отриц|плох|негатив)/.test(s)) return 'negative';
  if (/^(passive|пассив|нейтр|нейтрал)/.test(s)) return 'passive';
  if (/^(positive|полож|хорош)/.test(s)) return 'positive';
  return def && def.category ? def.category : ((def && def.bad) ? 'negative' : 'positive');
}

function effects_() {
  const s = tab_('Эффекты', EFFECT_HEAD, EFFECTS.map(e => [e.name, e.icon, e.text, '', '', e.category, e.details, e.immediate || '']));
  const rows = rowsObj_(s);
  const byName = {};
  rows.forEach(r => {
    const n = String(r['название'] || '').trim();
    if (n) byName[n] = r;
  });
  const out = [];
  const seen = {};
  EFFECTS.forEach(def => {
    const r = byName[def.name] || {};
    seen[def.name] = true;
    const category = normCategory_(r['раздел'], def);
    const at = r['кроны'];
    const immediate = at !== '' && at !== undefined && at !== null ? num_(at, 0) : num_(def.immediate, 0);
    let details = String(r['подробно'] || def.details || def.text || '');
    if (def.immediate && /не начисляются автоматически|не списываются автоматически|не мгновенное начисление|применяется кнопкой «Использовать»/i.test(details)) details = def.details;
    out.push({
      name: def.name,
      icon: String(r['значок'] || def.icon),
      text: String(r['описание'] || def.text || ''),
      details: details,
      img: url_(r['картинка или webm']),
      anim: url_(r['webm в окне']),
      category: category,
      bad: category === 'negative',
      immediate: immediate
    });
  });
  Object.keys(byName).forEach(n => {
    if (seen[n]) return;
    const r = byName[n];
    const category = normCategory_(r['раздел'], {category: 'positive'});
    out.push({
      name: n,
      icon: String(r['значок'] || r['описание'] || '❔'),
      text: String(r['описание'] || ''),
      details: String(r['подробно'] || r['описание'] || ''),
      img: url_(r['картинка или webm']),
      anim: url_(r['webm в окне']),
      category: category,
      bad: category === 'negative',
      immediate: num_(r['кроны'], 0)
    });
  });
  return out;
}

function activeRows_() {
  const s = tab_('Активные эффекты', ACTIVE);
  return rowsObj_(s).map(r => ({
    id: String(r['id'] || ''),
    player: String(r['игрок'] || ''),
    effect: String(r['эффект'] || ''),
    when: r['когда'] || '',
    game: String(r['игра'] || '')
  })).filter(r => r.id && r.effect);
}
function writeActive_(rows) {
  const s = tab_('Активные эффекты', ACTIVE);
  const data = [ACTIVE].concat((rows || []).map(r => [r.id, r.player || '', r.effect, r.when || new Date(), r.game || '']));
  s.clearContents();
  s.getRange(1, 1, data.length, ACTIVE.length).setValues(data);
}
function logEffect_(id, player, effect, action, kr, game, target) {
  tab_('История эффектов', HISTORY).appendRow([new Date(), id, player || '', effect || '', action || '', num_(kr, 0), game || '', target || '']);
}

function getState(token) {
  const w = who_(token) || {};
  const effects = effects_();
  const s = settings_();
  const pool = parsePool_(s['пул игр']);
  const activeAll = activeRows_();
  const skinRows = rows_(tab_('Образы', ['ник', 'картинка или webm']));
  const skinMap = {};
  skinRows.forEach(r => {
    const n = String(r[0] == null ? '' : r[0]).trim().toLowerCase();
    const u = url_(r[1]);
    if (!n || !u) return;
    (skinMap[n] = skinMap[n] || []).push(u);
  });
  const players = read_().map(p => {
    if (w.admin && !p.code) { p.code = Utilities.getUuid().slice(0, 8); save_(p); }
    p.fx = split_(p.fx);
    p.release = text_(p.release, 32);
    const gm = p.game && game_(p.game);
    p.cover = gm ? url_(gm[2]) : '';
    p.active = activeAll.filter(a => a.id === String(p.id) && p.game && a.game === String(p.game)).map(a => a.effect);
    p.skins = (skinMap[String(p.name).trim().toLowerCase()] || []).slice(0, 12);
    const cache = CacheService.getScriptCache();
    if (w.id === p.id) cache.put('seen' + p.id, '1', 90);
    p.online = !!cache.get('seen' + p.id);
    if (!w.admin) delete p.code;
    return p;
  }).sort((a, b) => num_(b.kr) - num_(a.kr));
  const runs = rows_(tab_('Забеги', RUNS)).map(r => ({
    when: iso_(r[0]),
    id: r[1],
    game: r[3],
    secs: num_(r[4]),
    par: num_(r[5]),
    kr: num_(r[6]),
    rate: rate_(r[7]),
    note: r[8],
    cover: url_(r[9]),
    res: r[10],
    fx: split_(r[11]),
    release: text_(r[12], 32)
  })).reverse();
  const history = rowsObj_(tab_('История эффектов', HISTORY)).map(r => ({
    when: iso_(r['когда']),
    id: String(r['id'] || ''),
    player: String(r['игрок'] || ''),
    effect: String(r['эффект'] || ''),
    action: String(r['действие'] || ''),
    kr: num_(r['кроны'], 0),
    game: String(r['игра'] || ''),
    target: String(r['цель'] || '')
  })).reverse().slice(0, 300);
  return {
    players: players,
    effects: effects,
    runs: runs,
    history: history,
    now: Date.now(),
    admin: !!w.admin,
    me: w.id || '',
    skins: rows_(tab_('Образы', ['ник', 'картинка или webm'])).map(r => ({name: String(r[0] == null ? '' : r[0]).trim(), url: url_(r[1])})),
    art: {
      bg: url_(s['фон']),
      logo: url_(s['вывеска']),
      on: url_(s['ромбик активный']),
      off: url_(s['ромбик неактивный'])
    },
    config: {
      pointauc: url_(s['ссылка pointauc']) || '',
      poolCount: pool.length,
      poolInfo: String(s['информация пула'] || ''),
      musicUrl: url_(s['ссылка музыка']) || '',
      ambientUrl: url_(s['ссылка эмбиент']) || '',
      clickUrl: url_(s['ссылка клик']) || '',
      musicVolume: clamp_(s['громкость музыки'], 0, 1, 0.2),
      ambientVolume: clamp_(s['громкость эмбиента'], 0, 1, 0.35),
      uiVolume: clamp_(s['громкость интерфейса'], 0, 1, 0.5)
    },
    adminSettings: w.admin ? {
      pool: String(s['пул игр'] || ''),
      pointauc: String(s['ссылка pointauc'] || ''),
      poolInfo: String(s['информация пула'] || ''),
      musicUrl: String(s['ссылка музыка'] || ''),
      ambientUrl: String(s['ссылка эмбиент'] || ''),
      clickUrl: String(s['ссылка клик'] || ''),
      musicVolume: clamp_(s['громкость музыки'], 0, 1, 0.2),
      ambientVolume: clamp_(s['громкость эмбиента'], 0, 1, 0.35),
      uiVolume: clamp_(s['громкость интерфейса'], 0, 1, 0.5),
      paused: String(s['ивент на паузе'] || '0') === '1'
    } : null,
    rules: rules_(),
    eventPaused: String(s['ивент на паузе'] || '0') === '1'
  };
}

function saveSettings_(v) {
  v = v || {};
  const link = v.pointauc ? url_(v.pointauc) : '';
  if (v.pointauc && !link) throw new Error('Ссылка pointauc должна начинаться с http:// или https://');
  const music = v.musicUrl ? url_(v.musicUrl) : '';
  const ambient = v.ambientUrl ? url_(v.ambientUrl) : '';
  const click = v.clickUrl ? url_(v.clickUrl) : '';
  if (v.musicUrl && !music) throw new Error('Ссылка на музыку должна начинаться с http:// или https://');
  if (v.ambientUrl && !ambient) throw new Error('Ссылка на эмбиент должна начинаться с http:// или https://');
  if (v.clickUrl && !click) throw new Error('Ссылка на звук клика должна начинаться с http:// или https://');
  setSetting_('пул игр', String(v.pool || '').slice(0, 30000));
  setSetting_('ссылка pointauc', link);
  setSetting_('информация пула', text_(v.poolInfo, 1000));
  setSetting_('ссылка музыка', music);
  setSetting_('ссылка эмбиент', ambient);
  setSetting_('ссылка клик', click);
  if (v.musicVolume !== undefined) setSetting_('громкость музыки', String(clamp_(v.musicVolume, 0, 1, 0.2)));
  if (v.ambientVolume !== undefined) setSetting_('громкость эмбиента', String(clamp_(v.ambientVolume, 0, 1, 0.35)));
  if (v.uiVolume !== undefined) setSetting_('громкость интерфейса', String(clamp_(v.uiVolume, 0, 1, 0.5)));
  if (v.paused !== undefined) setSetting_('ивент на паузе', v.paused ? '1' : '0');
}

function act(token, action, id, v) {
  const w = who_(token);
  if (!w) throw new Error('Нет доступа');
  const adminOnly = ['add', 'del', 'adj', 'give', 'settings'];
  if (adminOnly.indexOf(action) >= 0 && !w.admin) throw new Error('Это действие только для админа');
  if (!adminOnly.includes(action) && !w.admin && String(id) !== String(w.id)) throw new Error('Это не ваш игрок');
  v = v || {};
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (action === 'add') {
      sheet_().appendRow(['p' + Date.now(), text_(v, 40) || 'Игрок', 0, '', 0, '', 0, 0, 0, 0, 0, '', '', Utilities.getUuid().slice(0, 8), 0, 0, 0, 0, 0, '']);
    } else if (action === 'del') {
      const list = read_();
      const d = list.find(x => x.id === id);
      if (d) sheet_().deleteRow(d.row);
      const active = activeRows_();
      const rest = active.filter(a => a.id !== String(id));
      if (rest.length !== active.length) writeActive_(rest);
    } else if (action === 'settings') {
      saveSettings_(v);
    } else {
      const list = read_(), p = list.find(x => x.id === id);
      if (!p) throw new Error('Выберите игрока');
      const fx = split_(p.fx);
      let notice = null;
      const num = k => num_(p[k], 0);
      const allEffects = effects_();
      const effectByName = n => allEffects.find(e => e.name === n) || {name: n, category: 'positive', immediate: 0};

      const end = (res, kr) => {
        const gameName = String(p.game || '');
        const gm = game_ ? game_(gameName) : null;
        const active = activeRows_();
        const applied = active.filter(a => a.id === String(p.id) && a.game === gameName).map(a => a.effect);
        tab_('Забеги', RUNS).appendRow([
          new Date(), p.id, p.name, text_(p.game), Math.round(secs_(p)), num('par'), kr,
          rate_(v.rate), text_(v.note, 300), gm ? url_(gm[2]) : '', res, applied.join(';'), text_(p.release, 32)
        ]);
        const rest = active.filter(a => !(a.id === String(p.id) && a.game === gameName));
        if (rest.length !== active.length) writeActive_(rest);
        p.total = num('total') + secs_(p);
        p.log = res + ' ' + text_(p.game) + (kr ? ', +' + kr + ' крон' : '');
        p.game = p.nav = ''; p.par = p.acc = p.start = 0; p.release = '';
      };

      if (action === 'game') {
        if (String(settings_()['ивент на паузе'] || '0') === '1') throw new Error('Ивент на паузе — новые игры не принимаются');
        const oldGame = String(p.game || '');
        p.game = text_(v.game, 120);
        p.nav = text_(v.nav, 60);
        p.par = num_(v.par, 0);
        p.release = text_(v.release, 32);
        const gm = p.game && game_(p.game);
        if (!p.par && gm) p.par = num_(gm[1], 0);
        else if (p.par && p.game && !gm) games_().appendRow([p.game, p.par, '']);
        if (oldGame !== p.game) {
          const active = activeRows_();
          const keep = active.filter(a => a.id !== String(p.id) || (p.game && a.game === p.game));
          if (keep.length !== active.length) writeActive_(keep);
        }
      }

      if (action === 'timer') {
        if (p.start) { p.acc = secs_(p); p.start = 0; } else p.start = Date.now();
      }

      if (action === 'finish') {
        const s = secs_(p);
        if (!s || !p.par) throw new Error('Нужны HLTB и время на таймере');
        let k = Math.round(Math.min(200, Math.max(50, 100 * num_(p.par) * 3600 / s)));
        const actNames = activeRows_().filter(a => a.id === String(p.id) && a.game === String(p.game)).map(a => a.effect);
        const mods = [];
        if (actNames.indexOf('Масло против чудовищ') >= 0) { k = Math.round(k * 1.15); mods.push('Масло: +15%'); }
        if (actNames.indexOf('Половинчатый') >= 0) { k = Math.round(k * 0.5); mods.push('Половинчатый: −50%'); }
        if (actNames.indexOf('Ржавая подкова') >= 0) { k = Math.round(k * 0.9); mods.push('Ржавая подкова: −10%'); }
        const nav = list.find(x => x.name === p.nav && x.id !== p.id);
        if (nav) { nav.kr = num_(nav.kr, 0) + Math.round(k * 0.3); save_(nav); }
        p.kr = num('kr') + k; p.done = num('done') + 1; p.streak = num('streak') + 1;
        p.kz = num('kz') + 1; p.ko = num('ko') + 1;
        if (p.streak % 2 === 0) p.kg = num('kg') + 1;
        end('Пройдено', k);
        notice = {id: Date.now() + '_fin', kind: 'finish', title: 'Игра пройдена', text: '+' + k + ' крон' + (mods.length ? ' (' + mods.join(', ') + ')' : ''), kr: k};
      }

      if (action === 'drop') {
        if (!p.game) throw new Error('Нет игры');
        p.drop = num('drop') + 1; p.streak = 0; p.ko = num('ko') + 1;
        end('Дроп', 0);
      }

      if (action === 'adj') p.kr = num('kr') + num_(v, 0);
      if (action === 'give' && ['kz', 'ko', 'kg'].indexOf(v.col) >= 0) {
        p[v.col] = Math.max(0, num(v.col) + num_(v.n, 0));
      }

      if (action === 'use') {
        const idx = Number(v);
        if (!Number.isInteger(idx) || idx < 0 || idx >= fx.length) throw new Error('Эффект не найден в инвентаре');
        const name = fx[idx];
        const meta = effectByName(name);
        const immediate = num_(meta.immediate, 0);
        if (immediate) {
          p.kr = num('kr') + immediate;
          fx.splice(idx, 1);
          logEffect_(p.id, p.name, name, 'использован', immediate, p.game, '');
          p.log = 'Использован эффект ' + name + (immediate > 0 ? ', +' + immediate : ', ' + immediate) + ' крон';
          notice = {id: Date.now() + '_use', kind: 'use', title: 'Эффект использован', text: name + ': ' + (immediate > 0 ? '+' : '') + immediate + ' крон', effect: name, kr: immediate};
        } else {
          if (!p.game) throw new Error('Сначала выберите игру, затем активируйте эффект');
          const active = activeRows_();
          if (name === 'Белый мёд') {
            const neg = active.find(a => a.id === String(p.id) && a.game === String(p.game) && effectByName(a.effect).category === 'negative');
            if (neg) {
              const rest = active.filter(a => a !== neg);
              writeActive_(rest);
              fx.splice(idx, 1);
              logEffect_(p.id, p.name, name, 'применён', 0, p.game, neg.effect);
              p.log = 'Белый мёд снял эффект ' + neg.effect;
            } else {
              active.push({id: p.id, player: p.name, effect: name, when: new Date(), game: p.game});
              writeActive_(active);
              fx.splice(idx, 1);
              logEffect_(p.id, p.name, name, 'активирован', 0, p.game, '');
              p.log = 'Активирован эффект ' + name;
            }
          } else {
            if (name === 'Зараза' || name === 'Игни') {
              const armor = active.find(a => a.id === String(p.id) && a.game === String(p.game) && a.effect === 'Доспех Медведя');
              const positives = active.filter(a => a.id === String(p.id) && a.game === String(p.game) && effectByName(a.effect).category === 'positive' && a.effect !== 'Доспех Медведя');
              const victim = armor || (positives.length ? positives[Math.floor(Math.random() * positives.length)] : null);
              if (victim) {
                const rest = active.filter(a => a !== victim);
                writeActive_(rest);
                logEffect_(p.id, p.name, name, 'сжёг', 0, p.game, victim.effect);
                p.log = name + ' сжёг ' + victim.effect;
                notice = {id: Date.now() + '_burn', kind: 'burn', title: 'Эффект сгорел', text: name + ' забрал ' + victim.effect, effect: victim.effect, kr: 0};
              }
            }
            active.push({id: p.id, player: p.name, effect: name, when: new Date(), game: p.game});
            writeActive_(active);
            fx.splice(idx, 1);
            logEffect_(p.id, p.name, name, 'активирован', 0, p.game, '');
            if (!notice) p.log = 'Активирован эффект ' + name;
          }
        }
      }

      if (action === 'roll') {
        const col = {c: 'kz', o: 'ko', g: 'kg'}[v.type];
        if (!col || num(col) < 1) throw new Error('Нет бросков этого кубика');
        const t = v.type === 'g' ? list.find(x => x.id === v.target) : p;
        if (!t) throw new Error('Выберите цель');
        p[col] = num(col) - 1;
        const set = DICE[v.type];
        const e = set[Math.floor(Math.random() * set.length)];
        const meta = effectByName(e.name);
        const imm = num_(meta.immediate, 0);
        let noticeText;
        if (imm) {
          t.kr = num_(t.kr, 0) + imm;
          logEffect_(t.id, t.name, e.name, 'начислено автоматически', imm, t.game || '', t.id === p.id ? '' : p.name);
          t.log = 'Автоматически: ' + e.name + (imm > 0 ? ', +' : ', ') + imm + ' крон';
          noticeText = e.name + ': ' + (imm > 0 ? '+' : '') + imm + ' крон начислено автоматически';
        } else if (e.name === 'Зараза' || e.name === 'Игни') {
          const actRows = activeRows_();
          const mine = actRows.filter(a => a.id === String(t.id) && String(a.game) === String(t.game || ''));
          const armor = mine.find(a => a.effect === 'Доспех Медведя');
          const pos = mine.filter(a => effectByName(a.effect).category === 'positive' && a.effect !== 'Доспех Медведя');
          const victim = armor || (pos.length ? pos[Math.floor(Math.random() * pos.length)] : null);
          if (victim) {
            writeActive_(actRows.filter(a => a !== victim));
            logEffect_(t.id, t.name, e.name, 'сжёг', 0, t.game || '', victim.effect);
            t.log = e.name + ' сжёг ' + victim.effect;
            noticeText = e.name + ': автоматически сгорел ' + victim.effect;
          } else {
            const tfx = split_(t.fx);
            tfx.push(e.name);
            t.fx = tfx.join(';');
            logEffect_(t.id, t.name, e.name, 'выпал', 0, t.game || '', t.id === p.id ? '' : p.name);
            t.log = t === p ? 'Выпало ' + e.name : 'Получено: ' + e.name;
            noticeText = e.name + ': положительных эффектов нет, лежит в инвентаре';
          }
        } else {
          const tfx = split_(t.fx);
          tfx.push(e.name);
          t.fx = tfx.join(';');
          logEffect_(t.id, t.name, e.name, 'выпал', 0, t.game || '', t.id === p.id ? '' : p.name);
          t.log = t === p ? 'Выпало ' + e.name : 'Получено: ' + e.name;
          noticeText = e.name + ' добавлен в инвентарь';
        }
        p.log = t === p ? t.log : 'Выпало ' + e.name + ' → ' + t.name;
        if (v.type === 'g') t.got = num_(t.got, 0) + 1;
        save_(t);
        if (t !== p) save_(p);
        const out = getState(token);
        out.notice = {id: Date.now() + '_' + t.id, kind: 'roll', title: t !== p ? 'Эффект для ' + t.name : 'Выпал эффект', text: noticeText, effect: e.name, kr: imm, category: meta.category || ''};
        return out;
      }

      p.fx = fx.join(';');
      save_(p);
      if (notice) {
        const out = getState(token);
        out.notice = notice;
        return out;
      }
    }
  } finally {
    lock.releaseLock();
  }
  return getState(token);
}
