# check.py <作業フォルダ> [MP4。省略するとhq.mp4] : 字幕ごとの静止画 check/sheet*.jpg、声と音楽の差、音量
import os,sys; f=os.path.abspath(sys.argv[2]) if len(sys.argv)>2 else 'hq.mp4'
import common,json,subprocess,re,shutil,numpy as np
from concurrent.futures import ThreadPoolExecutor
from imageio_ffmpeg import get_ffmpeg_exe
from PIL import Image
F=get_ffmpeg_exe(); srt=json.load(open('srt.json')); L=json.load(open('lines.json')); end=json.load(open('timing.json'))[-1]
shutil.rmtree('check',ignore_errors=True); os.makedirs('check/one'); T=[round(a+(b-a)*.82,2) for a,b,_ in srt]+[end['at']+end['dur']/2]
def one(x): i,t=x; subprocess.run([F,'-v','error','-ss',str(t),'-i',f,'-frames:v','1','-vf','scale=640:-1','-y',f'check/one/{i:03d}.png'],check=True)
list(ThreadPoolExecutor(5).map(one,enumerate(T)))
for s in range(0,len(T),16):
    n=min(16,len(T)-s); im=Image.new('RGB',(4*644,(n+3)//4*364))
    for j in range(n): im.paste(Image.open(f'check/one/{s+j:03d}.png'),(j%4*644,j//4*364))
    im.save(f'check/sheet{s//16}.jpg',quality=88); print(os.path.abspath(f'check/sheet{s//16}.jpg'))
v,m=(np.fromfile(x,np.float32) for x in ('v.raw','m.raw')); db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
D=sorted((round(float(db(v[(a:=int(l['start']*48000)):(b:=int((l['start']+l['dur'])*48000))])-db(m[a:b])),1),l['id']) for l in L)
print('声と音楽の差（dB） 小さい順',D[:3],' 最大',D[-1])
i=subprocess.run([F,'-hide_banner','-i',f],capture_output=True,text=True).stderr; print(re.findall(r'Duration: [\d:.]+|Stream #.*?(?:fps|Hz)',i))
r=subprocess.run([F,'-hide_banner','-nostats','-i',f,'-vn','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; print([' '.join(x.split()) for x in r.splitlines()[-14:] if any(k in x for k in ('I:','Peak:','LRA:'))])
