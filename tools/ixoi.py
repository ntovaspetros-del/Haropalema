# Χτίζει τα πακέτα ήχου (ixos_*.mp3), το AUDIO_MANIFEST.json, το ixos_map.js και τον πίνακα του AUDIO_CREDITS.md. Από τη ρίζα: python3 tools/ixoi.py
# Κάθε ήχος δηλώνεται μία φορά με το add. Οι πηγές καταγράφονται μόνες τους από το src(), άρα τα credits δεν ξεχνιούνται.
import sys,os,json,re,subprocess,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from deigmata import *
from scipy.signal import fftconvolve
rng=np.random.default_rng(1819); M='corpora/oculus-audio-pack/ogg/'; H='src/sounds/sfx/'; Z='sounds/real/'; G='game/assets/audio/'; used=set(); PK={}; SRC={}
def src(repo,p,rate=1.): used.add((repo,p)); return load(repo,p,rate)
m=lambda n,r=1.: src('meta',M+n+'.ogg',r); z=lambda n,r=1.: src('zom',Z+n+'.ogg',r); h=lambda n,r=1.: src('hal',H+n+'.mp3',r); g=lambda n,r=1.: src('grim',G+n+'.ogg',r); v=lambda p,r=1.: src('vcsl',p,r)
def mix(*L):
    n=max(int(o*SR)+len(x) for x,g,o in L); y=np.zeros(n)
    for x,k,o in L: i=int(o*SR); y[i:i+len(x)]+=x*k
    return y
def add(pack,key,cat,gain,takes,note='',loop=0,lvl=.8):
    """takes: λίστα από συναρτήσεις, μία ανά παραλλαγή"""
    global used
    for i,f in enumerate(takes):
        used=set(); x=f(); x=nrm(x if loop else fade(trim(x)),lvl); PK.setdefault(pack,[]).append((key,i,x,loop)); e=SRC.setdefault(key,dict(pack=pack,category=cat,gain=gain,loop=bool(loop),note=note,variations=0,sources=set())); e['variations']+=1; e['sources']|=used
cut=lambda x,a,b: x[int(a*SR):int(b*SR)]
def seam(x,T,X=1.2): # βρόχος: η ουρά λιώνει πάνω στην αρχή
    n=int(T*SR); k=int(X*SR); y=x[:n].copy(); w=np.linspace(0,1,k); y[:k]=y[:k]*np.sqrt(w)+x[n:n+k]*np.sqrt(1-w); return y
def peaks(x,n,w=.35,gap=.25): # τα n πιο δυνατά γεγονότα μιας μακριάς εγγραφής
    k=int(.02*SR); e=np.sqrt(np.convolve(x**2,np.ones(k)/k,'same')); out=[]; e=e.copy()
    for _ in range(n): i=int(e.argmax()); out.append(i); e[max(0,i-int((w+gap)*SR)):i+int((w+gap)*SR)]=0
    return [x[max(0,i-int(.05*SR)):i+int(w*SR)] for i in sorted(out)]
