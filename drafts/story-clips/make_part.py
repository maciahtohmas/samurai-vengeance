# Builds one vertical (1080x1920, 30 fps) story clip from comic panels.
# Usage: python3 make_part.py <out.mp4> <part label> [--hook <panel.jpg> "<hook line>"] <panel.jpg> "<caption>" ... --end "<end line>"
# The hook is a 1.5 s cold open: the most dramatic panel with one big line.
# Each panel: slow push-in, caption at the bottom, a short crossfade.
import sys,subprocess,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
W,H,FPS=1080,1920,30
F='/usr/share/fonts/truetype/crosextra/Caladea-'
def font(st,sz):return ImageFont.truetype(F+st+'.ttf',sz)
def wrap(d,t,f,mw):
    out,line=[], ''
    for w in t.split():
        s=(line+' '+w).strip()
        if d.textlength(s,font=f)<=mw:line=s
        else:out.append(line);line=w
    out.append(line);return out
def text_block(img,lines,f,y,fill,gap=1.25,stroke=0):
    d=ImageDraw.Draw(img)
    for i,l in enumerate(lines):
        tw=d.textlength(l,font=f)
        d.text(((W-tw)/2,y+i*f.size*gap),l,font=f,fill=fill,stroke_width=stroke,stroke_fill=(0,0,0))
def frame_for(panel,cap,k,label):
    # background: the panel blurred and dark
    bg=panel.resize((W,int(W*panel.height/panel.width))).filter(ImageFilter.GaussianBlur(40))
    base=Image.new('RGB',(W,H),(8,8,12));base.paste(bg.point(lambda v:v*.35),(0,(H-bg.height)//2))
    z=1+.07*k;pw=int(W*z);ph=int(pw*panel.height/panel.width)
    p=panel.resize((pw,ph),Image.BILINEAR)
    top=150;base.paste(p.crop(((pw-W)//2,0,(pw-W)//2+W,min(ph,1290))),(0,top))
    # gradient into the caption area
    g=Image.new('L',(1,400));[g.putpixel((0,i),int(255*min(1,i/260))) for i in range(400)]
    base.paste((8,8,12),(0,top+1290-400,W,top+1290),g.resize((W,400)))
    d=ImageDraw.Draw(base)
    fl=font('Bold',34);t='THE INDIGO RONIN  ·  '+label.upper()
    d.text(((W-d.textlength(t,font=fl))/2,78),t,font=fl,fill=(222,184,90))
    fc=font('Regular',50);lines=wrap(d,cap,fc,900)
    text_block(base,lines,fc,1330,(244,234,216))
    return base
def end_frame(line):
    base=Image.new('RGB',(W,H),(8,8,12));d=ImageDraw.Draw(base)
    text_block(base,wrap(d,line,font('Italic',60),880),font('Italic',60),560,(244,234,216))
    text_block(base,['SAMURAI VENGEANCE'],font('Bold',84),900,(246,231,195))
    text_block(base,['Read the comic free','and play the game'],font('Regular',52),1040,(222,200,160))
    text_block(base,['samuraivengeance.com'],font('Bold',60),1200,(251,191,36))
    return base
args=sys.argv[1:];out=args[0];label=args[1];rest=args[2:]
# Optional: --durs "hook,panel1,...,end" in seconds (to match a voiceover) and --audio <file>
durs=audio=None
if '--durs' in rest:i=rest.index('--durs');durs=[float(x) for x in rest[i+1].split(',')];rest=rest[:i]+rest[i+2:]
if '--audio' in rest:i=rest.index('--audio');audio=rest[i+1];rest=rest[:i]+rest[i+2:]
hook=None
if rest and rest[0]=='--hook':hook=(rest[1],rest[2]);rest=rest[3:]
end=rest[rest.index('--end')+1];rest=rest[:rest.index('--end')]
shots=[(rest[i],rest[i+1]) for i in range(0,len(rest),2)]
ain=['-i',audio,'-map','0:v','-map','1:a','-c:a','aac','-b:a','160k','-af','apad','-shortest'] if audio else []
ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-',*ain,
  '-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-preset','medium','-movflags','+faststart',out],stdin=subprocess.PIPE)
prev=None
def emit(im):ff.stdin.write(im.tobytes())
if hook:
    hp=Image.open(hook[0]).convert('RGB');n=int((durs[0] if durs else 1.5)*FPS)
    for i in range(n):
        im=frame_for(hp,'',.6+.4*i/n,label);d=ImageDraw.Draw(im);fh=font('Bold',78)
        text_block(im,wrap(d,hook[1],fh,960),fh,1330,(246,231,195),1.15,3)
        emit(im)
    prev=im
for pi,(path,cap) in enumerate(shots):
    panel=Image.open(path).convert('RGB')
    secs=durs[pi+(1 if hook else 0)] if durs else max(3.6,1.2+len(cap.split())*.27);n=int(secs*FPS)
    for i in range(n):
        im=frame_for(panel,cap,i/n,label)
        if prev is not None and i<10:im=Image.blend(prev,im,i/10)
        emit(im)
    prev=im
ef=end_frame(end)
for i in range(int((durs[-1] if durs else 3)*FPS)):
    emit(Image.blend(prev,ef,min(1,i/12)) if i<12 else ef)
ff.stdin.close();ff.wait()
if audio:print('audio',audio);print('done',out)
