#!/usr/bin/env python3
"""Original synthetic lattice light installation: no assets, accounts, sound, or models."""
from __future__ import annotations
import argparse, hashlib, json, math, subprocess
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

HOME=Path(__file__).resolve().parent
W,H=1280,720
FPS,SEC=24,8
TAU=2*math.pi
AA=1.4
SW,SH=round(W*AA),round(H*AA)
RNG=np.random.default_rng(344071)
Y,X=np.mgrid[0:SH,0:SW].astype(np.float32)
X/=SW
Y/=SH
def haze(x,y,rx,ry):
 return np.exp(-((X-x)/rx)**2-((Y-y)/ry)**2)
def smooth(lo,hi,x):
 t=np.clip((x-lo)/(hi-lo),0,1)
 return t*t*(3-2*t)
# Restrained background, intentionally darker under left copy.
base=np.zeros((SH,SW,3),dtype=np.float32)+[8,14,12]
base+=haze(.78,.55,.28,.52)[...,None]*[0,11,7]*smooth(.33,.63,X)[...,None]
base+=haze(.9,.24,.13,.22)[...,None]*[2,6,3]
base+=haze(.62,.73,.20,.24)[...,None]*[1,5,2]
base-=.9*(1-haze(.5,.5,.89,.78))[...,None]
base=np.clip(base+RNG.normal(0,.17,(SH,SW,1)),0,255).astype(np.uint8)
BACKGROUND=Image.fromarray(base)
# Role-specific points along the visible surface, not free-flying particles.
specks=[(float(RNG.uniform(-.93,.94)),float(RNG.uniform(-.9,.87)),float(RNG.uniform(.5,1.2)),float(RNG.uniform(0,TAU))) for _ in range(29)]

def project(u,v,t,layer=0):
 u=np.asarray(u);v=np.asarray(v)
 twist=1.54*u+.43+.13*np.sin(t+u*1.6)
 width=.88+.15*np.cos(np.pi*(u+.1))
 # A single folded ribbon and a quiet second layer of its construction lines.
 x=2.06*u+v*.19*np.sin(2.8*u-.2)+.11*np.sin(np.pi*u)
 y=.82*v*width*np.cos(twist)+.45*np.sin(2.24*u-.16)+.16*u+.18*np.sin(3.05*u+.2)
 z=.96*v*width*np.sin(twist)+.34*np.cos(2.5*u+.3)-.18*u
 y+=.12*np.cos(t+u*2.5)*np.sin(np.pi*(v+.5))+.04*np.sin(2*t)
 z+=.15*np.sin(t+u*2.2)*np.cos(np.pi*v/2)
 if layer:
  y-=.19+.055*np.sin(u*2)
  z-=.26
 # Slow closed orbit and small roll. Explicit periodic inputs make the join exact.
 yaw=.24+.072*np.sin(t)
 pitch=.27+.05*np.cos(t)
 roll=.28+.034*np.sin(t+.3)
 xx=np.cos(yaw)*x+np.sin(yaw)*z
 zz=-np.sin(yaw)*x+np.cos(yaw)*z
 yy=np.cos(pitch)*y-np.sin(pitch)*zz
 zz=np.sin(pitch)*y+np.cos(pitch)*zz
 xxx=np.cos(roll)*xx-np.sin(roll)*yy
 yyy=np.sin(roll)*xx+np.cos(roll)*yy
 scale=168/(1-zz*.148)
 screen_x=(W*(.747+.007*np.cos(t))+xxx*scale)*AA
 screen_y=(H*(.547+.009*np.sin(t))-yyy*scale)*AA
 # Gradient control by depth and location to keep left 42% text-safe.
 guarded=smooth(.41,.64,screen_x/SW)
 light=guarded*np.clip(.52+.21*zz+.14*(u+.1),.16,.90)
 return np.stack([screen_x,screen_y,zz,light],axis=-1)

mint=(164,246,122)
warm=(248,231,183)
subtle=(93,192,114)
def stroke(draw, a,b,c,intensity,width):
 draw.line([tuple(a),tuple(b)], fill=tuple(round(k*float(intensity)) for k in c),width=width)
