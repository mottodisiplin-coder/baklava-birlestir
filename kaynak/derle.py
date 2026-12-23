"""kaynak/ içindeki parçalar -> uygulamadaki tek dosyalık oyun. Kullanım: python3 kaynak/derle.py"""
import base64, json, pathlib
k = pathlib.Path(__file__).parent
oku = lambda ad: (k / ad).read_text(encoding='utf-8')
sira = oku('diller/_sira.txt').split()
diller = {}
for f in sorted((k / 'diller').glob('??.txt')):
    satir = f.read_text(encoding='utf-8').rstrip('\n').split('\n')
    assert len(satir) == len(sira), f'{f.name}: {len(satir)} satir, {len(sira)} olmali'
    diller[f.stem] = satir
js = (oku('dukkan.js') + oku('yarisma.js')).replace('@@ONLINE@@', json.dumps(json.loads(oku('cevrimici.json'))))
h = oku('index.html')
for ad, deger in {'@@SIRA@@': ' '.join(sira), '@@DIL@@': json.dumps(diller, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'), '/*@@EK@@*/': js,
                  '@@FONT@@': base64.b64encode((k / 'baloo.woff2').read_bytes()).decode()}.items():
    assert h.count(ad) == 1, ad
    h = h.replace(ad, deger)
(k.parent / 'app/src/main/assets/index.html').write_text(h, encoding='utf-8')
