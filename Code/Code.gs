const HEAD = 'id,name,kr,game,par,nav,start,acc,done,drop,total,fx,log,code,kz,ko,kg,streak,got,release,gotDay,tg,yt,tw,kick,roll,rr'.split(',');
const RUNS = ['когда','id','игрок','игра','секунды','HLTB','кроны','оценка','комментарий','обложка','итог','эффекты','релиз','серия','заряженные','гнусный бонус','дельта крон','базово','модификаторы','ссылка'];
const HISTORY = ['когда','id','игрок','эффект','действие','кроны','игра','цель'];
const ACTIVE = ['id','игрок','эффект','когда','игра','от'];
const EFFECT_HEAD = ['название','значок','описание','картинка или webm','webm в окне','раздел','подробно','кроны','действие'];
const GAME_HEAD = ['название','часов HLTB','обложка (https)','S','сложность','доля прошедших','теги','в пуле'];
const RULES_TEXT = ``;
// ссылки на скины прямо в коде, без листа «Образы»: ключ — ник в нижнем регистре или id игрока
const SKINS_CODE = {};

const EFFECTS = [
  // жёлтый (заряженный) кубик
  {name:'Заказ на чудовище', icon:'🐲', dice:'c', type:'positive', marks:'pos,instant', immediate:20, text:'Крон сразу +20', details:'Срабатывает автоматически в момент выпадения: сразу начисляет +20 крон и показывает уведомление. В инвентарь не попадает.'},
  {name:'Гром', icon:'⚡', dice:'c', type:'positive', marks:'pos,game', text:'Самая лёгкая сложность', details:'Позволяет проходить текущую игру на самой лёгкой доступной сложности. Действует только на ту игру, к которой привязан активный эффект; после завершения или дропа игры сгорает.'},
  {name:'Ведьмачье чутьё', icon:'🐺', dice:'c', type:'positive', marks:'pos,game', text:'Любые гайды, спидраны и глитчи; штурман может смотреть стрим', details:'Снимает обычные ограничения на разведку и источники помощи: можно пользоваться любыми гайдами, спидранами и глитчами, а штурман может смотреть стрим. Эффект действует на текущую игру.'},
  {name:'Ahegao.gif', icon:'🪓', dice:'c', type:'positive', marks:'pos,game', text:'Друг помогает в коопе или становится вторым штурманом', details:'На текущую игру можно взять помощника: друг играет в кооперативе либо становится вторым штурманом рядом с основным. Помощник не получает отдельные кроны, если ведущий не решит иначе.'},
  {name:'Аард', icon:'🔺', dice:'c', type:'positive', marks:'pos,after', text:'Реролл выпавшей игры', details:'Позволяет один раз перекрутить выпавшую игру из пула. Результат реролла обязателен; использовать эффект нужно до старта таймера.'},
  {name:'Масло против чудовищ', icon:'🧪', dice:'c', type:'positive', marks:'pos,auction', text:'+15% крон за игру, объявить до ролла', details:'Увеличивает итоговые кроны за текущую игру на 15%. Об использовании нужно объявить ведущему до броска кубиков или до начала игры, чтобы бонус не потерялся.'},
  {name:'Белый мёд', icon:'🍯', dice:'c', type:'positive', marks:'pos,game', text:'Снимает негативный эффект или блокирует следующий', details:'При применении снимает один отрицательный активный эффект с текущей игры. Если отрицательных эффектов сейчас нет, «Белый мёд» остаётся защитой и блокирует следующий полученный негативный эффект.'},
  {name:'Второе дыхание', icon:'🫁', dice:'c', type:'neutral', marks:'neu,game', text:'Вторая попытка на лучшее время', details:'Даёт дополнительную попытку перепройти игру на лучшее время. Время игры в любом случае будет взято со второй попытки. При активации таймер сбрасывается до 0.'},
  // белый (обычный) кубик
  {name:'Заказ на трупоеда', icon:'🦴', dice:'o', type:'positive', marks:'pos,instant', immediate:10, text:'Крон сразу +10', details:'Срабатывает автоматически в момент выпадения: сразу начисляет +10 крон и показывает уведомление. В инвентарь не попадает.'},
  {name:'Выгодная позиция', icon:'🏔️', dice:'o', type:'neutral', marks:'neu,auto', text:'+5 крон за каждое место в таблице', details:'Пассивный бонус на текущую игру: после её завершения добавляет +5 крон за каждое место, которое игрок занимает в таблице на момент расчёта. Точный порядок начисления фиксирует ведущий.'},
  {name:'Пурга', icon:'🌨️', dice:'o', type:'neutral', marks:'neu,auto', text:'Следующий дроп не тратит слот', details:'Следующий дроп не считается использованным слотом и не обнуляет прогресс. Если на игроке одновременно висит «Черешня», оба эффекта сгорают при попытке использовать дроп.'},
  {name:'Доспех Медведя', icon:'🐻', dice:'o', type:'neutral', marks:'neu,auto', text:'Блокирует следующую потерю положительного эффекта', details:'Защищает один положительный эффект от потери или сгорания. Когда другой эффект должен забрать положительный эффект, «Доспех Медведя» тратится вместо него.'},
  {name:'Что-то на Старшей речи', icon:'🔤', dice:'o', type:'positive', marks:'pos,game', text:'Wordle: 1–2 попытки +10, 3–4 +6, 5 — 0, 6 −2, не угадал −5', details:'Спидранер играет в Wordle и за шесть попыток отгадывает слово. 1–2 попытки: +10 крон, 3–4 попытки: +6 крон, 5 попыток: 0 крон, 6 попыток: −2 кроны, не угадал: −5 крон.'},
  {name:'Игра в соломинки', icon:'🌾', dice:'o', type:'positive', marks:'pos,game', text:'Не достань короткую соломинку: от +2 до +20 крон', details:'У судьи 6 соломинок, 1 из которых короткая. Цель — не достать короткую соломинку. Спидранер может совершить ещё 4 попытки не достать короткую соломинку, но с каждой попыткой количество коротких соломинок увеличивается на 1, а длинных уменьшается на 1. С каждой попыткой растёт и награда: 1: +2 кроны, 2: +4 кроны, 3: +8 крон, 4: +12 крон, 5: +20 крон. Можно пригласить дополнительного спидранера для подтверждения соломинок у судьи по демке.'},
  {name:'Коровья лепёха', icon:'💩', dice:'o', type:'negative', marks:'neg,instant', immediate:-15, text:'−15 крон сразу', details:'Срабатывает автоматически в момент выпадения: сразу списывает 15 крон и показывает уведомление. В инвентарь не попадает.'},
  {name:'Черешня', icon:'🍒', dice:'o', type:'negative', marks:'neg,auto', text:'Дроп следующей игры −50 крон. Вместе с Пургой оба сгорают', details:'Если следующая игра будет дропнута, итоговый штраф составит −50 крон. Если одновременно активна «Пурга», при попытке использовать дроп оба эффекта сгорают без штрафа.'},
  {name:'Интоксикация', icon:'☠️', dice:'o', type:'negative', marks:'neg,game', text:'Максимальная сложность, кроме режима с одной жизнью', details:'Текущую игру нужно проходить на максимальной доступной сложности. Исключение — режим с одной жизнью: его включать нельзя. Эффект действует на текущую игру.'},
  {name:'Зараза', icon:'🦠', dice:'o', type:'negative', marks:'neg,instant', text:'Теряешь случайный положительный эффект', details:'При применении один случайный активный положительный эффект текущей игры сгорает. Если положительных активных эффектов нет, «Зараза» просто занимает слот до конца игры.'},
  {name:'Фисштех', icon:'🌿', dice:'o', type:'neutral', marks:'neu,auto', text:'Положительный эффект срабатывает с шансом 50% и тратится в любом случае', details:'Пока эффект активен, каждый положительный эффект текущей игры срабатывает только с вероятностью 50%. Проверка делается при применении; эффект тратится даже при неудачном броске.'},
  {name:'Тематический кудесник', icon:'🎭', dice:'o', type:'neutral', marks:'neu,before', text:'Следующая игра только из случайного жанра', details:'Следующая игра должна быть из одного случайного жанра, который объявляет ведущий. Если игрок уже выбрал игру из другого жанра, её нужно заменить.'},
  {name:'Сундук с хламом', icon:'🧰', dice:'o', type:'negative', marks:'neg,before', text:'Игру выбирает соперник (соло — самая длинная)', details:'Игру выбирает соперник. Если игрок играет соло, берётся самая длинная игра из доступного пула. Выбранную игру нужно сохранить в карточке игрока.'},
  {name:'Ржавая подкова', icon:'🧲', dice:'o', type:'negative', marks:'neg,auto', text:'Норма −10%', details:'Итоговые кроны за следующую игру уменьшаются на 10%. Сначала считается обычная награда, затем вычитается штраф.'},
  // гнусный кубик: ложится сразу на соперника и сгорает сам
  {name:'Ведьмачий налог', icon:'💰', dice:'g', type:'gnus', marks:'neg,auto', text:'Цель получит на 12 крон меньше, ты получишь 6', details:'Выбранный спидранер получает на 12 крон меньше за прохождение его текущей игры. Вы получаете 6 крон, когда он проходит эту игру.'},
  {name:'Половинчатый', icon:'✂️', dice:'g', type:'gnus', marks:'neg,auto', text:'Половина наград, кроме оценки времени', details:'Текущая игра у выбранного спидранера даёт половину от награды, положенной за все показатели, кроме оценки времени.'},
  {name:'Зелье с кровью допплера', icon:'🧪', dice:'g', type:'gnus', marks:'neu,instant', text:'Скопируй положительный эффект цели', details:'Скопируйте любой положительный эффект выпавшего спидранера по своему желанию.'},
  {name:'Северный ветер', icon:'🌬️', dice:'g', type:'gnus', marks:'neg,auto', text:'Один бонус к стоимости игры не работает', details:'У выбранного спидранера один случайный эффект на увеличение стоимости его текущей игры перестаёт работать.'},
  {name:'Прирожденный неудачник', icon:'🎲', dice:'g', type:'gnus', marks:'neg,auto', text:'Следующая мини-игра без выигрыша, проигрыш удвоен', details:'Выбранный спидранер не может получить кроны за следующую сыгранную мини-игру, при этом потеря крон в случае негативного результата этой мини-игры удваивается.'},
  {name:'Дырявая кружка', icon:'🍺', dice:'g', type:'gnus', marks:'neg,auto', text:'Нет заряженной кости за прохождение', details:'Выбранный спидранер не получает бросок заряженных костей за следующее прохождение игры.'},
  {name:'Игни', icon:'🔥', dice:'g', type:'gnus', marks:'neg,instant', text:'Сгорает случайный положительный эффект', details:'Выбранный спидранер теряет случайный положительный эффект.'},
  {name:'Разряженные кости', icon:'🪫', dice:'g', type:'gnus', marks:'neg,auto', text:'Следующий обычный бросок без положительных эффектов', details:'Следующий обычный бросок костей у выбранного спидранера состоит исключительно из негативных и нейтральных эффектов.'},
  // судейские: выдаёт только админ
  {name:'Непреднамеренная гнусность', icon:'↪️', dice:'', type:'judge', marks:'neu,auto', text:'Следующая гнусность уйдёт другому', details:'Получив гнусность от другого игрока, спидранер отправит её на другого случайного спидранера. После этого эффект пропадает.'},
  {name:'Лепреконский подгон', icon:'🍀', dice:'', type:'judge', marks:'pos,auto', text:'Минусы следующего обычного броска = +4 кроны', details:'Выбранный спидранер получает судейские кости на следующий бросок обычных костей. Все негативные пункты заменяются на +4 кроны.'},
  {name:'Лепреконский подсер', icon:'🥀', dice:'', type:'judge', marks:'neg,auto', text:'Плюсы следующего обычного броска = −3 кроны', details:'Выбранный спидранер получает судейские кости на следующий бросок обычных костей. Все позитивные пункты заменяются на −3 кроны.'},
  {name:'Спидранерская дуэль', icon:'⚔️', dice:'', type:'judge', marks:'neu,game', text:'Вызови соперника: победа +10, поражение −4', details:'Выбранный спидранер может выбрать второго спидранера, чтобы вызвать его на дуэль. Выбранного спидранера нельзя вызвать больше одного раза. Победивший спидранер получает 10 крон, проигравший теряет 4 кроны.'},
  {name:'Лучший голос НАСРАНа', icon:'🎤', dice:'', type:'judge', marks:'neu,instant', text:'Песня: +5, отказ: −5', details:'Случайный спидранер исполняет песню. За исполнение получает 5 крон, за отказ: −5 крон.'}
];

