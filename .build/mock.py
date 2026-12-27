import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
src = (ROOT / 'Code' / 'Player.html').read_text(encoding='utf-8')
rules = (ROOT / 'RULES.md').read_text(encoding='utf-8')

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
        'skins': ['https://raw.githubusercontent.com/Melgosasko/NasrunCustomAssets/main/Textures/Skins/Goatred_Default.png',
                  'https://raw.githubusercontent.com/Melgosasko/NasrunCustomAssets/main/Textures/Skins/Slark_Default.png']
        if i == 1 else (['https://raw.githubusercontent.com/Melgosasko/NasrunCustomAssets/main/Textures/Skins/Goatred_Default.png'] if i % 2 else [])
    })

players[1]['game'] = 'The Witcher 3: Wild Hunt'
players[1]['par'] = 51.5
players[1]['nav'] = 'NENORMOVA'
players[1]['acc'] = 7283
players[1]['release'] = '2015'
players[1]['fx'] = 'Пурга;Гром;Второе дыхание;Масло против чудовищ;Zoltan.gif;Доспех Медведя;Ржавая подкова'
players[1]['active'] = ['Пурга']
players[1]['log'] = ''
players[3]['game'] = 'Hades II'
players[3]['par'] = 22
players[3]['acc'] = 3200
players[3]['fx'] = 'Черешня;Интоксикация'
players[3]['active'] = ['Черешня']

fx_lines = [
    ('Заказ на чудовище', '🐲', 'positive', 'Крон сразу +20', 20),
    ('Гром', '⚡', 'positive', 'Самая лёгкая сложность', 0),
    ('Ведьмачье чутьё', '🐺', 'positive', 'Любые гайды, спидраны и глитчи; штурман может смотреть стрим', 0),
    ('Zoltan.gif', '🪓', 'positive', 'Друг помогает в коопе или становится вторым штурманом', 0),
    ('Аард', '🔺', 'positive', 'Реролл выпавшей игры', 0),
    ('Масло против чудовищ', '🧪', 'positive', '+15% крон за игру, объявить до ролла', 0),
    ('Белый мёд', '🍯', 'positive', 'Снимает негативный эффект или блокирует следующий', 0),
    ('Второе дыхание', '🫁', 'passive', 'Третья попытка', 0),
    ('Заказ на трупоеда', '🦴', 'positive', 'Крон сразу +10', 10),
    ('Выгодная позиция', '🏔️', 'positive', '+5 крон за каждое место в таблице', 0),
    ('Пурга', '🌨️', 'passive', 'Следующий дроп не тратит слот', 0),
    ('Доспех Медведя', '🐻', 'passive', 'Блокирует следующую потерю положительного эффекта', 0),
    ('Wordle', '🔤', 'positive', 'Мини-игра на угадывание слова', 0),
    ('Соломинки', '🌾', 'positive', 'До 5 бросков d6', 0),
    ('Коровья лепёха', '💩', 'negative', '−15 крон сразу', -15),
    ('Черешня', '🍒', 'negative', 'Дроп следующей игры −50 крон', 0),
    ('Интоксикация', '☠️', 'negative', 'Максимальная сложность', 0),
    ('Зараза', '🦠', 'negative', 'Теряешь случайный положительный эффект', 0),
    ('Фисштех', '🌿', 'passive', 'Положительный эффект срабатывает с шансом 50%', 0),
    ('Тематический кудесник', '🎭', 'negative', 'Следующая игра только из случайного жанра', 0),
    ('Половинчатый', '✂️', 'negative', 'Половина крон за следующую игру', 0),
    ('Игни', '🔥', 'negative', 'Сгорает случайный положительный эффект', 0),
    ('Дырявая кружка', '🍺', 'negative', 'Нет заряженной кости', 0),
    ('Туман', '🌫️', 'negative', 'Нет разведки', 0),
    ('Спешка', '⏳', 'negative', 'Только одна попытка', 0),
    ('Разряженные кости', '🪫', 'negative', 'Следующая кость d6 + 6', 0),
    ('Сундук с хламом', '🧰', 'negative', 'Игру выбирает соперник', 0),
    ('Ржавая подкова', '🧲', 'negative', 'Норма −10%', 0),
]
details = {
    'Гром': 'Позволяет проходить текущую игру на самой лёгкой доступной сложности. Действует только на ту игру, к которой привязан активный эффект; после завершения или дропа игры сгорает.',
    'Пурга': 'Следующий дроп не считается использованным слотом и не обнуляет прогресс. Если на игроке одновременно висит «Черешня», оба эффекта сгорают при попытке использовать дроп.',
    'Интоксикация': 'Текущую игру нужно проходить на максимальной доступной сложности. Исключение — режим с одной жизнью: его включать нельзя. Эффект действует на текущую игру.',
    'Масло против чудовищ': 'Увеличивает итоговые кроны за текущую игру на 15%. Об использовании нужно объявить ведущему до броска кубиков или до начала игры, чтобы бонус не потерялся.',
    'Второе дыхание': 'Даёт дополнительную, третью попытку на текущую игру: после двух провалов или дропов можно попробовать ещё раз без потери слота.',
}
effects = []
for n, icon, cat, text, imm in fx_lines:
    effects.append({'name': n, 'icon': icon, 'text': text,
                    'details': details.get(n, text + '. Правила применения фиксирует ведущий: эффект действует на текущую игру и сгорает после её завершения или дропа.'),
                    'img': '', 'anim': '', 'category': cat, 'bad': cat == 'negative', 'immediate': imm})

