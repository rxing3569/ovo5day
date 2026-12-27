# blender -b -t 6 -P scripts/park.py
import bpy as b, math, os
from math import sin,cos,pi,tau
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=4
s.cycles.use_denoising=True
s.render.film_transparent=True
s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'
s.view_settings.view_transform='Standard'
s.world=b.data.worlds.new('sky')
s.world.color=(.52,.52,.57)
b.ops.object.camera_add(location=(0,-30,13))
cam=s.camera=b.context.object
cam.data.type='ORTHO'
cam.rotation_euler=(math.atan2(30,11),0,0)
b.ops.object.light_add(type='AREA',location=(-5,-5,11))
l=b.context.object
l.data.energy=1450
l.data.shape='DISK'
l.data.size=7
l.rotation_euler=(-l.location).to_track_quat('-Z','Y').to_euler()
mats={}
P='f35b70'; W='fff2cc'; Y='ffb527'; B='55b9ed'; G='41bf9d'; D='654454'; V='9675db'
def finish(c):
 o=b.context.object
 if c not in mats:
  m=mats[c]=b.data.materials.new(c)
  m.diffuse_color=tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
  m.use_nodes=True
  m.node_tree.nodes.get("Principled BSDF").inputs["Base Color"].default_value=m.diffuse_color
 o.data.materials.append(mats[c])
 return o
def ball(x,y,z,r,c,h=1):
 b.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=r,location=(x,y,z))
 o=finish(c);o.scale.z=h
 for f in o.data.polygons:f.use_smooth=True
 return o
def disk(x,y,z,r,h,c,top=None,n=40):
 b.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if top==None else top,depth=h,location=(x,y,z))
 o=finish(c)
 a=o.modifiers.new('soft','BEVEL');a.width=min(.065,h*.19,r*.2);a.segments=3
 return o
def rod(p,q,r,c):
 d=Vector(q)-Vector(p)
 o=disk(*((Vector(p)+Vector(q))/2),r,d.length,c,n=16)
 o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
def ring(x,y,z,r,w,c):
 b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=w,location=(x,y,z),rotation=(pi/2,0,0))
 finish(c)
def render(name,size=16.3,w=1080,h=590):
 cam.data.ortho_scale=size
 s.render.resolution_x=w;s.render.resolution_y=h
 s.render.filepath=os.path.abspath('public/starpark/'+name+'.png')
 b.ops.render.render(write_still=True)
 for o in list(s.objects):
  if o.type=='MESH':b.data.objects.remove(o,do_unlink=True)
cam.location=(9,-30,16)
cam.rotation_euler=(Vector((0,0,2))-cam.location).to_track_quat('-Z','Y').to_euler()
P='bc3654';G='338675';Y='efac45';B='6085aa';M='abbac4';H='b06939'
def box(x,y,z,w,d,h,c,r=.11):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
 o=finish(c);o.dimensions=(w,d,h);b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 a=o.modifiers.new('round','BEVEL');a.width=r;a.segments=3
 return o
def kit(k,t):
 c=[P,H,G,B,P][k]
 if t==1:ring(0,0,2,.74,.24,c);ball(.6,0,1.3,.33,Y);return
 if k==1 or k==2:
  for x in [-.85,.85]:ring(x,-.64,.98,.32,.13,D)
  rod((1,0,1.2),(1.65,0,2.85),.1,Y)
 box(0,0,1.32,2.7,1.63,.48,c)
 if t>=3:
  box(0,0,1.99,2.5,1.52,.99 if k!=4 else 1.6,W)
  box(0,-.8,2,1.99,.12,.69,c)
 if t>=4:
  if k==0:ring(0,0,2.62,.59,.14,D)
  if k==1:
   for x in [-.7,0,.7]:box(x,0,2.64,.65,1,.45,P)
  if k==2:
   for x in [-.72,0,.72]:disk(x,0,2.77,.26,.66,B if x else P);disk(x,0,3.15,.15,.19,Y)
  if k==3:ball(0,0,2.75,.54,Y)
  if k==4:disk(0,0,3,1.52,.66,P,.61,8)
  box(0,0,2.46,2.7,1.72,.23,c)
  ball(0,-.94,2,.24,Y)
 if t>=5:
  for x in [-1,1]:box(x,-.85,1.89,.18,.2,1.35,Y)
 if t>=6:box(0,0,1,3,2,.21,Y)
 if t>=7:
  for x in [-1,1]:ball(x,0,2.85,.28,Y)
 if t==8:ring(0,-1,2,.49,.09,Y);ball(0,-1.1,2,.29,G)
