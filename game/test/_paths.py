# Пути для браузерных проверок — от папки репозитория (ТЗ 0.80, раздел 2).
# ROOT — корень репозитория; GAME_URL — собранная игра; OUT(имя) — папка снимков (AVT_OUT или временная).
import os, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
GAME_URL = 'file://' + (os.environ.get('AVT_GAME') or os.path.join(ROOT, 'docs', 'index.html'))   # AVT_GAME — снимок сборки на время прогона (run_all.py --frozen)
DIST_URL = 'file://' + os.path.join(ROOT, 'game', 'dist', 'avtoimperia.html')
SAVES = os.path.join(ROOT, 'game', 'test', 'saves')
def OUT(name):
    d = os.path.join(os.environ.get('AVT_OUT') or os.path.join(tempfile.gettempdir(), 'avt-out'), name) + os.sep
    os.makedirs(d, exist_ok=True)
    return d
def save_code(name):
    """Код сохранения автора (AVTZ:…) из game/test/saves/<name>.txt."""
    return open(os.path.join(SAVES, name if name.endswith('.txt') else name + '.txt'), encoding='utf-8').read().strip()

def serve():
    """0.82: игра по http (адрес, сервер): у file:// под нагрузкой Chromium теряет localStorage между страницами."""
    import functools, http.server, threading
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    f = GAME_URL.replace('file://', '')
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=os.path.dirname(f)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return 'http://127.0.0.1:%d/%s' % (srv.server_port, os.path.basename(f)), srv
