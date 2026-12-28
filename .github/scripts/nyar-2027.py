"""Install the checksummed release on top of current main, retaining earlier episodes."""
from pathlib import Path
import sys
import zipfile
import hashlib

package = Path(sys.argv[1]).read_bytes()
if hashlib.sha256(package).hexdigest() != '20e21bc821ce60aff2b1fe013c9f630cd15726f0bea05951aa149ace13aef404':
    sys.exit('Incorrect episode package')
dest = Path('assets/luna-bruno')
with zipfile.ZipFile(sys.argv[1]) as archive:
    for name in ['03b-poster.jpg', '03b-nyarsloftet.mp4', '03b-sv.vtt', '03b-en.vtt', '03b-es.vtt']:
        (dest / name).write_bytes(archive.read(name))
    for lang in ['sv', 'en', 'es']:
        page = Path('.' if lang == 'sv' else lang) / 'index.html'
        html = page.read_text(encoding='utf-8')
        previous = '03' if 'id="luna-bruno-03"' in html else '02'
        marker = f'      <article class="episode" id="luna-bruno-{previous}"'
        if html.count(marker) != 1 or 'id="luna-bruno-03b"' in html:
            sys.exit(f'Unexpected episode list in {page}')
        block = archive.read(f'03b-{lang}.html')
        # Cached pages can use this exact fragment while Pages rebuilds.
        (dest / f'03b-{lang}.html').write_bytes(block)
        html = html.replace(marker, block.decode('utf-8') + marker)
        html = html.replace(f'aria-labelledby="series-title-{previous}">', 'aria-labelledby="series-title-03b">')
        page.write_text(html, encoding='utf-8')
