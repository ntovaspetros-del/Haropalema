# Η αρχική οθόνη: 64 δευτερόλεπτα που γυρίζουν χωρίς ραφή. Το ίδιο βουητό και οι ίδιοι παίκτες με την γκραβούρα, αλλά ο στρατός μένει μακριά: μαζεύεται και δεν έρχεται.
# Από τη ρίζα: python3 tools/titlos.py
import os,sys,numpy as np
here=os.path.dirname(os.path.abspath(__file__)); S=open(os.path.join(here,'eisagogi.py'),encoding='utf8').read().replace('os.path.dirname(__file__)','here')
A=S.index('# 1-3: ένα νταούλι'); exec(S[:A].replace('L=71.0','L=78.0')); rng=np.random.default_rng(1820); T0=.0
a=S.index('# ---------- χώρος: κοντός'); exec(S[a:S.index('bus=lambda')]); bus=lambda: dry+.85*conv(wet,room(.75,2300))+.6*conv(hall,val)
a=S.index('def drone('); b=S.index('drone(0,CUT'); exec('from deigmata import load,flt,VC,VI\n'+S[a:b])
a=S.index('def lyra('); exec(S[a:S.index('def LY(k)')] if 'def LY(k)' in S[a:] else '')
LP=64.0
# είκοσι μέτρα. fz: πόσο μακριά, πυκνώνει ως το 15, κόβεται, ξαναγυρίζει στο ένα χτύπημα
fz=lambda b: float(np.interp(b,[1,8,14,16,20],[.9,.7,.42,.5,.92]))
for b in range(1,21):
    if b in(12,17): continue # δύο μέτρα άδεια
    f=fz(b); hit('D1',b,1,.62+.012*min(b,15),f,1.4)
    if b%2==0: hit('D2',b,3.5,.36+.01*b,min(.97,f+.08),1.25)
    if 4<=b<=16: hit('F1',b,2.5,.46,f); hit('F2',b,4 if b%2 else 3,.38,f)
    if 7<=b<=15: [hit(p,b,a,v,f,1.0) for a,p,v in ((1.75,'X1',.40),(2.25,'X2',.34),(3.25,'X1',.44),(4.5,'R1',.36))]
    if 10<=b<=15: [hit('V1',b,a,.42+.02*(b-10),f) for a in ((2,3.75) if b%2 else (1.5,2.75,3.75,4.25))]; hit('D3',b,1.5,.44,f,1.2); hit('D3',b,3,.5,f,1.1)
    if b in(13,14,15): [hit('F1' if i%2 else 'F2',b,1+i/3,(.5,.28,.34)[i%3],f,.9) for i in range(12)]
roll('V1',11,3.1,4.9,15,.15,.72,.5,1.2); roll('V2',15,3.0,4.0,11,.2,.85,.35,1.3); [hit(p,15,4,.95,.3,1.2,.4) for p in('D1','D2','D3','F1','F2')]; roll('D2',16,2.5,4.5,9,.5,.15,.7,.8)
lyra([(0,-5,0),(1.9,-4,1),(3.0,-5.2,0)],5.4,20.5,.045,.35); lyra([(0,0,0),(1.6,1,0),(2.4,-.2,0),(3.4,-4,0)],5.6,51.5,.042,-.3)
drone(0,76,[(0,0),(6,.9),(16,.6),(26,1.05),(34,.55),(46,1.2),(50,.75),(60,.9),(64,.9),(76,0)],1.05)
m=hp(bus().T,32).T; k=int(LP*SR); y=m[:k].copy(); y[:len(m)-k]+=m[k:]; m=y; m/=np.abs(m).max(); m=np.tanh(1.6*m)/np.tanh(1.6)*.92; pre=int(.5*SR); z=np.concatenate([m[-pre:],m,m[:pre]])
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k','music_titlos.mp3'],input=(z*32767).astype('<i2').tobytes(),check=True)
print('titlos',len(z)/SR,[round(20*np.log10(np.sqrt((m[i*SR:(i+4)*SR]**2).mean()))) for i in range(0,64,4)],'ραφή',np.abs(m[0]-m[-1]).max())