const RENAMED = {'Zoltan.gif': 'Ahegao.gif', 'Wordle': 'Что-то на Старшей речи', 'Соломинки': 'Игра в соломинки'};
const REMOVED = ['Туман', 'Спешка'];
const CHANGED = ['Второе дыхание', 'Половинчатый', 'Дырявая кружка', 'Игни', 'Разряженные кости', 'Выгодная позиция', 'Пурга', 'Доспех Медведя', 'Фисштех', 'Тематический кудесник'];
const fixName_ = n => REMOVED.indexOf(n) >= 0 ? '' : (RENAMED[n] || n);
const GNUS_LIMIT = 4;
const BOOSTERS = ['Масло против чудовищ', 'Выгодная позиция'];
// что переживает конец игры
const KEEP_FINISH = ['Пурга', 'Черешня', 'Разряженные кости', 'Лепреконский подгон', 'Лепреконский подсер', 'Непреднамеренная гнусность'];
const KEEP_DROP = ['Дырявая кружка', 'Разряженные кости', 'Лепреконский подгон', 'Лепреконский подсер', 'Непреднамеренная гнусность'];
const rand_ = a => a[Math.floor(Math.random() * a.length)];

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
  tab_('Эффекты', EFFECT_HEAD, EFFECTS.map(effectRow_));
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
const GAME_COLS = [['name', 'название'], ['main_hours', 'часов hltb'], ['image_url', 'обложка (https)'], ['s'], ['difficulty', 'сложность'],
  ['passed', 'доля прошедших'], ['tags', 'теги'], ['в пуле'], ['genres', 'жанры'], ['source_download']];
function gameCols_(data) {
  const head = (data[0] || []).map(h => String(h).trim().toLowerCase());
  return GAME_COLS.map(names => head.findIndex(h => names.indexOf(h) >= 0));
}
// строки в едином порядке: название, HLTB, обложка, S, сложность, доля прошедших, теги, в пуле, жанры
function gameRows_() {
  const data = games_().getDataRange().getValues(), cols = gameCols_(data);
  return data.slice(1).map(r => cols.map(i => i < 0 || r[i] === undefined ? '' : r[i])).filter(r => r[0] !== '');
}
function addGame_(name, hltb, cover) {
  const s = games_(), data = s.getDataRange().getValues(), cols = gameCols_(data);
  const row = data[0].map(() => '');
  [name, hltb, cover].forEach((v, i) => { if (cols[i] >= 0) row[cols[i]] = v; });
  s.appendRow(row);
}
const game_ = n => gameRows_().find(r => String(r[0]).toLowerCase() === String(n).toLowerCase());

