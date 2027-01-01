# Κεφαλόβρυσο: πακετάρει τις υφές (Poly Haven, CC0) και το Kefalovryso.glb. Χρήση: kefal.py <φάκελος με τις υφές> <Kefalovryso.glb>
import sys,json,struct,zlib,base64,io,numpy as np
from PIL import Image
S,GLB=sys.argv[1:3]
def im(p,n,m='RGB'): return np.asarray(Image.open(p).convert(m).resize((n,n),Image.LANCZOS)).astype(float)
L=['mud','grav','leaf','peb','rock','moss','bark']
for n in (1024,512):
    for i,k in enumerate(L):
        def src(m):
            a=Image.open(f'{S}/{k}_{m}.jpg'); return a.convert('RGB').resize((n,n),Image.LANCZOS)
        c=np.asarray(src('diff')).astype(float); 
        ao=np.asarray(src('ao')).astype(float)[...,:1]/255; c*=.55+.45*ao
        if k=='rock': # γκρίζος ασβεστόλιθος της Ρούμελης
            l=(c@[.3,.59,.11])[...,None]; c=l*np.array([1.10,1.06,.97])+.22*(c-l); c=(c-c.mean())*1.12+c.mean()*1.20
        if k=='mud': l=(c@[.3,.59,.11])[...,None]; c=l+.82*(c-l)
        nr=np.asarray(src('nor_gl')).astype(float); h=np.asarray(src('disp')).astype(float)[...,:1]; lo,hi=np.percentile(h,[1,99]); h=np.clip((h-lo)/(hi-lo+1e-6),0,1)*255
        o=np.concatenate([c,np.concatenate([nr[...,:2],h],2)],1).clip(0,255).astype('uint8'); Image.fromarray(o).save(f'yl/k{i}_{n}.webp',quality=80 if n>600 else 84,method=6)
b=open(GLB,'rb').read(); nj=struct.unpack('<I',b[12:16])[0]; J=json.loads(b[20:20+nj]); B=b[28+nj:]
def view(v): V=J['bufferViews'][v]; o=V.get('byteOffset',0); return B[o:o+V['byteLength']]
def acc(i):
    a=J['accessors'][i]; w={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]; t={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']]; return np.frombuffer(view(a['bufferView'])[a.get('byteOffset',0):],t,a['count']*w).reshape(-1,w)
out={}
for m in J['meshes']:
    p=m['primitives'][0]; A=p['attributes']; P=acc(A['POSITION']); N=acc(A['NORMAL']); I=acc(p['indices']).ravel(); uv=acc(A['TEXCOORD_0']) if 'TEXCOORD_0' in A else None
    raw=struct.pack('<iii',len(P),len(I),0 if uv is None else 1)+np.round(P*8000).astype('<i2').T.tobytes()+np.round(N*127).astype('i1').T.tobytes()
    if uv is not None: raw+=np.round(np.clip(uv%1.0000001,0,1)*65535).astype('<u2').T.tobytes(); print('uv',uv.min(0),uv.max(0))
    if len(raw)%2: raw+=b'\0'
    raw+=I.astype('<u2').tobytes(); z=zlib.compressobj(9,zlib.DEFLATED,-15); out[m['name']]=base64.b64encode(z.compress(raw)+z.flush()).decode(); print(m['name'],len(P),len(I)//3,len(out[m['name']]))
open('kefal_m.js','w').write('// Η κρήνη στο Κεφαλόβρυσο, από το Kefalovryso.glb (tools/kefal.py)\nconst KFM='+json.dumps(out)+';\n')
for im_ in J['images']:
    a=Image.open(io.BytesIO(view(im_['bufferView']))).convert('RGB'); nm='kn' if 'Normal' in im_['name'] else 'kc'; print(nm,a.size); a.resize((1024,1024),Image.LANCZOS).save(f'yl/{nm}.webp',quality=82,method=6)