def steel(f0,T,a=1.): t=np.arange(int(T*2.5*SR))/SR; return a*sum(k*np.sin(2*np.pi*f0*r*t+p)*np.exp(-t/(T*d)) for r,k,d,p in((1,1,1,0),(1.007,.7,.9,1),(2.32,.5,.5,2),(3.91,.34,.3,0),(5.7,.2,.18,1)))
air=lambda T,a,b: flt(rng.normal(size=int(T*SR)),[a,b],'band')*np.hanning(int(T*SR))**1.3
# ---------- μάχη
# το γιαταγάνι του πατέρα: ο αέρας και μια ψηλή, σχεδόν σιωπηλή ουρά ατσαλιού στα 2 480 Hz. Ίδια σε κάθε σπαθιά, είναι η υπογραφή του
add('maxi','swd','combat',.50,[(lambda i=i: mix((flt(trim(m(f'SWSH_Swoosh_OS_0{i}',.97)),380,'high'),1,0),(nrm(air(.16,1900,6500)),.20,.05),(steel(2480,.11),.030,.07))) for i in(1,2,3,4,5,6)],'σπαθιά στον αέρα, έξι παραλλαγές')
add('maxi','swh','combat',.60,[(lambda i=i: mix((flt(trim(m(f'SWSH_Swoosh_OS_0{i}',.74)),160,'high'),1,0),(nrm(air(.26,500,2400)),.3,.03),(steel(2480,.16),.028,.1))) for i in(1,4,6)],'βαριά σπαθιά')
add('maxi','fls','combat',.62,[(lambda i=i,j=j,t=t: mix((flt(trim(m(f'FGHTImpt_PunchRegular_OS_0{i}')),90,'high'),.8,0),(nrm(flt(trim(z(j)),500,'high')),.38,.004),(nrm(air(.05,2200,8000)),.30,0),(steel(2480,.05),.05,.002))) for i,j,t in((1,'claw_1',0),(2,'claw_2',0),(3,'bite_1',0),(4,'claw_1',0),(5,'bite_2',0),(6,'claw_2',0))],'λεπίδα σε σάρκα')
add('maxi','flh','combat',.80,[(lambda i=i,j=j: mix((trim(m(f'FGHTImpt_PunchHarder_OS_0{i}',.92)),1,0),(nrm(trim(z(f'gore_bone_{j}',.9))),.55,.008),(nrm(air(.06,1500,7000)),.35,0),(steel(2480,.07),.05,.002))) for i,j in((1,1),(2,2),(3,4),(4,5))],'καίριο: σάρκα και κόκαλο')
add('maxi','bon','combat',.5,[(lambda j=j: trim(z(f'gore_bone_{j}'))) for j in(2,3,5)],'λεπίδα σε ξερό κόκαλο')
add('maxi','met','combat',.42,[(lambda i=i: mix((flt(trim(m(f'METLImpt_MetalHitSurface_OS_0{i}',1.12)),500,'high'),1,0),(steel(rng.uniform(1900,2300),.16),.10,0))) for i in(1,3,4,5)],'ατσάλι σε ατσάλι: απόκρουση')
add('maxi','stn','combat',.55,[(lambda i=i: mix((trim(m(f'FEETHmn_ShoeConcreteLand_OS_0{i}',.72)),1,0),(nrm(trim(z(f'gore_bone_{i}',.66))),.5,.01),(nrm(air(.05,900,3200)),.4,0))) for i in(1,2)],'λεπίδα σε πέτρα')
add('maxi','air','combat',.34,[(lambda i=i: mix((flt(trim(m(f'SWSH_Swoosh_OS_0{i}',.8)),700,'high'),1,0),(steel(1180,.2),.06,.03))) for i in(3,5)],'λεπίδα που περνά από ίσκιο')
add('maxi','wdh','combat',.6,[(lambda p=p,r=r: mix((trim(v(VI+p,r)),1,0),(nrm(trim(m('DOORWood_FrontDoorClose_OS_01',1.2))),.6,0))) for p,r in(('Slit Drum/LogDrumLo_MedM_v3_rr1_Sum.wav',.8),('Slit Drum/LogDrumHi_MedM_v3_rr1_Sum.wav',.7))],'λεπίδα ή κλοτσιά σε ξύλο')
add('maxi','hrt','combat',.5,[(lambda r=r,i=i: mix((trim(g('player_hurt',r)),.8,.01),(trim(m(f'FGHTImpt_PunchRegular_OS_0{i}',.9)),.7,0))) for r,i in((.94,2),(.90,4),(.98,5))],'ο ήρωας χτυπιέται')
add('maxi','dsh','combat',.42,[(lambda i=i,j=j: mix((trim(m(f'CLOTHMvmt_ClothingMovement_OS_0{i}')),1,0),(nrm(trim(m(f'CLOTHMvmt_MovementWithGear_OS_0{j}'))),.6,.02),(nrm(air(.2,300,1500)),.3,0))) for i,j in((1,2),(2,1),(4,3))],'ελιγμός: ρούχα και ζωνάρι')
# ---------- βήματα
for k,n,gn in(('stw','Wood',.30),('std','Dirt',.34),('sts','Concrete',.24),('stg','Grass',.30)): add('maxi',k,'footsteps',gn,[(lambda i=i,n=n: flt(trim(m(f'FEETHmn_Shoe{n}Run_OS_0{i}',.9)),70,'high')) for i in range(1,6)],{'Wood':'σανίδες','Dirt':'χώμα','Concrete':'πλάκα, λιθόστρωτο','Grass':'χορτάρι'}[n])
# ---------- νεκροί
add('nekr','moa','creatures',.34,[(lambda n=n,r=r: flt(trim(z(n,r)),90,'high')) for n,r in(('moan_1',.84),('moan_2',.80),('moan_3',.82),('moan_5',.78),('moan_6',.80),('moan_7',.78),('moan_11',.76),('moan_13',.78),('moan_15',.80))],'βογγητό νεκρού, χαμηλωμένο')
add('nekr','rag','creatures',.44,[(lambda n=n,r=r: trim(z(n,r))) for n,r in(('rage_11',.82),('rage_12',.80),('moan_9',.74),('moan_10',.76))],'πριν χτυπήσει')
add('nekr','zhr','creatures',.38,[(lambda n=n: trim(z(n,.84))) for n in('hurt_2','hurt_3','hurt_4','hurt_6')],'πονά')
add('nekr','die','creatures',.52,[(lambda n=n,i=i,r=r: mix((trim(z(n,r)),1,0),(nrm(trim(m(f'CLOTHMvmt_MovementWithGear_OS_0{i}',.8))),.5,.22),(nrm(trim(m('FEETHmn_ShoeDirtLand_OS_01',.7))),.5,.34))) for n,i,r in(('die_1',1,.78),('die_2',3,.76),('die_3',2,.78),('die_7',1,.86))],'πέφτει')
add('nekr','rat','creatures',.30,[(lambda a=a: cut(h('animals/rats-squeaking'),a,a+.5)) for a in(0,.45,.9)],'ποντίκια')
add('nekr','brt','creatures',.16,[lambda: flt(h('monsters/creature-breathing',.8),1800)],'ανάσα στο σκοτάδι')
# ---------- πελάδα και πρόλογος
def door():
    k=trim(h('house/knocking-on-door-2',.80)); s=trim(h('house/door-slam-2',.72)); w=trim(m('DOORWood_FrontDoorClose_OS_01',.62)); t=np.arange(int(1.3*SR))/SR
    wood=sum(a*np.exp(-t/d)*np.sin(2*np.pi*f*(1+.1*np.exp(-t/.02))*t+p) for f,a,d,p in((64,1.,.13,0),(108,.85,.10,.4),(171,.6,.07,1.),(263,.42,.05,.2),(402,.3,.035,2.))); lat=trim(m('DOORHdwr_FrontDoorLock_OS_01',.85)); pin=trim(m('METLImpt_MetalObjDrop_OS_02',.9))
    x=mix((nrm(s),.95,0),(nrm(w),.8,.002),(nrm(wood),.85,0),(nrm(cut(k,0,.45)),.5,.085),(nrm(wood),.45,.088),(nrm(lat),.34,.10),(nrm(lat),.24,.21),(nrm(flt(pin,1200,'high')),.10,.27)); return np.tanh(1.7*nrm(x))
