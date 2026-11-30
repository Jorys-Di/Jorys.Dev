#!/usr/bin/env python3
"""Aperçu du site en direct : chaque fichier enregistré recharge la page.

    python3 tools/apercu.py

Le site s'ouvre dans le navigateur, sur http://localhost:8000. Laisse le
terminal ouvert : il suit le dossier et note chaque fichier qui change. La page
se recharge toute seule et revient à l'endroit où tu étais.

Rien n'est modifié dans le site : le petit script qui écoute les changements
est glissé dans la page au moment où elle est servie, jamais écrit sur le
disque. Mis en ligne, le site n'en sait rien.

    --port 8080          un autre port (par défaut 8000, ou le suivant libre)
    --sans-navigateur    ne pas ouvrir de fenêtre

Ctrl + C pour arrêter.
"""
import argparse
import http.server
import os
import threading
import time
import webbrowser
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
# ce que l'aperçu ne suit pas : l'histoire git, les sorties de la chaîne du modèle
IGNORE = {'.git', 'sortie', '__pycache__', '.vscode', '.idea'}
CANAL = '/__apercu'

# Glissé juste avant </body>. S'il perd le serveur, il réessaie tout seul.
ECOUTE = b"""<script>
(function () {
  var s = new EventSource('""" + CANAL.encode() + b"""');
  s.onmessage = function () { location.reload(); };
})();
</script>
"""


# ---- Le guetteur ------------------------------------------------------------
# Relève la date de chaque fichier, deux fois par seconde. Un éditeur écrit
# parfois en plusieurs fois : on attend que le dossier soit calme avant de
# prévenir la page.

class Guetteur:
    def __init__(self):
        self.version = 0
        self.signal = threading.Condition()
        self.dates = self.releve()

    def releve(self):
        dates = {}
        for dossier, sous, fichiers in os.walk(RACINE):
            sous[:] = [d for d in sous if d not in IGNORE and not d.startswith('.')]
            for f in fichiers:
                if f.startswith('.'):
                    continue
                p = os.path.join(dossier, f)
                try:
                    dates[p] = os.stat(p).st_mtime_ns
                except OSError:
                    pass
        return dates

    def boucle(self):
        while True:
            time.sleep(0.5)
            neuves = self.releve()
            if neuves == self.dates:
                continue
            time.sleep(0.15)                    # laisser finir l'écriture
            neuves = self.releve()
            touches = sorted(
                {p for p in neuves if self.dates.get(p) != neuves[p]}
                | (self.dates.keys() - neuves.keys())
            )
            self.dates = neuves
            heure = time.strftime('%H:%M:%S')
            for p in touches:
                etat = 'supprimé' if p not in neuves else 'modifié'
                print(f'  {heure}  {etat:9} {os.path.relpath(p, RACINE)}', flush=True)
            with self.signal:
                self.version += 1
                self.signal.notify_all()


# ---- Le serveur -------------------------------------------------------------

class Serveur(http.server.ThreadingHTTPServer):
    # Un navigateur ouvre une quinzaine de connexions d'un coup (scripts,
    # polices, styles). La file par défaut n'en garde que 5 en attente : au-delà,
    # certaines étaient refusées et la page arrivait sans son contenu.
    request_queue_size = 64
    daemon_threads = True


def fabrique(guetteur):
    class Page(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k):
            super().__init__(*a, directory=str(RACINE), **k)

        def end_headers(self):
            # jamais de cache : ce qu'on voit est toujours ce qui est sur le disque
            self.send_header('Cache-Control', 'no-store')
            super().end_headers()

        def log_message(self, *a):
            pass                                # le terminal ne note que les changements

        def do_GET(self):
            if self.path == CANAL:
                return self.ecouter()
            chemin = self.path.split('?', 1)[0].split('#', 1)[0]
            if chemin.endswith('/') or chemin.endswith('.html'):
                return self.page(chemin)
            super().do_GET()

        def page(self, chemin):
            fichier = Path(self.translate_path(chemin))
            if fichier.is_dir():
                fichier = fichier / 'index.html'
            if not fichier.is_file():
                return super().do_GET()
            corps = fichier.read_bytes()
            corps = corps.replace(b'</body>', ECOUTE + b'</body>', 1)
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(corps)))
            self.end_headers()
            self.wfile.write(corps)

        def ecouter(self):
            self.send_response(200)
            self.send_header('Content-Type', 'text/event-stream')
            self.end_headers()
            vue = guetteur.version
            try:
                while True:
                    with guetteur.signal:
                        guetteur.signal.wait(timeout=15)
                        neuve = guetteur.version
                    if neuve != vue:
                        vue = neuve
                        self.wfile.write(b'data: recharge\n\n')
                    else:
                        self.wfile.write(b': toujours la\n\n')   # garde le lien ouvert
                    self.wfile.flush()
            except (BrokenPipeError, ConnectionResetError):
                pass                            # la page s'est fermée ou rechargée

    return Page


def main():
    opts = argparse.ArgumentParser(description='Aperçu du site en direct.')
    opts.add_argument('--port', type=int, default=8000)
    opts.add_argument('--sans-navigateur', action='store_true')
    args = opts.parse_args()

    guetteur = Guetteur()
    threading.Thread(target=guetteur.boucle, daemon=True).start()

    serveur = None
    for port in range(args.port, args.port + 20):
        try:
            serveur = Serveur(('127.0.0.1', port), fabrique(guetteur))
            break
        except OSError:
            continue
    if serveur is None:
        raise SystemExit(f'Aucun port libre entre {args.port} et {args.port + 19}.')

    adresse = f'http://localhost:{serveur.server_address[1]}/'
    print(f'\n  Aperçu : {adresse}\n  Chaque fichier enregistré recharge la page. Ctrl + C pour arrêter.\n', flush=True)
    if not args.sans_navigateur:
        webbrowser.open(adresse)
    try:
        serveur.serve_forever()
    except KeyboardInterrupt:
        print('\n  Aperçu arrêté.')


if __name__ == '__main__':
    main()
