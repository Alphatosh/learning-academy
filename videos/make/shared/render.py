"""Draw film.html at 12 pictures a second and join it with mix.wav.
Usage, from the film's folder: python3 ../shared/render.py ../../<id>/film.mp4
Look first at a few moments: python3 ../shared/render.py sheet.jpg 1.5 12 30"""
import sys,base64,json,subprocess,os
from playwright.sync_api import sync_playwright as P
here=os.getcwd();out=sys.argv[1];ts=[float(x) for x in sys.argv[2:]]
D=json.loads(open('timeline.js').read()[9:-1])['dur'];N=round(D*12)
with P() as p:
    g=p.chromium.launch().new_page();g.on('pageerror',lambda e:print(e));g.goto('file://'+here+'/film.html');g.wait_for_function('window.ready')
    pic=lambda t:base64.b64decode(g.evaluate('t=>{draw(t);return cv.toDataURL("image/jpeg",.92)}',t)[23:])
    if ts:
        import cv2,numpy as np
        I=[cv2.resize(cv2.imdecode(np.frombuffer(pic(t),np.uint8),1),(800,450),interpolation=cv2.INTER_AREA) for t in ts]
        while len(I)%2:I.append(I[0]*0)
        cv2.imwrite(out,cv2.vconcat([cv2.hconcat(I[i:i+2]) for i in range(0,len(I),2)]))
    else:
        tmp=out[:-4]+'.tmp.mp4'
        ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','12','-i','-','-i','mix.wav','-r','24','-c:v','libx264','-crf','23','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','112k','-movflags','+faststart','-shortest',tmp],stdin=subprocess.PIPE)
        for i in range(N):ff.stdin.write(pic(i/12+1e-4))
        ff.stdin.close()
        if ff.wait()==0:os.rename(tmp,out);print('done',N)