add('prol','KNK','cinematic',2.1,[door],'το βίαιο χτύπημα στην πόρτα. Μόνο στον πρόλογο',lvl=.97)
add('prol','knk','cinematic',.30,[(lambda r=r: flt(cut(trim(h('house/knocking-on-door',r)),0,.5),1600)) for r in(.84,.80)],'σιγανό χτύπημα')
add('prol','bre','cinematic',.085,[lambda: seam(flt(m('HMNBrth_MaleBreathing_OS_01',.80),[140,2100],'band'),10.6,.8)],'η ανάσα του πατέρα, αδύναμη',1)
add('prol','lat','cinematic',.34,[lambda: trim(mix((trim(m('DOORHdwr_FrontDoorLock_OS_01',.72)),1,0),(nrm(trim(m('MECHLock_DoorUnlockKey_OS_01',.7))),.5,.12)))],'ο σύρτης')
add('prol','clo','cinematic',.22,[(lambda i=i: trim(m(f'CLOTHMvmt_ClothingMovement_OS_0{i}',.82))) for i in(1,3,4)],'κουβέρτα, ρούχο')
add('prol','lea','cinematic',.30,[lambda: trim(m('OBJBag_KnapsackLeatherOpen_OS_01',.9))],'δέρμα, θηκάρι')
add('prol','stl','cinematic',.14,[lambda: mix((flt(trim(m('METLImpt_MetalObjDrop_OS_03',1.)),1500,'high'),.6,0),(steel(2480,.5),.30,.02))],'η λεπίδα βγαίνει λίγο. Η ίδια υπογραφή με το swd')
add('prol','plk','cinematic',.95,[lambda: mix((trim(z('gore_bone_4',.5)),1,0),(nrm(trim(m('DOORWood_FrontDoorClose_OS_01',.55))),.8,.03),(nrm(trim(z('gore_bone_1',.42))),.7,.12))],'η σάπια σανίδα σπάει')
add('prol','oar','environment',.34,[(lambda i=i: trim(m(f'BOATRow_RowboatOarRowing_OS_0{i}'))) for i in(1,3)],'κουπί')
fc=lambda: peaks(h('house/floorboard-creaks',.82),4,.6)
add('prol','crk','environment',.20,[(lambda i=i: flt(fc()[i],120,'high')) for i in range(4)]+[lambda: flt(trim(h('house/creaky-door-3',.6)),110,'high')],'ξύλο που τρίζει')
add('prol','lap','environment',.11,[lambda: seam(flt(m('AMBLake_LakeShore_LOOP_01',.9),3200),15,1.5)],'νερό που χτυπά στο ξύλο και στην όχθη',1)
add('prol','vro','environment',.12,[lambda: seam(flt(m('RAINVege_ForestRain_LOOP_01'),[500,7500],'band'),10,1.5)],'ψιχάλα σε καλάμια',1)
# ---------- τόποι
an=lambda: peaks(m('METLImpt_HammerAnvilAmbient_OS_01'),5,.9,.1)
add('topo','anv','environment',.16,[(lambda i=i: flt(an()[i],2600)) for i in(0,2,4)],'σιδεράς, μακριά')
add('topo','hor','environment',.13,[lambda: flt(trim(m('ANMLHors_HorseNeighAmbient_OS_01',.92)),2600)],'άλογο')
add('topo','hen','environment',.16,[(lambda a=a: cut(m('BIRDFowl_Chicken_OS_01'),a,a+1.3)) for a in(0,1.6)],'κότες')
add('topo','dog','environment',.15,[(lambda i=i: flt(mix((trim(m(f'ANMLDog_DogBark_OS_0{i}',.9)),1,0),(trim(m('ANMLDog_DogBark_OS_01',.88)),.8,.5)),2200)) for i in(1,2)],'σκύλος, μακριά')
add('topo','pro','environment',.17,[(lambda i=i: flt(trim(m(f'ANMLFarm_Sheep_OS_0{i}',.92)),3000)) for i in(1,2)],'πρόβατα')
add('topo','tro','environment',.10,[(lambda p=p,r=r: flt(mix(*[(trim(v(VI+'Cowbells/'+p,r*(1+.01*k))),a,o) for k,(a,o) in enumerate(((1,0),(.6,.31),(.8,.52),(.4,.95)))]),3600)) for p,r in(('Cowbell2_Normal_v2_rr1_Mid.wav',1.25),('Cowbell1_Normal_v2_rr1_Mid.wav',1.4))],'κουδούνια κοπαδιού στο βουνό')
add('topo','pap','environment',.15,[lambda: trim(m('BIRDFowl_Duck_OS_01',.95))],'πάπια στη λιμνοθάλασσα')
add('topo','kor','environment',.13,[(lambda n=n,a=a: flt(cut(h(n,.95),a,a+1.9),3600)) for n,a in(('animals/crows-cawing-2',0),('animals/crows-cawing-3',.1))],'κοράκια')
add('topo','kou','environment',.15,[(lambda n=n,T=T: flt(cut(h(n),0,T),2400)) for n,T in(('animals/owl-hoot',3.8),('animals/owl-hoot-2',3.2))],'κουκουβάγια')
add('topo','lyk','environment',.10,[lambda: flt(cut(h('werewolves/wolf-howl-3',.95),0,6.5),1500)],'λύκος, πολύ μακριά')
add('topo','pri','environment',.10,[lambda: flt(cut(m('TOOLHand_WoodCutSaw_OS_01',.9),.3,3.0),2600)],'πριόνι μαραγκού')
add('topo','kam','environment',.13,[lambda: flt(h('weather-bells/church-bell-toll-4'),2200)],'καμπάνα από την πόλη')
add('topo','aly','environment',.17,[(lambda i=i: flt(cut(trim(m(f'CHAINMvmt_ChainsCreepy_OS_0{i}',.85)),0,3.2),3200)) for i in(1,2)],'αλυσίδες')
add('topo','grt','horror',.11,[(lambda i=i: flt(trim(m(f'METLFric_ScratchCreepy_OS_0{i}',.7)),1900)) for i in(1,2)],'κάτι ξύνει')
add('topo','pla','horror',.14,[(lambda i=i: flt(trim(m(f'CREAMnstr_CreatureCreepy_OS_0{i}',.62)),700)) for i in(1,2)],'κάτι αναπνέει, πίσω από τοίχο')
add('topo','das','environment',.30,[lambda: seam(m('AMBForst_Forest_LOOP_01'),14,1.5)],'δάσος της ημέρας',1)
add('topo','nyx','environment',.12,[lambda: seam(flt(m('AMBForst_Night_LOOP_01'),5200),12,1.5)],'νύχτα στο ύπαιθρο',1)
# ---------- ήχοι μενού: μία οικογένεια. Ένα χέρι πάνω σε παλιό ξύλο, δέρμα, ύφασμα και χαρτί.
# Κανένα κουδούνισμα, καμία άρπα, καμία μελωδία, τίποτα που να λάμπει. Μία μόνο εξαίρεση, το uLv: ένα κουδούνι παιγμένο ανάποδα. Όλοι περνούν από το ίδιο φίλτρο, τον ίδιο μικρό σκοτεινό χώρο και την ίδια ακουστότητα, για να δένουν
import organa as OG
def thud(f,T,a=1.): t=np.arange(int(T*7*SR))/SR; return a*np.sin(2*np.pi*f*t*(1+.25*np.exp(-t/.012)/(1+t*40)))*np.exp(-t/T)*np.minimum(1,t/.0025)
_k=lambda x,T: x*np.exp(-np.arange(len(x))/SR/T)
ksy=lambda r: nrm(_k(flt(trim(v(VI+'Woodblock/wood_click_pp_rr1.wav',r)),1500),.022)) # κοφτό, σβησμένο ξύλο
pan_=lambda i,r=.9: nrm(flt(trim(m(f'CLOTHMvmt_ClothingMovement_OS_0{i}',r)),2600))
derO=lambda r=.95: nrm(flt(trim(m('OBJBag_KnapsackLeatherOpen_OS_01',r)),2800)); derC=lambda r=.95: nrm(flt(trim(m('OBJBag_KnapsackLeatherClose_OS_01',r)),2800))
def grab(x,T,a=.006): # το πιο γεμάτο κομμάτι ενός μακριού ήχου
    n=int(T*SR); 
    if len(x)<=n: return x
    c=np.cumsum(x**2); i=int(np.argmax(c[n:]-c[:-n])); return fade(x[i:i+n],a,T*.55)
