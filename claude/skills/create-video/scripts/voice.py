# voice.py <作業フォルダ> : script.py -> wav/*.wav, timing.json。読みのカナと、場面の長さを表示する
import common,json,urllib.request,urllib.parse,urllib.error,wave,io,os,math,sys
from concurrent.futures import ThreadPoolExecutor
from script import S,SPEAKER,SPEED
B='http://127.0.0.1:50021'; GAP=.35; END=6
ids=[s for s,_,_ in S]; assert len(set(ids))==len(ids) and 'end' not in ids,'場面idが重なっているか、endを使っている'
assert len(S)<=23,f'場面が{len(S)}個。題名の場面を足して24個まで'
def post(path,q,body=None):
    r=urllib.request.Request(B+path+'?'+urllib.parse.urlencode(q),data=(json.dumps(body).encode() if body is not None else b''),headers={'Content-Type':'application/json'},method='POST')
    try: return urllib.request.urlopen(r,timeout=60).read()
    except urllib.error.HTTPError as e: raise SystemExit(f"VOICEVOXが受け付けない文: {q.get('text','')}\n  {e.read().decode()[:300]}\n  @で始めたカナは、/ と 、 で区切った語ごとに ' が1つ要る")
try: urllib.request.urlopen(B+'/version',timeout=5).read()
except OSError: sys.exit('VOICEVOXにつながらない。open -g -a VOICEVOX で起動する')
os.makedirs('wav',exist_ok=True)
def one(x):
    id,cap,say=x; T=say or cap.replace('|',''); kana=T[0]=='@'
    q=json.loads(post('/audio_query',{'text':'あ' if kana else T,'speaker':SPEAKER}))
    if kana: q['accent_phrases']=json.loads(post('/accent_phrases',{'text':T[1:],'speaker':SPEAKER,'is_kana':'true'})); q['kana']=T[1:]
    q.update(prePhonemeLength=.05,postPhonemeLength=.1,outputSamplingRate=48000,outputStereo=False,speedScale=SPEED)
    w=post('/synthesis',{'speaker':SPEAKER},q); open(f'wav/{id}.wav','wb').write(w); wv=wave.open(io.BytesIO(w)); d=wv.getnframes()/wv.getframerate()
    ph=[]; t=.05/SPEED   # 読み上げの中の間が終わる時刻
    for p in q['accent_phrases']:
        for m in p['moras']: t+=((m['consonant_length'] or 0)+m['vowel_length'])/SPEED
        if p.get('pause_mora'): t+=p['pause_mora']['vowel_length']/SPEED; ph.append(round(t,2))
    return id,(d,ph,q['kana'])
R=dict(ThreadPoolExecutor(4).map(one,[(f'{s}-{i+1}',c,y) for s,_,L in S for i,(c,y) in enumerate(L)]))
at=0; out=[]
for s,wait,L in S:
    t=wait; lines=[]
    for i,(c,y) in enumerate(L):
        d,ph,k=R[f'{s}-{i+1}']; lines.append(dict(id=f'{s}-{i+1}',t=round(t,2),dur=round(d,2),cap=c.split('|'),pauses=ph,kana=k)); t+=d+GAP
    dur=math.ceil((t-GAP+.7)/2-.02)*2; out.append(dict(id=s,at=at,dur=dur,lines=lines)); at+=dur   # 2秒（120BPMの1小節）単位
    print(f'\n{s}  {out[-1]["at"]}秒から{dur}秒')
    for l in lines: print(f"  {l['t']:5.2f}-{l['t']+l['dur']:5.2f} 間{l['pauses']} {'|'.join(l['cap'])}\n        {l['kana']}")
out.append(dict(id='end',at=at,dur=END,lines=[])); total=at+END
json.dump(out,open('timing.json','w'),ensure_ascii=False,indent=1)
print(f'\n合計 {total}秒、{len(out)}場面'); assert total<=300,'300秒を超えた。台本を短くする'
