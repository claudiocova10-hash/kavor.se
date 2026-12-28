"""Install the checksummed release on top of current main, retaining earlier episodes."""
from pathlib import Path
import sys
import zipfile
import hashlib

package = Path(sys.argv[1]).read_bytes()
if hashlib.sha256(package).hexdigest() != 'ba7d7442449b5aeadaf627b5b436341297cb9e1300e6d5dff123e4ebcc05d257':
    sys.exit('Incorrect episode package')
dest = Path('assets/luna-bruno')
with zipfile.ZipFile(sys.argv[1]) as archive:
    for name in ['05-poster.jpg', '05-har-du-glomt-nat.mp4', '05-sv.vtt', '05-en.vtt', '05-es.vtt']:
        (dest / name).write_bytes(archive.read(name))
    for lang in ['sv', 'en', 'es']:
        page = Path('.' if lang == 'sv' else lang) / 'index.html'
        html = page.read_text(encoding='utf-8')
        previous = next(k for k in ('04', '03b', '03', '02') if f'id="luna-bruno-{k}"' in html)
        marker = f'      <article class="episode" id="luna-bruno-{previous}"'
        if html.count(marker) != 1 or 'id="luna-bruno-05"' in html:
            sys.exit(f'Unexpected episode list in {page}')
        block = archive.read(f'05-{lang}.html')
        # Cached pages can use this exact fragment while Pages rebuilds.
        (dest / f'05-{lang}.html').write_bytes(block)
        html = html.replace(marker, block.decode('utf-8') + marker)
        html = html.replace(f'aria-labelledby="series-title-{previous}">', 'aria-labelledby="series-title-05">')
        page.write_text(html, encoding='utf-8')