for k in range(5):
 for t in range(4):
  c=M if t<2 else P
  disk(0,0,.26,2,.4,H if t==0 else W)
  if k==0:
   for i in range(5):box(0,i*.61-1.22,.55,2.3,.58,.2,M if t==0 else 'ddbd97')
   if t>=2:
    for x in [-1.4,1.4]:disk(x,0,1,.13,1.3,D);ball(x,0,1.8,.35,Y)
  if k in [1,2]:
   box(0,0,1.57,2.26,1.9,2.31,M if not t else W)
   box(0,-.98,1.78,1.9,.15,1.24,D if t<2 else B)
   if k==2:
    box(0,-1.16,1.15,2.62,.67,.21,H)
    disk(0,0,3.06,1.85,1.15,c,.26,8)
    for i in range(9):box(i*.31-1.24,-1.08,2.47,.32,.81,.44,c if i%2 else W)
   else:
    box(0,0,2.8,2.54,2.13,.42,G if t>=2 else D)
    for x in [-.6,0,.6]:ball(x,-1.12,1.8,.22,Y if t>=2 else M)
  if k==3:
   disk(0,0,.65,1.48,.54,H)
   for i in range(12):
    a=i*tau/12;ball(cos(a),sin(a),1,.42,G if t else M)
    if t>=2:ball(cos(a),sin(a),1.38,.24,P if t==2 else Y)
   if t>=2:disk(0,0,1.38,.31,1.56,W);ring(0,0,2.46,.57,.14,Y)
  if k==4:
   for x in [-1.54,1.54]:
    disk(x,0,1.84,.39,2.86,W);disk(x,0,3.42,.55,.86,c,.04)
   for i in range(13):
    a=i*pi/12
    if t>=2 or i not in [4,5,6]:ball(1.49*cos(a),0,2.34+.97*sin(a),.35,c)
   if t>=2:ball(0,-.35,3.36,.46,Y)
  if t==0:
   for i in range(10):ball(1.5*cos(i),1.5*sin(i),.66,.39,'788543',1.7)
  if t==3:
   for x in [-1.64,1.64]:
    ball(x,-1,.8,.43,G);ball(x,-1,1.19,.27,P)
    rod((x,0,1),(x,0,4),.055,Y);box(x+.28,0,3.95,.57,.11,.43,P)
  render('land%d%d'%(k,t),5.6,440,440)
for k in range(4):
 for t in range(2):
  skin=W if k==0 else 'ffceaa'
  hair=[W,H,B,M][k]
  ball(0,0,.94,1,[G,P,B,H][k])
  if k==0:
   for x in [-1.12,1.12]:ball(x,0,2.39,.48,W,2.18)
  else:
   ball(0,.12,2.48,1.29,hair)
   for i in range(5):ball(i*.42-.88,-.7,3.17,.39,hair)
  ball(0,-.26,2.26,1.2,skin)
  for x in [-.45,.45]:
   ball(x,-1.38,2.47,.106,D,1.34 if not t else .42)
   ball(x*1.46,-1.24,2.12,.146,'fa9782',.6)
   if k==3:ring(x,-1.48,2.47,.36,.055,D)
   ball(x*.62,-1.19,1.36,.25,G if not k else Y)
  ball(0,-1.45,2.12,.123,D,1.28 if t else .5)
  render('face%d%d'%(k,t),4.48,256,256)
