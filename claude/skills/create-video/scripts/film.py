# film.py <作業フォルダ> : plan.py, scenes/, timing.json -> docs/*.json（Motionのデータベースに入れる形）
# film.py <作業フォルダ> --sent : docs/を入れ終えたと記録する。次からは、そこから変わった文書だけを表示する
import common,json,os,re,shutil,subprocess,sys,time
if '--sent' in sys.argv: shutil.rmtree('sent',ignore_errors=True); shutil.copytree('docs','sent'); print('記録した'); sys.exit()
from plan import TITLE,LOOK,CHAPTERS,SCENES,SOUNDS
from keys import k,th,IS
T={s['id']:s for s in json.load(open('timing.json'))}
ch=dict(CHAPTERS); assert [s[0] for s in SCENES]==list(T)[:-1],f'plan.pyとscript.pyの場面が違う: {[s[0] for s in SCENES]} / {list(T)[:-1]}'
for s in SCENES: assert s[1] in ch,f'{s[0]}の章{s[1]}がCHAPTERSにない'; assert re.fullmatch(r'[a-z][a-z0-9-]{0,31}',s[0]),s[0]
end=('end',SCENES[-1][1],'題名','題名。棚の上の板を、ランプが照らしている。',[th('row','Tiles on the shelf'),th('lamp','Reading lamp','accent',to=k(.5,2.6,IS,440,1380))])
P=[*SCENES,end]; read=lambda f:open('scenes/'+f).read(); J=lambda x:json.dumps(x,ensure_ascii=False)
for s in P: assert os.path.isfile(f'scenes/scene-{s[0]}.js'),f'scenes/scene-{s[0]}.js がない'
M={'base.css':read('base.css'),'shared-1-kit.js':read('shared-1-kit.js'),'shared-2-board.js':read('shared-2-board.js')}
for f in sorted(os.listdir('scenes')):
    if re.fullmatch(r'shared-[3-9].*\.js',f): M[f]=read(f)                      # 題材ごとの部品
colors=dict(re.findall(r'--([a-z]+):(#[0-9A-Fa-f]{6})',M['base.css']))
M['shared.js']='window.W ||= {};\nW.beat = 60 / 120;\nW.plan = { v: 1,\n  palette: '+J(list(colors))+',\n  scenes: [\n'+',\n'.join('    { id: %s, set: %s, note: %s, cam: { zoom: 1 }, things: [\n%s ] }'%(J(i),J(c),J(d),',\n'.join('      '+J(t) for t in ts)) for i,c,n,d,ts in P)+' ] };\n'
M['scenes.json']=J(dict(v=1,stage='final',prompt='2',lang='ja',look=LOOK,palettes=[[colors[c].upper() for c in ('ground','main','second','accent')]],theirs=0,brand='none',width=1920,height=1080,fps=60,background=colors['ground'],
 scenes=[dict(id=i,name=n,dur=T[i]['dur'],**(dict(enter=dict(kind='fade')) if x else {}),desc=d) for x,(i,c,n,d,ts) in enumerate(P)]))
# 音楽：章が変わるところで弾き方を変える。最後の章は締めの弾き方
groups=[]
for i,c,*_ in SCENES:
    if groups and groups[-1][0]==c: groups[-1][1].append(i)
    else: groups.append((c,[i]))
mid=['file','pack','sum','write']; parts=[['ask' if x==0 else 'end' if x==len(groups)-1 else mid[(x-1)%4],ids] for x,(c,ids) in enumerate(groups)]
score=read('score.js')
for name,v in (('PARTS',parts),('SOUNDS',[list(s) for s in SOUNDS])):
    a=f'const {name} = [];'; assert score.count(a)==1,f'score.jsに「{a}」がない'; score=score.replace(a,f'const {name} = {J(v)};')
M['score.js']=score
for s in P: M[f'scene-{s[0]}.js']=read(f'scene-{s[0]}.js').replace('{{TITLE}}',TITLE)
if shutil.which('node'):
    for f,t in M.items():
        if f.endswith('.js'):
            r=subprocess.run(['node','--check','-'],input=t,capture_output=True,text=True); assert r.returncode==0,f'{f}\n{r.stderr}'
for s in P:   # 計画にあるものと、場面が描くものの名前が合っているか
    for t in s[4]: assert re.search(rf"\b{re.escape(t['id'])}\s*:|'{re.escape(t['id'])}'\s*:",M[f'scene-{s[0]}.js']),f"scene-{s[0]}.jsに{t['id']}の描き方がない"
old={f:open('sent/'+f).read() for f in os.listdir('sent')} if os.path.isdir('sent') else {}
shutil.rmtree('docs',ignore_errors=True); os.makedirs('docs'); out={'film__meta.json':dict(v=1,title=TITLE,updatedAt=json.loads(old['film__meta.json'])['updatedAt'] if old else time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime())),'film__script.json':dict(code='window.CUT = kit.scenes();')}
for f,t in M.items(): out[f'modules__{f}.json']=dict(kind={'css':'css','js':'js','json':'json'}[f.rsplit('.',1)[1]],text=t)
changed=[]
for f,d in out.items():
    s=J(d); changed+=[f] if old.get(f)!=s else []; open('docs/'+f,'w').write(s)
for f in set(old)-set(out): print('使わなくなった文書（db_writeのdeleteで消す）:',f[:-5].replace('__','/',1))
total=sum(os.path.getsize('docs/'+f) for f in out); print(f"{sum(s['dur'] for s in T.values())}秒、{len(P)}場面、{len(out)}文書、{total//1024}KB")
print('まだ入れていない文書:'); print('\n'.join('  '+f[:-5].replace('__','/',1)+'  <- docs/'+f for f in changed))
