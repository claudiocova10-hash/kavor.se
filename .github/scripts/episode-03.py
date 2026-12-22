"""Install the checksummed release on top of current main, retaining earlier episodes."""
from pathlib import Path
import sys
import zipfile
import hashlib

package = Path(sys.argv[1]).read_bytes()
if hashlib.sha256(package).hexdigest() != '1c34e166d3ca50a287bd86e8f104c20aba4f8fd046bf5012e9b9470679a30907':
    sys.exit('Incorrect episode package')
dest = Path('assets/luna-bruno')
with zipfile.ZipFile(sys.argv[1]) as archive:
    for name in ['03-poster.jpg', '03-det-piper.mp4', '03-sv.vtt', '03-en.vtt', '03-es.vtt']:
        (dest / name).write_bytes(archive.read(name))
    for lang in ['sv', 'en', 'es']:
        page = Path('.' if lang == 'sv' else lang) / 'index.html'
        html = page.read_text(encoding='utf-8')
        marker = '      <article class="episode" id="luna-bruno-02"'
        if html.count(marker) != 1 or 'id="luna-bruno-03"' in html:
            sys.exit(f'Unexpected episode list in {page}')
        block = archive.read(f'03-{lang}.html')
        # Cached pages can use this exact fragment while Pages rebuilds.
        (dest / f'03-{lang}.html').write_bytes(block)
        html = html.replace(marker, block.decode('utf-8') + marker)
        html = html.replace('aria-labelledby="series-title-02">', 'aria-labelledby="series-title-03">')
        page.write_text(html, encoding='utf-8')