sel=lambda i: nrm(flt(peaks(m('PAPRHndl_BookPageTurns_OS_01'),3,.5,.2)[i],3000))
skin=lambda k,r: nrm(flt(trim(v(VC+f'Frame Drum/HDrumL_Hit_v{k}_rr1_Sum.wav',r))[:int(1.1*SR)],650))*np.exp(-np.arange(int(1.1*SR))/SR/.30)[:len(trim(v(VC+f'Frame Drum/HDrumL_Hit_v{k}_rr1_Sum.wav',r))[:int(1.1*SR)])]
def xordi(midi,T): x=OG.strum(midi)[:int(4*T*SR)]; used.add(('vcsl','Chordophones/Composite Chordophones/Strumstick/Finger/Strumstick_Finger_Str1_Main_D2_vl2_rr1.wav')); return nrm(flt(x,820)*np.exp(-np.arange(len(x))/SR/T)*np.minimum(1,np.arange(len(x))/(.006*SR)))
def iso(T,f=73.42): # χαμηλό ισοκράτημα που φουσκώνει και σβήνει
    t=np.arange(int(T*SR))/SR; x=sum(np.sin(2*np.pi*f*q*(1+d)*t+q)/q**1.3 for q in range(1,6) for d in(-.0016,.0019)); return nrm(flt(x,420))*np.sin(np.pi*np.clip(t/T,0,1)**.6)**2
