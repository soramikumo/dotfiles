# page.py <作業フォルダ> : 声つきの再生ページ page/（index.html、film.mp4、poster.jpg）。film.mp4は32MiBに収める
import common,json,os,shutil,subprocess,html
from imageio_ffmpeg import get_ffmpeg_exe
from plan import TITLE,ABOUT,CHAPTERS,SCENES,NOTES
from script import CREDIT
F=get_ffmpeg_exe(); T=json.load(open('timing.json')); LEN=T[-1]['at']+T[-1]['dur']; MIB=1024*1024; os.makedirs('page',exist_ok=True)
if os.path.getsize('hq.mp4')<=30*MIB: shutil.copy('hq.mp4','page/film.mp4')
else:
    kbps=int(29*MIB*8/LEN/1000-112); run=lambda *a:subprocess.run([F,'-y','-v','error','-i','hq.mp4','-c:v','libx264','-preset','medium','-b:v',f'{kbps}k','-maxrate',f'{kbps*5//2}k','-bufsize',f'{kbps*5}k','-passlogfile','pass',*a],check=True)
    run('-pass','1','-an','-f','null','/dev/null'); run('-pass','2','-pix_fmt','yuv420p','-c:a','aac','-b:a','112k','-movflags','+faststart','page/film.mp4')   # -presetは2回とも同じにする
size=os.path.getsize('page/film.mp4'); assert size<32*MIB,f'{size}バイト。32MiBを超えた'
subprocess.run([F,'-y','-v','error','-ss',str(LEN-3),'-i','page/film.mp4','-frames:v','1','-vf','scale=1280:-1','-q:v','4','page/poster.jpg'],check=True)
ch=dict(CHAPTERS); rows=[]; prev=None
for t,(i,c,n,*_) in zip(T,SCENES): rows.append([t['at'],n,''.join(''.join(l['cap']) for l in t['lines']),ch[c] if c!=prev else '']); prev=c
s=open(common.KIT+'/page.html').read()
for a,b in {'{{TITLE}}':html.escape(TITLE),'{{ABOUT}}':html.escape(ABOUT),'{{CREDIT}}':html.escape(CREDIT),'{{NOTES}}':'<section class="notes"><h2>測った条件と出典</h2><ul>'+''.join(f'<li>{html.escape(n)}</li>' for n in NOTES)+'</ul></section>' if NOTES else '','{{ROWS}}':json.dumps(rows,ensure_ascii=False).replace('<','\\u003c'),'{{END}}':str(T[-1]['at'])}.items(): assert a in s,a; s=s.replace(a,b)
open('page/index.html','w').write(s); print('page/film.mp4',round(size/MIB,1),'MiB、場面',len(rows))
