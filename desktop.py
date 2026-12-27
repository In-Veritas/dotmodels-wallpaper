#!/usr/bin/env python3
"""Install or restore Dotmodels for the current Plasma user."""
import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import time

ROOT = Path(__file__).resolve().parent
PLUGIN = 'com.gabrielverite.dotmodels'
DATA = Path(os.getenv('XDG_DATA_HOME') or Path.home()/'.local/share')
SAVE = Path(os.getenv('XDG_STATE_HOME') or Path.home()/'.local/state')/'dotmodels-wallpaper'
DEST = DATA/'plasma/wallpapers'/PLUGIN
CONFIG = Path(os.getenv('XDG_CONFIG_HOME') or Path.home()/'.config')/'plasma-org.kde.plasma.desktop-appletsrc'
BACKUP = SAVE/'wallpapers.json'


def run(*cmd):
    return subprocess.check_output(cmd, text=True, timeout=16).strip()


def plasma(script):
    commands = ('qdbus6', 'qdbus-qt6', 'qdbus', '/usr/lib/qt6/bin/qdbus')
    tool = next((shutil.which(n) for n in commands if shutil.which(n)), None)
    if not tool:
        sys.exit('Qt D-Bus CLI not found. Install qdbus for Qt 6.')
    return run(tool, 'org.kde.plasmashell', '/PlasmaShell',
               'org.kde.PlasmaShell.evaluateScript', script)


def desktops():
    return json.loads(plasma('print(JSON.stringify(desktops().map(d=>'
                             '({id:d.id, screen:d.screen, plugin:d.wallpaperPlugin}))))'))


def status():
    print(run('plasmashell', '--version'))
    if shutil.which('kscreen-doctor'):
        for screen in json.loads(run('kscreen-doctor', '-j'))['outputs']:
            if screen['enabled']:
                print(screen['name'], screen['size'], 'scale', screen['scale'])
    print('Installed:', DEST.is_dir())
    print('Saved settings:', BACKUP if BACKUP.exists() else 'none')
    print(desktops())


def save(active):
    SAVE.mkdir(mode=0o700, parents=True, exist_ok=True)
    old = json.loads(BACKUP.read_text()) if BACKUP.exists() else {}
    for d in active:
        if d['plugin'] != PLUGIN:
            old[str(d['id'])] = d['plugin']
    if CONFIG.is_file() and not (SAVE/CONFIG.name).exists():
        shutil.copyfile(CONFIG, SAVE/CONFIG.name)
    tmp = BACKUP.with_suffix('.tmp')
    tmp.write_text(json.dumps(old, indent=2))
    tmp.replace(BACKUP)
    print('Saved:', BACKUP, flush=True)


def apply(mapping):
    if not mapping:
        return
    plasma('const targets = '+json.dumps(mapping)+'; '
           'for(const d of desktops()) if(d.screen>=0 && targets[d.id]) '
           'd.wallpaperPlugin=targets[d.id];')
    time.sleep(1)
    actual = {str(d['id']):d['plugin'] for d in desktops()}
    if any(actual.get(k) != target for k, target in mapping.items()):
        raise RuntimeError(f'Plasma did not apply all wallpapers: {actual}')
    print('Active wallpapers:', actual)


def restore():
    if not BACKUP.is_file():
        sys.exit('No saved wallpapers.')
    old = json.loads(BACKUP.read_text())
    apply({str(d['id']):old[str(d['id'])] for d in desktops()
           if d['screen']>=0 and d['plugin']==PLUGIN and str(d['id']) in old})


def install():
    if not run('plasmashell', '--version').startswith('plasmashell 6.'):
        sys.exit('This plugin requires Plasma 6.')
    if shutil.which('qtpaths6'):
        qml = Path(run('qtpaths6','--query','QT_INSTALL_QML'))
        if not (qml/'QtWebEngine/qmldir').exists():
            sys.exit('Install the Qt 6 WebEngine QML module first.')
    active = [d for d in desktops() if d['screen']>=0]
    if not active:
        sys.exit('No active Plasma desktops detected.')
    save(active)
    DEST.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=DEST.parent) as stage:
        pkg = Path(stage)/PLUGIN
        shutil.copytree(ROOT/'package', pkg)
        epoch = Path('contents/ui/Epoch.js')
        if DEST.exists():
            if (DEST/epoch).exists():
                shutil.copyfile(DEST/epoch, pkg/epoch)
            if any(d['plugin']==PLUGIN for d in active):
                restore()
            backup = SAVE/('plugin-'+str(time.time_ns()))
            shutil.move(DEST, backup)
        else:
            (pkg/epoch).write_text('var offset = '+str(int(time.time()*1000)%300000)+'\n')
        pkg.rename(DEST)
    try:
        apply({str(d['id']):PLUGIN for d in active})
    except Exception:
        restore()
        raise
    print('Installed at', DEST)


def logs():
    lines = run('journalctl','--user','-u','plasma-plasmashell.service','--since',
                '5 min ago','--no-pager','-o','cat')
    for line in lines.splitlines():
        if any(s in line.lower() for s in ('dotmodels','webengine','webgl','chromium')):
            print(line[:420])


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action',choices=['install','restore','status','logs','probe'])
    parser.add_argument('options',nargs='*')
    args=parser.parse_args()
    if args.action=='probe':
        from tools.probe import probe
        probe(ROOT,args.options)
    elif args.action=='status':
        status()
    elif args.action=='logs':
        logs()
    elif os.geteuid()==0:
        sys.exit('Run as your Plasma desktop user.')
    elif args.action=='install':
        install()
    else:
        restore()
