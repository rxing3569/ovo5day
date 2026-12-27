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
 for t in range(1,9):
  kit(k,t);render('G0%d_P0%d'%(k+1,t),4.35,256,256)
  if k==0:
   if t<6:
    for u in ([-1,1] if t==3 else [0]):
     rod((u*.48,0,.6),(0,0,2.45),.22 if t!=2 else .15,P if t in [1,3] else H)
     rod((0,0,2),(u*.34,0,3.4),.12,M)
    if t==2:ring(0,0,3,.54,.21,M)
    if t==4:box(0,0,3,2.3,.87,.76,M)
    if t==5:
     box(.43,0,2.55,.88,.13,2,M)
     for i in range(6):ball(.86,0,1.69+i*.32,.14,M)
   elif t==6:
    box(-.53,0,1.6,.62,.68,2,D);box(-.2,0,2.7,1.82,1,1,Y);rod((.62,0,2.7),(1.6,0,2.7),.16,M)
   else:kit(0,t)
  if k==1:
   if t==1:
    for i in range(3):ball(i-.95,0,1.73+i%2*.48,.73,M)
   elif t<4:
    for j in range(1 if t==2 else 3):
     box(0,0,2 if t==2 else 1+j*.88,2.63,1.4,.83,P if j%2==0 else H)
   elif t==4:ball(0,0,1.84,1.23,W);disk(0,0,3,.44,.55,H,.2)
   elif t==5:
    for i in range(4):box(0,0,1.2+i*.48,2.95,1.4,.39,H if i%2 else Y).rotation_euler.z=i*.17
   elif t==6:
    for i in range(4):rod((-1.2,i*.36-.7,1),(1.2,i*.36-.7,3),.17,M)
   else:kit(1,t)
  if k==2:
   if t<=2:
    box(0,0,2,2.6,1.75,t*.55,Y if t==2 else G,.25);box(0,0,1.73,2.65,1.83,.3,G)
   elif t<6:
    rod((0,0,1.3),(0,0,2.26 if t==3 else 3.62),.15,H)
    box(0,0,1.37,2,.82,.39,P)
    for i in range(9):disk(i*.21-.84,0,.8,.14,.82,Y if t==4 else W,.09)
   elif t==6:disk(0,0,1.86,.84,1.67,G,1.21);ring(0,0,2.5,1,.1,D)
   elif t==7:kit(2,t)
   else:disk(0,0,1.68,1.48,.9,G);disk(0,0,2.2,1.39,.32,W);ball(0,-.4,2.44,.31,B)
  if k==3:
   if t==1:
    for i in range(3):ring(0,i*.26,2,1,.16,P)
   elif t==2:
    box(0,0,1.72,1.68,1.38,1.44,B)
    for x in [-.46,.46]:disk(x,0,2.87,.14,1,Y)
   elif t==3:ball(0,0,2.38,1.02,Y);disk(0,0,1.17,.59,.82,M)
   elif t<=5:
    box(0,0,2,2.3,.58,2.57,W if t==4 else G)
    box(0,-.37,2,1,.4,1.29,P if t==4 else D)
    if t==5:
     for i in range(5):box(0,-.33,1+i*.5,2,.09,.09,Y)
   else:kit(3,t)
  if k==4:
   if t==1:disk(0,0,1.82,1.27,.43,Y);disk(0,0,2.08,.76,.14,W)
   else:
    for j in range(2 if t in [5,7,8] else 1):
     box(j*.42,j*.47,1.87+j*.35,2.65,.17,1.72,[P,G,B,V][t%4])
     box(-.64+j*.42,j*.47-.1,1.87+j*.35,.12,.06,1.6,W)
    for j in range(t-1):ball(-.46+j%3*.53,-.15,1.4+j//3*.51,.17,Y)
  render('G0%d_I0%d'%(k+1,t),4.35,256,256)
