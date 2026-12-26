# captions.py <作業フォルダ> : timing.json, wav/ -> 字幕 cap.ass、声1本 voice.wav、時刻 lines.json と srt.json
import common,json,re,sys,os,wave,numpy as np
from script import CREDIT
T=json.load(open('timing.json')); CUT=json.load(open('cut.json')) if os.path.isfile('cut.json') else {}
ts=lambda t:f'{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}'; marks=lambda t:sum(t.count(c) for c in '、。')
L=[dict(l,start=s['at']+l['t'],scene=s['id']) for s in T for l in s['lines']]; LEN=T[-1]['at']+T[-1]['dur']; ev=[]; srt=[]; ask=[]
for i,l in enumerate(L):
    a,e,ch,p=l['start'],l['start']+l['dur'],l['cap'],l['pauses']; end=min(e+.3,(L[i+1]['start'] if i+1<len(L) else 1e9)-.05)
    g=CUT.get(l['id'])
    if g is None:   # 句読点と読み上げの間が1対1なら、そこから決まる
        g=[]; n=0
        for c in ch[:-1]: n+=marks(c); g.append(n)
        if len(ch)>1 and not (len(p)==marks(''.join(ch))-(ch[-1][-1] in '、。') and all(c[-1] in '、。' for c in ch[:-1])): ask.append(l); continue
    b=[a]+[a+p[k-1] for k in g]+[end]; assert len(b)==len(ch)+1,(l['id'],g,ch)
    for j,t in enumerate(ch): x=t.rstrip('。、'); srt.append((b[j],b[j+1],x)); ev.append(f'Dialogue: 0,{ts(b[j])},{ts(b[j+1])},Cap,,0,0,0,,{x}')
if ask:
    print('字幕を切り替える間を決められない文がある。cut.jsonに {"文のid": [何番目の間で切るか, …]} を足す：')
    for l in ask: print(f"  {l['id']}  {'|'.join(l['cap'])}\n     間は {' / '.join(f'{x+1}番目={t}秒' for x,t in enumerate(l['pauses']))}  読み {l['kana']}")
    sys.exit(1)
ev.append(f"Dialogue: 0,{ts(T[-1]['at']+.9)},{ts(LEN-.4)},Cap,,0,0,0,,{{\\fad(200,300)}}{CREDIT}")
open('cap.ass','w').write(open(common.KIT+'/captions.ass').read()+'[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n'+'\n'.join(ev)+'\n')
SR=48000; v=np.zeros(LEN*SR,np.float32); last=0
for l in L:
    w=wave.open(f"wav/{l['id']}.wav"); assert (w.getframerate(),w.getnchannels())==(SR,1); d=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
    p=round(l['start']*SR); assert p>=last and p+len(d)<=len(v),f"{l['id']}の声が重なるか、はみ出す"; v[p:p+len(d)]=d; last=p+len(d)
with wave.open('voice.wav','wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(v,-1,1)*32767).astype(np.int16).tobytes())
json.dump([dict(id=l['id'],start=round(l['start'],2),dur=l['dur']) for l in L],open('lines.json','w')); json.dump(srt,open('srt.json','w'),ensure_ascii=False)
print(f'{len(L)}文、字幕{len(srt)}枚、{LEN}秒')
for a,b,t in srt:
    if b-a<1.2: print(f'短い（{b-a:.1f}秒）:',t)
    if len(t)>28: print(f'長い（{len(t)}字）:',t)