_ir=rng.normal(size=int(.22*SR))*np.exp(-np.arange(int(.22*SR))/SR/.045); _ir=flt(_ir,[140,1700],'band'); _ir=np.r_[_ir]; _ir/=np.sqrt((_ir**2).sum())
def desk(x,hi=3400):
    x=flt(flt(x,75,'high'),hi); y=np.r_[x,np.zeros(len(_ir))]; q=fftconvolve(x,_ir); y[:len(q)]+=.20*q[:len(y)]; k=int(.05*SR); e=np.sqrt(np.convolve(y**2,np.ones(k)/k,'same')).max(); y=y*(.20/e); return np.tanh(y/.8)*.8 if np.abs(y).max()>.7 else y
def U(k,gn,f,note='',hi=3400): # ίδια ακουστότητα για όλους, άρα το gn λέει την αλήθεια
    global used
    for i,q in enumerate(f if isinstance(f,list) else [f]):
        used=set(); x=fade(trim(desk(q(),hi),-52),.002,.05); PK.setdefault('meno',[]).append((k,i,x,0)); e=SRC.setdefault(k,dict(pack='meno',category='interface',gain=gn,loop=False,note=note,variations=0,sources=set())); e['variations']+=1; e['sources']|=used
U('uMv',.11,[lambda r=r: mix((ksy(r),.5,0),(grab(pan_(1),.07),.5,0)) for r in(.52,.56,.49)],'διαλέγεις μέσα στον ντορβά')
U('uOk',.21,[lambda r=r,f=f: mix((ksy(r),.7,0),(thud(f,.022),.8,.001),(grab(derC(),.06),.25,.004)) for r,f in((.44,168),(.46,172),(.42,163))],'πάτημα: δάχτυλο σε ξύλο')
U('uNo',.18,[lambda r=r: mix((ksy(r),.5,0),(thud(128,.026),.9,.001),(grab(pan_(2),.09),.25,.01)) for r in(.36,.38)],'πίσω, κλείσιμο')
U('uEr',.26,lambda: mix((thud(104,.03),1,0),(thud(98,.03),.7,.095)),'δεν γίνεται')
U('uOp',.34,lambda: grab(derO(),.42,.01),'ο ντορβάς ανοίγει')
U('uCl',.32,lambda: mix((grab(derC(),.34,.01),1,0),(thud(120,.03),.5,.06)),'ο ντορβάς κλείνει')
U('uGt',.26,[lambda i=i,f=f: mix((grab(pan_(i),.16),.8,0),(thud(f,.028),.9,.05),(grab(derC(.9),.1),.4,.05)) for i,f in((1,150),(2,142),(3,156))],'μαζεύεις κάτι: χούφτα και δέρμα')
U('uRs',.44,lambda: mix((grab(pan_(1),.2),.35,0),(grab(derC(.85),.14),.25,.05),(skin(2,.80),.9,.08),(xordi(38,.55),.55,.10)),'σπουδαίο εύρημα που δεν είναι πράγμα από μέταλλο: το ίδιο άγγιγμα, ένα δέρμα από κάτω και μία χαμηλή χορδή')
# χρυσάφι, ασήμι, σίδερο: ό,τι αποκτάς ή φοράς ακούγεται σαν αυτό που είναι. Αληθινές εγγραφές, λίγο πιο αργές για να βαρύνουν, στον ίδιο χώρο με τα υπόλοιπα
def koin(i,r=.74): x=flt(peaks(m('OBJCoin_CoinsUI_LOOP_01',r),12,.16,.10)[i],900,'high')[int(.044*SR):]; return nrm(fade(_k(x,.050),.002,.03))
pes=lambda r=.72: nrm(flt(trim(m('OBJCoin_CoinDrop_OS_01',r)),700,'high'))
mtl=lambda n,r,a=500,T=.30: nrm(fade(flt(trim(m(n,r)),a,'high')[:int(T*SR)],.001,T*.6)); als=lambda a,T,r=.9: fade(nrm(flt(cut(m('CHAINMvmt_ChainsCreepy_OS_01',r),a,a+T),1100,'high')),.015,T*.6)
U('uCo',.34,[lambda q=q: mix((nrm(_k(pes(.70+.03*q[0]),.09)),.60,0),(koin(q[0]),.75,.045),(koin(q[1],.70),.70,.115),(koin(q[2],.78),.55,.175),(koin(q[3],.72),.42,.265),(grab(derC(.9),.14),.35,.20),(thud(150,.03),.26,.01)) for q in((0,4,8,10),(1,5,9,3),(2,6,11,7))],'γρόσια: χούφτα νομίσματα που πέφτουν το ένα πάνω στο άλλο, σε πουγκί',7800)
U('uIt',.30,[lambda n=n,r=r,i=i: mix((mtl(n,r,700),.70,0),(koin(i,.66),.55,.05),(als(2.6+.3*i,.22),.28,.03),(grab(derC(.9),.1),.35,.09)) for n,r,i in(('METLImpt_MetalObjDrop_OS_02',.92,1),('METLImpt_MetalObjDrop_OS_03',1.15,5),('METLImpt_MetalHitSurface_OS_04',1.22,8))],'παίρνεις αντικείμενο: μικρό πολύτιμο μέταλλο μέσα στη χούφτα',7000)
U('uRr',.46,lambda: mix((mtl('METLImpt_MetalObjDrop_OS_03',1.0,600),.55,0),(als(3.0,.55),.42,.04),(koin(0,.64),.60,.10),(koin(4,.68),.50,.20),(koin(8,.62),.40,.33),(steel(1318,.20),.035,.02),(skin(2,.80),.55,.10),(xordi(38,.55),.45,.12)),'κειμήλιο ή σπάνιο: χρυσαφικό με αλυσίδα, και από κάτω δέρμα και χαμηλή χορδή',7000)
U('uEq',.42,[lambda q=q: mix((grab(nrm(trim(m(f'CLOTHMvmt_MovementWithGear_OS_0{q[0]}'))),.22,.01),.38,0),(grab(nrm(flt(trim(m('MECHLock_DoorUnlockKey_OS_02',1.15)),500,'high')),.05,.002),.90,.010),(mtl('METLImpt_MetalHitSurface_OS_04',q[1],420,.34),.80,.060),(mtl('METLImpt_MetalHitSurface_OS_02',q[1]*.9,500),.42,.150),(steel(1760*q[1],.07),.045,.062),(als(3.4,.20),.14,.17),(thud(118,.035),.75,.060)) for q in((2,1.0),(3,.94),(1,1.06))],'φοράς αρματωσιά: λουρί, κλικ από πόρπη, πλάκα που κάθεται στη θέση της',7800)
U('uCh',.46,lambda: mix((nrm(flt(trim(h('house/creaky-door-3',.80)),[130,1700],'band')),.30,.03),(nrm(flt(trim(m('OBJLug_CaseOpen_OS_01',.72)),1900)),.7,0),(nrm(flt(trim(m('DOORWood_FrontDoorClose_OS_01',.8)),900)),.5,.45)),'σεντούκι: καπάκι και ξύλο')
U('uHe',.32,lambda: mix((ksy(.66),.35,0),(thud(190,.030),.8,.13),(thud(172,.032),.8,.30),(thud(150,.036),.7,.47),(grab(pan_(3),.3),.30,.5)),'γιατρικό: πώμα, τρεις γουλιές')
U('uSv',.34,lambda: mix((sel(0),.6,0),(thud(118,.04),.8,.34),(grab(derC(.8),.14),.35,.33)),'σώσιμο: η σελίδα γυρίζει, το τεφτέρι κλείνει')
def anapoda(): # ανέβασμα επιπέδου: κουδούνι μέσα σε σκοτεινό χώρο, γυρισμένο ανάποδα. Φουσκώνει, φτάνει στο δέρμα και σβήνει
    b=nrm(trim(v(VI+'Hand Bells, Nepalese/HB_1.wav',.86)))[:int(2.2*SR)]; c=nrm(trim(v(VI+'Hand Chimes/sus_D4_r01_main.wav',1.)))[:int(2.2*SR)]; x=mix((b,.7,0),(c,.8,0)); n=int(2.6*SR); ir=flt(rng.normal(size=n)*np.exp(-np.arange(n)/SR/.62),[160,2300],'band'); ir/=np.sqrt((ir**2).sum()); w=nrm(mix((nrm(x),.55,0),(nrm(fftconvolve(x,ir)),1.,0))); w=flt(w,3200)
    T=1.25; rv=nrm(w[:int(T*SR)][::-1])*np.linspace(0,1,int(T*SR))**1.7; tl=w[:int(2.0*SR)]*np.exp(-np.arange(int(2.0*SR))/SR/.55)
    return mix((rv,.85,0),(nrm(tl),.28,T),(skin(3,.70),.8,T-.01),(xordi(38,.9),.30,T),(iso(2.4),.28,.5))
