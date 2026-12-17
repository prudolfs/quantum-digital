"""Run blender -b -P scripts/render-guidance.py to rebuild the workshop card headers."""
from pathlib import Path
import math
import bpy
from mathutils import Vector

output = Path(__file__).resolve().parents[1] / 'public/workshop'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 24
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x, scene.render.resolution_y = 960, 440
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.quality = 94
scene.render.image_settings.color_mode = 'RGBA'
scene.world = bpy.data.worlds.new('Studio')
scene.world.color = (.09,.14,.23)

def paint(hexcode):
    m = bpy.data.materials.new(hexcode)
    m.diffuse_color = (*[(v/255)**2.2 for v in bytes.fromhex(hexcode)], 1)
    m.metallic, m.roughness = .23, .32
    m.use_nodes = True
    shader = m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = m.diffuse_color
    shader.inputs['Metallic'].default_value = m.metallic
    shader.inputs['Roughness'].default_value = m.roughness
    return m

navy, blue, gold, snow, ice, slate = map(paint, ['0A2038','238BFF','F5B85B','F7FBFF','CCE9FA','395C7C'])
for pos, power, color in [((-4,-5,6),750,(1,.96,.91)),((3,2,4),950,(.45,.71,1)),((4,-4,1),280,(.7,.84,1))]:
    bpy.ops.object.light_add(type='AREA', location=pos)
    lamp = bpy.context.object
    lamp.data.energy, lamp.data.size, lamp.data.color = power, 5, color
    lamp.rotation_euler = (-lamp.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(4,-12,4))
cam = scene.camera = bpy.context.object
cam.data.type, cam.data.ortho_scale = 'ORTHO', 7.7
cam.rotation_euler = (-cam.location).to_track_quat('-Z','Y').to_euler()

def tile(x,z,w,h,color,y=0,d=.14,angle=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x,y,z))
    obj = bpy.context.object
    obj.dimensions = w,d,h
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    obj.rotation_euler.y = math.radians(angle)
    obj.data.materials.append(color)
    bevel = obj.modifiers.new('Soft rim','BEVEL')
    bevel.width, bevel.segments = min(w,h,d)*.42, 6
    obj.modifiers.new('Normals','WEIGHTED_NORMAL')

def dot(x,z,r,color,y):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z))
    bpy.context.object.data.materials.append(color)
    bpy.ops.object.shade_smooth()

def window():
    tile(0,0,4.35,2.52,navy,0,.32)
    for i,c in enumerate([blue,ice,gold]):
        dot(-1.83+i*.23,.96,.065,c,-.17)
    tile(.4,.96,2.64,.09,slate,-.17)

for name in ['assistant','tool','requests','website']:
    if name == 'assistant':
        for i,c in enumerate([blue,ice,snow]):
            tile(-1.84+i*.34,.13-i*.07,1.93,2.31,c,.68-i*.32,.19)
        for i,w in enumerate([.68,1.42,1.12,1.35,.86]):
            tile(-1.87+w/2,.72-i*.33,w,.11,blue if i==0 else slate,-.1)
        tile(1.02,.04,2.85,1.59,navy,-.4,.4)
        tile(.31,-.62,.55,.55,navy,-.4,.32,45)
        for i in range(3):
            dot(.46+i*.56,.07,.155,[ice,blue,gold][i],-.61)
    elif name == 'tool':
        window()
        for i in range(4):
            for j in range(3):
                tile(-1.66+j*.51,.42-i*.4,.45,.32,blue if i==0 else slate,-.2)
        tile(1.24,-.12,2.16,1.88,ice,-.46,.24)
        for i,h in enumerate([.62,1.02,.81,1.4]):
            tile(.57+i*.44,-.84+h/2,.28,h,gold if i==3 else blue,-.65,.24)
    elif name == 'requests':
        for i,c in enumerate([slate,blue,ice]):
            x,z = -1.32+i*.32,.55-i*.48
            tile(x,z,3.16,1.72,c,.8-i*.44,.2)
            for sign in [-1,1]:
                tile(x+sign*.71,z+.33,1.74,.105,navy,.67-i*.44,.09,-sign*33)
        tile(1.55,.18,1.76,1.72,navy,-.45,.36)
        tile(1.26,.06,.65,.19,gold,-.7,.18,45)
        tile(1.83,.21,1.09,.19,gold,-.7,.18,-50)
    else:
        window()
        tile(-.96,-.14,1.9,1.68,blue,-.22)
        dot(-1.33,.16,.35,gold,-.32)
        for i,w in enumerate([1.62,1.23,1.43]):
            tile(.26+w/2,.48-i*.28,w,.12,ice,-.24)
        tile(.87,-.59,1.25,.42,gold,-.32,.22)
        tile(1.95,-.14,.36,2.18,gold,-.67,.33,39)
        tile(2.64,.71,.37,.31,navy,-.67,.34,39)
        bpy.ops.mesh.primitive_cone_add(vertices=8,radius1=.21,depth=.46,location=(1.13,-.67,-1.15),rotation=(0,math.radians(219),0))
        bpy.context.object.data.materials.append(snow)
    cam.data.ortho_scale = 8.6
    cam.data.shift_y = .025 if name == 'assistant' else 0
    scene.render.filepath = str(output / (name+'.webp'))
    bpy.ops.render.render(write_still=True)
    for obj in list(scene.objects):
        if obj.type == 'MESH':
            bpy.data.objects.remove(obj,do_unlink=True)
