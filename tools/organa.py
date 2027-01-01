# Υβριδικά όργανα: ηχογραφημένο δείγμα (VCSL, CC0) μαζί με το φυσικό μοντέλο. Άλλο χτύπημα κάθε φορά, άλλη ένταση σημαίνει άλλο δείγμα.
# Δεν είναι ηχογραφήσεις ελληνικών οργάνων. Το νταούλι είναι μεγάλο τύμπανο ορχήστρας και ντέφι από δέρμα, κουρδισμένα πιο χαμηλά. Το λαούτο έχει μέσα ένα τρίχορδο με τάστα (strumstick). Δες AUDIO_RESOURCES.md
import numpy as np
from deigmata import *
R=np.random.default_rng(1821); _last={}
@lru_cache(None)
def clean(p,rate): return nrm(trim(load('vcsl',p,rate),-50))
def rr(k,L): # ποτέ το ίδιο δείγμα δύο φορές στη σειρά
    i=int(R.integers(len(L))); 
    if len(L)>1 and _last.get(k)==i: i=(i+1)%len(L)
    _last[k]=i; return L[i]
def dec(x,T): return x*np.exp(-np.arange(len(x))/SR/T)
BD={1:['hit_pp1','hit_pp2','hit_mp1','hit_mp2'],2:['hit_mf1','hit_mf2','hit_mp1'],3:['hit_f','hit_ff','hit_mf2']}
def v3(v): return 1 if v<.45 else 2 if v<.75 else 3
def big(v,rate=1.): return clean(VC+'Bass Drum 2/bassdrum_%s.wav'%rr('bd%d'%v3(v),BD[v3(v)]),rate*float(R.choice([.985,.995,1.005,1.015])))
def frame(v,size='L',muted=0,rate=1.): a='v3' if v>.5 else 'v2'; return clean(VC+'Frame Drum/HDrum%s_%s_%s_rr%d_Sum.wav'%(size,'HitMuted' if muted else 'Hit',a,rr('fr'+size+a,[1,2])),rate*float(R.choice([.985,.995,1.005,1.015])))
def rope(v,sn=0,rate=1.): a=v3(v); L={(0,1):['vl1_rr2','vl1_rr3'],(0,2):['vl2_rr1','vl2_rr2'],(0,3):['vl3_rr1','vl3_rr2'],(1,1):['vl1_rr1','vl1_rr2'],(1,2):['vl2_rr1','vl2_rr2'],(1,3):['vl3_rr1','vl3_rr3']}[(1 if sn else 0,a)]; return clean(VC+'Snare Drum, Rope Tension/Low/RopeSnare_low_%s_Main_%s.wav'%('sn' if sn else 'ns',rr('rp%d%d'%(sn,a),L)),rate*float(R.choice([.985,.995,1.005,1.015])))
def clave(v,k=1,rate=1.): return clean(VI+'Claves/Claves%d_Hit_v%d_rr1_Mid.wav'%(k,v3(v)),rate*float(R.choice([.985,.995,1.005,1.015])))
def block(v,rate=1.): return clean(VI+'Woodblock/'+rr('wb%d'%v3(v),{1:['wood_click_pp_rr1.wav','wood_click_pp_rr2.wav','wood_click_pp_rr3.wav'],2:['wood_click_mp.wav','wood_click2_mp.wav'],3:['wood_click_f_rr1.wav','wood_click_f_rr2.wav']}[v3(v)]),rate*float(R.choice([.985,.995,1.005,1.015])))
def blend(a,ka,b,kb): n=max(len(a),len(b)); y=np.zeros(n); y[:len(a)]+=ka*a; y[:len(b)]+=kb*b; return nrm(y)
def add_(*L):
    n=max(len(x) for x,_ in L); y=np.zeros(n)
    for x,k in L: y[:len(x)]+=k*x
    return nrm(y)
def doumS(v): return fade(add_((dec(big(v,1.12),.42),1.),(dec(frame(v,'L',0,.72),.30),.55),(flt(frame(v,'L',1,.9),[240,2600],'band'),.35*v))[:int(2.2*SR)],.0005,.5)
def vergaS(v): return add_((dec(rope(v,0,.92),.10),1.),(dec(frame(v,'S',1,1.5),.05),.5),(block(v,1.2)[:int(.05*SR)],.16))
def defiS(v,rim=0): return dec(frame(v,'S',1,1.35),.10) if rim else dec(frame(v,'L',0,.96),.5)
def xylaS(v,k=0): return add_((clave(v,1+k,.60 if k==0 else .68),.8),(block(v,.9),.45))
STR=[('Str1_Main_D2',38),('Str1_Main_E2',40),('Str1_Main_G2',43),('Str2_Main_A2',45),('Str2_Main_B2',47),('Str3_Main_E3',52),('Str3_Main_G3',55),('Str3_Main_A3',57),('Str3_Main_B3',59),('Str3_Main_D4',62),('Str3_Main_E4',64),('Str3_Main_G4',67),('Str3_Main_A4',69)]
def strum(midi,v=2): # τα ονόματα του δείγματος είναι μία οκτάβα πιο κάτω από τη νότα που ακούγεται: διορθώνεται με μέτρηση
    n,b=min(STR,key=lambda q:abs(q[1]+OCT-midi)); rt={'D2':2,'G4':3}; r=2**((midi-b-OCT)/12); q=f'Chordophones/Composite Chordophones/Strumstick/Finger/Strumstick_Finger_{n}_vl{v}_rr{2 if n.endswith("G4") and v==2 else 1}.wav'; return nrm(trim(load('vcsl',q,r),-54))
def pitch(x): # αυτοσυσχέτιση
    y=x[int(.12*SR):int(.42*SR)]; f=np.fft.rfft(y*np.hanning(len(y)),4*len(y)); a=np.fft.irfft(np.abs(f)**2); i=np.argmax(a[40:900])+40; return SR/i
OCT=0
def _oct():
    global OCT; f=pitch(load('vcsl','Chordophones/Composite Chordophones/Strumstick/Finger/Strumstick_Finger_Str3_Main_A3_vl2_rr1.wav')); OCT=int(round((69+12*np.log2(f/440)-57)/12)*12); return f
_oct()
