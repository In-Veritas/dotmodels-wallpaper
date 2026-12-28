"""Install Dotmodels Wallpaper for the current Plasma 6 user, or restore a saved wallpaper."""
import argparse
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import zipfile

import desktop

TITLE = 'Dotmodels Wallpaper'
MESSAGES = {
    'en': ('Choose an action for all active screens.',
           'Install or update', 'Restore previous wallpaper',
           'Dotmodels is installed. Hold Shift and drag on the desktop to rotate a model.',
           'Saved wallpapers restored on eligible screens.'),
    'fr': ('Choisissez une action pour tous les écrans actifs.',
           'Installer ou mettre à jour', 'Rétablir le fond d’écran précédent',
           'Dotmodels est installé. Maintenez Maj et faites glisser la souris sur le bureau pour faire pivoter le modèle.',
           'Fonds d’écran rétablis sur les écrans concernés.'),
    'pt': ('Escolha uma ação para todas as telas ativas.',
           'Instalar ou atualizar', 'Restaurar o fundo anterior',
           'Dotmodels instalado. Segure Shift e arraste na área de trabalho para girar o modelo.',
           'Fundos anteriores restaurados nas telas correspondentes.'),
}


def choose(dialog, labels):
    prompt, install, restore = labels[:3]
    if dialog:
        menu = subprocess.run([*dialog, '--menu', prompt, 'install', install, 'restore', restore],
                              text=True, stdout=subprocess.PIPE)
        return menu.stdout.strip() if menu.returncode == 0 else None
    print(f'{prompt}\n1. {install}\n2. {restore}')
    try:
        return {'1':'install', '2':'restore'}.get(input('> ').strip())
    except EOFError:
        return None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', nargs='?', choices=['install', 'restore', 'status', 'logs'])
    action = parser.parse_args().action
    lang = next((os.environ[k] for k in ('LANGUAGE', 'LC_ALL', 'LC_MESSAGES', 'LANG') if os.getenv(k)), 'en')
    labels = MESSAGES.get(lang[:2], MESSAGES['en'])
    dialog = None
    if not action and shutil.which('kdialog') and (os.getenv('DISPLAY') or os.getenv('WAYLAND_DISPLAY')):
        dialog = ['kdialog', '--title', TITLE]
    try:
        if not action:
            action = choose(dialog, labels)
        if not action:
            return 0
        if action in ('status', 'logs'):
            getattr(desktop, action)()
            return 0
        if os.geteuid() == 0:
            raise RuntimeError('Run as your Plasma desktop user, without sudo.')
        if action == 'install':
            with tempfile.TemporaryDirectory() as work, zipfile.ZipFile(sys.argv[0]) as bundle:
                for file in bundle.namelist():
                    if file.startswith('package/'):
                        bundle.extract(file, work)
                desktop.ROOT = Path(work)
                desktop.install()
        elif action == 'restore':
            desktop.restore()
        else:
            return 1
        if dialog:
            subprocess.run([*dialog, '--msgbox', labels[3 if action == 'install' else 4]])
        return 0
    except (OSError, ValueError, RuntimeError, subprocess.SubprocessError, zipfile.BadZipFile, SystemExit) as exc:
        print(exc, file=sys.stderr)
        if dialog:
            subprocess.run([*dialog, '--error', str(exc)])
        return 1


if __name__ == '__main__':
    sys.exit(main())
