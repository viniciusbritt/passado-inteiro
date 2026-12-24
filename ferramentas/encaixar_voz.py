"""Encaixa uma narração pronta (AI33) no roteiro: tempo de cada palavra e pausas enxutas.
Uso: encaixar_voz.py roteiros/x.json narracao.mp3 nome [acelera]"""
import json,sys,re,os,subprocess,difflib,numpy as np
R=json.load(open(sys.argv[1],encoding='utf8')); arq,nome=sys.argv[2:4]; AC=float(sys.argv[4]) if len(sys.argv)>4 else 1; SR=48000
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',arq,'-af',f'atempo={AC},loudnorm=I=-16:TP=-2','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32)
cw=arq+'.palavras.json'
if os.path.exists(cw): W=json.load(open(cw,encoding='utf8'))
else:
    from faster_whisper import WhisperModel
    sg,_=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=6).transcribe(np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',arq,'-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32),language='pt',word_timestamps=True,beam_size=5)
    W=[(w.start,w.end,w.word.strip()) for s in sg for w in s.words]; json.dump(W,open(cw,'w',encoding='utf8'),ensure_ascii=False)
W=[(a/AC,b/AC,t) for a,b,t in W]; print(' '.join(w[2] for w in W))
# silêncios medidos no próprio áudio
h=int(.01*SR); e=np.array([np.sqrt((x[i:i+h]**2).mean()+1e-12) for i in range(0,len(x)-h,h)]); q=e<10**(-40/20); S=[]; i=0
while i<len(q):
    if q[i]:
        j=i
        while j<len(q) and q[j]: j+=1
        if (j-i)*.01>=.11: S.append((i*.01,j*.01))
        i=j
    else: i+=1
nz=lambda q:re.sub(r'\W','',q.lower()); O=[(k,w) for k,f in enumerate(R['falas']) for w in f['t'].split()]; A=[nz(w) for _,w in O]; B=[nz(w[2]) for w in W]; tp=[None]*len(O)
for bl in difflib.SequenceMatcher(None,A,B,autojunk=False).get_matching_blocks():
    for u in range(bl.size): tp[bl.a+u]=list(W[bl.b+u][:2])
print('sem par:',[O[k][1] for k in range(len(O)) if tp[k] is None])
k=0
while k<len(O):
    if tp[k] is None:
        q2=k
        while q2<len(O) and tp[q2] is None: q2+=1
        a0=tp[k-1][1] if k else 0; a1=tp[q2][0] if q2<len(O) else W[-1][1]; L=[len(A[u])+1 for u in range(k,q2)]; c=0
        for u in range(k,q2): d=a0+(a1-a0)*c/sum(L); c+=L[u-k]; tp[u]=[d,a0+(a1-a0)*c/sum(L)]
        k=q2
    else: k+=1
# cada silêncio pertence ao intervalo entre palavras mais próximo; as palavras encostam nele
alvo={}
for a,b in S:
    m=(a+b)/2
    if a<.05 or m<tp[0][0]+.05 or a>tp[-1][1]-.05: continue
    k=min(range(1,len(O)),key=lambda k:abs((tp[k-1][1]+tp[k][0])/2-m)-(.25 if O[k][0]!=O[k-1][0] else 0))
    if abs((tp[k-1][1]+tp[k][0])/2-m)>.45: continue
    if k in alvo and alvo[k][1]-alvo[k][0]>b-a: continue
    alvo[k]=(a,b)
for k,(a,b) in alvo.items(): tp[k-1][1]=a; tp[k][0]=b
ini=S[0][1] if S and S[0][0]<.05 else 0; fim=next((a for a,b in S if a>tp[-1][0]+.2 and b>len(x)/SR-.4),len(x)/SR); tp[0][0]=max(tp[0][0],ini); tp[-1][1]=min(tp[-1][1],fim)
M=.035; tr=[np.zeros(int(.1*SR),np.float32)]; T=.1; pos=max(0,ini-M); mapa=[(pos,T)]
def poe(a,b):
    global T
    y=x[int(a*SR):int(b*SR)].copy(); n=int(.006*SR); y[:n]*=np.linspace(0,1,n); y[-n:]*=np.linspace(1,0,n); tr.append(y); T+=len(y)/SR
for k in sorted(alvo):
    a,b=alvo[k]; front=O[k][0]!=O[k-1][0]; p=R['falas'][O[k-1][0]].get('pausa',.24) if front else .17
    poe(pos,a+M); g=max(.0,(p if front else min(p,b-a))-2*M); tr.append(np.zeros(int(g*SR),np.float32)); T+=int(g*SR)/SR; pos=b-M; mapa.append((pos,T))
poe(pos,min(fim+.08,len(x)/SR)); g=R['falas'][-1].get('pausa',.5); tr.append(np.zeros(int(g*SR),np.float32)); T+=g
def nv(t):
    a,b=[m for m in mapa if m[0]<=t+1e-6][-1] if t>=mapa[0][0] else mapa[0]; return b+t-a
out=[]
for i,f in enumerate(R['falas']):
    ps=[{'t':O[k][1],'s':round(nv(tp[k][0]),3),'e':round(nv(tp[k][0])+max(.05,tp[k][1]-tp[k][0]),3)} for k in range(len(O)) if O[k][0]==i]; out.append({'id':f['id'],'v':'N','s':ps[0]['s'],'e':ps[-1]['e'],'p':ps})
sem=[R['falas'][O[k][0]]['id'] for k in range(1,len(O)) if O[k][0]!=O[k-1][0] and k not in alvo]; print('trocas de frase sem pausa:',sem)
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-',f'public/audio/{nome}.wav'],input=np.concatenate(tr).tobytes())
json.dump({'dur':round(T,2),'falas':out},open(f'src/{nome}.json','w',encoding='utf8'),ensure_ascii=False)
print('%.1f s'%T); [print(f['s'],f['e'],f['id'],' '.join('%s@%.2f'%(p['t'],p['s']) for p in f['p'])[:230]) for f in out]
