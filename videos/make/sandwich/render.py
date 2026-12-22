"""Draw film.html at 12 pictures a second and join it with mix.wav. Usage: python3 render.py OUT.mp4"""
import sys,base64,json,subprocess,os
from playwright.sync_api import sync_playwright as P
here=os.path.dirname(os.path.abspath(__file__));out=sys.argv[1];tmp=out[:-4]+'.tmp.mp4'
D=json.loads(open(here+'/timeline.js').read()[9:-1])['dur'];N=round(D*12)
ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','12','-i','-','-i',here+'/mix.wav','-r','24','-c:v','libx264','-crf','24','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','112k','-movflags','+faststart','-shortest',tmp],stdin=subprocess.PIPE)
with P() as p:
    g=p.chromium.launch().new_page();g.goto('file://'+here+'/film.html');g.wait_for_function('window.ready')
    for i in range(N):ff.stdin.write(base64.b64decode(g.evaluate('t=>{draw(t);return cv.toDataURL("image/jpeg",.92)}',i/12+1e-4)[23:]))
ff.stdin.close()
if ff.wait()==0:os.rename(tmp,out);print('done',N)
