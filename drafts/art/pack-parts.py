import sys
from PIL import Image
import numpy as np
from scipy import ndimage
src=np.array(Image.open('in.png').convert('RGB')).astype(np.int32)
lab=np.load('lab.npy');fg=np.load('fg.npy')
H,W=fg.shape
# soft alpha from greenness, despill
r,g,b=src[...,0],src[...,1],src[...,2]
gness=np.clip((g-np.maximum(r,b)-40)/60.0,0,1)
alpha=((1-gness)*255).astype(np.uint8)
alpha[~ndimage.binary_dilation(fg,iterations=1)]=0
g2=np.minimum(g,np.maximum(r,b)+10)
rgba=np.dstack([r,g2,b,alpha]).astype(np.uint8)
def region(ids,box=None):
    m=np.isin(lab,ids)
    if box:
        x0,y0,x1,y1=box;bm=np.zeros_like(m);bm[y0:y1,x0:x1]=True;m&=bm
    m&=fg
    ys,xs=np.where(m)
    y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    a=rgba[y0:y1,x0:x1].copy();a[...,3]=np.where(m[y0:y1,x0:x1],a[...,3],0)
    return Image.fromarray(a,'RGBA')
parts={'cloak':region([1]),'torso':region([2]),'shin':region([3]),'head':region([4]),'orb':region([5]),
'uparm2':region([6]),'uparm':region([7]),'forearm':region([12]),'forearm2':region([13]),
'thigh':region([10],(700,690,1000,890)),'club':region([10],(0,880,1536,1024))}
R={'torso':(0,0,268,325),'cloak':(270,0,406,259),'orb':(0,327,211,210),'shin':(213,327,113,180),'head':(328,327,117,139),'uparm':(447,327,86,126),'uparm2':(535,327,86,126),'forearm':(0,539,178,104),'forearm2':(180,539,179,103),'thigh':(361,539,92,94),'club':(0,645,497,72)}
old=Image.open(sys.argv[1]).convert('RGBA');oa=np.array(old)[...,3]
out=Image.new('RGBA',old.size,(0,0,0,0))
for k,(x,y,w,h) in R.items():
    sub=oa[y:y+h,x:x+w];ys,xs=np.where(sub>20)
    bx0,bx1,by0,by1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    bw,bh=bx1-bx0,by1-by0
    p=parts[k];s=min(bw/p.width,bh/p.height)
    if k in('cloak','club','torso','forearm','forearm2','shin','thigh','uparm','uparm2'): s=min(bw/p.width,bh/p.height)
    pw,ph=max(1,round(p.width*s)),max(1,round(p.height*s))
    if k in('club','torso','forearm','forearm2','shin','thigh','uparm','uparm2'): pw,ph=bw,bh
    q=p.resize((pw,ph),Image.LANCZOS)
    px=x+bx0+(bw-pw)//2; py=y+by0+(bh-ph)//2
    # keep pieces inside their rect
    tile=Image.new('RGBA',(w,h),(0,0,0,0));tile.alpha_composite(q,(px-x,py-y))
    out.alpha_composite(tile,(x,y))
    print(k,'orig box',bw,bh,'new',pw,ph)
out.save(sys.argv[2])
