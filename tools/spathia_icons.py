# Βάζει τις εικόνες των νέων σπαθιών (s1..s8) στην ενδέκατη σειρά του items.webp. Είσοδος: PNG 640x640 με διαφάνεια, ένα ανά μοντέλο του spathia.js
import sys
from PIL import Image, ImageEnhance, ImageFilter
src, atlas = sys.argv[1], sys.argv[2]
A = Image.open(atlas).convert('RGBA'); O = Image.new('RGBA', (1920, 1760)); O.paste(A.crop((0, 0, 1920, 1600)), (0, 0))
for i in range(8):
    I = Image.open(f'{src}/ic_s{i+1}.png').convert('RGBA'); a = I.getchannel('A'); c = ImageEnhance.Contrast(ImageEnhance.Color(I.convert('RGB')).enhance(1.35)).enhance(1.28)
    d = Image.new('RGBA', I.size, (26, 18, 12, 0)); d.putalpha(a.filter(ImageFilter.MaxFilter(7))); c = c.convert('RGBA'); c.putalpha(a); d.alpha_composite(c)
    O.paste(d.resize((154, 154), Image.LANCZOS), (i * 160 + 3, 1603))
O.save(atlas, quality=93, method=6)
