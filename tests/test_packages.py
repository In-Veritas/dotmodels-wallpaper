"""Check the deliverables using only the Python standard library."""
from pathlib import Path
import os
import tempfile
import subprocess
import sys
import tarfile
import unittest
import zipfile


class ArchiveTest(unittest.TestCase):
    def test_packages(self):
        root=Path(__file__).resolve().parents[1]
        subprocess.run([sys.executable,str(root/'tools/pack.py')],check=True)
        installer=root/'build/dotmodels-wallpaper.pyz'
        with zipfile.ZipFile(installer) as app:
            self.assertIsNone(app.testzip())
            self.assertEqual({'desktop.py','__main__.py'} | {
                str(f.relative_to(root)) for f in (root/'package').rglob('*') if f.is_file()
            }, set(app.namelist()))
        subprocess.run([sys.executable,str(installer),'--help'],check=True,capture_output=True)
        if os.geteuid()!=0:
            with tempfile.TemporaryDirectory() as work:
                self.exercise_installer(installer, Path(work))
        with tarfile.open(root/'build/dotmodels-wallpaper-plasma6.tar.gz') as package:
            contents=package.getnames()
            self.assertIn('dotmodels-wallpaper/desktop.py',contents)
            for doc in ['README.md','README.fr.md','docs/swimmers.gif','docs/detail.gif']:
                self.assertIn('dotmodels-wallpaper/'+doc,contents)
            self.assertIn('dotmodels-wallpaper/package/metadata.json',contents)
            self.assertFalse(any('.work' in path or '.git' in path for path in contents))
            with zipfile.ZipFile(root/'build/dotmodels-wallpaper-web.zip') as archive:
                self.assertIsNone(archive.testzip())
                self.assertIn('index.html',archive.namelist())
                self.assertEqual(len([s for s in archive.namelist() if s.startswith('models/')]),17)
                for name in archive.namelist():
                    path='dotmodels-wallpaper/package/contents/web/'+name
                    self.assertEqual(archive.read(name),package.extractfile(path).read())

    def exercise_installer(self, installer, work):
        # No connection to Plasma. The fake desktop keeps its wallpaper ID in a file.
        state=work/'plugin'
        state.write_text('test.image')
        for tool,program in {
            'plasmashell': 'print("plasmashell 6.6.7")',
            'qdbus6': """
from pathlib import Path
import sys,json
p=Path('plugin')
script=sys.argv[-1]
if script.startswith('const targets = '):
    p.write_text(json.loads(script.split(' = ')[1].split(';')[0])['10'])
else:
    print(json.dumps([dict(id=10,screen=0,plugin=p.read_text())]))
""",
        }.items():
            exe=work/tool
            exe.write_text('#!'+sys.executable+'\n'+program+'\n')
            exe.chmod(0o755)
        env=dict(PATH=str(work), HOME=str(work),LANGUAGE='fr')
        def launch(*args,choice=''):
            return subprocess.run([sys.executable,str(installer),*args],check=True,
                                  cwd=work,env=env,input=choice,capture_output=True,text=True)
        self.assertIn('Installer ou mettre à jour', launch(choice='0\n').stdout)
        self.assertEqual(state.read_text(),'test.image')
        launch(choice='1\n')
        self.assertEqual(state.read_text(),'com.gabrielverite.dotmodels')
        plugin=work/'.local/share/plasma/wallpapers'/state.read_text()
        self.assertTrue((plugin/'contents/web/models/blue.js').is_file())
        launch('restore')
        self.assertEqual(state.read_text(),'test.image')
