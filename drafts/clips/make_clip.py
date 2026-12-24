# Cut recorded scenes into one vertical clip with captions, an end card and
# the recorded game audio. Usage: python3 make_clip.py spec.json
import sys,os,json,subprocess
from PIL import Image,ImageDraw,ImageFont,ImageFilter
W,H,FPS=1080,1920,30
F='/usr/share/fonts/truetype/crosextra/Caladea-'
def font(st,sz):return ImageFont.truetype(F+st+'.ttf',sz)
C={'gold':(251,191,36),'cream':(246,231,195),'flame':(255,150,60),'blue':(160,210,255),'red':(255,90,80),'dim':(222,200,160)}
def cap(im,lines,a,y):
    if a<=0 or not lines:return im
    ov=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(ov)
    fs=[(t,font('Bold',sz),C[c]) for t,sz,c in lines]
    hgt=sum(f.size*1.15 for _,f,_ in fs)+60
    band=Image.new('RGBA',(W,int(hgt)),(0,0,0,int(150*a))).filter(ImageFilter.GaussianBlur(20))
    ov.alpha_composite(band,(0,int(y-30)));yy=y
    for t,f,col in fs:
        tw=d.textlength(t,font=f);d.text(((W-tw)/2,yy),t,font=f,fill=col+(int(255*a),),stroke_width=4,stroke_fill=(0,0,0,int(255*a)));yy+=f.size*1.15
    b=im.convert('RGBA');b.alpha_composite(ov);return b.convert('RGB')
spec=json.load(open(sys.argv[1]));S=spec['root'];O=spec['out']
ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','slow',O+'.v.mp4'],stdin=subprocess.PIPE)
n=0;last=None;afil=[];ains=[]
for k,sg in enumerate(spec['segs']):
    d=S+'/'+sg['d'];nf=len([f for f in os.listdir(d) if f.endswith('.jpg')])
    a=sg.get('a',0);b=min(sg.get('b',nf),nf)
    for j,i in enumerate(range(a,b)):
        im=Image.open(f'{d}/f{i:04d}.jpg').convert('RGB')
        if 'crop' in sg:   # [centre x, centre y, zoom], as fractions of the frame
            cx,cy,z=sg['crop'];w,h=im.width/z,im.height/z;x=max(0,min(im.width-w,cx*im.width-w/2));y=max(0,min(im.height-h,cy*im.height-h/2));im=im.crop((int(x),int(y),int(x+w),int(y+h)))
        im=im.resize((W,H),Image.LANCZOS)
        im=cap(im,sg.get('cap'),min(1,j/6) if sg.get('fadein',True) else 1,sg.get('y',170))
        ff.stdin.write(im.tobytes());n+=1;last=im
    ains+=['-i',d+'/audio.wav'];dur=(b-a)/FPS
    afil.append(f'[{k}]atrim={a/FPS}:{b/FPS},asetpts=PTS-STARTPTS,apad,atrim=0:{dur},afade=t=in:d=0.03,afade=t=out:st={max(0,dur-0.06)}:d=0.06[s{k}]')
# end card over the blurred last frame; audio continues from the last segment's tail
E=spec['end'];ne=int(E.get('secs',2.3)*FPS);bg=last.filter(ImageFilter.GaussianBlur(8))
for j in range(ne):
    k=min(1,j/10);im=Image.blend(bg,Image.new('RGB',(W,H),(8,6,14)),.7+.2*k);dd=ImageDraw.Draw(im)
    for t,st,sz,c,y in E['lines']:
        f=font(st,sz);tw=dd.textlength(t,font=f);dd.text(((W-tw)/2,y),t,font=f,fill=C[c],stroke_width=3,stroke_fill=(0,0,0))
    ff.stdin.write(im.tobytes());n+=1
ff.stdin.close();ff.wait()
ls=spec['segs'][-1];d=S+'/'+ls['d'];nf=len([f for f in os.listdir(d) if f.endswith('.jpg')]);b=min(ls.get('b',nf),nf)
ains+=['-i',d+'/audio.wav'];k=len(spec['segs'])
afil.append(f'[{k}]atrim={b/FPS},asetpts=PTS-STARTPTS,apad,atrim=0:{ne/FPS}[s{k}]')
tot=n/FPS
fc=';'.join(afil)+';'+''.join(f'[s{i}]' for i in range(k+1))+f'concat=n={k+1}:v=0:a=1,afade=t=out:st={tot-1.2}:d=1.2,loudnorm=I=-14:TP=-1.5:LRA=11[o]'
subprocess.run(['ffmpeg','-v','error','-y',*ains,'-filter_complex',fc,'-map','[o]','-ar','44100',O+'.wav'],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',O+'.v.mp4','-i',O+'.wav','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',O+'.mp4'],check=True)
os.remove(O+'.v.mp4');os.remove(O+'.wav');print(O+'.mp4',n,'frames',round(tot,2),'s')
