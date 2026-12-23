"""kaynak/index.html + yazı tipi -> uygulamadaki tek dosyalık oyun. Kullanım: python3 kaynak/derle.py"""
import base64, pathlib
k = pathlib.Path(__file__).parent
font = base64.b64encode((k / 'baloo.woff2').read_bytes()).decode()
(k.parent / 'app/src/main/assets/index.html').write_text((k / 'index.html').read_text().replace('@@FONT@@', font))
