import sys,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
S=sys.argv[1];O=S+'/edit';W,H=1080,1920
F='/usr/share/fonts/truetype/crosextra/Caladea-'
def font(st,sz):return ImageFont.truetype(F+st+'.ttf',sz)
def cap(im,lines,a,y=170):
    if a<=0:return im
    ov=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(ov)
    # soft dark band behind the text so it reads over any background
    hgt=sum(l[1].size*1.15 for l in lines)+60
    band=Image.new('RGBA',(W,int(hgt)),(0,0,0,int(150*a)));band=band.filter(ImageFilter.GaussianBlur(20))
    ov.alpha_composite(band,(0,int(y-30)))
    yy=y
    for txt,f,col in lines:
        tw=d.textlength(txt,font=f)
        d.text(((W-tw)/2,yy),txt,font=f,fill=col+(int(255*a),),stroke_width=4,stroke_fill=(0,0,0,int(255*a)))
        yy+=f.size*1.15
    base=im.convert('RGBA');base.alpha_composite(ov);return base.convert('RGB')
n=0
def out(im):
    global n;im.save(f'{O}/o{n:04d}.jpg',quality=93);n+=1
GOLD=(251,191,36);CREAM=(246,231,195);FL=(255,150,60);BLUE=(160,210,255)
# Scene A: Ki release
A=list(range(8,86))
for j,i in enumerate(A):
    im=Image.open(f'{S}/pk/f{i:04d}.jpg').resize((W,H))
    a=min(1,j/6)
    im=cap(im,[('FULL KI',font('Bold',96),BLUE),('one button clears the screen',font('Bold',54),CREAM)],a)
    out(im)
# Scene B: Flame Blade
fl=[f for f in os.listdir(S+'/pf') if f.endswith('.jpg')];B=list(range(0,len(fl)))
for j,i in enumerate(B):
    im=Image.open(f'{S}/pf/f{i:04d}.jpg').resize((W,H))
    a=min(1,j/6)
    im=cap(im,[('NEW: FLAME BLADE',font('Bold',92),FL),('buy it in the Dojo',font('Bold',54),CREAM)],a)
    out(im)
# End card: last flame frame, darkened, 2.3 s
last=Image.open(f'{S}/pf/f{B[-1]:04d}.jpg').resize((W,H)).filter(ImageFilter.GaussianBlur(8))
for j in range(70):
    k=min(1,j/10)
    im=Image.blend(last,Image.new('RGB',(W,H),(8,6,14)),.55+.25*k)
    d=ImageDraw.Draw(im)
    for txt,f,col,y in [('SAMURAI',font('Bold',120),CREAM,640),('VENGEANCE',font('Bold',120),CREAM,770),('Free in your browser',font('Regular',60),(222,200,160),980),('No download. Phone or PC.',font('Regular',52),(200,180,150),1060),('samuraivengeance.com',font('Bold',70),GOLD,1220)]:
        tw=d.textlength(txt,font=f);d.text(((W-tw)/2,y),txt,font=f,fill=col,stroke_width=3,stroke_fill=(0,0,0))
    out(im)
print(n)
