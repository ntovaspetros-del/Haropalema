# Βάζει ή ανανεώνει τα a f j p και A F J P στο models.js, χωρίς να αγγίζει τα υπόλοιπα. python3 khani_pack.py ../models.js
import base64, re, sys
s = open(sys.argv[1], encoding='utf-8').read()
for k in 'afjpAFJP':
    line = k + ':"' + base64.b64encode(open(k + '.raw', 'rb').read()).decode() + '",'
    s = re.sub(r'^' + k + ':".*",?\n', '', s, flags=re.M); i = s.rindex('};'); h = s[:i].rstrip('\n')
    s = h + ('' if h.endswith(',') else ',') + '\n' + line + '\n' + s[i:]
open(sys.argv[1], 'w', encoding='utf-8').write(s)