function saveCover_(name, cover) {
  const s = games_();
  const data = s.getDataRange().getValues(), cols = gameCols_(data);
  for (let i = 1; i < data.length; i++) {
    if (cols[2] >= 0 && String(data[i][cols[0]]).toLowerCase() === String(name).toLowerCase()) { s.getRange(i + 1, cols[2] + 1).setValue(cover); return; }
  }
}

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
    .filter(p => p.id)
    .map(p => {
      p.fx = split_(p.fx).map(fixName_).filter(Boolean).join(';');
      if (String(p.gotDay) !== today_()) p.got = 0;
      return p;
    });
}
const today_ = () => 'd' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd');
function resetAt_() {
  const t = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'HH:mm:ss').split(':').map(Number);
  const now = Date.now();
  return now - now % 1000 + (86400 - (t[0] * 3600 + t[1] * 60 + t[2])) * 1000;
}
// всё, что есть у игрока: активное на текущей игре или ждущее своего часа
const mine_ = (rows, p) => rows.filter(a => a.id === String(p.id) && (a.game === '' || (p.game && a.game === String(p.game))));
function positives_(p, rows, effects) {
  const tone = n => (effects.find(e => e.name === n) || {}).tone;
  const all = mine_(rows, p).map(a => a.effect).concat(split_(p.fx));
  return all.filter((n, i) => all.indexOf(n) === i && tone(n) === 'pos');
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
  if (/^(gnus|гнус)/.test(s)) return 'gnus';
  if (/^(global|глоб)/.test(s)) return 'global';
  if (/^(judge|суд)/.test(s)) return 'judge';
  if (/^(negative|отриц|плох|негатив)/.test(s)) return 'negative';
  if (/^(neutral|passive|пассив|нейтр)/.test(s)) return 'neutral';
  if (/^(positive|полож|хорош)/.test(s)) return 'positive';
  return (def && def.type) || 'positive';
}

const MARK_WORDS = [['pos', /^(pos$|положит)/], ['neu', /^(neu$|нейтр)/], ['neg', /^(neg$|отриц|негатив)/], ['instant', /^(instant|моментал)/],
  ['auto', /^(auto|автомат)/], ['before', /^(before|.*до вращения)/], ['after', /^(after|.*после вращения)/], ['auction', /^(auction|.*во время аукциона)/], ['game', /^(game|.*во время игры)/]];
function marks_(v, type, def) {
  let out = String(v == null ? '' : v).split(/[;,]/).map(x => x.trim().toLowerCase()).filter(Boolean)
    .map(x => (MARK_WORDS.find(m => m[1].test(x)) || [''])[0]).filter(Boolean);
  if (!out.length) out = String((def && def.marks) || '').split(',').filter(Boolean);
  if (!out.some(m => m === 'pos' || m === 'neu' || m === 'neg')) out.unshift(type === 'positive' ? 'pos' : (type === 'negative' || type === 'gnus' ? 'neg' : 'neu'));
  return out;
}

const effectRow_ = e => [e.name, e.icon, e.text, '', '', e.type, e.details, e.immediate || '', ''];

// один раз переводит старый лист «Эффекты» на новый список, свои строки и картинки сохраняет
function upgradeEffects_(s) {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('FXV') === '2') return;
  const data = s.getDataRange().getValues();
  const head = EFFECT_HEAD;
  const have = {};
  const rows = [];
  data.slice(1).forEach(r => {
    const name = String(r[0] || '').trim();
    if (!name || REMOVED.indexOf(name) >= 0 || RENAMED[name]) return;
    have[name] = true;
    const def = EFFECTS.find(e => e.name === name);
    const row = head.map((h, i) => r[i] === undefined || r[i] === null ? '' : r[i]);
    if (def && CHANGED.indexOf(name) >= 0) {
      const fresh = effectRow_(def);
      [2, 5, 6].forEach(i => { row[i] = fresh[i]; });
    }
    rows.push(row);
  });
  EFFECTS.forEach(e => { if (!have[e.name]) rows.push(effectRow_(e)); });
  const all = [head].concat(rows);
  s.clearContents();
  s.getRange(1, 1, all.length, head.length).setValues(all);
  props.setProperty('FXV', '2');
}

function effects_() {
  const s = tab_('Эффекты', EFFECT_HEAD, EFFECTS.map(effectRow_));
  upgradeEffects_(s);
  const byName = {};
  rowsObj_(s).forEach(r => {
    const n = String(r['название'] || '').trim();
    if (n && REMOVED.indexOf(n) < 0 && !RENAMED[n]) byName[n] = r;
  });
  const names = EFFECTS.map(e => e.name);
  Object.keys(byName).forEach(n => { if (names.indexOf(n) < 0) names.push(n); });
  return names.map(n => {
    const def = EFFECTS.find(e => e.name === n) || {};
    const r = byName[n] || {};
    const type = normCategory_(r['раздел'], def);
    const at = r['кроны'];
    const immediate = at !== '' && at !== undefined && at !== null ? num_(at, 0) : num_(def.immediate, 0);
    const marks = marks_(r['действие'], type, def);
    return {
      name: n,
      icon: String(r['значок'] || def.icon || '❔'),
      text: String(r['описание'] || def.text || ''),
      details: String(r['подробно'] || def.details || r['описание'] || ''),
      img: url_(r['картинка или webm']),
      anim: url_(r['webm в окне']),
      category: type,
      marks: marks,
      tone: marks.find(m => m === 'pos' || m === 'neu' || m === 'neg'),
      bad: marks.indexOf('neg') >= 0,
      immediate: immediate
    };
  });
}

function activeRows_() {
  const s = tab_('Активные эффекты', ACTIVE);
  return rowsObj_(s).map(r => ({
    id: String(r['id'] || ''),
    player: String(r['игрок'] || ''),
    effect: fixName_(String(r['эффект'] || '')),
    when: r['когда'] || '',
    game: String(r['игра'] || ''),
    from: String(r['от'] || '')
  })).filter(r => r.id && r.effect);
}
function writeActive_(rows) {
  const s = tab_('Активные эффекты', ACTIVE);
  const data = [ACTIVE].concat((rows || []).map(r => [r.id, r.player || '', r.effect, r.when || new Date(), r.game || '', r.from || '']));
  s.clearContents();
  s.getRange(1, 1, data.length, ACTIVE.length).setValues(data);
}
function logEffect_(id, player, effect, action, kr, game, target, when) {
  tab_('История эффектов', HISTORY).appendRow([when || new Date(), id, player || '', effect || '', action || '', num_(kr, 0), game || '', target == null ? '' : target]);
}
function logEvent_(id, player, action, game, target, kr, when) {
  tab_('История эффектов', HISTORY).appendRow([when || new Date(), id, player || '', '', action || '', num_(kr, 0), game || '', target == null ? '' : target]);
}
function krSigned_(n) {
  n = Math.round(num_(n, 0));
  if (!n) return '';
  const a = Math.abs(n), n10 = a % 10, n100 = a % 100;
  const w = n10 === 1 && n100 !== 11 ? 'крона' : (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20) ? 'кроны' : 'крон');
  return (n > 0 ? '+' : '−') + a + ' ' + w;
}
function codeSkins_(p) {
  const name = String(p.name == null ? '' : p.name).trim();
  const list = SKINS_CODE[name.toLowerCase()] || SKINS_CODE[name] || SKINS_CODE[String(p.id || '')];
  if (!list) return [];
  return (Array.isArray(list) ? list : [list]).map(url_).filter(Boolean).slice(0, 12);
}

