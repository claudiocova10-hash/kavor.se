"""Install the checksummed release on top of current main, retaining episode 1."""
from pathlib import Path
import sys
import zipfile
import hashlib

package = Path(sys.argv[1]).read_bytes()
if hashlib.sha256(package).hexdigest() != '7913ea1e98cba777293a0cedbdb25d90b6a365eeafafd1b060c110fde6a82261':
    sys.exit('Incorrect episode package')
dest = Path('assets/luna-bruno')
with zipfile.ZipFile(sys.argv[1]) as archive:
    for name in ['02-poster.jpg', '02-vilken-otur.mp4', '02-sv.vtt', '02-en.vtt', '02-es.vtt']:
        (dest / name).write_bytes(archive.read(name))
    for lang in ['sv', 'en', 'es']:
        page = Path('.' if lang == 'sv' else lang) / 'index.html'
        html = page.read_text(encoding='utf-8')
        marker = '      <article class="episode" id="luna-bruno-01"'
        if html.count(marker) != 1 or 'id="luna-bruno-02"' in html:
            sys.exit(f'Unexpected episode list in {page}')
        block = archive.read(f'02-{lang}.html')
        # Cached pages can use this exact fragment while Pages rebuilds.
        (dest / f'02-{lang}.html').write_bytes(block)
        html = html.replace(marker, block.decode('utf-8') + marker)
        html = html.replace('aria-labelledby="series-title">', 'aria-labelledby="series-title-02">')
        page.write_text(html, encoding='utf-8')
