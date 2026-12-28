"""Install the checksummed release on top of current main, retaining earlier episodes."""
from pathlib import Path
import sys
import zipfile
import hashlib

package = Path(sys.argv[1]).read_bytes()
if hashlib.sha256(package).hexdigest() != '1fa57bc3be30c3ba7d07130bf04bff027c194bc7dd503a6e8a6a661ae3180be6':
    sys.exit('Incorrect episode package')
dest = Path('assets/luna-bruno')
with zipfile.ZipFile(sys.argv[1]) as archive:
    for name in ['04-poster.jpg', '04-det-ar-svinkallt.mp4', '04-sv.vtt', '04-en.vtt', '04-es.vtt']:
        (dest / name).write_bytes(archive.read(name))
    for lang in ['sv', 'en', 'es']:
        page = Path('.' if lang == 'sv' else lang) / 'index.html'
        html = page.read_text(encoding='utf-8')
        previous = '03b' if 'id="luna-bruno-03b"' in html else '03' if 'id="luna-bruno-03"' in html else '02'
        marker = f'      <article class="episode" id="luna-bruno-{previous}"'
        if html.count(marker) != 1 or 'id="luna-bruno-04"' in html:
            sys.exit(f'Unexpected episode list in {page}')
        block = archive.read(f'04-{lang}.html')
        # Cached pages can use this exact fragment while Pages rebuilds.
        (dest / f'04-{lang}.html').write_bytes(block)
        html = html.replace(marker, block.decode('utf-8') + marker)
        html = html.replace(f'aria-labelledby="series-title-{previous}">', 'aria-labelledby="series-title-04">')
        page.write_text(html, encoding='utf-8')
