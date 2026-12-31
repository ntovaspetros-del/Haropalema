# Βάζει λύρα, τάλαρο, αυγοτάραχο και σταφίδα στις τέσσερις τελευταίες θέσεις του items.webp. Είσοδος: τέσσερα PNG 640x640 με διαφάνεια
import sys
from PIL import Image, ImageEnhance, ImageFilter
src, atlas = sys.argv[1], sys.argv[2]; A = Image.open(atlas).convert('RGBA')
for i, k in enumerate(['lyra', 'talaro', 'avgo', 'stafida']):
    I = Image.open(f'{src}/ic_{k}.png').convert('RGBA'); a = I.getchannel('A'); c = ImageEnhance.Contrast(ImageEnhance.Color(I.convert('RGB')).enhance(1.12)).enhance(1.15).convert('RGBA'); c.putalpha(a)
    o = Image.new('RGBA', I.size, (26, 18, 12, 0)); o.putalpha(a.filter(ImageFilter.MaxFilter(7))); o.alpha_composite(c)
    A.paste(Image.new('RGBA', (160, 160)), ((8 + i) * 160, 1600)); A.paste(o.resize((154, 154), Image.LANCZOS), ((8 + i) * 160 + 3, 1603))
A.save(atlas, quality=93, method=6)
