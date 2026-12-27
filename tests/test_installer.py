"""Exercise the multi-monitor installer without touching a live desktop."""
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import desktop


class InstallTest(unittest.TestCase):
    def test_roundtrip(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            data = root/'data'
            state = root/'state'
            config = root/'appletsrc'
            config.write_text('original')
            screens = [
                dict(id=1, screen=0, plugin='first'),
                dict(id=2, screen=1, plugin='second'),
                dict(id=3, screen=-1, plugin='offline'),
            ]

            def apply(targets):
                for d in screens:
                    d['plugin'] = targets.get(str(d['id']),d['plugin'])

            with patch.multiple(desktop, DEST=data/'plugin', SAVE=state, CONFIG=config,
                                BACKUP=state/'wallpapers.json', desktops=lambda:screens,
                                apply=apply, run=lambda *a:'plasmashell 6.6.7'), \
                    patch.object(desktop.shutil,'which',return_value=None):
                desktop.install()
                self.assertEqual([d['plugin'] for d in screens],
                                 [desktop.PLUGIN,desktop.PLUGIN,'offline'])
                self.assertEqual(json.loads(desktop.BACKUP.read_text()),
                                 {'1':'first','2':'second'})
                config.write_text('changed')
                desktop.install()
                self.assertEqual((state/config.name).read_text(),'original')
                self.assertTrue((data/'plugin/contents/web/index.html').is_file())
                screens[1]['plugin']='manual'
                desktop.restore()
                self.assertEqual([d['plugin'] for d in screens],['first','manual','offline'])


if __name__=='__main__':
    unittest.main()
