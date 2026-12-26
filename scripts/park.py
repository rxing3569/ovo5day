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
 s.render.filepath=os.path.abspath('public/park/'+name+'.png')
 b.ops.render.render(write_still=True)
 for o in list(s.objects):
  if o.type=='MESH':b.data.objects.remove(o,do_unlink=True)
for z,r,c in [(-.54,6.65,P),(-.31,6.8,W),(-.13,6.74,'96d993')]:disk(0,0,z,r,.26,c)
disk(0,-1,.01,3.7,.04,'ffda9c')
for i in range(25):
 a=tau*i/25;x=5.72*cos(a);y=5.72*sin(a)
 if y<-3 and abs(x)<2.6:continue
 ball(x,y,.28,.52,G if i%3 else '7ecb62')
 if i%3==0 or y>2:
  disk(x,y,.6,.12,1,D)
  ball(x,y,1.24,.56,[G,P,Y][i%3],1.55)
 else:ball(x,y-.35,.58,.2,W)
for i in range(5):disk(0,-3-i*.72,.07,.51,.09,W)
for x in [-5,5]:
 for j in range(3):
  p=(x+j*.5-.5,-1,2.4+j%2*.67)
  rod((x,-1,0),p,.025,W);ball(*p,.36,[P,Y,B][j],1.23)
render('land')
for x in [-1.48,1.48]:
 disk(x,-4,1.05,.25,2,W)
 disk(x,-4,.26,.36,.45,P)
 disk(x,-4,2,.46,.77,P,.02)
 ball(x,-4,2.46,.14,Y)
for i in range(17):
 a=i*pi/16;x=1.42*cos(a);z=1.43+.65*sin(a)
 ball(x,-4,z,.3,P)
 if i%2==0:ball(x,-4.29,z,.092,Y)
ball(0,-4.28,2.16,.39,Y)
render('gate')
for k in range(10):
 t=k*tau/100
 for x in [.9,4.7]:rod((x,1,0),(2.8,1,3.04),.16,P)
 for r,c in [(2.2,B),(1.98,Y)]:ring(2.8,1,3.04,r,.095,c)
 for i in range(10):
  a=i*tau/10+t;x=2.8+2.2*cos(a);z=3.04+2.2*sin(a)
  rod((2.8,1,3.04),(x,1,z),.06,W)
  disk(x,.64,z-.32,.37,.46,W)
  disk(x,.64,z-.55,.39,.27,P)
  disk(x,.64,z-.08,.42,.21,Y,.26)
  ball(x,.29,z-.29,.14,B)
 ball(2.8,.52,3.04,.57,P);ball(2.8,.09,3.04,.32,Y)
 render('wheel'+str(k))
 x=-2.94
 for z,r,h,c in [(.21,2.24,.4,P),(.47,2.16,.17,Y),(1.54,.36,2,W),(2.62,2.23,.26,P)]:
  disk(x,0,z,r,h,c)
 disk(x,0,3.33,2.23,1.26,W,.12)
 ball(x,0,4.13,.24,Y)
 for i in range(8):
  a=(i+k/10)*tau/8
  u=x+1.55*cos(a);v=1.55*sin(a)
  disk(u,v,1.52,.052,2,Y)
  z=1.25+.13*sin(a*2)
  o=ball(u,v,z,.42,W,.66);o.scale.y=.51;o.rotation_euler.z=a+pi/2
  ball(u-.32*sin(a),v+.32*cos(a),z+.29,.217,W)
  ball(u,v,z+.16,.21,B,.7)
  for j in [-1,1]:disk(u+j*.22*sin(a),v-j*.22*cos(a),z-.24,.075,.43,W)
  ball(x+2.21*cos(a),2.21*sin(a),2.59,.146,Y)
  rod((x,0,3.95),(x+2.13*cos(a),2.13*sin(a),2.77),.128,P)
 render('ride'+str(k))
for i in range(14):
 c=[Y,P,Y,B,V,Y,B,Y,G,P,B,V,P,B][i]
 def gear(x,z,r):
  ring(x,0,z,r*.65,r*.24,c)
  for j in range(8):
   a=tau*j/8
   rod((x+r*.69*cos(a),0,z+r*.69*sin(a)),(x+r*1.11*cos(a),0,z+r*1.11*sin(a)),r*.18,c)
 def star(x,z,r):
  ball(x,0,z,r*.64,c)
  for j in range(5):
   a=tau*j/5
   o=disk(x+.65*r*sin(a),0,z+.65*r*cos(a),r*.37,r*.86,c,.06)
   o.rotation_euler.y=a
 if i<2:
  for j in range(3):disk(0,0,1.02+j*.21,.45,.19,D if not j else B)
  ball(0,0,2.44,.97,c)
  disk(0,0,1.74,.52,.66,c,.85)
 elif i==2:
  for x in [-.87,0,.87]:star(x,1.77+abs(x)*.78,.65)
 elif i in [3,4]:
  ring(0,0,2,1.17,.16,c);c=Y if i==3 else P;star(0,2,.89)
  if i==4:
   for x in [-1,1]:ball(x,-.2,2,.27,Y)
 elif i==5:
  disk(0,0,1.44,1,.65,Y,1.2)
  for x in [-.87,0,.87]:
   disk(x,0,2.12,.46,1.5-abs(x)*.65,Y,.06)
   ball(x,0,2.94-abs(x)*.33,.22,P)
 elif i==6:
  disk(0,0,2.77,.94,.64,B,n=6)
  for j in range(6):disk(0,0,1+j*.26,.51,.2,D if j%2 else B)
 elif i==7:
  disk(0,0,2,1.3,1,Y,n=6);disk(0,0,2.51,.61,.04,D)
 elif i==8:gear(0,2,1.23)
 elif i==9:
  gear(-.51,1.71,.81);c=Y;gear(.68,2.66,.61)
 elif i<12:
  disk(0,0,2,1,1.83,c)
  for z in [1.15,2.85]:disk(0,0,z,1.1,.28,Y)
  disk(0,0,3.21,.48,.49,D);ball(0,-.9,2,.53,W)
  if i==11:ring(0,0,2,1.4,.12,P)
 else:
  for z,r,h,color in [(1.74,1.2,1.63,c),(2.63,1.32,.4,Y),(2.99,.52,.4,c)]:disk(0,0,z,r,h,color,n=8)
  ball(0,-1.08,1.9,.5,W)
 render(str(i),3.8,160,160)