U('uLv',.62,anapoda,'ανέβασμα επιπέδου: το μόνο κουδούνισμα του παιχνιδιού, ανάποδο, με αντήχηση')
U('uLe',.40,lambda: mix((sel(1),.4,0),(skin(2,.76),.9,.14),(xordi(38,.6),.4,.15)),'μαθαίνεις κάτι από δάσκαλο')
U('uQa',.38,lambda: mix((sel(1),.55,0),(skin(2,.78),.9,.20)),'νέα αποστολή: σελίδα και ένα δέρμα')
U('uQd',.44,lambda: mix((sel(2),.5,0),(skin(2,.78),.8,.16),(skin(2,.70),.9,.55),(xordi(38,.8),.5,.56)),'τέλος αποστολής')
U('uPg',.28,[(lambda i=i: sel(i)) for i in(0,2)],'σελίδα')
U('uBd',.34,lambda: mix((thud(82,.09),1,0),(nrm(flt(air(.5,200,900),800)),.30,.02)),'πάθηση')
U('uBl',.55,lambda: mix((skin(3,.56),1,0),(nrm(flt(OG.big(.5,.9),260))[:int(1.6*SR)],.7,.004),(iso(2.6,55.0),.40,.12)),'σημαντική στιγμή: βαθύ δέρμα, όχι καμπάνα')

