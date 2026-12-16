#!/usr/bin/env python3
"""Validate streaming layout, decode, clip closure and copy-safe left margin."""
from pathlib import Path
import json, subprocess, struct
import numpy as np
from PIL import Image
home=Path(__file__).resolve().parent
p=home/'portfolio-hero.mp4'
data=p.read_bytes()
atoms={}
at=0
while at+8<=len(data):
 size,name=struct.unpack_from('>I4s',data,at)
 if size==1: size=struct.unpack_from('>Q',data,at+8)[0]
 if size==0: size=len(data)-at
 assert size>=8
 atoms[name.decode('latin1')]=at
 at+=size
assert atoms['moov']<atoms['mdat'],'metadata atom not at front'
assert len(data)<=950000,'MP4 exceeds the intended size budget'
args=['ffmpeg','-v','error','-xerror','-threads','2','-i',str(p),'-map','0:v:0']
subprocess.run([*args,'-f','null','-'],check=True)
with Image.open(home/'portfolio-hero.webp') as im:
 assert im.size==(1280,720)
 assert im.format=='WEBP'
encoded={}
for n in [0,1,24,48,72,96,120,144,168,190,191]:
 material=subprocess.check_output([*args,'-vf',f'select=eq(n\\,{n})','-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-'])
 encoded[n]=np.frombuffer(material,np.uint8).astype(np.int16).reshape(720,1280,3)
def step(a,b):
 return float(np.abs(encoded[a]-encoded[b]).mean())
left=np.array([np.percentile(img[:,:537]@np.array([.2126,.7152,.0722]),99) for img in encoded.values()])
assert left.max()<22,'decoded left crop lacks a text-safe backdrop'
measure=json.loads((home/'validation.json').read_text())
assert measure['streams']==[{'codec_name':'h264','codec_type':'video','width':1280,'height':720,'pix_fmt':'yuv420p','r_frame_rate':'24/1','nb_frames':'192'}]
laststep=step(190,191)
nextstep=step(0,1)
closure=step(191,0)
assert closure < max(laststep,nextstep)*1.5,'Last-first frame difference unusually large'
measure['decode_test']='192 video frames fully decoded with FFmpeg -xerror; no audio'
measure['top_level_atoms']=atoms
measure['poster']={'source_frame_zero_indexed':120,'width':1280,'height':720,'size_bytes':(home/'portfolio-hero.webp').stat().st_size}
measure['encoded_rgb_interframe_mean_absolute_pixel_delta']={'previous_to_last':laststep,'last_to_first':closure,'first_to_second':nextstep}
measure['max_p99_left_luma_from_11_decoded_frames']=float(left.max())
(home/'validation.json').write_text(json.dumps(measure,indent=2)+'\n')
for n in [0,120]:
 Image.fromarray(encoded[n].astype(np.uint8)).save(home/f'decoded-frame-{n:03}.webp',quality=90,method=6)
print(json.dumps(measure,indent=2))
