# mix.py <作業フォルダ> <書き出したMP4> : 声、字幕、音楽を合わせて hq.mp4。check.py用に声と音楽を別々にも残す
import os,sys; src=os.path.abspath(sys.argv[2])
import common,subprocess,re,json
from imageio_ffmpeg import get_ffmpeg_exe
F=get_ffmpeg_exe(); T=json.load(open('timing.json')); LEN=T[-1]['at']+T[-1]['dur']
info=subprocess.run([F,'-hide_banner','-i',src],capture_output=True,text=True).stderr; print('\n'.join(re.findall(r'Duration:.*|Stream.*',info)))
h,m,s=re.search(r'Duration: (\d+):(\d+):([\d.]+)',info).groups(); d=int(h)*3600+int(m)*60+float(s)
assert 'Audio:' in info,'音楽が入っていない'; assert abs(d-LEN)<.5,f'書き出しは{d}秒、台本は{LEN}秒。古い書き出しではないか'; assert '1920x1080' in info,'1080pで書き出していない'
g=('[0:v]ass=cap.ass[o];[1:a]loudnorm=I=-17:TP=-2:LRA=7,aresample=48000,aformat=channel_layouts=stereo,asplit=3[v][k][vo];'
 '[0:a]aresample=48000,aformat=channel_layouts=stereo,volume=-9dB[m];[m][k]sidechaincompress=threshold=0.02:ratio=5:attack=40:release=450:makeup=1,asplit[d][mo];'
 '[d][v]amix=inputs=2:duration=first:normalize=0,volume=2.4dB,alimiter=limit=0.84:level=disabled[a]')
subprocess.run([F,'-y','-v','error','-i',src,'-i','voice.wav','-filter_complex',g,'-map','[o]','-map','[a]','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','hq.mp4',
 '-map','[vo]','-ac','1','-ar','48000','-f','f32le','v.raw','-map','[mo]','-ac','1','-ar','48000','-f','f32le','m.raw'],check=True)
print('hq.mp4',round(os.path.getsize('hq.mp4')/1024/1024,1),'MiB')
