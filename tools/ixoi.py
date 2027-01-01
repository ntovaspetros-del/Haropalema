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
add('prol','lap','environment',.50,[lambda: seam(flt(m('AMBLake_LakeShore_LOOP_01',.9),3200),15,1.5)],'νερό που χτυπά στο ξύλο και στην όχθη',1)
add('prol','vro','environment',.16,[lambda: seam(flt(m('RAINVege_ForestRain_LOOP_01'),[500,7500],'band'),10,1.5)],'ψιχάλα σε καλάμια',1)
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
add('topo','das','environment',.50,[lambda: seam(m('AMBForst_Forest_LOOP_01'),14,1.5)],'δάσος της ημέρας',1)
add('topo','nyx','environment',.50,[lambda: seam(flt(m('AMBForst_Night_LOOP_01'),5200),12,1.5)],'νύχτα στο ύπαιθρο',1)
# ---------- ήχοι μενού: όλα συντεθειμένα εδώ. Ρε χιτζάζ (Ρε Μιb Φα# Σολ Λα Σιb Ντο), κουδουνάκια χεριού, άρπα σε ρόλο σαντουριού, γυαλί
NT={'C':0,'D':2,'E':4,'F#':6,'G#':8,'A#':10}
def note(sm,names,tmpl): # sm σε MIDI, το κοντινότερο δείγμα και λίγη μετατόπιση
    b=min(names,key=lambda q:abs(q[1]-sm)); return v(tmpl%b[0],2**((sm-b[1])/12))
