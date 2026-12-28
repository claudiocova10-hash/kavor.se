"""Install the checksummed release on top of current main, retaining earlier episodes."""
from pathlib import Path
import sys
import zipfile
import hashlib

package = Path(sys.argv[1]).read_bytes()
if hashlib.sha256(package).hexdigest() != 'd2f2fb7f5187c55f9400654d48b3047d5933f3abd4205cdce7fdde9dabc962c2':
    sys.exit('Incorrect episode package')
dest = Path('assets/luna-bruno')
with zipfile.ZipFile(sys.argv[1]) as archive:
    for name in ['06-poster.jpg', '06-dromhusbilen.mp4', '06-sv.vtt', '06-en.vtt', '06-es.vtt']:
        (dest / name).write_bytes(archive.read(name))
    for lang in ['sv', 'en', 'es']:
        page = Path('.' if lang == 'sv' else lang) / 'index.html'
        html = page.read_text(encoding='utf-8')
        previous = next(k for k in ('05', '04', '03b', '03', '02') if f'id="luna-bruno-{k}"' in html)
        marker = f'      <article class="episode" id="luna-bruno-{previous}"'
        if html.count(marker) != 1 or 'id="luna-bruno-06"' in html:
            sys.exit(f'Unexpected episode list in {page}')
        block = archive.read(f'06-{lang}.html')
        # Cached pages can use this exact fragment while Pages rebuilds.
        (dest / f'06-{lang}.html').write_bytes(block)
        html = html.replace(marker, block.decode('utf-8') + marker)
        html = html.replace(f'aria-labelledby="series-title-{previous}">', 'aria-labelledby="series-title-06">')
        page.write_text(html, encoding='utf-8')