# ---------- πακέτα
def lic():
    C={}; t=open(path('zom','sounds/real/CREDITS.md'),encoding='utf8').read()
    for l in t.split('\n'):
        q=[a.strip() for a in l.strip().strip('|').split(' | ')]
        if len(q)>3 and '`' in q[0]:
            u=re.search(r'\((https?[^)]+)\)',q[1]); n=re.search(r'\[([^\]]+)\]',q[1])
            for a in re.findall(r'`([a-z_]+_\d+)`',q[0]): C['zom',Z+a+'.ogg']=(n.group(1) if n else q[1],q[2],u.group(1) if u else '', 'CC0 1.0' if q[3].startswith('CC0') else q[3])
    N={'animals/owl-hoot':'Owl hoot','animals/owl-hoot-2':'Owl hoot 2','animals/crows-cawing-2':'Crows cawing 2','animals/crows-cawing-3':'Crows cawing 3','animals/rats-squeaking':'Rats squeaking','house/creaky-door-3':'Creaky door 3','house/door-slam-2':'Door slam 2','house/floorboard-creaks':'Floorboard creaks','house/knocking-on-door':'Knocking on door','house/knocking-on-door-2':'Knocking on door 2','monsters/creature-breathing':'Creature breathing','weather-bells/church-bell-toll-4':'Church bell toll 4','werewolves/wolf-howl-3':'Wolf howl 3'}
    t=open(path('hal','CREDITS.md'),encoding='utf8').read().split('\n')
    for f,n in N.items():
        q=next([a.strip() for a in l.strip().strip('|').split(' | ')] for l in t if l.startswith('| '+n+' |')); C['hal',H+f+'.mp3']=(n,q[2],re.search(r'\((http[^)]+(?:\)[^)]*)?)\)',q[4]).group(1),'CC0 1.0' if q[3].startswith('CC0') else q[3])
    for n,(t,a,u) in {'player_hurt':('Hurt Sound Effects','EZduzziteh','https://opengameart.org/content/hurt-sound-effects'),'equip_item':('RPG Sound Pack','artisticdude','https://opengameart.org/content/rpg-sound-pack')}.items(): C['grim',G+n+'.ogg']=(t,a,u,'CC0 1.0')
    return C
