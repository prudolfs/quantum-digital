"""Run Blender in background with -P scripts/learn/render-robotics.py.
Orthographic teaching views. The flight lab draws the rotors on the same projection.
"""
import bpy
import math
from pathlib import Path
from mathutils import Vector

output = Path(__file__).resolve().parents[2] / 'public/learn/models'
output.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 18
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x, scene.render.resolution_y = 960, 600
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.quality = 94
scene.render.image_settings.color_mode = 'RGBA'
scene.world = bpy.data.worlds.new('Studio')
scene.world.color = (.18,.22,.35)

def paint(code):
    mat = bpy.data.materials.new(code)
    mat.diffuse_color = (*[(v/255)**2.2 for v in bytes.fromhex(code)], 1)
    mat.metallic, mat.roughness = .28, .32
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = mat.diffuse_color
    shader.inputs['Metallic'].default_value = mat.metallic
    shader.inputs['Roughness'].default_value = mat.roughness
    return mat

navy, blue, gold, snow, ice, rubber, teal = map(paint, ['183555','197FF2','FFAD31','F7FBFF','A9CFE9','10192B','20DABC'])
for pos, power, color in [((-4,-5,6),750,(1,.96,.91)),((3,2,4),950,(.45,.71,1)),((4,-4,1),280,(.7,.84,1))]:
    bpy.ops.object.light_add(type='AREA', location=pos)
    lamp = bpy.context.object
    lamp.data.energy, lamp.data.size, lamp.data.color = power, 5, color
    lamp.rotation_euler = (-lamp.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add()
cam = scene.camera = bpy.context.object
cam.data.type = 'ORTHO'

def finish(color, width):
    obj = bpy.context.object
    obj.data.materials.append(color)
    bevel = obj.modifiers.new('Rim','BEVEL')
    bevel.width, bevel.segments = width, 5
    obj.modifiers.new('Normals','WEIGHTED_NORMAL')
    return obj

def box(pos, dims, color, width=.06, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=pos)
    obj = bpy.context.object
    obj.dimensions = dims
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    obj.rotation_euler = rot
    return finish(color,width)

def disk(pos,r,h,color,axis='z'):
    rotation = {'z':(0,0,0),'y':(math.pi/2,0,0),'x':(0,math.pi/2,0)}[axis]
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=h,location=pos,rotation=rotation)
    return finish(color,min(.045,h*.25))

def render(name, eye, span):
    cam.location = eye
    cam.rotation_euler = (-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale = span
    scene.render.filepath = str(output / (name+'.webp'))
    bpy.ops.render.render(write_still=True)

# The removable camera stays aligned with the body in both rendered states.
box((0,0,0),(1.54,1.66,.58),navy,.26)
box((0,0,.24),(1.5,1.64,.42),snow,.2)
box((0,0,.45),(.65,1.04,.07),blue)
for sign in [-1,1]:
    box((sign*.58,0,-.55),(.09,1,.75),ice,.04,(0,-sign*.45,0))
    box((sign*.75,0,-.89),(.19,1.4,.15),navy)
    disk((sign*.41,-.81,.06),.11,.07,teal,'y')
    for side in [-1,1]:
        box((sign*1.08,side*.73,.03),(2.28,.26,.23),blue,.1,(0,0,side*sign*.59))
        for z,r,h,color in [(.09,.27,.39,navy),(.27,.26,.11,gold),(.37,.13,.14,ice)]:
            disk((sign*1.92,side*1.27,z),r,h,color)
eye = (3,-12,4)
render('quad',eye,6.4)
box((0,-.52,-.55),(.86,.64,.65),gold,.13)
for y,r,mat in [(-.86,.26,navy),(-.94,.18,rubber),(-.99,.11,blue)]:
    disk((0,y,-.55),r,.12,mat,'y')
render('quad-camera',eye,6.4)
for obj in list(scene.objects):
    if obj.type == 'MESH':
        bpy.data.objects.remove(obj,do_unlink=True)

# Open chassis, battery pack, control board and geared drive wheels.
box((0,0,-.25),(3.75,2.18,.54),blue,.18)
box((0,0,.02),(3.63,2.09,.16),navy)
for side in [-1,1]:
    for x in [-1.17,1.17]:
        y = side*1.24
        disk((x,y,-.24),.69,.55,rubber,'y')
        for k in range(20):
            a = k*math.pi/10
            box((x+.69*math.sin(a),y,-.24+.69*math.cos(a)),(.14,.55,.09),navy,.03,(0,a,0))
        for delta,r,mat in [(.28,.48,ice),(.34,.32,blue),(.4,.13,gold)]:
            disk((x,y+side*delta,-.24),r,.11,mat,'y')
        box((x,side*.73,.27),(.78,.46,.39),snow)
    disk((1.85,side*.41,-.15),.17,.16,ice,'x')
    disk((1.94,side*.41,-.15),.12,.08,rubber,'x')
for i in [-1,0,1]:
    disk((-1.15,i*.31,.26),.146,1.05,gold,'x')
    disk((-.61,i*.31,.26),.09,.09,ice,'x')
box((.46,0,.22),(1.6,.96,.15),teal)
box((.43,0,.34),(.57,.53,.13),rubber)
for i in range(10):
    for side in [-1,1]:
        box((-.18+i*.14,side*.36,.36),(.07,.09,.16),gold)
for i in range(3):
    box((.98,(i-1)*.19,.33),(.21,.09,.08),snow)
render('rover',(5,-10,10),7.3)
