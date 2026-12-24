"""Standalone winter panorama. Optional regeneration requires numpy, scipy and Pillow."""
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from PIL import Image

w,h=2048,816
rng=np.random.default_rng(241226)
y,x=np.mgrid[0:h,0:w].astype('float32')
u,v=x/w,y/h
def noise(a,b):
    grid=rng.standard_normal((b+4,a+4)).astype('float32')
    return map_coordinates(grid,[v*b+1,u*a+1],order=3)
def triple(p):
    return np.asarray(p,dtype='float32')
def mix(a,b,k):
    return a+(b-a)*np.clip(k,0,1)[...,None]
def ramp(t, stops, colors):
    return np.stack([np.interp(t,stops,s) for s in np.array(colors).T],axis=-1).astype('float32')
# Clouds, star field and afterglow.
mist=noise(8,7)*.015+noise(23,14)*.005+noise(79,55)*.003
t=v+mist+.018*np.sin(16*u)+.011*np.cos(39*u)
sky=ramp(t,[0,.19,.37,.49,.57,.65,.79,1],
         [[6,9,29],[16,24,59],[43,48,93],[117,78,123],[204,124,146],[255,201,142],[244,173,148],[120,83,130]])
cloud=.46*noise(19,31)+.33*noise(43,74)+.14*noise(115,170)+.06*noise(193,253)
sky+=np.exp(-((t-.52)/.17)**2)[...,None]*cloud[...,None]*triple([20,17,25])
sky+=rng.normal(0,1.45,(h,w,1))
dots=np.zeros((h,w),'f')
sx,sy=rng.integers(0,w,10800),rng.integers(0,int(h*.59),10800)
dots[sy,sx]=rng.random(len(sy))**4*(1-sy/(h*.63))*207
sky+=(dots+gaussian_filter(dots,1.24)*3)[...,None]
# Each elevation field is a separate range. Trace its silhouette from back to front.
columns=np.arange(w)
def paint_range(idx,knots,upper,lower,haze):
    base=np.interp(columns/w,*np.array(knots).T)
    ridge=np.zeros(w)
    for n in [16,32,64,128,256,512,1024]:
        ridge+=np.interp(columns/w,np.linspace(0,1,n+1),rng.standard_normal(n+1))*(16/n)**.68*10
    crest=base*h+ridge
    terrain=np.zeros((256,w),'f')
    a,b=np.mgrid[:256,:w].astype('float32')
    for f in [1,2,4,8,16,32,64]:
        grid=rng.standard_normal((5*f+4,21*f+4)).astype('float32')
        flutes=map_coordinates(grid,[1+4*f*a/256,1+21*f*(b+17*np.sin(.013*b+.016*a)+a*.48*np.cos(.023*b))/w],order=3,mode='reflect')
        terrain+=np.abs(flutes)*(-19/f**.8)
    slide=(.5-b/w)*1.9*a+.32*a*np.cos(.017*b+.005*a)+.21*a*np.sin(.047*b+.004*a)
    trail=np.stack([gaussian_filter(crest,1+.37*i) for i in range(0,268,8)])
    shape=map_coordinates(trail,[a/8,b+slide+.79*terrain],mode="nearest")
    z=shape+terrain*.67+a*(.9+.16*idx)+13
    dy,dx=np.gradient(z)
    sun=np.clip((dx*(u[0,:]-.5)*4+.38*dy+.54)/np.sqrt(1+dx**2+dy**2),0,1)
    snow=np.clip(.86-.0025*a+.13*np.abs(terrain/12)-.11*np.abs(dx),0,1)
    tone=np.clip(.1+sun**1.64*(.24+.58*snow)+.16*snow-.14*np.abs(dx),0,1)
    color=ramp(tone,[0,.24,.46,.72,1],[lower,[51,54,102],[88,88,141],[161,139,179],upper])
    color=mix(color,triple([222,142,164]),np.full_like(a,haze))
    color=mix(color,triple([122,109,156]),np.clip(a/305,0,.61))
    color+=rng.normal(0,3.6,color.shape[:2])[...,None]
    bottom=np.full(w,h)
    for i in range(255,-1,-1):
        row=np.clip(z[i].round().astype(int),1,h-1)
        for k in range(20):
            m=row+k<bottom
            if not m.any():break
            sky[row[m]+k,columns[m]]=color[i,m]
        bottom=np.minimum(row,bottom)
    return crest
paint_range(0,[(0,.51),(.16,.56),(.24,.535),(.32,.593),(.395,.563),(.45,.631),(.52,.667),(.613,.571),(.689,.59),(.74,.54),(.91,.46),(1,.55)],[255,194,163],[70,58,111],.31)
paint_range(1,[(0,.53),(.1,.483),(.23,.56),(.307,.523),(.355,.61),(.40,.576),(.485,.707),(.56,.678),(.64,.559),(.69,.625),(.742,.535),(.8,.604),(.903,.482),(1,.61)],[255,198,170],[37,38,82],.086)
paint_range(2,[(0,.55),(.166,.68),(.24,.559),(.286,.615),(.39,.695),(.48,.779),(.575,.735),(.644,.645),(.72,.671),(.799,.54),(.89,.61),(1,.51)],[233,166,163],[23,32,69],0)
# Distant dusk and lights below the snow line.
fog=np.clip((v-.70)*3.45,0,.94)
sky=mix(sky,triple([24,32,66]),fog)
sky+=noise(119,153)[...,None]*fog[...,None]*4
lamps=np.zeros_like(dots)
for _ in range(48):
    cx=rng.uniform(.025,.974)
    cy=rng.normal(.91-.117*abs(cx-.5),.021)
    for __ in range(48):
        i,j=int(rng.normal(cx,.013)*w),int(rng.normal(cy,.008)*h)
        if 0<i<w and 0<j<h:lamps[j,i]=rng.uniform(48,253)
sky+=(lamps+gaussian_filter(lamps,1.7)*6+gaussian_filter(lamps,9)*5)[...,None]*triple([1,.54,.2])
Image.fromarray(np.clip(sky,0,255).astype('uint8')).save(Path(__file__).resolve().parents[1]/'assets'/'pass.webp',quality=94,method=5)

