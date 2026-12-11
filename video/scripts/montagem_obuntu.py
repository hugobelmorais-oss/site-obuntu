import json,re,sys,os,hashlib,subprocess
from concurrent.futures import ThreadPoolExecutor
import numpy as np
sys.path.insert(0,'.'); from media import M
R='/tmp/claude-0/s/480999221253/scratchpad'
VID="/mnt/user-data/uploads/045c1e6b-c05e-48e4-95c6-56a46d19cdc6/WhatsApp Video 2026-12-10 at 18.28.40.mp4"
VOC=f'{R}/v2/sep/htdemucs/full/vocals.wav'; FULL=f'{R}/v2/au/full.wav'
G=f'{R}/v2/gfx'; PH=f'{R}/v2/ph'; BADGE=f'{R}/g/badge.png'
W=json.load(open(f'{R}/tr/words_fixed.json'))
FPS=30; fr=lambda t:int(round(t*FPS))
GRADE="eq=contrast=1.05:saturation=1.1:gamma=0.98,unsharp=5:5:0.6:5:5:0"
ENC=["-c:v","libx264","-preset","veryfast","-crf","15","-pix_fmt","yuv420p","-r","30","-an"]
BREAK={'mundo','envolve','transparência','autonomia','jurídica','social'}
def phrases(s,e):
    ws=[x for x in W if s<=x[1]<e];ph=[];cur=[]
    for x in ws:
        cur.append(x)
        if re.search(r'[.,;?!]$',x[0]) or x[0] in BREAK: ph.append(cur);cur=[]
    if cur: ph.append(cur)
    return ph
# ---------------- planner
def plan(items):
    t=0
    for it in items:
        it['o0']=t
        it['o1']=t+(it['dur'] if it['k'] in('card','credits') else it['a1']-it['a0'])
        t=it['o1']
    total=t
    for it in items:
        if it['k']=='talk': it['vs']=it['o0']+(it['v0']-it['a0']); it['ve']=it['o0']+(it['v1']-it['a0'])
    for i,it in enumerate(items):
        if it['k']=='talk': continue
        it['vs']=0 if i==0 else items[i-1]['ve']
        nxt=items[i+1] if i+1<len(items) else None
        it['ve']=nxt['vs'] if (nxt and nxt['k']=='talk') else it['o1']
    def o(src):
        for it in items:
            if it['k'] in('narr','talk') and it['a0']-1e-6<=src<=it['a1']+1e-6: return src-it['a0']+it['o0']
    V=[]
    for it in items:
        if it['k'] in('card','credits'): V.append(dict(kind='png',src=it['png'],t0=it['vs'],t1=it['ve']))
        elif it['k']=='narr':
            ph=phrases(it['a0'],it['a1']); assert len(ph)==len(it['imgs']),(len(ph),len(it['imgs']),[' '.join(x[0] for x in p) for p in ph])
            st=[it['vs']]+[o(p[0][1])-0.06 for p in ph[1:]]; en=st[1:]+[it['ve']]
            V+=[dict(kind='media',img=im,t0=a,t1=b,text=' '.join(x[0] for x in p)) for a,b,im,p in zip(st,en,it['imgs'],ph)]
        else:
            N=it.get('N',0); L=it['ve']-it['vs']; P=(L-9*N)/(N+1); t=it['vs']; src=it['v0']
            for k in range(N):
                V.append(dict(kind='src',s0=src,t0=t,t1=t+P)); t+=P; src+=P
                for j in range(3): V.append(dict(kind='media',img=it['photos'][3*k+j],t0=t,t1=t+3)); t+=3; src+=3
            V.append(dict(kind='src',s0=src,t0=t,t1=it['ve']))
    for p in V: p['f0']=fr(p['t0']); p['f1']=fr(p['t1'])
    for a,b in zip(V,V[1:]): assert a['f1']==b['f0']
    return items,V,o,total
