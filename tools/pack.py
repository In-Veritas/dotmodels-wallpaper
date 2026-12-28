"""Bundle only runtime files, documentation, and tests."""
from pathlib import Path
import tarfile
import zipfile

root = Path(__file__).resolve().parents[1]
out = root/'build'
out.mkdir(exist_ok=True)
prefix = 'dotmodels-wallpaper'
linux = out/(prefix+'-plasma6.tar.gz')
web = out/(prefix+'-web.zip')

with tarfile.open(linux, 'w:gz') as archive:
    for source in ['README.md','README.fr.md','docs','desktop.py','package','tools/probe.py','tests/Preview.qml']:
        archive.add(root/source, arcname=prefix+'/'+source)
with zipfile.ZipFile(web, 'w', compression=zipfile.ZIP_DEFLATED) as archive:
    source = root/'package/contents/web'
    for f in sorted(source.rglob('*')):
        if f.is_file():
            archive.write(f, arcname=f.relative_to(source))
print(linux, web, sep='\n')
