# -*- coding: utf-8 -*-
"""Render realista del Boarding House en Blender (Cycles), a partir del modelo armado en boarding.html.
Uso: blender -b -P render_boarding.py -- <boarding.glb> <salida.png> [frente|lejos|dron] [hora] [muestras]
El .glb se exporta desde la página (las piezas vienen con el nombre de su material: stucco, brick, roof...).
Acá se reemplaza cada material por uno con textura procedural, se agrega pasto, cielo físico y sol."""
import bpy, bmesh, sys, math
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:]
GLB, OUT = args[0], args[1]
VISTA = args[2] if len(args) > 2 else 'frente'
HORA = float(args[3]) if len(args) > 3 else 10.5
MUESTRAS = int(args[4]) if len(args) > 4 else 96

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=GLB)
sc = bpy.context.scene

# ---------- materiales ----------
def hexrgb(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x ** 2.2 for x in c] + [a]

def nuevo(nombre):
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
    nt.links.new(bsdf.outputs['BSDF'], out.inputs['Surface'])
    return m, nt, bsdf

def coords(nt):
    geo = nt.nodes.new('ShaderNodeNewGeometry'); return geo.outputs['Position']

def ruido_color(nt, bsdf, base, var, escala=8.0, rug=0.9, bump=0.15):
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = escala; n.inputs['Detail'].default_value = 8
    nt.links.new(coords(nt), n.inputs['Vector'])
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = hexrgb(var); ramp.color_ramp.elements[1].color = hexrgb(base)
    ramp.color_ramp.elements[0].position = 0.3; ramp.color_ramp.elements[1].position = 0.7
    nt.links.new(n.outputs['Fac'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = rug
    if bump:
        b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = 0.02
        nt.links.new(n.outputs['Fac'], b.inputs['Height']); nt.links.new(b.outputs['Normal'], bsdf.inputs['Normal'])

def ladrillo(nt, bsdf, c1, c2, mortero, ancho, alto, vec=None, bump=0.4, rug=0.85):
    br = nt.nodes.new('ShaderNodeTexBrick')
    br.inputs['Color1'].default_value = hexrgb(c1); br.inputs['Color2'].default_value = hexrgb(c2)
    br.inputs['Mortar'].default_value = hexrgb(mortero); br.inputs['Scale'].default_value = 1.0
    br.inputs['Mortar Size'].default_value = 0.012; br.inputs['Brick Width'].default_value = ancho; br.inputs['Row Height'].default_value = alto
    br.offset = 0.5
    nt.links.new(vec if vec is not None else coords(nt), br.inputs['Vector'])
    nt.links.new(br.outputs['Color'], bsdf.inputs['Base Color']); bsdf.inputs['Roughness'].default_value = rug
    b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = 0.03
    b.invert = True
    nt.links.new(br.outputs['Fac'], b.inputs['Height']); nt.links.new(b.outputs['Normal'], bsdf.inputs['Normal'])
    return br

def vec_horizontal(nt):
    """(x + y, z): sirve para paredes en cualquier orientación y para filas horizontales en techos."""
    sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(coords(nt), sep.inputs['Vector'])
    add = nt.nodes.new('ShaderNodeMath'); add.operation = 'ADD'; nt.links.new(sep.outputs['X'], add.inputs[0]); nt.links.new(sep.outputs['Y'], add.inputs[1])
    com = nt.nodes.new('ShaderNodeCombineXYZ'); nt.links.new(add.outputs['Value'], com.inputs['X']); nt.links.new(sep.outputs['Z'], com.inputs['Y'])
    return com.outputs['Vector']

noche = HORA >= 20.2 or HORA < 6.3
MAT = {}
m, nt, b = nuevo('stucco'); ruido_color(nt, b, '#EAE1CC', '#D2C7AF', 6, 0.92, 0.25); MAT['stucco'] = m
m, nt, b = nuevo('stone'); ruido_color(nt, b, '#DAD2C1', '#BDB3A0', 10, 0.85, 0.2); MAT['stone'] = m
m, nt, b = nuevo('brick'); ladrillo(nt, b, '#94503A', '#7E3F2C', '#BDB2A2', 0.23, 0.075, vec_horizontal(nt)); MAT['brick'] = m
m, nt, b = nuevo('roof'); ladrillo(nt, b, '#9C4A32', '#7A3826', '#2e160f', 0.3, 0.17, vec_horizontal(nt), 0.8, 0.8); MAT['roof'] = m
m, nt, b = nuevo('flat'); ruido_color(nt, b, '#C6CACB', '#A9AEB0', 4, 0.5, 0.05); b.inputs['Metallic'].default_value = 0.5; MAT['flat'] = m
m, nt, b = nuevo('white'); b.inputs['Base Color'].default_value = hexrgb('#F1EEE6'); b.inputs['Roughness'].default_value = 0.45; MAT['white'] = m
m, nt, b = nuevo('wood'); ruido_color(nt, b, '#8C5A2B', '#6B4220', 30, 0.45, 0.05); MAT['wood'] = m
m, nt, b = nuevo('dark'); b.inputs['Base Color'].default_value = hexrgb('#24272A'); b.inputs['Metallic'].default_value = 0.6; b.inputs['Roughness'].default_value = 0.4; MAT['dark'] = m
m, nt, b = nuevo('lead'); ruido_color(nt, b, '#B7BEC4', '#8E979E', 5, 0.35, 0.05); b.inputs['Metallic'].default_value = 0.85; MAT['lead'] = m
m, nt, b = nuevo('reloj'); b.inputs['Base Color'].default_value = hexrgb('#F6F3EA'); b.inputs['Roughness'].default_value = 0.3; MAT['reloj'] = m
for nombre, prendido in (('glassOff', False), ('glass', True)):
    m, nt, b = nuevo(nombre)
    b.inputs['Base Color'].default_value = hexrgb('#1a232c'); b.inputs['Roughness'].default_value = 0.03
    b.inputs['Specular IOR Level'].default_value = 1.0; b.inputs['Coat Weight'].default_value = 1.0
    if prendido and noche:
        b.inputs['Emission Color'].default_value = hexrgb('#FFC477'); b.inputs['Emission Strength'].default_value = 6.0
    MAT[nombre] = m
m, nt, b = nuevo('adoquin'); ladrillo(nt, b, '#7f4c3a', '#5f3a2d', '#4a423c', 0.2, 0.1, None, 0.9, 0.9); MAT['adoquin'] = m
m, nt, b = nuevo('asfalto'); ruido_color(nt, b, '#4f5256', '#3c3f43', 40, 0.9, 0.1); MAT['asfalto'] = m
m, nt, b = nuevo('linea'); b.inputs['Base Color'].default_value = hexrgb('#E2BC28'); b.inputs['Roughness'].default_value = 0.6; MAT['linea'] = m
m, nt, b = nuevo('farol'); b.inputs['Base Color'].default_value = hexrgb('#FFF4DA')
if noche: b.inputs['Emission Color'].default_value = hexrgb('#FFD28A'); b.inputs['Emission Strength'].default_value = 30.0
MAT['farol'] = m
m, nt, b = nuevo('hoja'); ruido_color(nt, b, '#4F7A36', '#2E4D22', 3, 0.8, 0.6); b.inputs['Subsurface Weight'].default_value = 0.1; MAT['hoja'] = m
m, nt, b = nuevo('cedro'); ruido_color(nt, b, '#36523A', '#203424', 4, 0.85, 0.6); MAT['cedro'] = m
m, nt, b = nuevo('tronco'); ruido_color(nt, b, '#4a3a2c', '#2e231a', 20, 0.95, 0.4); MAT['tronco'] = m

for o in sc.objects:
    if o.type != 'MESH': continue
    clave = o.data.materials[0].name.split('.')[0] if o.data.materials else ''
    if clave in MAT:
        o.data.materials.clear(); o.data.materials.append(MAT[clave])
    if clave in ('hoja', 'cedro', 'tronco', 'stone', 'dark', 'lead', 'reloj'):
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.002); bm.to_mesh(o.data); bm.free()
        for p in o.data.polygons: p.use_smooth = True
        o.data.validate()
        if clave == 'hoja': o.modifiers.new('sub', 'SUBSURF').levels = 1

# ---------- pasto ----------
bpy.ops.mesh.primitive_plane_add(size=1400, location=(0, 0, 0))
g = bpy.context.object; m, nt, b = nuevo('pasto')
n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 0.12; n.inputs['Detail'].default_value = 12
n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 400; n2.inputs['Detail'].default_value = 4
tc = coords(nt); nt.links.new(tc, n.inputs['Vector']); nt.links.new(tc, n2.inputs['Vector'])
mix = nt.nodes.new('ShaderNodeMath'); mix.operation = 'MULTIPLY_ADD'; mix.inputs[1].default_value = 0.5
nt.links.new(n.outputs['Fac'], mix.inputs[0]); nt.links.new(n2.outputs['Fac'], mix.inputs[2])
ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = hexrgb('#2F5219'); ramp.color_ramp.elements[1].color = hexrgb('#5E8636')
ramp.color_ramp.elements[0].position = 0.5; ramp.color_ramp.elements[1].position = 0.75
nt.links.new(mix.outputs['Value'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.5; nt.links.new(n2.outputs['Fac'], bu.inputs['Height']); nt.links.new(bu.outputs['Normal'], b.inputs['Normal'])
b.inputs['Roughness'].default_value = 0.95; g.data.materials.append(m)

# ---------- cielo y sol (misma lógica de hora que la página) ----------
t = min(max((HORA - 6) / 14, 0), 1)
el = math.sin(t * math.pi) * 60 - (max(HORA - 20, 0) * 7) - (2 if HORA < 6.6 else 0)
az = -110 + 220 * t   # 0 = de frente (hacia la calle)
world = bpy.data.worlds.new('cielo'); sc.world = world; world.use_nodes = True; wn = world.node_tree; wn.nodes.clear()
sky = wn.nodes.new('ShaderNodeTexSky')
for tipo in ('MULTIPLE_SCATTERING', 'NISHITA', 'HOSEK_WILKIE'):
    try: sky.sky_type = tipo; break
    except Exception: pass
sun_dir_rot = math.radians(az)
try:
    sky.sun_elevation = math.radians(max(el, -8)); sky.sun_rotation = math.pi / 2 - sun_dir_rot + math.pi
    sky.altitude = 30; sky.air_density = 1.0; sky.dust_density = 1.5; sky.sun_disc = False
except Exception: pass
bg = wn.nodes.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value = 0.045 if el > 0 else 0.02
wo = wn.nodes.new('ShaderNodeOutputWorld'); wn.links.new(sky.outputs['Color'], bg.inputs['Color']); wn.links.new(bg.outputs['Background'], wo.inputs['Surface'])
if el <= 0:   # noche: cielo azul oscuro y luna
    bg.inputs['Color'].default_value = (0.004, 0.007, 0.02, 1); wn.links.remove(bg.inputs['Color'].links[0])
# dirección del sol en coordenadas de Blender: la calle está hacia -Y (el glTF trae +Z de three como -Y)
d = Vector((math.sin(sun_dir_rot) * math.cos(math.radians(el)), -math.cos(sun_dir_rot) * math.cos(math.radians(el)), math.sin(math.radians(el))))
sol = bpy.data.lights.new('sol', 'SUN'); sol.angle = math.radians(0.6)
sol.energy = 3.2 if el > 0 else 0.15
if el <= 0: sol.color = (0.6, 0.7, 1.0); d = Vector((-0.5, -0.4, 0.75))
elif el < 15: sol.color = (1.0, 0.75, 0.5)
so = bpy.data.objects.new('sol', sol); sc.collection.objects.link(so)
so.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
if noche:   # luz de los faroles
    for x in (-3.4, 3.4):
        L = bpy.data.lights.new('farol', 'POINT'); L.energy = 250; L.color = (1.0, 0.78, 0.48); L.shadow_soft_size = 0.2
        o = bpy.data.objects.new('farol', L); o.location = (x, -12, 3.6); sc.collection.objects.link(o)

# ---------- cámara (mismas vistas que la página; three (x,y,z) -> Blender (x,-z,y)) ----------
VISTAS = {'frente': ((0, 3.2, 34), (0, 6.8, -4), 40), 'lejos': ((6, 2.2, 115), (0, 6.5, -6), 22), 'dron': ((0, 42, 58), (0, 3, -9), 40)}
p, tg, fov = VISTAS[VISTA]
cam = bpy.data.cameras.new('cam'); cam.sensor_fit = 'VERTICAL'; cam.angle_y = math.radians(fov)
co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
co.location = (p[0], -p[2], p[1])
co.rotation_euler = (Vector((tg[0], -tg[2], tg[1])) - co.location).to_track_quat('-Z', 'Y').to_euler()

# ---------- render ----------
sc.render.engine = 'CYCLES'
sc.cycles.samples = MUESTRAS; sc.cycles.use_denoising = True
sc.cycles.max_bounces = 6
try:
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for tipo in ('OPTIX', 'CUDA', 'HIP', 'ONEAPI'):
        try:
            prefs.compute_device_type = tipo; prefs.get_devices()
            if any(dv.type == tipo for dv in prefs.devices):
                for dv in prefs.devices: dv.use = True
                sc.cycles.device = 'GPU'; break
        except Exception: pass
except Exception: pass
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast' if el > 0 else 'None'
sc.view_settings.exposure = 0.0 if el > 0 else 0.6
sc.render.resolution_x, sc.render.resolution_y = 1600, 1000
sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = OUT
print('vista', sc.view_settings.view_transform, sc.view_settings.look, sc.view_settings.exposure, flush=True)
print('render', VISTA, HORA, 'elev', round(el, 1), 'device', sc.cycles.device, flush=True)
bpy.ops.render.render(write_still=True)
print('listo', OUT, flush=True)