// Турнир на время: быстрее рекорда другого участника +15, рекордсмену −10; медленнее наоборот.
// Вызывать до записи нового забега. Повторное прохождение той же игры в турнире не участвует.
const WIN_KR = 15, LOSE_KR = -10;
function speedDuel_(p, list, secs, touch) {
  const s = tab_('Забеги', RUNS);
  const data = s.getDataRange().getValues();
  const game = String(p.game).trim().toLowerCase();
  let best = null;
  for (let i = 1; i < data.length; i++) {
    const r = data[i];
    if (String(r[3]).trim().toLowerCase() !== game || r[10] !== 'Пройдено' || !num_(r[4], 0)) continue;
    if (String(r[1]) === String(p.id)) return null;
    if (!best || num_(r[4], 0) < best.secs) best = {row: i + 1, id: String(r[1]), secs: num_(r[4], 0), r: r};
  }
  const rival = best && list.find(x => String(x.id) === best.id);
  if (!rival || secs === best.secs) return null;
  const won = secs < best.secs;
  const theirs = won ? LOSE_KR : WIN_KR, mine = won ? WIN_KR : LOSE_KR;
  rival.kr = num_(rival.kr, 0) + theirs;
  touch(rival);
  // карточка забега соперника показывает тот же модификатор
  const r = best.r, kr = num_(r[6], 0);
  const base = r[17] === undefined || r[17] === '' ? kr - num_(r[16], 0) : num_(r[17], 0);
  const mods = split_(r[18]).concat(theirs + '~Турнир: ' + p.name);
  s.getRange(best.row, 7).setValue(kr + theirs);
  s.getRange(best.row, 17).setValue(kr + theirs - base);
  s.getRange(best.row, 18).setValue(base);
  s.getRange(best.row, 19).setValue(mods.join(';'));
  const head = 'Дуэль на скорость: рекорд в «' + p.game + '» ';
  const times = secs_text_(secs) + ' · рекорд ' + secs_text_(best.secs) + ' · ';
  logEvent_(p.id, p.name, head + (won ? 'побит у ' + rival.name : 'не побит у ' + rival.name) + ' · время ' + times + krSigned_(mine), '', '', 0);
  logEvent_(rival.id, rival.name, head + (won ? 'побит участником ' + p.name : 'отстоян против ' + p.name) + ' · время ' + times + krSigned_(theirs), '', '', 0);
  return {kr: mine, label: 'Турнир: ' + rival.name};
}
function secs_text_(t) {
  return [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60].map(n => (n < 10 ? '0' : '') + n).join(':');
}

// ═══ формула и колесо ═══
// Параметры меняются в листе «Картинки»: строка «параметр R», значение рядом
const PARAMS = {R: 10, A: 0.5, BUDGET: 60, MAX_S: 25, K_SPEED: 0.35, M_MIN: 0.5, M_MAX: 1.6, S_FROM_HLTB: 0.34,
  K_PASSED: 0.6, G_MIN: 0.85, G_MAX: 1.35, DROP_MIN_TIME: 1, DROP_PENALTY: 0.5};
const ROLLS = ['id','игрок','игра','когда','статус','S','cost','G','ссылка','T','кроны'];
const GENRE_UP = ['platform', 'puzzle', 'side', 'point-and-click', 'strategy', 'tactical', 'turn-based'];
const DIFF = {easy: 0.92, normal: 1, tough: 1.08, brutal: 1.18};
const dec_ = (v, d) => { const n = parseFloat(String(v === undefined || v === null ? '' : v).replace(',', '.')); return isFinite(n) ? n : d; };
const within_ = (x, a, b) => Math.min(b, Math.max(a, x));
function params_() {
  const s = settings_(), out = {};
  Object.keys(PARAMS).forEach(k => { out[k] = dec_(s['параметр ' + k], PARAMS[k]); });
  return out;
}
function gameMeta_(row, c) {
  const hltb = dec_(row[1], 0);
  const S = dec_(row[3], 0) || c.S_FROM_HLTB * hltb;
  const list = v => String(v || '').split(/[;,]/).map(t => t.trim().toLowerCase()).filter(Boolean);
  const genres = list(row[8]).filter((t, i, a) => a.indexOf(t) === i);
  const uniq = list(row[6]).concat(genres).filter((t, i, a) => a.indexOf(t) === i);
  const exact = genres.length ? genres : uniq;
  const genre = uniq.some(t => GENRE_UP.indexOf(t) >= 0) ? 1.12
    : (exact.length === 2 && exact.indexOf('action') >= 0 && exact.indexOf('adventure') >= 0 ? 0.96 : 1);
  const diff = DIFF[String(row[4] || '').trim().toLowerCase()] || 1;
  const passed = dec_(row[5], 0.31);
  const G = within_(genre * diff * (1 + c.K_PASSED * (0.31 - within_(passed, 0.15, 0.5))), c.G_MIN, c.G_MAX);
  return {name: String(row[0]), hltb: hltb, S: S, cost: S + c.A, G: G, tags: uniq, cover: url_(row[2]), download: url_(row[9]),
    on: String(row[7] || '').trim().toLowerCase() !== 'нет'};
}
function crowns_(m, hours, c) {
  const M = hours > 0 ? within_(1 + c.K_SPEED * Math.log(m.S / hours) / Math.LN2, c.M_MIN, c.M_MAX) : c.M_MAX;
  return Math.floor(c.R * m.cost * m.G * M + 0.5 + 1e-9);
}
const penalty_ = (m, c) => Math.ceil(c.R * m.cost * m.G * c.DROP_PENALTY - 1e-9);
const pool_ = c => gameRows_().map(r => gameMeta_(r, c)).filter(g => g.S > 0);
const rolls_ = () => rows_(tab_('Роллы', ROLLS)).map(r => ({id: String(r[0]), pid: String(r[1]), game: String(r[2]), status: String(r[4]),
  S: dec_(r[5], 0), cost: dec_(r[6], 0), G: dec_(r[7], 1), link: url_(r[8])}));
