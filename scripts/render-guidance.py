"""Run blender -b -P scripts/render-guidance.py for workshop headers.
Append -- home or -- resources for interactive models and matching posters.
"""
from pathlib import Path
import math, sys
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
    bevel.width, bevel.segments = min(w,h,d)*.42, (2 if name == "learn" else 4) if home else 6
    obj.modifiers.new('Normals','WEIGHTED_NORMAL')

def dot(x,z,r,color,y):
    if home and r < .2:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=r,location=(x,y,z))
    else:
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z))
    bpy.context.object.data.materials.append(color)
    bpy.ops.object.shade_smooth()

def window():
    tile(0,0,4.35,2.52,navy,0,.32)
    for i,c in enumerate([blue,ice,gold]):
        dot(-1.83+i*.23,.96,.065,c,-.17)
    tile(.4,.96,2.64,.09,slate,-.17)

# Use -- home to export the interactive homepage scenes and their posters.
args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
resources = 'resources' in args
home = 'home' in args or resources

def book():
    # Bound sheets rise at the spine and curl down at the outside edge.
    for side in (-1, 1):
        for layer, color in enumerate([blue, ice, snow, ice, snow]):
            cover = layer == 0
            width, length = (2.38,1.52) if cover else (2.28,1.43)
            verts = []
            for i in range(15):
                t = i/14
                z = -.92 + .084*layer + .27*math.sin(math.pi*t) + .18*t
                verts.extend([(side*t*width,y,z) for y in (-length,length)])
            mesh = bpy.data.meshes.new('Paper')
            mesh.from_pydata(verts,[],[(i,i+2,i+3,i+1)[::side] for i in range(0,28,2)])
            obj = bpy.data.objects.new('Cover' if cover else 'Sheet',mesh)
            scene.collection.objects.link(obj)
            obj.data.materials.append(color)
            obj.modifiers.new('Thickness','SOLIDIFY').thickness = .14 if cover else .066
            edge = obj.modifiers.new('Rounded edges','BEVEL')
            edge.width,edge.segments = .06 if cover else .03,2
            obj.modifiers.new('Normals','WEIGHTED_NORMAL')
    # A ribbon bookmark and a sampled ballistic trajectory above the spread.
    tile(1.48,-.08,.31,.035,gold,-.95,1.86)
    for i in range(19):
        t = i/18
        x,y,z = 4*t-2, .5*t-.25, -.04+6*t*(1-t)
        dot(x,z,.34 if i==12 else (.115 if i in (0,18) else .055), gold if i==12 else blue if i<12 else ice,y)
    for i in range(4):
        tile(-1.22,-.09,.97 if i!=3 else .6,.025,slate,-.52-i*.18,.067)
    tile(.55,-.16,.22,.025,blue,-.5,.9)
    tile(.89,-.11,.22,.025,blue,-.69,.55)

def partnership():
    # A matched tongue and socket, cut along the same circular profile.
    for sign, color in [(-1,blue), (1,ice)]:
        radius = .43 if sign < 0 else .49
        theta = math.radians(146)
        seam = [(.5+radius*math.cos(theta*(i/20-1)),
                 radius*math.sin(theta*(i/20-1))) for i in range(41)]
        outline = [(0,-1.1),(0,seam[0][1]),*seam,(0,seam[-1][1]),(0,1.1)]
        for z, start in [( .9,90),(-.9,0)]:
            for i in range(7):
                angle=math.radians(start-i*15)
                outline.append((sign*(1.9+.2*math.cos(angle)),z+.2*math.sin(angle)))
        if sign>0:
            outline.reverse()
        n=len(outline)
        vertices = [(x,y,z) for y in (-.26,.26) for x,z in outline]
        faces = [list(range(n)), list(reversed(range(n,2*n)))]
        for i in range(n):
            j = (i+1)%n
            faces.append((j,i,i+n,j+n))
        mesh=bpy.data.meshes.new('Puzzle')
        mesh.from_pydata(vertices,[],faces)
        piece=bpy.data.objects.new('Partnership',mesh)
        scene.collection.objects.link(piece)
        piece.data.materials.append(color)
        piece.location=(sign*.32, sign*.04,sign*.085)
        piece.rotation_euler.y=math.radians(-7 if sign<0 else -12)
        bevel=piece.modifiers.new('Soft rim','BEVEL')
        bevel.width,bevel.segments=.065,4
        piece.modifiers.new('Normals','WEIGHTED_NORMAL')
        # A small inset portrait on each half.
        material = snow if sign < 0 else navy
        cx = -1.03 if sign < 0 else 1.33
        for z, width, height in [(.29,.23,.23),(-.28,.48,.21)]:
            dot(0,0,.15,material,0)
            obj=bpy.context.object
            obj.parent=piece
            obj.scale=(width/.15,.65,height/.15)
            obj.location=(cx,-.265,z)
        if sign<0:
            dot(0,0,.18,gold,0)
            bpy.context.object.parent=piece
            bpy.context.object.location=(.5,-.285,0)