def frame(i):
 t=TAU*((i%(FPS*SEC))/(FPS*SEC))
 lines=Image.new('RGB',(SW,SH))
 d=ImageDraw.Draw(lines)
 tips=Image.new('RGB',(SW,SH)); tip=ImageDraw.Draw(tips)
 def drawpath(pts,c,weight,wp,fac=None):
  for j in range(len(pts)-1):
   factor=1 if fac is None else fac[j]
   a,b=pts[j],pts[j+1]
   stroke(d,a[:2],b[:2],c,np.clip(weight*(a[3]+b[3])*.5*factor,0,1),wp)
 # Subterranean underlayer. More sparse than the surface, like an architectural tracing.
 p=np.linspace(-1,1,56)
 for v in np.linspace(-.94,.94,8):
  drawpath(project(p,np.full(p.shape,v),t,1),subtle,.22,1)
 for u in np.linspace(-1,1,16):
  v=np.linspace(-1,1,28)
  drawpath(project(np.full(v.shape,u),v,t,1),subtle,.12,1)
 # Fine mesh, with a few brighter ridges rather than uniform neon.
 p=np.linspace(-1,1,64)
 for j,v in enumerate(np.linspace(-1,1,17)):
  pnts=project(p,np.full(p.shape,v),t)
  glow=.70+.22*np.cos((p[1:]+1)*3.4-.6)+.10*np.sin(3.2*v+t)
  base_weight=.74 if j in (0,16) else (1.26 if j in (3,7,11,13) else .67)
  drawpath(pnts,mint,base_weight,1 if j not in (3,7,11,13) else 2,glow)
 for j,u in enumerate(np.linspace(-1,1,30)):
  v=np.linspace(-1,1,28)
  pnts=project(np.full(v.shape,u),v,t)
  glow=.79+.22*np.cos((v[1:]+1)*2.-u)
  drawpath(pnts,(126,214,134),.75 if j%6 else 1.03,1,glow)
 # Discrete signal points track orderly orbits along the lattice. Sinusoidal variation is bounded.
 for j,v in enumerate([-.70,-.35,.06,.41,.76]):
  for k in range(4):
   # Use exactly one full cycle, with a zero-intensity envelope at the wrapping endpoints.
   u=((t/TAU*2+k*.5+j*.135+1) % 2)-1
   x,y,_,g=project(u,v,t)
   envelope=max(0.,math.cos(u*math.pi*.5))**1.8
   energy=min(1.,g*(1.07+.19*math.sin(t+j+k))*envelope)
   r=(1.1 if (j+k)%3 else 1.65)*AA
   tip.ellipse((x-r,y-r,x+r,y+r),fill=tuple(round(k*energy) for k in mint))
 for j,(u,v,r,phi) in enumerate(specks):
  x,y,z,g=project(u,v,t)
  intensity=float(g*(.30+.25*math.cos(t+phi)))
  c=warm if j%4==0 else mint
  r*=AA
  tip.ellipse((x-r,y-r,x+r,y+r),fill=tuple(round(k*intensity) for k in c))
 # A very few off-surface points at the installation’s edge, anchored at motion-safe coordinates.
 for j in range(10):
  x=(.54+.43*((j*0.6180339887)%1)+.0025*math.sin(t+j))*SW
  y=(.14+.69*((j*.381966+.18)%1)+.004*math.cos(t+j))*SH
  ry=.65*AA
  brightness=.10+.10*(.5+.5*math.sin(t+j*1.61))
  tip.ellipse((x-ry,y-ry,x+ry,y+ry),fill=tuple(round(k*brightness) for k in warm))
 final=ImageChops.add(BACKGROUND,lines.filter(ImageFilter.GaussianBlur(10*AA)),scale=1)
 final=ImageChops.add(final,lines.filter(ImageFilter.GaussianBlur(2.5*AA)),scale=1)
 final=ImageChops.add(final,lines,scale=1)
 final=ImageChops.add(final,tips.filter(ImageFilter.GaussianBlur(5*AA)),scale=1)
 final=ImageChops.add(final,tips,scale=1)
 return final.resize((W,H),Image.Resampling.LANCZOS)

def main():
 p=argparse.ArgumentParser()
 p.add_argument('--still',type=int)
 p.add_argument('--crf',type=int,default=25)
 args=p.parse_args()
 if args.still is not None:
  frame(args.still).save(HOME/f'check-frame-{args.still:03}.png')
  return
 cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{W}x{H}','-framerate',str(FPS),'-i','pipe:0',
     '-an','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-preset','slow','-crf',str(args.crf),'-pix_fmt','yuv420p','-movflags','+faststart','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',
     '-threads','3',str(HOME/'portfolio-hero.mp4')]
 with subprocess.Popen(cmd,stdin=subprocess.PIPE) as process:
  for i in range(FPS*SEC):
   im=frame(i)
   process.stdin.write(im.tobytes())
   if i%48==0: print(f'rendered frame {i}',flush=True)
  process.stdin.close()
  assert process.wait()==0
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(HOME/'portfolio-hero.mp4'),'-vf','select=eq(n\\,120)','-frames:v','1','-c:v','libwebp','-quality','89',str(HOME/'portfolio-hero.webp')],check=True)
 # Encode only frames [0,N). The unencoded virtual endpoint repeats the first frame exactly.
 first=frame(0).tobytes()
 final=frame(FPS*SEC).tobytes()
 assert first==final,'Virtual loop endpoint differs from frame 0'
 probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,codec_type,pix_fmt,width,height,r_frame_rate,nb_frames:format=duration,size','-of','json',str(HOME/'portfolio-hero.mp4')]))
 b0=np.frombuffer(first,np.uint8).astype(np.int16).reshape(H,W,3)
 blast=np.asarray(frame(FPS*SEC-1)).astype(np.int16)
 b1=np.asarray(frame(1)).astype(np.int16)
 luma=b0[:,:int(W*.42)]@np.array([.2126,.7152,.0722])
 assert float(np.percentile(luma,99))<22,'Text-safe left zone exceeds brightness limit'
 evidence={**probe,'virtual_endpoint_rgb_sha256':hashlib.sha256(final).hexdigest(),'matches_frame0_bit_exact':True,
     'mean_rgb_delta_between_encoded_source_last_and_first':float(np.abs(blast-b0).mean()),
     'mean_rgb_delta_between_source_first_and_second':float(np.abs(b1-b0).mean()),
     'left_42_pct_luma_p99_frame0':round(float(np.percentile(luma,99)),2),'audio_streams':sum(x['codec_type']=='audio' for x in probe['streams'])}
 (HOME/'validation.json').write_text(json.dumps(evidence,indent=2)+'\n')
 print(json.dumps(evidence))
if __name__=='__main__': main()