function setRoll_(rollId, patch) {
  const s = tab_('Роллы', ROLLS), data = s.getDataRange().getValues();
  const cols = {status: 5, link: 9, T: 10, kr: 11};
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) !== String(rollId)) continue;
    Object.keys(patch).forEach(k => s.getRange(i + 1, cols[k]).setValue(patch[k]));
    return;
  }
}
function wallet_(p, rolls, c) {
  const mine = rolls.filter(r => r.pid === String(p.id));
  const spent = mine.reduce((a, r) => a + (r.status === 'cancelled' || r.status === 'rerolled' ? 0 : r.cost), 0);
  const used = mine.filter(r => r.status === 'rerolled').length;
  return {spent: spent, left: Math.max(0, c.BUDGET - spent), seen: mine.map(r => r.game.toLowerCase()),
    rerolls: Math.max(0, Math.floor(num_(p.done, 0) / 2) - used)};
}
const candidates_ = (pool, w, c) => pool.filter(g => g.on && g.S <= c.MAX_S && g.cost <= w.left + 1e-9 && w.seen.indexOf(g.name.toLowerCase()) < 0);
// параметры идущей игры; для игр, начатых до колеса, считаются по пулу или HLTB
function metaOf_(p, rolls, pool, c) {
  const r = rolls.find(x => x.id === String(p.roll) && x.status === 'active' && x.game === String(p.game));
  if (r) return r;
  const g = pool.find(x => x.name.toLowerCase() === String(p.game).toLowerCase()) || gameMeta_([p.game, p.par], c);
  return g.S > 0 ? {id: '', S: g.S, cost: g.cost, G: g.G} : null;
}
// одна и та же формула модификаторов для итога забега
function applyMods_(base, f) {
  const parts = [];
  const step = (next, name) => { if (next !== k) parts.push((next - k) + '~' + name); k = next; };
  let k = base;
  if (f.oil) step(k + Math.round((Math.round(base * 1.15) - base) * (f.half ? 0.5 : 1)), f.half ? 'Масло (половина: «Половинчатый»)' : 'Масло против чудовищ');
  if (f.rusty) step(Math.round(k * 0.9), 'Ржавая подкова');
  for (let i = 0; i < f.tax; i++) step(Math.max(0, k - 12), 'Ведьмачий налог');
  return {k: k, parts: parts};
}
// время из формы: «чч:мм:сс» или часы числом
function parseT_(v) {
  const s = String(v || '').trim();
  if (!s) return 0;
  if (s.indexOf(':') < 0) return Math.round(dec_(s, 0) * 3600);
  return s.split(':').reduce((a, x) => a * 60 + dec_(x, 0), 0);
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
  const c = params_(), rolls = rolls_(), pool2 = pool_(c);
  const hidden = {};
  const players = read_().map(p => {
    if (w.admin && !p.code) { p.code = Utilities.getUuid().slice(0, 8); save_(p); }
    p.fx = split_(p.fx);
    p.release = text_(p.release, 32);
    const gm = p.game && game_(p.game);
    p.cover = gm ? url_(gm[2]) : '';
    p.active = mine_(activeAll, p).map(a => a.effect);
    delete p.gotDay;
    const dopId = (w.admin || w.id === p.id) && PropertiesService.getScriptProperties().getProperty('dop_' + p.id);
    if (dopId) {
      const src = read_().find(x => String(x.id) === dopId);
      const have = mine_(activeAll, p).map(a => a.effect).concat(split_(p.fx));
      const options = src ? positives_(src, activeAll, effects).filter(n => have.indexOf(n) < 0) : [];
      if (options.length) p.doppler = {from: src.name, options: options};
    }
    const code = codeSkins_(p);
    p.skins = (code.length ? code : (skinMap[String(p.name).trim().toLowerCase()] || [])).slice(0, 12);
    const cache = CacheService.getScriptCache();
    if (w.id === p.id) cache.put('seen' + p.id, '1', 90);
    p.online = !!cache.get('seen' + p.id);
    if (!w.admin) delete p.code;
    const wal = wallet_(p, rolls, c);
    p.spent = wal.spent; p.left = wal.left; p.rerolls = num_(p.rr, 0);
    p.poolLeft = candidates_(pool2, wal, c).length;
    p.meta = p.game ? metaOf_(p, rolls, pool2, c) : null;
    const listed = p.game && pool2.find(g => g.name === p.game);
    p.download = listed ? listed.download : '';
    // пока игрок не принял игру с колеса, остальные её не видят
    const pend = String(PropertiesService.getScriptProperties().getProperty('pend_' + p.id) || '').split('|');
    p.pending = !!p.game && pend[0] === String(p.roll);
    if (p.pending && w.id !== p.id && !(w.admin && pend[1] === 'admin')) {
      hidden[p.id] = p.game;
      p.game = p.cover = p.download = ''; p.meta = null; p.par = 0; p.pending = false;
      p.log = 'крутит колесо';
    }
    return p;
  }).sort((a, b) => num_(b.kr) - num_(a.kr) || a.spent - b.spent);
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
    fx: split_(r[11]).map(fixName_).filter(Boolean),
    release: text_(r[12], 32),
    streak: r[13] === undefined || r[13] === '' ? '' : num_(r[13], 0),
    charged: r[14] === undefined || r[14] === '' ? '' : num_(r[14], 0),
    gnusBonus: r[15] === undefined || r[15] === '' ? 0 : num_(r[15], 0),
    delta: r[16] === undefined || r[16] === '' ? '' : num_(r[16], 0),
    base: r[17] === undefined || r[17] === '' ? '' : num_(r[17], 0),
    mods: split_(r[18]).map(x => ({kr: num_(x.split('~')[0], 0), name: x.split('~').slice(1).join('~')})),
    // у старых забегов ссылка есть только в листе «Роллы»
    link: url_(r[19]) || (rolls.find(x => x.pid === String(r[1]) && x.game === String(r[3]) && x.link) || {}).link || ''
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
  })).filter(h => !hidden[h.id] || h.game !== hidden[h.id]).reverse().slice(0, 3000);
  return {
    players: players,
    params: c,
    games: pool2.filter(g => g.on && g.S <= c.MAX_S).map(g => ({name: g.name, S: g.S, cost: g.cost, cover: g.cover, reward: crowns_(g, g.S, c)})),
    effects: effects,
    runs: runs,
    history: history,
    now: Date.now(),
    gnusResetAt: resetAt_(),
    duels: split_(PropertiesService.getScriptProperties().getProperty('DUELS')),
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
  const adminOnly = ['add', 'del', 'adj', 'give', 'settings', 'grant', 'game', 'bulk'];
  if (adminOnly.indexOf(action) >= 0 && !w.admin) throw new Error('Это действие только для админа');
  if (!adminOnly.includes(action) && !w.admin && String(id) !== String(w.id)) throw new Error('Это не ваш игрок');
  if (v === undefined || v === null || v === '') v = {}; // 0 — это первый предмет инвентаря
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (action === 'add') {
      sheet_().appendRow(['p' + Date.now(), text_(v, 40) || 'Игрок', 0, '', 0, '', 0, 0, 0, 0, 0, '', '', Utilities.getUuid().slice(0, 8), 0, 0, 0, 0, 0, '', '', '', '', '', '']);
    } else if (action === 'del') {
      const list = read_();
      const d = list.find(x => x.id === id);
      if (d) sheet_().deleteRow(d.row);
      const active = activeRows_();
      const rest = active.filter(a => a.id !== String(id));
      if (rest.length !== active.length) writeActive_(rest);
    } else if (action === 'bulk') {
      // выдача кубиков сразу многим игрокам одним запросом
      const list = read_(), NAMES = {kz: 'заряженные', ko: 'обычные', kg: 'гнусные'};
      (v.items || []).forEach(it => {
        const p = list.find(x => x.id === it.id);
        if (!p) return;
        const log = [];
        Object.keys(NAMES).forEach(k => {
          const was = num_(p[k], 0), now = Math.max(0, was + num_(it[k], 0));
          if (now === was) return;
          p[k] = now;
          log.push(NAMES[k] + ': ' + (now > was ? '+' : '') + (now - was));
        });
        if (!log.length) return;
        save_(p);
        logEvent_(p.id, p.name, 'Судья изменил броски', '', log.join(', '), 0);
      });
    } else if (action === 'settings') {
      saveSettings_(v);
    } else {
      const list = read_(), p = list.find(x => x.id === id);
      if (!p) throw new Error('Выберите игрока');
      const fx = split_(p.fx);
      let notice = null;
      // любое следующее действие по игроку означает, что игра принята
      if (action !== 'spin' && action !== 'reroll') PropertiesService.getScriptProperties().deleteProperty('pend_' + p.id);
      if (action === 'links') {
        ['tg', 'yt', 'tw', 'kick'].forEach(k => {
          const raw = String(v[k] || '').trim(), link = url_(raw);
          if (raw && !link) throw new Error('Ссылка должна начинаться с https:// и не содержать пробелов');
          p[k] = link;
        });
      }
      const num = k => num_(p[k], 0);
      const c = params_();
      // начало игры: списывает бюджет записью в «Роллы» и переносит эффекты
      const startRoll = g => {
        const oldGame = String(p.game || '');
        if (p.roll && oldGame) setRoll_(p.roll, {status: 'cancelled'});
        p.game = g.name; p.par = Math.round((g.hltb || g.S) * 100) / 100; p.nav = ''; p.release = '';
        p.acc = 0; p.start = 0;
        p.roll = 'r' + Utilities.getUuid().slice(0, 8);
        tab_('Роллы', ROLLS).appendRow([p.roll, p.id, p.game, new Date(), 'active', g.S, g.cost, g.G, '', '', '']);
        const keep = [];
        activeRows_().forEach(a => {
          if (a.id !== String(p.id)) { keep.push(a); return; }
          if (a.game === '' || effectByName(a.effect).category === 'gnus' || KEEP_FINISH.indexOf(a.effect) >= 0) { a.game = p.game; keep.push(a); }
        });
        writeActive_(keep);
        p.log = 'играет: ' + p.game;
        logEvent_(p.id, p.name, 'Игра начата', p.game, '', 0);
      };
      const spin = (reroll) => {
        if (String(settings_()['ивент на паузе'] || '0') === '1') throw new Error('Ивент на паузе, новые игры не выдаются');
        const rolls = rolls_(), all = pool_(c), wal = wallet_(p, rolls, c);
        let free = false;
        if (reroll) {
          if (!p.game || !p.roll) throw new Error('Реролл доступен только для игры с колеса');
          if (num('acc') || num('start')) throw new Error('Игра уже начата: реролл недоступен, только дроп');
          free = !num('rr') && has(p, 'Аард');
          if (!free && !num('rr')) throw new Error('Реролл даётся один раз после прохождения игры');
          const cur = rolls.find(r => r.id === String(p.roll));
          if (cur) wal.left += cur.cost;
        }
        let set = candidates_(all, wal, c);
        const wizard = mine_(activeRows_(), p).some(a => a.effect === 'Тематический кудесник');
        if (wizard) {
          const tags = set.reduce((a, g) => a.concat(g.tags), []);
          if (tags.length) { const tag = rand_(tags); set = set.filter(g => g.tags.indexOf(tag) >= 0); }
        }
        if (!set.length) throw new Error(reroll ? 'Заменить не на что: в пуле нет подходящих игр' : 'Участие завершено: в пуле не осталось игр по вашему бюджету');
        const g = rand_(set);
        if (reroll) {
          setRoll_(p.roll, {status: free ? 'cancelled' : 'rerolled'});
          if (free) takeAway(p, 'Аард'); else p.rr = 0;
          logEvent_(p.id, p.name, 'Реролл игры «' + p.game + '»' + (free ? ' (Аард)' : ''), '', '', 0);
          p.roll = '';
        }
        startRoll(g);
        PropertiesService.getScriptProperties().setProperty('pend_' + p.id, p.roll + '|' + (w.id === p.id ? 'self' : 'admin'));
        return {id: Date.now() + '_spin', kind: 'spin', title: 'Колесо', text: g.name, game: g.name};
      };
      const allEffects = effects_();
      const effectByName = n => allEffects.find(e => e.name === n) || {name: n, category: 'positive', tone: 'pos', marks: ['pos'], immediate: 0};
      const touched = [];
      const touch = x => { if (x !== p && touched.indexOf(x) < 0) touched.push(x); };
      const addActive = (t, name, from) => {
        const rows = activeRows_();
        rows.push({id: t.id, player: t.name, effect: name, when: new Date(), game: String(t.game || ''), from: from || ''});
        writeActive_(rows);
      };
      // ── без повторов: то, что уже есть, не выпадает, не копируется и не выдаётся ──
      const DOPPLER = 'Зелье с кровью допплера';
      const owned = t => mine_(activeRows_(), t).map(a => a.effect).concat(t === p ? fx : split_(t.fx));
      const copyable = (src, to) => {
        const have = owned(to);
        return positives_(Object.assign({}, src, {fx: src === p ? fx.join(';') : src.fx}), activeRows_(), allEffects).filter(n => have.indexOf(n) < 0);
      };
      const pendingCopy = from => {
        const src = list.find(x => String(x.id) === PropertiesService.getScriptProperties().getProperty('dop_' + from.id));
        return !!src && copyable(src, from).length > 0;
      };
      // есть ли смысл получать эффект: моментальные кроны можно повторять, остальное только по одному
      const fits = (t, name, from) => {
        if (name === DOPPLER && from && from !== t) return !pendingCopy(from) && copyable(t, from).length > 0;
        return !!num_(effectByName(name).immediate, 0) || owned(t).indexOf(name) < 0;
      };
      // кому может уйти перенаправленная гнусность
      const recipients = (t, from, name) => {
        const can = x => x !== t && num_(x.got, 0) < GNUS_LIMIT && fits(x, name, from);
        const others = list.filter(x => x !== from && can(x));
        return others.length ? others : list.filter(can);
      };
      // снимает одну штуку эффекта из активных или инвентаря
      const takeAway = (t, name) => {
        const rows = activeRows_();
        const row = mine_(rows, t).find(a => a.effect === name);
        if (row) { writeActive_(rows.filter((a, i) => i !== rows.findIndex(b => b.id === row.id && b.effect === name && b.game === row.game))); return true; }
        const inv = t === p ? fx : split_(t.fx);
        const i = inv.indexOf(name);
        if (i < 0) return false;
        inv.splice(i, 1);
        if (t !== p) { t.fx = inv.join(';'); touch(t); }
        return true;
      };
      const has = (t, name) => mine_(activeRows_(), t).some(a => a.effect === name) || (t === p ? fx : split_(t.fx)).indexOf(name) >= 0;
      // Игни и Зараза: сначала тратится Доспех Медведя
      const burn = (t, by) => {
        const list_ = positives_(Object.assign({}, t, {fx: (t === p ? fx.join(';') : t.fx)}), activeRows_(), allEffects);
        const victim = has(t, 'Доспех Медведя') ? 'Доспех Медведя' : (list_.length ? rand_(list_) : '');
        if (!victim) return '';
        takeAway(t, victim);
        logEffect_(t.id, t.name, by, 'сжёг', 0, t.game || '', victim);
        return victim;
      };
      // выдаёт эффект: from пустой, когда выдаёт админ или сам себе; kind — тип броска c/o/g
      const give = (target, name, from, kind) => {
        const meta = effectByName(name);
        const imm = num_(meta.immediate, 0);
        let t = target;
        let lead = '';
        if (meta.category === 'gnus') {
          if (has(t, 'Непреднамеренная гнусность')) {
            const pool = recipients(t, from, name);
            if (pool.length) {
              takeAway(t, 'Непреднамеренная гнусность');
              lead = t.name + ' перенаправляет гнусность: ';
              t = rand_(pool);
            }
          }
          t.got = num_(t.got, 0) + 1;
          t.gotDay = today_();
        }
        if (t !== p) touch(t);
        const tgtText = from && t !== from ? from.name : '';
        const drop = type => { if (type) logEffect_(t.id, t.name, name, 'drop:' + type, 0, t.game || '', tgtText); };
        const note = (action, kr, target) => logEffect_(t.id, t.name, name, action, kr || 0, t.game || '', target || '');
        let text;
        if (imm) {
          t.kr = num_(t.kr, 0) + imm;
          drop(kind);
          if (!kind) note('выпал', 0, tgtText);
          note('начислено автоматически', imm, tgtText);
          text = name + ': ' + (imm > 0 ? '+' : '') + imm + ' крон начислено автоматически';
        } else if (name === 'Зелье с кровью допплера' && from && from !== t) {
          const options = copyable(t, from);
          if (options.length) PropertiesService.getScriptProperties().setProperty('dop_' + from.id, String(t.id));
          drop(kind);
          if (!kind) note('выпал', 0, tgtText);
          note('принят', 0, tgtText);
          text = options.length ? 'Выберите эффект для копирования у ' + t.name : 'У ' + t.name + ' нечего копировать';
        } else if (name === 'Игни' || name === 'Зараза') {
          const victim = burn(t, name);
          if (meta.category === 'gnus') addActive(t, name, from && from.id);
          else if (!victim) { if (t === p) fx.push(name); else t.fx = split_(t.fx).concat(name).join(';'); }
          drop(kind);
          if (!kind) note('выпал', 0, tgtText);
          else if (kind !== 'g') note('принят', 0, tgtText);
          text = name + (victim ? ': сгорел ' + victim : ': положительных эффектов нет');
        } else if (meta.category === 'gnus' || (meta.category === 'judge' && meta.marks.indexOf('auto') >= 0)) {
          addActive(t, name, from && from.id);
          drop(kind);
          if (!kind) note('получен', 0, tgtText);
          text = name + ' действует на ' + t.name;
        } else {
          if (t === p) fx.push(name); else t.fx = split_(t.fx).concat(name).join(';');
          drop(kind);
          note(kind ? 'принят' : 'получен', 0, tgtText);
          text = name + ' добавлен в инвентарь';
        }
        t.log = (t === p && !from ? '' : 'Получено: ') + name;
        return {target: t, text: lead + text, kr: imm};
      };

      const end = (res, kr, extra) => {
        const gameName = String(p.game || '');
        const gm = game_(gameName);
        const keep = res === 'Дроп' ? KEEP_DROP : KEEP_FINISH;
        const applied = [];
        const rest = [];
        activeRows_().forEach(a => {
          if (a.id !== String(p.id) || (a.game !== gameName && a.game !== '')) { rest.push(a); return; }
          if (keep.indexOf(a.effect) >= 0) { a.game = ''; rest.push(a); } else applied.push(a.effect);
        });
        writeActive_(rest);
        logEvent_(p.id, p.name, res === 'Пройдено' ? 'Игра пройдена' : 'Игра дропнута', gameName, '', kr);
        applied.forEach(n => logEffect_(p.id, p.name, n, 'закончился', 0, gameName, ''));
        const runInfo = Object.assign({
          when: new Date(), id: p.id, name: p.name, game: text_(p.game), secs: Math.round(secs_(p)), par: num('par'), kr: kr,
          rate: rate_(v.rate), note: text_(v.note, 300), cover: gm ? url_(gm[2]) : '', res: res, fx: applied.join(';'),
          release: text_(p.release, 32), streak: num('streak'), charged: 0, gnusBonus: 0, delta: 0, base: 0, mods: '', link: url_(v.link)
        }, extra || {});
        tab_('Забеги', RUNS).appendRow([
          runInfo.when, runInfo.id, runInfo.name, runInfo.game, runInfo.secs, runInfo.par, runInfo.kr,
          runInfo.rate, runInfo.note, runInfo.cover, runInfo.res, runInfo.fx, runInfo.release,
          runInfo.streak, runInfo.charged, runInfo.gnusBonus, runInfo.delta,
          runInfo.base, runInfo.mods, runInfo.link
        ]);
        p.total = num('total') + secs_(p);
        p.log = res + ' ' + text_(p.game) + (kr ? ', +' + kr + ' крон' : '');
        p.game = p.nav = ''; p.par = p.acc = p.start = 0; p.release = '';
      };

      if (action === 'spin') {
        // повторный запрос возвращает ту же игру
        notice = p.game ? {id: Date.now() + '_spin', kind: 'spin', title: 'Колесо', text: p.game, game: p.game} : spin(false);
      }
      if (action === 'reroll') notice = spin(true);

      if (action === 'game') {
        const name = text_(v.game, 120);
        if (!name) throw new Error('Введите название игры');
        const rawCover = String(v.cover || '').trim().replace(/\(/g, '%28').replace(/\)/g, '%29').replace(/'/g, '%27');
        const cover = url_(rawCover);
        if (rawCover && !cover) throw new Error('Ссылка на обложку должна начинаться с http:// или https://');
        const hltb = dec_(v.par, 0);
        let row = game_(name);
        if (!row) {
          if (!hltb) throw new Error('Игры нет в пуле: укажите часы HLTB');
          addGame_(name, hltb, cover);
          row = [name, hltb, cover];
        } else if (cover) saveCover_(name, cover);
        const nav = text_(v.nav, 60);
        if (String(p.game || '').toLowerCase() !== name.toLowerCase()) {
          const g = gameMeta_(row, c);
          if (!g.S) throw new Error('У игры нет ни S, ни HLTB');
          startRoll(g);
        }
        p.nav = nav; p.release = text_(v.release, 32);
      }

      if (action === 'timer') {
        if (p.start) {
          p.acc = secs_(p);
          p.start = 0;
          logEvent_(p.id, p.name, 'Таймер остановлен', p.game || '', String(Math.round(p.acc)), 0);
        } else {
          p.start = Date.now();
          logEvent_(p.id, p.name, 'Таймер запущен', p.game || '', '', 0);
        }
      }

      if (action === 'finish') {
        if (!p.game) throw new Error('Нет игры');
        const s = secs_(p);
        if (!(s > 0)) throw new Error('Запустите таймер: время берётся из него');
        const link = url_(v.link);
        if (v.link && !link) throw new Error('Ссылка должна начинаться с http:// или https://');
        const meta = metaOf_(p, rolls_(), pool_(c), c);
        if (!meta) throw new Error('Для этой игры нет S и HLTB');
        const base = crowns_(meta, s / 3600, c);
        const rows = mine_(activeRows_(), p);
        const names = rows.map(a => a.effect);
        const on = n => names.indexOf(n) >= 0;
        const mods = [];
        let boosters = BOOSTERS.filter(on);
        if (on('Северный ветер') && boosters.length) {
          const off = rand_(boosters);
          boosters = boosters.filter(n => n !== off);
          mods.push('Северный ветер: не действует ' + off);
        }
        const res = applyMods_(base, {oil: boosters.indexOf('Масло против чудовищ') >= 0, half: on('Половинчатый'), rusty: on('Ржавая подкова'),
          tax: names.filter(n => n === 'Ведьмачий налог').length});
        const k = res.k, parts = res.parts;
        const part = (n, name) => { if (n) parts.push(n + '~' + name); };
        parts.forEach(x => mods.push(x.split('~')[1] + ': ' + x.split('~')[0]));
        rows.filter(a => a.effect === 'Ведьмачий налог').forEach(a => {
          const from = list.find(x => String(x.id) === a.from);
          if (from && from !== p) { from.kr = num_(from.kr, 0) + 6; touch(from); }
        });
        // T из формы идёт в забег, рекорды и общее время
        p.acc = s; p.start = 0;
        const nav = list.find(x => x.name === p.nav && x.id !== p.id);
        if (nav) { nav.kr = num_(nav.kr, 0) + Math.round(k * 0.3); touch(nav); }
        p.kr = num('kr') + k; p.done = num('done') + 1; p.streak = num('streak') + 1;
        const charged = on('Дырявая кружка') ? 0 : 1;
        if (!on('Дырявая кружка')) p.kz = num('kz') + 1;
        p.ko = num('ko') + 1;
        const gnusBonus = p.streak % 2 === 0 ? 1 : 0;
        if (gnusBonus) p.kg = num('kg') + 1;
        const duel = speedDuel_(p, list, Math.round(s), touch);
        if (duel) { p.kr = num('kr') + duel.kr; part(duel.kr, duel.label); mods.push(duel.label + ': ' + (duel.kr > 0 ? '+' : '−') + Math.abs(duel.kr)); }
        const total = k + (duel ? duel.kr : 0);
        if (p.roll) setRoll_(p.roll, {status: 'review', link: link, T: s / 3600, kr: total});
        p.roll = ''; p.rr = 1;
        end('Пройдено', total, {rate: rate_(v.rate), note: text_(v.note, 300), charged: charged, gnusBonus: gnusBonus, delta: total - base, base: base, mods: parts.join(';')});
        notice = {id: Date.now() + '_fin', kind: 'finish', title: 'Игра пройдена', text: '+' + total + ' крон' + (mods.length ? ' (' + mods.join(', ') + ')' : ''), kr: total, base: base, mods: parts, secs: s};
      }

      if (action === 'drop') {
        if (!p.game) throw new Error('Нет игры');
        const s = secs_(p);
        if (s < c.DROP_MIN_TIME * 3600 - 1) throw new Error('Дроп доступен после ' + c.DROP_MIN_TIME + ' ч в игре');
        const link = url_(v.link);
        if (v.link && !link) throw new Error('Ссылка должна начинаться с http:// или https://');
        const meta = metaOf_(p, rolls_(), pool_(c), c);
        const fine = meta ? penalty_(meta, c) : 0;
        p.acc = s; p.start = 0;
        const names = mine_(activeRows_(), p).map(a => a.effect);
        const purga = names.indexOf('Пурга') >= 0, cherry = names.indexOf('Черешня') >= 0;
        if (!(purga && !cherry)) { p.drop = num('drop') + 1; p.streak = 0; }
        p.ko = num('ko') + 1;
        const extra = cherry && !purga ? 50 : 0;
        p.kr = num('kr') - fine - extra;
        if (p.roll) setRoll_(p.roll, {status: 'dropped', link: link, T: s / 3600, kr: -fine - extra});
        p.roll = ''; p.rr = 0;
        end('Дроп', -fine - extra, {charged: 0, gnusBonus: 0, base: -fine, delta: -extra, mods: extra ? '-50~Черешня' : ''});
        notice = {id: Date.now() + '_drop', kind: 'drop', title: 'Дроп', text: 'Штраф −' + (fine + extra) + ' крон', kr: -fine - extra};
        if (cherry && !purga) p.log += ', Черешня: −50 крон';
        if (purga && !cherry) p.log += ', Пурга: слот не потрачен';
      }

      if (action === 'adj') {
        p.kr = num('kr') + num_(v, 0);
        if (num_(v, 0)) logEvent_(p.id, p.name, 'Судья изменил кроны', '', '', num_(v, 0));
      }
      if (action === 'give' && ['kz', 'ko', 'kg'].indexOf(v.col) >= 0) {
        p[v.col] = Math.max(0, num(v.col) + num_(v.n, 0));
        const die = {kz: 'заряженные', ko: 'обычные', kg: 'гнусные'}[v.col];
        logEvent_(p.id, p.name, 'Судья изменил броски', '', die + ': ' + (num_(v.n, 0) > 0 ? '+' : '') + num_(v.n, 0), 0);
      }

      if (action === 'use') {
        const o = typeof v === 'object' ? v : {idx: v};
        const idx = Number(o.idx);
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
          let from = '', other = '';
          if (name === 'Спидранерская дуэль') {
            const props = PropertiesService.getScriptProperties();
            const used = split_(props.getProperty('DUELS'));
            const rival = list.find(x => x.id === o.target && x !== p);
            if (!rival) throw new Error('Выберите соперника');
            if (used.indexOf(String(rival.id)) >= 0) throw new Error('Этого игрока уже вызывали на дуэль');
            props.setProperty('DUELS', used.concat(rival.id).join(';'));
            from = rival.id; other = rival.name;
          }
          fx.splice(idx, 1);
          const negative = name === 'Белый мёд' && mine_(activeRows_(), p).find(a => effectByName(a.effect).tone === 'neg');
          if (negative) {
            takeAway(p, negative.effect);
            logEffect_(p.id, p.name, name, 'применён', 0, p.game, negative.effect);
            p.log = 'Белый мёд снял эффект ' + negative.effect;
          } else {
            if (name === 'Зараза' || name === 'Игни') {
              const victim = burn(p, name);
              if (victim) notice = {id: Date.now() + '_burn', kind: 'burn', title: 'Эффект сгорел', text: name + ' забрал ' + victim, effect: victim, kr: 0};
            }
            if (name === 'Второе дыхание') { p.acc = 0; p.start = 0; }
            addActive(p, name, from);
            logEffect_(p.id, p.name, name, 'активирован', 0, p.game, other);
            p.log = other ? 'Дуэль: вызван ' + other : 'Активирован эффект ' + name;
          }
        }
      }

      if (action === 'copy') {
        const props = PropertiesService.getScriptProperties();
        const src = list.find(x => String(x.id) === props.getProperty('dop_' + p.id));
        if (!src) throw new Error('Копировать нечего');
        const name = String(v);
        if (copyable(src, p).indexOf(name) < 0) throw new Error(owned(p).indexOf(name) >= 0 ? 'Этот эффект у вас уже есть' : 'У цели нет такого эффекта');
        fx.push(name);
        props.deleteProperty('dop_' + p.id);
        logEffect_(p.id, p.name, name, 'скопирован', 0, p.game, src.name);
        p.log = 'Скопирован эффект ' + name;
      }

      if (action === 'grant') {
        const name = String(v);
        if (!allEffects.some(e => e.name === name)) throw new Error('Нет такого эффекта');
        const redirected = effectByName(name).category === 'gnus' && has(p, 'Непреднамеренная гнусность') && recipients(p, null, name).length;
        if (!redirected && !fits(p, name, null)) throw new Error('У ' + p.name + ' уже есть «' + name + '»');
        const r = give(p, name, null, '');
        notice = {id: Date.now() + '_grant', kind: 'roll', title: 'Выдано: ' + r.target.name, text: r.text, effect: name, kr: r.kr};
      }

      if (action === 'roll') {
        const col = {c: 'kz', o: 'ko', g: 'kg'}[v.type];
        if (!col || num(col) < 1) throw new Error('Нет бросков этого кубика');
        const t = v.type === 'g' ? list.find(x => x.id === v.target && x !== p) : p;
        if (!t) throw new Error('Выберите цель');
        if (v.type === 'g' && num_(t.got, 0) >= GNUS_LIMIT) throw new Error(t.name + ' уже получил ' + GNUS_LIMIT + ' гнусности за сутки');
        // набор кубика собирается до траты броска: если выпасть нечему, бросок не сгорает
        const discharged = v.type === 'o' && has(p, 'Разряженные кости');
        const redirect = v.type === 'g' && has(t, 'Непреднамеренная гнусность');
        const set = DICE[v.type].filter(e => !(discharged && effectByName(e.name).tone === 'pos') &&
          (redirect && recipients(t, p, e.name).length ? true : fits(t, e.name, v.type === 'g' ? p : null)));
        if (!set.length) throw new Error(v.type === 'g' ? t.name + ' уже получил всё, что может выпасть. Выберите другую цель' : 'У вас уже есть всё, что может выпасть на этом кубике');
        p[col] = num(col) - 1;
        let boon = false, trick = false;
        if (v.type === 'o') {
          if (takeAway(p, 'Разряженные кости')) {
            logEffect_(p.id, p.name, 'Разряженные кости', 'потрачен', 0, p.game || '', '');
          }
          boon = takeAway(p, 'Лепреконский подгон');
          trick = takeAway(p, 'Лепреконский подсер');
        }
        const e = rand_(set);
        const meta = effectByName(e.name);
        let r;
        const swap = boon && meta.tone === 'neg' ? 4 : (trick && meta.tone === 'pos' ? -3 : 0);
        if (swap) {
          p.kr = num('kr') + swap;
          logEffect_(p.id, p.name, e.name, 'заменён судейскими костями', swap, p.game || '', '');
          r = {target: p, text: e.name + ' заменён: ' + (swap > 0 ? '+' : '') + swap + ' крон', kr: swap};
          p.log = r.text;
        } else {
          r = give(t, e.name, v.type === 'g' ? p : null, v.type);
          if (v.type === 'g') logEffect_(p.id, p.name, e.name, 'drop:g', 0, p.game || '', '');
          if (r.target !== p) p.log = 'Выпало ' + e.name + ' → ' + r.target.name;
          else p.log = 'Выпало ' + e.name;
        }
        if (v.type === 'o' && num('ko') === 0) {
          const hist = rowsObj_(tab_('История эффектов', HISTORY));
          let startAt = 0, made = 0;
          hist.forEach(h => {
            if (String(h['id']) !== String(p.id)) return;
            const a = String(h['действие'] || '');
            const d = h['когда'] instanceof Date ? h['когда'] : new Date(h['когда']);
            const t = d.getTime();
            if (!Number.isFinite(t)) return;
            if (a === 'Игра начата' && String(h['игра'] || '') === String(p.game || '') && t > startAt) startAt = t;
          });
          hist.forEach(h => {
            if (String(h['id']) !== String(p.id) || String(h['действие'] || '') !== 'drop:o') return;
            const d = h['когда'] instanceof Date ? h['когда'] : new Date(h['когда']);
            const t = d.getTime();
            if (!Number.isFinite(t)) return;
            if (!startAt || t >= startAt) made++;
          });
          if (!made) made = 1;
          const next = num_(p.kz, 0) > 0 ? 'заряженные броски' : 'конец хода';
          logEvent_(p.id, p.name, 'Обычные броски закончены', p.game || '', 'сделано ' + made + ' · дальше ' + next, 0);
        }
        notice = {id: Date.now() + '_' + r.target.id, kind: 'roll', title: r.target !== p ? 'Эффект для ' + r.target.name : 'Выпал эффект', text: r.text, effect: e.name, kr: r.kr, category: meta.category || ''};
      }

      touched.forEach(save_);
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