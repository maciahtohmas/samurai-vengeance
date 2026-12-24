# BEFORE over NOW comparison clip from record-boss-compare.js frames.
# Usage: python3 make_compare.py <frames root> <audio source mp4> <out.mp4>
import sys,subprocess
from PIL import Image,ImageDraw,ImageFont,ImageFilter
R,A,O=sys.argv[1:4];W,H,FPS=1080,1920,30
f=lambda st,s:ImageFont.truetype(f'/usr/share/fonts/truetype/crosextra/Caladea-{st}.ttf',s)
P=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i',A,'-map','0:v','-map','1:a','-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p','-crf','19','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',O],stdin=subprocess.PIPE)
def ctr(d,t,ft,y,c):d.text(((W-d.textlength(t,font=ft))/2,y),t,font=ft,fill=c,stroke_width=4,stroke_fill=(0,0,0))
def tag(d,t,y,c):
    ft=f('Bold',58);w=d.textlength(t,font=ft);d.rectangle((0,y,w+56,y+84),fill=(8,6,14));d.text((28,y+6),t,font=ft,fill=c)
last=None
for L,n in ((40,'JADE SERPENT'),(80,'INFERNO TENGU'),(90,'TITAN SAMURAI'),(100,'DEATH ITSELF')):
    for i in range(4,72):
        im=Image.new('RGB',(W,H),(8,6,14));d=ImageDraw.Draw(im)
        for k,y in (('old',250),('new',1090)):
            a=Image.open(f'{R}/{k}{L}/f{i:04d}.jpg').resize((1080,900),Image.BICUBIC).crop((0,70,1080,900));im.paste(a,(0,y))
        d.rectangle((0,1080,W,1090),fill=(251,191,36));ctr(d,n,f('Bold',92),130,(251,191,36))
        tag(d,'BEFORE',250,(200,200,205));tag(d,'NOW',1090,(255,90,80))
        P.stdin.write(im.tobytes());last=im
bg=last.filter(ImageFilter.GaussianBlur(10))
for j in range(66):
    im=Image.blend(bg,Image.new('RGB',(W,H),(8,6,14)),min(.88,.5+j*.05));d=ImageDraw.Draw(im)
    for t,st,s,c,y in (('NEW BOSS BODIES','Bold',104,(251,191,36),640),('coming in January','Regular',66,(246,231,195),780),('Samurai Vengeance','Bold',76,(246,231,195),980),('Free in your browser','Regular',56,(222,200,160),1080),('samuraivengeance.com','Bold',62,(251,191,36),1170)):ctr(d,t,f(st,s),y,c)
    P.stdin.write(im.tobytes())
P.stdin.close();P.wait()