runs = []
for i, g in enumerate(['The Witcher 3: Wild Hunt', 'Hades II', 'Elden Ring', 'Cyberpunk 2077']):
    runs.append({'when': '2026-12-2%dT12:0%d:00.000Z' % (4 - i, i), 'id': 'p2', 'game': g,
                 'secs': 7200 + i * 10800, 'par': 51.5 - i * 8, 'kr': 168 - i * 22,
                 'rate': '%d,5' % (9 - i), 'note': ['Шедевр, но слишком много побочек.', 'Играется как масло.', '', 'Город красивый, багов много.'][i],
                 'cover': '', 'res': 'Пройдено', 'fx': 'Пурга', 'release': str(2015 + i)})

history = [
    {'when': '2026-12-24T18:12:00.000Z', 'id': 'p2', 'player': 'LASQA', 'effect': 'Пурга', 'action': 'выпал', 'kr': 0, 'game': 'The Witcher 3', 'target': ''},
    {'when': '2026-12-24T18:14:00.000Z', 'id': 'p2', 'player': 'LASQA', 'effect': 'Заказ на чудовище', 'action': 'начислено автоматически', 'kr': 20, 'game': '', 'target': ''},
    {'when': '2026-12-24T19:02:00.000Z', 'id': 'p4', 'player': 'PRADEN', 'effect': 'Коровья лепёха', 'action': 'начислено автоматически', 'kr': -15, 'game': '', 'target': ''}]

state = {
    'players': players, 'effects': effects, 'runs': runs, 'history': history, 'now': 0,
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
              act: function (t, action, id, v) { setTimeout(function () { ok(fn(action, id, v)); }, 90); }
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
    if (action === 'game') { p = P(id); if (p) { p.game = v.game; p.par = Number(v.par) || 0; p.nav = v.nav; p.release = v.release; p.log = ''; } }
    if (action === 'roll') { out.notice = {id: '2', kind: 'roll', title: 'Выпал эффект', text: 'Пурга добавлен в инвентарь', effect: 'Пурга', kr: 0, category: 'passive'}; }
    if (action === 'use') { out.notice = {id: '3', kind: 'use', title: 'Эффект использован', text: 'Заказ на чудовище: +20 крон', effect: 'Заказ на чудовище', kr: 20, category: 'positive'}; }
    return out;
  }
  window.google = {script: {run: trap(act)}};
})();
</script>"""

html = src.replace('<?= token ?>', 'admin').replace('<?= base ?>', 'https://script.google.com/macros/s/demo/exec')
html = html.replace("https://raw.githubusercontent.com/Melgosasko/NasrunCustomAssets/main/Textures/", "Textures/")
html = html.replace('<!--mock-->', MOCK.replace('__STATE__', json.dumps(state, ensure_ascii=False)))

(ROOT / '.preview' / 'index.html').write_text(html, encoding='utf-8')
print('ok', len(html))