HC=[(f'{n}{o}',12*(o+1)+NT[n]) for n,o in(('C',4),('D',4),('E',4),('F#',4),('G#',4),('C',5),('D',5),('E',5),('F#',5),('G#',5),('A#',5),('C',6))]
HP=[(f'{n}{o}',12*(o+1)+NT[n]) for o in(2,3,4,5) for n in('C','D','E','F#','G#') ]+[('A#2',46),('A#3',58),('A#4',70)]
def dec(x,T): t=np.arange(len(x))/SR; return x*np.exp(-t/T)
chi=lambda sm,T=.5: dec(nrm(trim(note(sm,HC,VI+'Hand Chimes/sus_%s_r01_main.wav')))[:int(5*T*SR)],T)
arp=lambda sm,T=.7,k=2: dec(nrm(trim(note(sm,HP,'Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_%s_v'+str(k)+'_RR1.wav')))[:int(4*T*SR)],T)
gls=lambda sm,T: (lambda x: nrm(x[:int(T*SR)])*np.hanning(int(T*SR))[:len(x[:int(T*SR)])])(v('Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow/glass4_D5_Slow_2_Main.wav',2**((sm-74)/12)))
bll=lambda i,r=1.: nrm(trim(v(VI+f'Hand Bells, Nepalese/HB_{i}.wav',r)))
seq=lambda f,L,st,g=1.: [(f(s),g*(.9**0),i*st) for i,s in enumerate(L)]
D=62; tk=lambda r=1.: nrm(trim(v(VI+'Woodblock/wood_click_pp_rr1.wav',r)))
U=lambda k,gn,f,note='': add('meno',k,'interface',gn,f if isinstance(f,list) else [f],note)
U('uMv',.07,[lambda: mix((tk(1.3),.5,0),(chi(D+24,.05),.5,0)),lambda: mix((tk(1.38),.5,0),(chi(D+24,.05),.45,0))],'πέρασμα πάνω από επιλογή')
U('uOk',.17,lambda: mix((tk(1.),.35,0),(chi(D+12,.22),.8,0),(chi(D+19,.3),.55,.055),(arp(D+12,.25),.3,0)),'επιβεβαίωση')
U('uNo',.15,lambda: mix((tk(.8),.4,0),(chi(D+15-8,.18),.7,0),(chi(D,.24),.6,.07)),'πίσω, ακύρωση')
U('uEr',.16,lambda: mix((tk(.62),.8,0),(chi(D+1,.12),.4,0),(chi(D,.12),.4,.01)),'δεν γίνεται')
U('uOp',.30,lambda: mix((trim(m('OBJBag_KnapsackLeatherOpen_OS_01',1.1)),1,0),(arp(D+12,.3),.14,.05)),'ο ντορβάς ανοίγει')
U('uCl',.28,lambda: trim(m('OBJBag_KnapsackLeatherClose_OS_01',1.05)),'ο ντορβάς κλείνει')
U('uEq',.26,lambda: mix((nrm(trim(g('equip_item',.92))),.55,0),(nrm(trim(m('CLOTHMvmt_MovementWithGear_OS_02'))),.5,.03),(steel(2480,.3),.12,.10),(chi(D+12,.3),.25,.1)),'φοράς κάτι')
U('uGt',.24,[lambda: mix((nrm(trim(m('CLOTHMvmt_ClothingMovement_OS_02'))),.35,0),(chi(D+12,.2),.7,.02),(chi(D+16,.3),.6,.09)),lambda: mix((nrm(trim(m('CLOTHMvmt_ClothingMovement_OS_01'))),.35,0),(chi(D+12,.2),.7,.02),(chi(D+19,.3),.55,.09))],'μαζεύεις κάτι')
U('uRr',.36,lambda: mix(*seq(lambda s:arp(s,.9,3),[D,D+4,D+7,D+12],.085,.6),(chi(D+16,1.1),.7,.34),(chi(D+19,1.2),.55,.43),(gls(D+12,2.2),.25,.25),(bll(2),.12,.34)),'σπάνιο εύρημα')
U('uCh',.42,lambda: mix((nrm(flt(trim(h('house/creaky-door-3',.95)),160,'high')),.30,.05),(nrm(trim(m('OBJLug_CaseOpen_OS_01',.8))),.7,0),(nrm(trim(m('DOORWood_FrontDoorClose_OS_01',.9))),.35,.5),(arp(D+12,.6),.22,.55),(arp(D+19,.6),.18,.66)),'σεντούκι')
U('uHe',.28,lambda: mix(*[(arp(s,.6),.30+.05*i,i*.06) for i,s in enumerate((D,D+5,D+7,D+12,D+17))],(gls(D+12,1.6),.45,.1),(chi(D+24,.6),.25,.36)),'γιατρειά')
U('uSv',.34,lambda: mix((bll(1),.5,0),(arp(D-12,1.2),.5,.02),(arp(D,1.2),.4,.22),(chi(D+12,1.3),.45,.44),(gls(D+12,2.4),.2,.3)),'εικονοστάσι, σώσιμο')
U('uLv',.44,lambda: mix(*[(arp(s,1.,3),.55,i*.095) for i,s in enumerate((D,D+1,D+4,D+7,D+12))],*[(chi(s,1.1),.5,.42+i*.02) for i,s in enumerate((D+12,D+16,D+19))],(bll(3),.16,.42),(nrm(trim(v(VC+'Bass Drum 1/BDrumNew_hit_v3_rr1_Sum.wav'))),.4,.42)),'επίπεδο')
U('uQa',.34,lambda: mix((nrm(trim(v(VC+'Frame Drum/HDrumL_Hit_v2_rr1_Sum.wav',.9))),.55,0),(arp(D-12,1.2),.5,.02),(chi(D+7,.9),.4,.16),(chi(D+12,1.1),.5,.34)),'νέα αποστολή')
U('uQd',.44,lambda: mix((nrm(trim(v(VC+'Frame Drum/HDrumL_Hit_v3_rr1_Sum.wav',.85))),.6,0),*[(arp(s,1.1,3),.5,o) for s,o in((D-12,0),(D,.0),(D+5,.16),(D+4,.32),(D+7,.48),(D+12,.72))],(chi(D+12,1.3),.45,.72),(chi(D+19,1.4),.35,.76),(bll(1),.18,.72)),'τέλος αποστολής')
U('uPg',.34,[(lambda i=i: peaks(m('PAPRHndl_BookPageTurns_OS_01'),3,.5,.2)[i]) for i in(0,2)],'σελίδα')
U('uCo',.24,lambda: mix((nrm(trim(m('OBJCoin_CoinDrop_OS_01',.9))),1,0),(nrm(cut(m('OBJCoin_CoinsUI_LOOP_01',.86),.4,.75)),.5,.08)),'γρόσια')
U('uBd',.30,lambda: mix((gls(D+1,1.2),.5,0),(gls(D+1.6,1.2),.5,.03),(chi(D-5,.5),.3,0)),'πάθηση')
U('uBl',.50,lambda: mix((bll(1,.5),.8,0),(bll(2,.52),.4,.01),(nrm(h('weather-bells/church-bell-toll-4',.8)[:int(3.5*SR)]),.30,0)),'σημαντική στιγμή. Παίρνει τη θέση της παλιάς συνθετικής καμπάνας')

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