def cylinder(x,y,z,r,h,color):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=h,location=(x,y,z))
    obj = bpy.context.object
    obj.data.materials.append(color)
    bevel = obj.modifiers.new('Rim','BEVEL')
    bevel.width, bevel.segments = .075, 3
    obj.modifiers.new('Normals','WEIGHTED_NORMAL')

def database():
    for i, color in enumerate([navy, blue, ice]):
        z = -.78+i*.76
        cylinder(-.61,0,z,1.28,.65,color)
        for j in range(3):
            dot(-.8+j*.27,z,.072,gold if j==0 else snow,-1.27)
    # A query result with one selected row.
    tile(1.37,-.14,1.94,1.92,navy,-.94,.26)
    for i in range(4):
        color = gold if i==1 else ice
        tile(.78,.42-i*.37,.16,.16,color,-1.1,.08)
        tile(1.58,.42-i*.37,1.04,.1,color,-1.1,.08)

def geometry():
    cylinder(0,0,-1.08,1.84,.22,navy)
    cylinder(0,0,-.94,1.75,.09,ice)
    tile(-.73,-.17,1.54,1.54,blue,.12,1.54)
    bpy.context.object.modifiers["Soft rim"].width = .09
    bpy.ops.mesh.primitive_torus_add(major_segments=48,minor_segments=16,
        major_radius=.78,minor_radius=.22,location=(.68,.22,.52),
        rotation=(math.radians(69),math.radians(16),math.radians(-28)))
    bpy.context.object.data.materials.append(gold)
    bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.64,location=(1.03,-.89,-.25))
    bpy.context.object.data.materials.append(slate)

def review():
    window()
    # Indented lines of code and a floating review badge.
    for i,(indent,width,color) in enumerate([(0,1.44,blue),(.4,2.1,ice),
            (.4,1.4,gold),(.8,1.6,snow),(0,.72,blue)]):
        tile(-1.78+indent+width/2,.53-i*.34,width,.11,color,-.18,.08)
    tile(1.56,-.22,1.86,1.63,blue,-.58,.35)
    tile(1.26,-.32,.62,.18,snow,-.79,.12,45)
    tile(1.77,-.18,1.07,.18,snow,-.79,.12,-48)
    for x,z,r in [(2.25,1.02,.16),(1.83,.77,.09),(2.57,.61,.07)]:
        dot(x,z,r,gold,-.64)

models = {'database': database, 'geometry': geometry, 'review': review}
names = ['assistant','partnership','learn'] if home else ['assistant','tool','requests','website']
for name in (models if resources else names):
    if resources:
        models[name]()
    elif name == 'assistant':
        for i,c in enumerate([blue,ice,snow]):
            tile(-1.84+i*.34,.13-i*.07,1.93,2.31,c,.68-i*.32,.19)
        for i,w in enumerate([.68,1.42,1.12,1.35,.86]):
            tile(-1.87+w/2,.72-i*.33,w,.11,blue if i==0 else slate,-.1)
        tile(1.02,.04,2.85,1.59,navy,-.4,.4)
        tile(.31,-.62,.55,.55,navy,-.4,.32,45)
        for i in range(3):
            dot(.46+i*.56,.07,.155,[ice,blue,gold][i],-.61)
    elif name == 'partnership':
        partnership()
    elif name == 'learn':
        book()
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
    if home:
        output = Path(__file__).resolve().parents[1] / ('public/resources' if resources else 'public/home')
        output.mkdir(parents=True,exist_ok=True)
        if name != 'learn':
            cam.location = (4,-12,4)
        if name == 'learn':
            cam.location = (4,-12,8)
            cam.rotation_euler = (-cam.location).to_track_quat('-Z','Y').to_euler()
        cam.data.ortho_scale = 7.3 if name == 'learn' else 6.8
        scene.render.resolution_y = 540
        bpy.ops.export_scene.gltf(filepath=str(output / (name+'.glb')),export_texcoords=False,export_apply=True,export_cameras=False,export_lights=False)
    scene.render.filepath = str(output / (name+'.webp'))
    bpy.ops.render.render(write_still=True)
    for obj in list(scene.objects):
        if obj.type == 'MESH':
            bpy.data.objects.remove(obj,do_unlink=True)
