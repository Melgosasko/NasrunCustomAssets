"""Локальный предпросмотр: собирает index.html в корне проекта из Code/Player.html.

Запуск: python mock.py  (или python watch.py для автопересборки)
"""
import json
import pathlib
import re
import time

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
rules = read('RULES.md', '# Правила')
gs = read('Code.gs')


def load_effects():
    """Эффекты берутся из Code.gs, чтобы предпросмотр не расходился с игрой."""
    block = gs[gs.index('const EFFECTS = ['):gs.index('const RENAMED')]
    out = []
    for line in block.splitlines():
        if not line.strip().startswith('{name:'):
            continue
        d = dict(re.findall(r"(\w+):'([^']*)'", line))
        imm = re.search(r'immediate:(-?\d+)', line)
        marks = d['marks'].split(',')
        out.append({'name': d['name'], 'icon': d['icon'], 'text': d['text'], 'details': d['details'],
                    'img': '', 'anim': '', 'category': d['type'], 'marks': marks, 'tone': marks[0],
                    'bad': marks[0] == 'neg', 'immediate': int(imm.group(1)) if imm else 0})
    return out


effects = load_effects()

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

state = {
    'players': players, 'effects': effects, 'runs': runs, 'history': history, 'now': 0,
    'gnusResetAt': int((time.time() // 86400 + 1) * 86400 + time.timezone) * 1000, 'duels': [],
    'admin': True, 'me': 'p2', 'skins': [],
    'art': {'bg': '', 'logo': '', 'on': '', 'off': ''},
    'config': {'pointauc': 'https://pointauc.com', 'poolCount': 214,
               'poolInfo': 'Пул сезона: 214 игр, от 2 до 80 часов HLTB',
               'musicUrl': '', 'ambientUrl': '', 'clickUrl': '',
               'musicVolume': 0.2, 'ambientVolume': 0.35, 'uiVolume': 0.5},
    'adminSettings': {'pool': 'The Witcher 3 | 51.5\nHades II | 22', 'pointauc': 'https://pointauc.com',
                      'poolInfo': 'Пул сезона: 214 игр', 'musicUrl': '', 'ambientUrl': '', 'clickUrl': '',
                      'musicVolume': 0.2, 'ambientVolume': 0.35, 'uiVolume': 0.5},
    'rules': rules,
    'eventPaused': False,
    'base': 'https://script.google.com/macros/s/demo/exec'
}

MOCK = """<script>
window.__MOCK = __STATE__;
(function () {
  var ST = window.__MOCK;
  function deep() { ST.now = Date.now(); return JSON.parse(JSON.stringify(ST)); }
  function P(id) { return ST.players.filter(function (x) { return String(x.id) === String(id); })[0]; }
  function trap(fn) {
    return {
      withSuccessHandler: function (ok) {
        return {
          withFailureHandler: function (bad) {
            return {
              getState: function () { var o = deep(); setTimeout(function () { ok(o); }, 60); },
              act: function (t, action, id, v) { setTimeout(function () { ok(fn(action, id, v)); }, 900); /* задержка как у настоящего сервера */ }
            };
          }
        };
      }
    };
  }
  function act(action, id, v) {
    var out = deep();
    var p;
    if (action === 'timer') { p = P(id); if (p) { if (p.start) { p.acc = Number(p.acc) + (Date.now() - Number(p.start)) / 1000; p.start = 0; } else { p.start = Date.now(); } } }
    if (action === 'finish') { p = P(id); if (p) { p.done = Number(p.done) + 1; p.kr = Number(p.kr) + 150; p.game = ''; p.start = 0; p.acc = 0; p.log = 'Пройдено, +150 крон'; } out.notice = {id: '1', kind: 'use', title: 'Забег закрыт', text: 'Игра зачтена', effect: 'Гром', kr: 150, category: 'positive'}; }
    if (action === 'drop') { p = P(id); if (p) { p.drop = Number(p.drop) + 1; p.game = ''; p.start = 0; p.acc = 0; p.log = 'Дроп'; } }
    if (action === 'game') { p = P(id); if (p) { p.game = v.game; p.par = Number(v.par) || 0; p.nav = v.nav; p.release = v.release; p.cover = v.cover || ''; p.log = ''; } }
    p = P(id);
    function note(title, text, effect, kr) { out.notice = {id: String(Date.now()), kind: 'roll', title: title, text: text, effect: effect, kr: kr || 0}; }
    if (p && action === 'roll') { var col = {c: 'kz', o: 'ko', g: 'kg'}[v.type]; p[col] = Math.max(0, Number(p[col]) - 1); var t = v.type === 'g' ? P(v.target) : p; t.fx.push('Гром'); note('Выпал эффект', 'Гром добавлен в инвентарь', 'Гром'); }
    if (p && action === 'use') { var i = typeof v === 'object' ? v.idx : v; var n = p.fx.splice(i, 1)[0]; p.active.push(n); note('Эффект активирован', n, n); }
    if (p && action === 'grant') { p.fx.push(v); note('Выдано: ' + p.name, v, v); }
    if (p && action === 'give') { p[v.col] = Math.max(0, Number(p[v.col]) + Number(v.n)); }
    if (p && action === 'adj') { p.kr = Number(p.kr) + Number(v); }
    out = Object.assign(deep(), {notice: out.notice});
    return out;
  }
  window.google = {script: {run: trap(act)}};
})();
</script>"""

html = src.replace('<?= token ?>', 'admin').replace('<?= base ?>', 'https://script.google.com/macros/s/demo/exec')

# локальные копии текстур, если они есть рядом. mark-*.webp используются как CSS-маска,
# а маску браузер не грузит с диска при открытии файла двойным кликом, поэтому они остаются по ссылке
if (ROOT / 'Textures').is_dir():
    html = re.sub(re.escape(RAW) + r'Textures/(?!mark-)', 'Textures/', html)
if '<!--mock-->' not in html:
    raise SystemExit('В Player.html нет метки <!--mock-->')
html = html.replace('<!--mock-->', MOCK.replace('__STATE__', json.dumps(state, ensure_ascii=False).replace('</', '<\\/')))

(ROOT / 'index.html').write_text(html, encoding='utf-8')
print('ok: index.html', len(html))