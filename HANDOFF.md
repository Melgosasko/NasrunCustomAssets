# HANDOFF: NASRUN Player.html

## Что сделано
- `Code/Player.html` переписан с нуля под `Textures/board-place.webp` (16:9, 1920×1080, сцена масштабируется через `--s`).
- Экраны: список участников, карточка игры (таймер, кубики, слоты), полка эффектов внутри бумаги, описание эффекта, профиль игрока с образом, правила, статистика, письмо «Итоги».
- `Code/Code.gs`: в `getState` добавлена привязка образов к игроку по нику из листа «Образы» (`p.skins`).
- Коммит: `ba3af37 Rewrite Player.html board UI`.

## Где смотреть в первую очередь (экономия токенов)
1. `Code/Player.html`, блок `<style>` → только `:root`, `#charImg`, `#cRank`, `#cArrows`, `#left`, `#right` — вся геометрия на `--k`/`--bx`/`--by`. Не читать файл целиком.
2. JS искать по имени функции: `renderNav`, `renderLeft`, `renderRight`, `cardHtml`, `fxHtml`, `shelfHtml`, `profileHtml`, `statsHtml`, `mdHtml`, `doAction`, `skinsOf`, `renderChar`.
3. `DESIGN.md` — правила правок (не менять id, `data-a`, колонки листов, `esc()`). Устарел: `data-a` теперь `data-do`.
4. `Code/Code.gs` — `getState` (строки ~293–320), `act` (~398–580), `effects_`, `setup`.
5. `.build/mock.py` — генератор мок-превью `.preview/index.html` без Apps Script. Запуск: `python -I .build/mock.py`.
6. `.claude/launch.json` — сервер `nasrun` (python http.server 8765 на `.preview`).

## Что НЕ закончено
- Итоги: кнопка письма показывает toast-заглушку, экрана итогов нет.
- Фон: `<video id="bgv">` тянет `Background/Background.webm` с raw GitHub; не проверено, что webm играет в Apps Script iframe. Есть fallback на `Textures/bg-day.webp`.
- Админ-панель и панель игрока проверены только в моке, реальный `act()` не прогонялся.
- `renderChar` использует `p.skins` из `getState`; если у игрока нет строк в «Образы», падает на общий `S.skins` / `SKINS`. Fallback `Monstrik_Default.png` лежит локально (`?? Textures/Skins/Monstrik_Default.png`), на remote его нет — 404. Нужно закоммитить/запушить.
- `Textures/Skins` имеет только Goatred.webp, Monstrik_Default.png, Slark_Default.png.
- CSS-прототип `Textures/CSS/*` и `.preview/*.png` не трогал.
- `data-a` из `DESIGN.md` переименован в `data-do` — либо обновить доку, либо вернуть имя.
- Арт эффектов `Textures/Effects/*` привязан вручную в объекте `ART` (7 эффектов), остальные рисуются эмодзи в рамке `effect-slot-frame.webp`.
- Нет проверки экранов при ширине меньше 1920 (сцена просто масштабируется, скролла нет).
- В `.preview/_ref_*.png` и `_atlas.png` лежат временные кропы референсов — можно удалить.