# ---------------- video pieces (cached)
os.makedirs('cache',exist_ok=True)
def run(cmd): subprocess.run(["ffmpeg","-v","error","-y",*cmd],check=True)
def piece(p):
    n=p['f1']-p['f0']
    key=json.dumps([p['kind'],p.get('src'),p.get('img'),round(p.get('s0',0),3),n]); out=f"cache/{hashlib.md5(key.encode()).hexdigest()[:16]}.mp4"
    if os.path.exists(out): return out
    tmp=out+'.tmp.mp4'
    if p['kind']=='png':
        run(["-loop","1","-framerate","30","-i",p['src'],"-frames:v",str(n),"-vf","format=yuv420p",*ENC,tmp])
    elif p['kind']=='src':
        run(["-ss",f"{p['s0']:.3f}","-i",VID,"-frames:v",str(n),"-vf",f"fps=30,scale=1080:1920:flags=lanczos,{GRADE},setsar=1",*ENC,tmp])
    else:
        kind,t,(x,y,w,h)=M[p['img']]
        if kind=='still': src=["-loop","1","-framerate","30","-i",f"{PH}/{p['img']}.png"]; pre="[1]"
        else: src=["-ss",f"{t[0]:.3f}","-t",f"{t[1]-t[0]:.3f}","-i",VID]; pre=f"[1]fps=30,crop={w}:{h}:{x}:{y},"
        if (w,h)==(478,850): fc=f"{pre}scale=1080:1920:flags=lanczos,{GRADE},setsar=1,tpad=stop_mode=clone:stop=-1[v]"
        else:
            s=min(1080/w,1920/h,2.6); W2=int(w*s)//2*2; H2=int(h*s)//2*2
            fc=f"{pre}scale={W2}:{H2}:flags=lanczos,{GRADE},tpad=stop_mode=clone:stop=-1[ph];[0][ph]overlay=(W-w)/2:(H-h)/2-60,setsar=1[v]"
        run(["-loop","1","-framerate","30","-i",f"{G}/bg.png",*src,"-filter_complex",fc,"-map","[v]","-frames:v",str(n),*ENC,tmp])
    os.replace(tmp,out); return out
