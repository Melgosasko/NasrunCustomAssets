"""Локальный предпросмотр: собирает index.html в корне проекта из Code/Player.html.

Сервер не имитируется отдельным кодом: в страницу вставляется настоящий Code/Code.gs,
а Google-таблица заменена объектом в памяти. Ходы и логи пишутся так же, как в игре.
Данные сохраняются в браузере; сбросить: открыть index.html?reset

Запуск: python mock.py  (или python watch.py для автопересборки)
"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent
RAW = 'https://raw.githubusercontent.com/Melgosasko/NasrunCustomAssets/main/'


def read(name, default=None):
    for path in (ROOT / 'Code' / name, ROOT / name):
        if path.exists():
            return path.read_text(encoding='utf-8')
    if default is not None:
        return default
    raise SystemExit('Не найден файл ' + name)


src = read('Player.html')
rules = read('RULES.md', '')
gs = read('Code.gs')
server_names = [n for n in re.findall(r'^function (\w+)\s*\(', gs, re.M) if not n.endswith('_')]

names = ['MELHARUCOS', 'LASQA', 'KARMIKKOALA', 'PRADEN', 'MADDYSON', 'DUNDUK', 'ARROWWOODS',
         'CHARMU_GAMES', 'DAWGONOSIK', 'ALINARINRIN', 'NENORMOVA', 'GLADVALAKAS', 'VIKTORZU',
         'OZON689GAMES3', 'VJLINKTOPGAMER']
krs = [1324, 1314, 1228, 1057, 1026, 1015, 934, 920, 909, 890, 879, 846, 805, 290, 593]
logs = ['ход завершён', 'ход завершён', 'играет в кости', 'играет в кости', 'ход завершён', 'Alien Shooter',
        'ход завершён', 'играет в кости', 'ход завершён', 'ход завершён', 'играет в кости', 'The Witness',
        'ход завершён', 'аукцион', 'Отстранён']

players = []
for i, n in enumerate(names):
    players.append({
        'row': i + 2, 'id': 'p%d' % (i + 1), 'name': n, 'kr': krs[i], 'game': '', 'par': 0, 'nav': '',
        'start': 0, 'acc': 3600 * (i % 9 + 1), 'done': 12 - (i % 7), 'drop': i % 4, 'total': 3600 * 40,
        'fx': '', 'log': logs[i], 'code': 'c%d' % i, 'kz': i % 3, 'ko': (i + 1) % 3, 'kg': 1 if i % 5 == 0 else 0,
        'streak': i % 4, 'got': 2, 'release': '', 'active': [], 'cover': '', 'online': i < 9,
        'tg': '', 'yt': '', 'tw': '', 'kick': '',
        'skins': ['https://raw.githubusercontent.com/Melgosasko/NasrunCustomAssets/main/Textures/Skins/Goatred_Default.png',
                  'https://raw.githubusercontent.com/Melgosasko/NasrunCustomAssets/main/Textures/Skins/Slark_Default.png']
        if i == 1 else (['https://raw.githubusercontent.com/Melgosasko/NasrunCustomAssets/main/Textures/Skins/Goatred_Default.png'] if i % 2 else [])
    })

players[1]['game'] = 'The Witcher 3: Wild Hunt'
players[1]['par'] = 51.5
players[1]['nav'] = 'NENORMOVA'
players[1]['acc'] = 7283
players[1]['release'] = '2015'
players[1]['log'] = ''
players[3]['game'] = 'Hades II'
players[3]['par'] = 22
players[3]['acc'] = 3200

players[1]['tg'] = 'https://t.me/telegram'
players[1]['yt'] = 'https://youtube.com'
players[1]['got'] = 1
players[1]['fx'] = ['Гром', 'Второе дыхание', 'Масло против чудовищ', 'Ahegao.gif', 'Спидранерская дуэль', 'Белый мёд']
players[1]['active'] = ['Масло против чудовищ', 'Ведьмачье чутьё', 'Интоксикация', 'Половинчатый']
players[3]['fx'] = ['Черешня', 'Аард']
players[3]['active'] = ['Черешня']
for p in players:
    if isinstance(p['fx'], str):
        p['fx'] = []

runs = []
for i, g in enumerate(['The Witcher 3: Wild Hunt', 'Hades II', 'Elden Ring', 'Cyberpunk 2077']):
    runs.append({'when': '2026-12-2%dT12:0%d:00.000Z' % (4 - i, i), 'id': 'p2', 'game': g,
                 'secs': 7200 + i * 10800, 'par': 51.5 - i * 8, 'kr': 168 - i * 22,
                 'rate': '%d,5' % (9 - i), 'note': ['Шедевр, но слишком много побочек.', 'Играется как масло.', '', 'Город красивый, багов много.'][i],
                 'cover': '', 'res': 'Пройдено', 'fx': 'Пурга', 'release': str(2015 + i)})

history = [
    {'when': '2026-12-20T18:12:00.000Z', 'id': 'p2', 'player': 'LASQA', 'effect': '', 'action': 'Игра начата', 'kr': 0, 'game': 'The Witcher 3: Wild Hunt', 'target': ''},
    {'when': '2026-12-20T18:12:30.000Z', 'id': 'p2', 'player': 'LASQA', 'effect': '', 'action': 'Таймер запущен', 'kr': 0, 'game': 'The Witcher 3: Wild Hunt', 'target': ''},
    {'when': '2026-12-20T18:14:00.000Z', 'id': 'p2', 'player': 'LASQA', 'effect': 'Пурга', 'action': 'выпал', 'kr': 0, 'game': 'The Witcher 3: Wild Hunt', 'target': ''},
    {'when': '2026-12-21T06:12:00.000Z', 'id': 'p2', 'player': 'LASQA', 'effect': '', 'action': 'Таймер остановлен', 'kr': 0, 'game': 'The Witcher 3: Wild Hunt', 'target': '43200'},
    {'when': '2026-12-24T18:12:00.000Z', 'id': 'p2', 'player': 'LASQA', 'effect': '', 'action': 'Игра начата', 'kr': 0, 'game': 'Cyberpunk 2077', 'target': ''},
    {'when': '2026-12-24T18:14:00.000Z', 'id': 'p2', 'player': 'LASQA', 'effect': 'Заказ на чудовище', 'action': 'начислено автоматически', 'kr': 20, 'game': 'Cyberpunk 2077', 'target': ''},
    {'when': '2026-12-24T19:02:00.000Z', 'id': 'p4', 'player': 'PRADEN', 'effect': 'Коровья лепёха', 'action': 'начислено автоматически', 'kr': -15, 'game': '', 'target': ''}]


seed = {'players': players, 'runs': runs, 'history': history}

MOCK = """<script>
(function () {
  var SEED = __SEED__, RULES = __RULES__, KEY = 'nasrun-mock-v2';
  var sheets = {}, props = {KEY: 'admin'};

  function sheet(data) {
    return {
      data: data,
      getDataRange: function () { return {getValues: function () {
        var w = data.reduce(function (m, r) { return Math.max(m, r.length); }, 0);
        return data.map(function (r) { var o = []; for (var i = 0; i < w; i++) o.push(r[i] === undefined ? '' : r[i]); return o; });
      }}; },
      getRange: function (r, c) { return {
        setValues: function (v) { v.forEach(function (row, i) { data[r - 1 + i] = data[r - 1 + i] || []; row.forEach(function (x, j) { data[r - 1 + i][c - 1 + j] = x; }); }); },
        setValue: function (x) { data[r - 1] = data[r - 1] || []; data[r - 1][c - 1] = x; }
      }; },
      getLastColumn: function () { return data.length ? data[0].length : 0; },
      getLastRow: function () { return data.length; },
      appendRow: function (row) { data.push(row.slice()); },
      clearContents: function () { data.length = 0; },
      deleteRow: function (n) { data.splice(n - 1, 1); }
    };
  }
  var SpreadsheetApp = {getActiveSpreadsheet: function () { return {
    getSheetByName: function (n) { return sheets[n] || null; },
    insertSheet: function (n) { return sheets[n] = sheet([]); }
  }; }};
  var PropertiesService = {getScriptProperties: function () { return {
    getProperty: function (k) { return props[k] === undefined ? null : props[k]; },
    setProperty: function (k, v) { props[k] = v; },
    deleteProperty: function (k) { delete props[k]; }
  }; }};
  var cache = {};
  var CacheService = {getScriptCache: function () { return {put: function (k, v) { cache[k] = v; }, get: function (k) { return cache[k] || null; }}; }};
  var LockService = {getScriptLock: function () { return {waitLock: function () {}, releaseLock: function () {}}; }};
  var Session = {getScriptTimeZone: function () { return 'local'; }};
  var Utilities = {
    getUuid: function () { return Math.random().toString(16).slice(2, 10) + '-' + Math.random().toString(16).slice(2, 10) + '0000'; },
    formatDate: function (d, tz, f) {
      function z(n) { return (n < 10 ? '0' : '') + n; }
      return f.replace('yyyy', d.getFullYear()).replace('MM', z(d.getMonth() + 1)).replace('dd', z(d.getDate()))
        .replace('HH', z(d.getHours())).replace('mm', z(d.getMinutes())).replace('ss', z(d.getSeconds()));
    }
  };
  var Logger = {log: function () {}}, DriveApp = {}, HtmlService = {}, ScriptApp = {};

  var server = (function () {
/*__CODE__*/
    return {HEAD: HEAD, fn: {__EXPORTS__}};
  })();

  function save() {
    var raw = {};
    Object.keys(sheets).forEach(function (n) {
      raw[n] = sheets[n].data.map(function (r) { return r.map(function (x) { return x instanceof Date ? {d: x.getTime()} : x; }); });
    });
    try { localStorage.setItem(KEY, JSON.stringify({sheets: raw, props: props})); } catch (e) {}
  }
  function load() {
    try {
      if (/[?&]reset/.test(location.search)) { localStorage.removeItem(KEY); return false; }
      var s = JSON.parse(localStorage.getItem(KEY));
      if (!s) return false;
      Object.keys(s.sheets).forEach(function (n) {
        sheets[n] = sheet(s.sheets[n].map(function (r) { return r.map(function (x) { return x && typeof x === 'object' ? new Date(x.d) : x; }); }));
      });
      props = s.props;
      return true;
    } catch (e) { return false; }
  }
  function seed() {
    server.fn.getState('admin');              /* создаёт листы */
    var games = sheets['Игры'];
    function add(name, row) { if (sheets[name]) sheets[name].appendRow(row); }
    [['Portal', 3, .75, 'Easy', .5, 'puzzle'], ['The Witcher 3', 52, 20, 'Normal', .35, 'Action, Adventure'], ['Hollow Knight', 27, 8, 'Tough', .4, 'platform, side'],
     ['Celeste', 8, 3, 'Tough', .42, 'platform'], ['Hades II', 30, 10, 'Normal', .3, 'action'], ['Disco Elysium', 23, 9, 'Normal', .45, 'rpg'], ['Inside', 4, 1.4, 'Easy', .6, 'puzzle, side']]
      .forEach(function (g) { add('Игры', [g[0], g[1], '', g[2], g[3], g[4], g[5], '']); });
    SEED.players.forEach(function (p) {
      add('Игроки', server.HEAD.map(function (h) {
        var v = p[h];
        if (h === 'fx') return [].concat(v || []).join(';');
        if (h === 'gotDay') return 'd' + Utilities.formatDate(new Date(), '', 'yyyyMMdd');
        return v === undefined || v === null || typeof v === 'object' ? '' : v;
      }));
      (p.active || []).forEach(function (n) { add('Активные эффекты', [p.id, p.name, n, new Date(), p.game || '', '']); });
    });
    SEED.history.slice().reverse().forEach(function (h) {
      add('История эффектов', [new Date(h.when), h.id, h.player, h.effect, h.action, h.kr, h.game, h.target]);
    });
    SEED.runs.slice().reverse().forEach(function (r) {
      add('Забеги', [new Date(r.when), r.id, '', r.game, r.secs, r.par, r.kr, r.rate, r.note, r.cover, r.res, r.fx, r.release]);
    });
    save();
  }
  if (!load()) seed();

  function runner(ok, bad) {
    var api = {
      withSuccessHandler: function (f) { return runner(f, bad); },
      withFailureHandler: function (f) { return runner(ok, f); }
    };
    Object.keys(server.fn).forEach(function (name) {
      api[name] = function () {
        var args = arguments;
        setTimeout(function () {
          var res;
          try {
            res = server.fn[name].apply(null, args);
            save();
            if (res && RULES) res.rules = RULES;
            res = res === undefined ? res : JSON.parse(JSON.stringify(res));
          } catch (e) { console.warn('Code.gs:', e); if (bad) bad(e); return; }
          if (ok) ok(res);
        }, name === 'getState' ? 60 : 600);    /* задержка как у настоящего сервера */
      };
    });
    return api;
  }
  window.google = {script: {get run() { return runner(); }}};
})();
</script>"""

exports = ', '.join('%s: %s' % (n, n) for n in server_names)


def js_json(value):
    return json.dumps(value, ensure_ascii=False).replace('</', '<\\\\/')


mock = (MOCK.replace('__SEED__', js_json(seed)).replace('__RULES__', js_json(rules))
        .replace('__EXPORTS__', exports).replace('/*__CODE__*/', gs.replace('</script', '<\\\\/script')))

html = src.replace('<?= token ?>', 'admin').replace('<?= base ?>', 'https://script.google.com/macros/s/demo/exec')

# локальные копии текстур, если они есть рядом. mark-*.webp используются как CSS-маска,
# а маску браузер не грузит с диска при открытии файла двойным кликом, поэтому они остаются по ссылке
if (ROOT / 'Textures').is_dir():
    html = re.sub(re.escape(RAW) + r'Textures/(?!mark-)', 'Textures/', html)
if '<!--mock-->' not in html:
    raise SystemExit('В Player.html нет метки <!--mock-->')
html = html.replace('<!--mock-->', mock)

(ROOT / 'index.html').write_text(html, encoding='utf-8')
print('ok: index.html', len(html))