if __name__=='__main__':
    C=lic(); J={'_':'Γράφεται από το tools/ixoi.py. Μην το αλλάζεις με το χέρι.','preload':{'maxi':'με το πρώτο άγγιγμα','meno':'με το πρώτο άγγιγμα','nekr':'με την πρώτη είσοδο σε τόπο','prol':'πρόλογος, πελάδα, λιμνοθάλασσα','topo':'με την πρώτη είσοδο σε τόπο'},'packs':{},'sounds':{}}; mp={}; rows={}
    for p,L in PK.items():
        at=0; out=[np.zeros(int(.06*SR))]; at=.06
        for key,i,x,loop in L:
            pad=int(.16*SR)
            if loop: y=np.concatenate([x[-pad:],x,x[:pad]]); mp.setdefault(key,[p,SRC[key]['gain'],1]).append([round(at+pad/SR,4),round(len(x)/SR,4)])
            else: y=np.concatenate([x,np.zeros(int(.09*SR))]); mp.setdefault(key,[p,SRC[key]['gain'],0]).append([round(at,4),round(len(x)/SR,4)])
            out.append(y); at+=len(y)/SR
        z9=np.concatenate(out); f=f'ixos_{p}.mp3'; subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',{'topo':'56k','nekr':'64k','prol':'72k','maxi':'80k','meno':'80k'}[p],f],input=(z9*32767).clip(-32767,32767).astype('<i2').tobytes(),check=True); J['packs'][p]={'file':f,'seconds':round(len(z9)/SR,1),'bytes':os.path.getsize(f)}; print(p,J['packs'][p])
    for k,e in SRC.items():
        J['sounds'][k]={**{a:b for a,b in e.items() if a!='sources'},'segments':mp[k][3:],'sources':[r+':'+p for r,p in sorted(e['sources'])]}
        for s in e['sources']: rows.setdefault(s,[]).append(k)
    json.dump(J,open('AUDIO_MANIFEST.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
    open('ixos_map.js','w',encoding='utf8').write('// Γράφεται από το tools/ixoi.py: [πακέτο, ένταση, βρόχος, [αρχή, διάρκεια]…]\nconst IXM = '+json.dumps(mp,ensure_ascii=False,separators=(',',':'))+';\n')
    T=[]; bad=[]
    for (r,p),ks in sorted(rows.items()):
        if r=='vcsl': a=('Versilian Community Sample Library','Versilian Studios και συνεργάτες','https://github.com/sgossner/VCSL','CC0 1.0')
        elif r=='meta': a=('Oculus Audio Pack 01','Oculus VR, LLC','https://developers.meta.com/vr/downloads/package/oculus-audio-pack-1/','CC BY 4.0')
        else: a=C.get((r,p)) or ('?','?','?','?')
        if not(a[3].startswith('CC0') or a[3]=='CC BY 4.0'): bad.append((r,p,a))
        T.append(f"| `{p.split('/')[-1]}` | `ixos_{SRC[ks[0]]['pack']}.mp3`: {', '.join(sorted(set(ks)))} | {a[0]}, {a[1]} | [{REPO[r]}](https://github.com/{REPO[r]}), [αρχική]({a[2].replace(' ','%20')}) | {a[3]} | {'ναι, δες πάνω' if 'BY' in a[3] else 'όχι'} |")
    assert not bad,bad
    open('/tmp/credits_rows.md','w',encoding='utf8').write('\n'.join(T)); print(len(T),'πηγές',len(mp),'ήχοι')