# ---------------- audio
SR=48000
BASE="highpass=f=90,{dn},equalizer=f=230:t=q:w=1.2:g=-2.5,equalizer=f=3200:t=q:w=1:g=2,equalizer=f=7000:t=q:w=1.5:g=-2,acompressor=threshold=-22dB:ratio=3:attack=12:release=180:makeup=2{post}"
DN={'hugo':"afftdn=nr=26:nf=-40:tn=1",'luiz':"afftdn=nr=14:nf=-45:tn=1",'narr':"afftdn=nr=8:nf=-50"}
POST={'hugo':",agate=threshold=0.03:ratio=5:range=0.04:attack=3:release=180:knee=4",'luiz':",agate=threshold=0.02:ratio=3:range=0.1:attack=3:release=150:knee=4",'narr':""}
MUSIC=[(232.76,235.427),(237.103,240.777),(241.773,246.32)]
def pcm(args):
    return np.frombuffer(subprocess.run(["ffmpeg","-v","error",*args,"-ar",str(SR),"-ac","2","-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
def loud(x,target):
    x=np.ascontiguousarray(x,dtype=np.float32); x.tofile('ln.f32')
    j=subprocess.run(["ffmpeg","-hide_banner","-f","f32le","-ar",str(SR),"-ac","2","-i","ln.f32","-af",f"loudnorm=I={target}:TP=-2:print_format=json","-f","null","-"],capture_output=True,text=True).stderr
    m=json.loads(j[j.rindex('{'):j.rindex('}')+1]); return x*10**((target-float(m['input_i']))/20)
def audio(items,total,name):
    mix=np.zeros((int(total*SR)+SR,2),np.float32)
    def proc(it):
        d=it['a1']-it['a0'];kd=it.get('voice','narr')
        x=pcm(["-ss",f"{it['a0']:.3f}","-t",f"{d:.3f}","-i",VOC,"-af",BASE.format(dn=DN[kd],post=POST[kd])+f",afade=t=in:d=0.02,afade=t=out:st={d-0.04:.3f}:d=0.04"])
        return it,x
    sp=[it for it in items if it['k'] in('narr','talk')]
    with ThreadPoolExecutor(4) as ex: res=list(ex.map(proc,sp))
    for it,x in res: o0=int(round(it['o0']*SR)); x=x[:len(mix)-o0]; mix[o0:o0+len(x)]+=x
    mix=loud(mix[:int(total*SR)],-14)
    cr=[it for it in items if it['k']=='credits' and it.get('music')]
    if cr:
        it=cr[0]; xf=int(0.025*SR); bed=None
        for a,b in MUSIC:
            x=pcm(["-ss",f"{a:.3f}","-t",f"{b-a:.3f}","-i",FULL])
            if bed is None: bed=x
            else:
                r=np.linspace(0,1,xf)[:,None]; bed=np.concatenate([bed[:-xf],bed[-xf:]*(1-r)+x[:xf]*r,x[xf:]])
        L=int((it['o1']-it['o0'])*SR); bed=bed[:L]
        bed=loud(bed,-16)
        fi=int(0.03*SR); fo=int(1.6*SR); bed[:fi]*=np.linspace(0,1,fi)[:,None]; bed[-fo:]*=np.linspace(1,0,fo)[:,None]
        o0=int(round(it['o0']*SR)); bed=bed[:len(mix)-o0]; mix[o0:o0+len(bed)]+=bed
    mix.astype(np.float32).tofile(f'{name}_a.f32')
    run(["-f","f32le","-ar",str(SR),"-ac","2","-i",f'{name}_a.f32',f'{name}_audio.wav'])
# ---------------- captions
def captions(items,V,o,name):
    talking=[(p['t0'],p['t1']) for p in V if p['kind']=='src']
    sp=[it for it in items if it['k'] in('narr','talk')]
    def seg(s):
        for it in sp:
            if it['a0']-1e-6<=s<=it['a1']+1e-6: return it
    cues=[];cur=[]
    for x in W:
        t,s,e=x; g=seg(s)
        if not g or e>g['a1']+0.05: continue
        if cur and (seg(cur[0][1]) is not g or len(' '.join(c[0] for c in cur+[x]))>30 or s-cur[-1][2]>0.6 or e-cur[0][1]>2.6): cues.append(cur);cur=[]
        cur.append(x)
        if re.search(r'[.,;?!]$',t): cues.append(cur);cur=[]
    if cur: cues.append(cur)
    def free(a,b):
        out=[(a,b)]
        for t0,t1 in talking:
            nx=[]
            for u,v in out:
                if v<=t0 or u>=t1: nx.append((u,v))
                else:
                    if u<t0: nx.append((u,t0))
                    if v>t1: nx.append((t1,v))
            out=nx
        return [(u,v) for u,v in out if v-u>=0.25]
    ev=[]
    for i,c in enumerate(cues):
        g=seg(c[0][1]); s=c[0][1]-g['a0']+g['o0']; e=min(c[-1][2],g['a1'])-g['a0']+g['o0']+0.12
        if i+1<len(cues):
            h=seg(cues[i+1][0][1]); e=min(e,cues[i+1][0][1]-h['a0']+h['o0']-0.02)
        for u,v in free(s,e): ev.append((u,v,' '.join(x[0] for x in c)))
    ts=lambda t:f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
    hdr="[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 0\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: Sub,Inter Medium,56,&H00FFFFFF,&H00FFFFFF,&H00000000,&H90000000,0,0,0,0,100,100,0,0,1,0.6,2.2,5,140,140,0,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n"
    open(f'{name}.ass','w').write(hdr+''.join(f"Dialogue: 0,{ts(u)},{ts(v)},Sub,,0,0,0,,{{\\an5\\pos(540,1566)}}{t}\n" for u,v,t in ev))
# ---------------- variants
q=f'{G}/q.png'; tc=f'{G}/t.png'; crd=f'{G}/credits.png'; hook='hook.png'
N1=['a05','a24','a03','b26','a23','a17','a16']
N2=['b20','b05','b17','b10','b13','a25','b19','b24','b33','b32','b21','b29','b25','b11','b31','b30']
CUT=['a12','a10','a09','a11','a20','b27','a07','a08','b02','a13','a14','b28','b22','a04','a22']
END=232.63
def narr1(): return dict(k='narr',a0=6.05,a1=19.25,imgs=N1)
def narr2(a0=199.20,imgs=N2): return dict(k='narr',a0=a0,a1=END,imgs=imgs)
def luiz(): return dict(k='talk',voice='luiz',a0=158.0,a1=199.10,v0=159.0,v1=198.45,N=0)
def credits(d=7.0): return dict(k='credits',png=crd,dur=d,music=True)
VARIANTS={
 'v2_ordem_original':[dict(k='card',png=q,dur=4.0),narr1(),dict(k='talk',voice='hugo',a0=19.25,a1=154.10,v0=19.97,v1=153.35,N=5,photos=CUT),dict(k='card',png=tc,dur=3.0),luiz(),narr2(),credits()],
 'v2b_hugo_dividido':[dict(k='card',png=q,dur=4.0),narr1(),dict(k='talk',voice='hugo',a0=19.25,a1=93.09,v0=19.97,v1=93.03,N=3,photos=CUT[:9]),dict(k='card',png=tc,dur=3.0),luiz(),dict(k='card',png=hook,dur=3.0),dict(k='talk',voice='hugo',a0=93.09,a1=154.10,v0=93.63,v1=153.35,N=2,photos=CUT[9:]),narr2(),credits()],
 'v3_hugo_a_nossa_ideia':[dict(k='card',png=q,dur=4.0),narr1(),dict(k='talk',voice='hugo',a0=44.25,a1=93.09,v0=44.25,v1=93.03,N=2,photos=CUT[:6]),dict(k='card',png=tc,dur=3.0),luiz(),dict(k='card',png=hook,dur=3.0),dict(k='talk',voice='hugo',a0=93.09,a1=154.10,v0=93.63,v1=153.35,N=2,photos=CUT[9:]),narr2(),credits()],
 'reel1_o_que_e':[dict(k='card',png=q,dur=2.5),narr1(),dict(k='talk',voice='hugo',a0=19.25,a1=58.82,v0=19.97,v1=58.82,N=1,photos=['a12','a10','a09']),narr2(215.30,N2[7:]),credits(6.0)],
 'reel2_como_atua':[dict(k='card',png=tc,dur=1.5),luiz(),dict(k='card',png=hook,dur=2.0),dict(k='talk',voice='hugo',a0=93.09,a1=122.85,v0=93.63,v1=122.85,N=1,photos=['a13','a14','b28']),narr2(226.20,N2[13:]),credits(5.5)],
}
if __name__=='__main__':
    names=sys.argv[1:] or list(VARIANTS)
    for nm in names:
        items,V,o,total=plan([dict(x) for x in VARIANTS[nm]])
        print(f"== {nm}: {total:.2f}s, {len(V)} peças")
        if 'plan' in os.environ.get('MODE',''):
            for p in V: print(f"   {p['t0']:7.2f}-{p['t1']:7.2f} {p['kind']:5s} {p.get('img',os.path.basename(str(p.get('src',''))) if p['kind']!='src' else p['s0'])} {p.get('text','')}")
            continue
        audio(items,total,nm); captions(items,V,o,nm)
        with ThreadPoolExecutor(3) as ex: outs=list(ex.map(piece,V))
        open(f'{nm}_list.txt','w').write(''.join(f"file '{x}'\n" for x in outs))
        run(["-f","concat","-safe","0","-i",f'{nm}_list.txt',"-c","copy",f'{nm}_v.mp4'])
        cards='+'.join(f"between(t,{p['t0']:.3f},{p['t1']:.3f})" for p in V if p['kind']=='png')
        run(["-i",f'{nm}_v.mp4',"-loop","1","-framerate","30","-i",BADGE,"-i",f'{nm}_audio.wav',"-filter_complex",f"[0:v][1:v]overlay=0:0:enable='not({cards})':shortest=1,ass={nm}.ass,format=yuv420p[v]","-map","[v]","-map","2:a","-c:v","libx264","-preset","medium","-crf","20","-maxrate","8M","-bufsize","16M","-r","30","-c:a","aac","-b:a","192k","-movflags","+faststart","-shortest",f'{nm}_pre.mp4'])
        S='/home/user/site-obuntu/.claude/skills/ffmpeg-skill/scripts'
        subprocess.run(["python3",f"{S}/loudness.py",f'{nm}_pre.mp4',"-I","-14","--tp","-1.5","-o",f'OBUNTU_{nm}.mp4',"--overwrite","--json-brief"],stdout=open(f'{nm}_loud.log','w'),stderr=subprocess.STDOUT)
        subprocess.run(["python3",f"{S}/check.py",f'OBUNTU_{nm}.mp4',"--platform","instagram","--json-brief"],stdout=open(f'{nm}_check.log','w'),stderr=subprocess.STDOUT)
        print("   ok",nm,flush=True)
