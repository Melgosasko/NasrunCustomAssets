import time, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent
WATCH = [
    ROOT / 'Code' / 'Player.html',
    ROOT / 'Code' / 'Code.gs',
    ROOT / 'RULES.md',
    ROOT / 'mock.py',
]

def stamp():
    return tuple(p.stat().st_mtime for p in WATCH if p.exists())

def build():
    print('mock.py ...', flush=True)
    subprocess.run([sys.executable, str(ROOT / 'mock.py')], check=False)

last = stamp()
build()
print('watching:', ', '.join(str(p.relative_to(ROOT)) for p in WATCH), flush=True)

while True:
    time.sleep(0.4)
    cur = stamp()
    if cur != last:
        last = cur
        time.sleep(0.1)   # дать редактору дописать
        build()