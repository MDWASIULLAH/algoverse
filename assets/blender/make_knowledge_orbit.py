import bpy, math, random
from mathutils import Vector
random.seed(17)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(name,color,metal=0,rough=.4,emission=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
 p=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 if emission:p.inputs['Emission Color'].default_value=(*color,1);p.inputs['Emission Strength'].default_value=emission
 return m
violet=mat('Ion violet',(.29,.13,.72),.5,.23,1.3);cyan=mat('Signal cyan',(.05,.68,.84),.35,.2,1.5);silver=mat('Brushed titanium',(.18,.24,.4),.8,.25);dark=mat('Obsidian',(.013,.02,.06),.65,.3);amber=mat('Amber warning',(.95,.35,.08),.2,.3,.9)
def mesh(o,name,m):o.name=name;o.data.materials.append(m);return o
def tube(name,a,b,r,m):
 d=Vector(b)-Vector(a);mid=(Vector(a)+Vector(b))/2;bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=r,depth=d.length,location=mid);o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return mesh(o,name,m)
def ring(name,loc,major,minor,m):
 bpy.ops.mesh.primitive_torus_add(major_segments=64,minor_segments=12,location=loc,major_radius=major,minor_radius=minor);return mesh(bpy.context.object,name,m)
# Concept mastery is a layered orbital instrument, not a stock planet.
for z,r,m in [(0,2.05,silver),(.25,1.66,violet),(-.22,2.48,cyan)]:
 o=ring('Prerequisite orbit', (0,0,z),r,.027,m);o.rotation_euler=(math.radians(67),math.radians(18+z*90),math.radians(24))
for i in range(12):
 a=i*math.tau/12;p=(2.7*math.cos(a),2.7*math.sin(a),random.uniform(-.45,.45));bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.16,location=p);mesh(bpy.context.object,'Concept node',cyan if i%3==0 else violet)
 if i%2==0:tube('Dependency edge',p,(0,0,0),.017,silver)
 bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.scale=(.37,.37,.09);o.rotation_euler[2]=a;mesh(o,'Node frame',dark)
for i in range(7):
 a=i*math.tau/7;p=(.92*math.cos(a),.92*math.sin(a),.24*math.sin(2*a));tube('Learning path connection',p,(0,0,0),.035,cyan if i%2 else amber)
 bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.105,location=p);mesh(bpy.context.object,'Mastery signal',cyan)
bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=.62);mesh(bpy.context.object,'Knowledge core',dark)
ring('Core halo',(0,0,0),.72,.037,cyan)
for i in range(80):
 x=random.uniform(-8,8);y=random.uniform(-4.5,4.5);z=random.uniform(-3,3)
 bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=0,radius=random.uniform(.012,.035),location=(x,y,z));mesh(bpy.context.object,'Data point',cyan if i%4==0 else silver)
# Camera looks into the instrument and exports the same geometry for live browser rendering.
bpy.ops.object.camera_add(location=(0,-9,5.3));camera=bpy.context.object;direction=Vector((0,0,0))-camera.location;camera.rotation_euler=direction.to_track_quat('-Z','Y').to_euler();camera.data.type='ORTHO';camera.data.ortho_scale=9.6;bpy.context.scene.camera=camera
bpy.ops.object.light_add(type='AREA',location=(2,-4,6));bpy.context.object.data.energy=1400;bpy.context.object.data.shape='DISK';bpy.context.object.data.size=7
world=bpy.context.scene.world;world.color=(.025,.035,.09)
bpy.context.scene.render.engine='CYCLES';bpy.context.scene.cycles.samples=24
bpy.context.scene.render.resolution_x=1200;bpy.context.scene.render.resolution_y=900;bpy.context.scene.render.resolution_percentage=100
bpy.context.scene.render.film_transparent=True
bpy.context.scene.render.image_settings.file_format='PNG';bpy.context.scene.render.filepath=r'C:\Users\MD WASIULLAH\Desktop\holocrone\algoverse\apps\web\public\assets\knowledge-orbit.png'
bpy.ops.wm.save_as_mainfile(filepath=r'C:\Users\MD WASIULLAH\Desktop\holocrone\algoverse\assets\blender\knowledge-orbit.blend')
bpy.ops.render.render(write_still=True)
# glTF export only visible art geometry.
for o in bpy.context.scene.objects:o.select_set(o.type=='MESH')
bpy.ops.export_scene.gltf(filepath=r'C:\Users\MD WASIULLAH\Desktop\holocrone\algoverse\apps\web\public\assets\knowledge-orbit.glb',export_format='GLB',use_selection=True)
print('Created Blender scene and exported background asset')
