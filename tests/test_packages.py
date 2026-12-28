"""Check the deliverables using only the Python standard library."""
from pathlib import Path
import subprocess
import sys
import tarfile
import unittest
import zipfile


class ArchiveTest(unittest.TestCase):
    def test_packages(self):
        root=Path(__file__).resolve().parents[1]
        subprocess.run([sys.executable,str(root/'tools/pack.py')],check=True)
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
