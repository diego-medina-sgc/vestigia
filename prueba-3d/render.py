# -*- coding: utf-8 -*-
"""Render realista de cualquier edificio de la prueba 3D en Blender (Cycles), a partir del .glb que exporta ver.html o boarding.html.
Uso: blender -b -P render.py -- <modelo.glb> <salida.png> <vista> [hora] [muestras]
  vista = frente|lejos|dron|atras (las del Boarding) o "px,py,pz,tx,ty,tz,fov" en coordenadas de la página (three.js).
Los colores propios de cada edificio (ladrillo, tejas) llegan como propiedades del material en el .glb (c1, c2, mortero, liquen).
El .glb se exporta desde la página (cada pieza trae el nombre de su material: stucco, brick, roof, frame...).
Acá: materiales físicos (vidrio real, revoque salpicado con suciedad, tejas con liquen), follaje de hojas,
pasto con franjas de corte, cielo físico y sol según la hora."""
import bpy, bmesh, sys, math, random
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:]
GLB, OUT = args[0], args[1]
VISTA = args[2] if len(args) > 2 else 'frente'
HORA = float(args[3]) if len(args) > 3 else 10.5
MUESTRAS = int(args[4]) if len(args) > 4 else 96
random.seed(4)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=GLB)
sc = bpy.context.scene
noche = HORA >= 20.2 or HORA < 6.3

# ---------- ayudas para nodos ----------
def lin(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x ** 2.2 for x in c] + [a]

class Mat:
    def __init__(s, nombre):
        s.m = bpy.data.materials.new(nombre); s.m.use_nodes = True
        s.nt = s.m.node_tree; s.nt.nodes.clear()
        s.out = s.n('ShaderNodeOutputMaterial'); s.b = s.n('ShaderNodeBsdfPrincipled')
        s.l(s.b.outputs['BSDF'], s.out.inputs['Surface'])
    def n(s, tipo, **kw):
        x = s.nt.nodes.new(tipo)
        for k, v in kw.items():
            if k in x.inputs: x.inputs[k].default_value = v
            else: setattr(x, k, v)
        return x
    def l(s, a, b): s.nt.links.new(a, b)
    def pos(s): return s.n('ShaderNodeNewGeometry').outputs['Position']
    def rampa(s, fac, c0, c1, p0=0.3, p1=0.7):
        r = s.n('ShaderNodeValToRGB'); e = r.color_ramp.elements
        e[0].color = lin(c0); e[1].color = lin(c1); e[0].position = p0; e[1].position = p1
        s.l(fac, r.inputs['Fac']); return r.outputs['Color']
    def ruido(s, escala, detalle=6, vec=None):
        x = s.n('ShaderNodeTexNoise', Scale=escala, Detail=detalle); s.l(vec or s.pos(), x.inputs['Vector']); return x.outputs['Fac']
    def mezcla(s, fac, a, b, modo='MIX'):
        x = s.n('ShaderNodeMix', data_type='RGBA', blend_type=modo)
        if isinstance(fac, float): x.inputs['Factor'].default_value = fac
        else: s.l(fac, x.inputs['Factor'])
        for i, v in ((6, a), (7, b)):
            if isinstance(v, (list, tuple)): x.inputs[i].default_value = v
            else: s.l(v, x.inputs[i])
        return x.outputs[2]
    def bump(s, h, fuerza, dist=0.02, normal=None):
        x = s.n('ShaderNodeBump', Strength=fuerza, Distance=dist); s.l(h, x.inputs['Height'])
        if normal is not None: s.l(normal, x.inputs['Normal'])
        return x.outputs['Normal']
    def horizontal(s):
        """(x + y, z): filas horizontales en paredes de cualquier orientación y en techos."""
        sep = s.n('ShaderNodeSeparateXYZ'); s.l(s.pos(), sep.inputs['Vector'])
        add = s.n('ShaderNodeMath', operation='ADD'); s.l(sep.outputs['X'], add.inputs[0]); s.l(sep.outputs['Y'], add.inputs[1])
        com = s.n('ShaderNodeCombineXYZ'); s.l(add.outputs['Value'], com.inputs['X']); s.l(sep.outputs['Z'], com.inputs['Y'])
        return com.outputs['Vector']
    def ladrillo(s, c1, c2, mortero, ancho, alto, vec, fuerza=0.4):
        br = s.n('ShaderNodeTexBrick', offset=0.5)
        br.inputs['Color1'].default_value = lin(c1); br.inputs['Color2'].default_value = lin(c2); br.inputs['Mortar'].default_value = lin(mortero)
        br.inputs['Scale'].default_value = 1.0; br.inputs['Mortar Size'].default_value = 0.01
        br.inputs['Brick Width'].default_value = ancho; br.inputs['Row Height'].default_value = alto
        s.l(vec, br.inputs['Vector'])
        return br, s.bump(br.outputs['Fac'], fuerza, 0.03)
    def suciedad(s, color, cuanto=0.35, alto=0.9):
        """oscurece cerca del suelo (salpicado de lluvia) y en los rincones (oclusión)."""
        sep = s.n('ShaderNodeSeparateXYZ'); s.l(s.pos(), sep.inputs['Vector'])
        mr = s.n('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0.0; mr.inputs['From Max'].default_value = alto
        mr.inputs['To Min'].default_value = cuanto; mr.inputs['To Max'].default_value = 0.0; s.l(sep.outputs['Z'], mr.inputs['Value'])
        n = s.ruido(3, 4)
        mul = s.n('ShaderNodeMath', operation='MULTIPLY'); s.l(mr.outputs['Result'], mul.inputs[0]); s.l(n, mul.inputs[1])
        mul2 = s.n('ShaderNodeMath', operation='MULTIPLY'); s.l(mul.outputs['Value'], mul2.inputs[0]); mul2.inputs[1].default_value = 2.0
        ao = s.n('ShaderNodeAmbientOcclusion', only_local=True, samples=8); ao.inputs['Distance'].default_value = 0.6
        inv = s.n('ShaderNodeMath', operation='SUBTRACT'); inv.inputs[0].default_value = 1.0; s.l(ao.outputs['AO'], inv.inputs[1])
        m3 = s.n('ShaderNodeMath', operation='MULTIPLY'); s.l(inv.outputs['Value'], m3.inputs[0]); m3.inputs[1].default_value = 0.5
        tot = s.n('ShaderNodeMath', operation='ADD', use_clamp=True); s.l(mul2.outputs['Value'], tot.inputs[0]); s.l(m3.outputs['Value'], tot.inputs[1])
        return lambda base: s.mezcla(tot.outputs['Value'], base, lin(color), 'MULTIPLY')

def prop(nombre, k, d):
    """color que la receta del edificio le puso al material (extras del .glb); si no hay, el de siempre."""
    for mm in bpy.data.materials:
        if mm.name.split('.')[0] == nombre and k in mm.keys(): return str(mm[k])
    return d

MAT = {}
# revoque salpicado: gris beige, grano grueso, más sucio abajo
m = Mat('stucco')
granos = m.n('ShaderNodeTexVoronoi'); granos.inputs['Scale'].default_value = 90.0; m.l(m.pos(), granos.inputs['Vector'])
base = m.rampa(m.ruido(4, 8), prop('stucco', 'c1', '#CBC3B2'), prop('stucco', 'c2', '#DDD6C7'), 0.35, 0.75)
base = m.mezcla(0.35, base, m.rampa(granos.outputs['Distance'], '#B8AF9C', '#E2DCCF', 0.1, 0.6))
sucio = m.suciedad('#8E8371', 0.45, 1.0)
m.l(sucio(base), m.b.inputs['Base Color']); m.b.inputs['Roughness'].default_value = 0.95
m.l(m.bump(granos.outputs['Distance'], 0.35, 0.01, m.bump(m.ruido(25, 8), 0.2, 0.02)), m.b.inputs['Normal']); MAT['stucco'] = m.m
# piedra (frontón, columnas, alféizares)
m = Mat('stone'); c = m.rampa(m.ruido(8, 8), prop('stone', 'c1', '#BFB4A0'), prop('stone', 'c2', '#D6CCB9')); m.l(m.suciedad('#7f7565', 0.3, 0.6)(c), m.b.inputs['Base Color'])
m.b.inputs['Roughness'].default_value = 0.85; m.l(m.bump(m.ruido(30, 8), 0.25), m.b.inputs['Normal']); MAT['stone'] = m.m
# ladrillo
m = Mat('brick'); br, nb = m.ladrillo(prop('brick', 'c1', '#8C4E3A'), prop('brick', 'c2', '#A0614A'), prop('brick', 'mortero', '#B4A792'), 0.23, 0.075, m.horizontal())
var = m.rampa(m.ruido(18, 4), prop('brick', 'v0', '#6E3D2F'), prop('brick', 'v1', '#B07058'), 0.2, 0.8)
m.l(m.mezcla(0.35, br.outputs['Color'], var), m.b.inputs['Base Color']); m.l(nb, m.b.inputs['Normal']); m.b.inputs['Roughness'].default_value = 0.88; MAT['brick'] = m.m
# ladrillo claro (ala nueva del Prep): mismo aparejo, más rosado y con junta clara
m = Mat('brick2'); br, nb = m.ladrillo('#A95D47', '#BB6A52', '#D2C6B6', 0.23, 0.075, m.horizontal())
var = m.rampa(m.ruido(18, 4), '#9E523E', '#C07258', 0.2, 0.8)
m.l(m.mezcla(0.35, br.outputs['Color'], var), m.b.inputs['Base Color']); m.l(nb, m.b.inputs['Normal']); m.b.inputs['Roughness'].default_value = 0.88; MAT['brick2'] = m.m
# lajas de piedra: piedras irregulares (celdas de Voronoi) con junta oscura, p. ej. la escalera del Teatro
m = Mat('laja')
v1 = m.n('ShaderNodeTexVoronoi'); v1.inputs['Scale'].default_value = 2.8; m.l(m.pos(), v1.inputs['Vector'])
v2 = m.n('ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); v2.inputs['Scale'].default_value = 2.8; m.l(m.pos(), v2.inputs['Vector'])
piedra = m.mezcla(0.35, m.rampa(v1.outputs['Color'], '#6A4234', '#B88A6C', 0.0, 1.0), m.rampa(m.ruido(9, 6), '#5C3B2F', '#A27560', 0.2, 0.8))
junta = m.n('ShaderNodeMath', operation='GREATER_THAN'); junta.inputs[1].default_value = 0.035; m.l(v2.outputs['Distance'], junta.inputs[0])
m.l(m.mezcla(junta.outputs['Value'], lin('#4E453D'), piedra), m.b.inputs['Base Color'])
m.l(m.bump(v2.outputs['Distance'], 0.8, 0.04, m.bump(m.ruido(14, 8), 0.3, 0.01)), m.b.inputs['Normal']); m.b.inputs['Roughness'].default_value = 0.9; MAT['laja'] = m.m
# tablas de madera horizontales pintadas de blanco (Pavilion): la veta se marca bajo la pintura, junta oscura entre tablas
m = Mat('tablas'); br, nb = m.ladrillo('#EEEBE3', '#F4F2EC', '#7A776F', 30.0, 0.16, m.horizontal(), 0.7)
vt = m.n('ShaderNodeTexWave', wave_type='BANDS', bands_direction='Y'); vt.inputs['Scale'].default_value = 9.0; vt.inputs['Distortion'].default_value = 9.0; vt.inputs['Detail'].default_value = 6.0
mp = m.n('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (0.08, 1.0, 1.0); m.l(m.horizontal(), mp.inputs['Vector']); m.l(mp.outputs['Vector'], vt.inputs['Vector'])
veta = m.rampa(vt.outputs['Fac'], '#D8D3C8', '#FFFFFF', 0.25, 0.75)
m.l(m.suciedad('#7E6A50', 0.3, 0.8)(m.mezcla(0.55, br.outputs['Color'], veta, 'MULTIPLY')), m.b.inputs['Base Color'])
m.l(m.bump(vt.outputs['Fac'], 0.25, 0.006, nb), m.b.inputs['Normal']); m.b.inputs['Roughness'].default_value = 0.65; MAT['tablas'] = m.m
# revoque salpicado gris (costados de Admisiones)
m = Mat('salpicado'); g = m.n('ShaderNodeTexVoronoi'); g.inputs['Scale'].default_value = 140.0; m.l(m.pos(), g.inputs['Vector'])
m.l(m.suciedad('#6E6A62', 0.35, 1.0)(m.mezcla(0.4, m.rampa(m.ruido(5, 8), '#9A978F', '#B3B0A8'), m.rampa(g.outputs['Distance'], '#8C8981', '#C2BFB7', 0.1, 0.6))), m.b.inputs['Base Color'])
m.l(m.bump(g.outputs['Distance'], 0.6, 0.015), m.b.inputs['Normal']); m.b.inputs['Roughness'].default_value = 1.0; MAT['salpicado'] = m.m
# chapa pintada (techos de chapa)
m = Mat('chapa'); m.l(m.rampa(m.ruido(6, 6), '#7E3326', '#9A4433'), m.b.inputs['Base Color']); m.b.inputs['Metallic'].default_value = 0.35; m.b.inputs['Roughness'].default_value = 0.45; MAT['chapa'] = m.m
# tejas planas con liquen
m = Mat('roof'); br, nb = m.ladrillo(prop('roof', 'c1', '#7A3E2B'), prop('roof', 'c2', '#8F4F36'), '#24130d', 0.24, 0.12, m.horizontal(), 0.9)
var = m.rampa(m.ruido(9, 3), prop('roof', 'v0', '#5E3427'), prop('roof', 'v1', '#9A5838'), 0.25, 0.8)
teja = m.mezcla(0.45, br.outputs['Color'], var)
lich = m.rampa(m.ruido(7, 10), '#000000', '#FFFFFF', 0.48, 0.66)
teja = m.mezcla(lich, teja, lin('#4a3a30'))
lich2 = m.rampa(m.ruido(13, 10), '#000000', '#FFFFFF', 0.66, 0.74)
teja = m.mezcla(lich2, teja, lin(prop('roof', 'liquen', '#a8957c')))
m.l(teja, m.b.inputs['Base Color']); m.l(nb, m.b.inputs['Normal']); m.b.inputs['Roughness'].default_value = 0.88; MAT['roof'] = m.m
m = Mat('flat'); m.l(m.rampa(m.ruido(4), '#A6ABAD', '#C3C7C8'), m.b.inputs['Base Color']); m.b.inputs['Metallic'].default_value = 0.4; m.b.inputs['Roughness'].default_value = 0.5; MAT['flat'] = m.m
for k, col, rug, met in (('white', '#E6E2D8', 0.5, 0), ('frame', '#3A2A20', 0.45, 0), ('dark', '#25292C', 0.4, 0.6),
                         ('interior', '#17130F', 1.0, 0), ('shutter', '#2B4433', 0.55, 0), ('reloj', '#F3F0E7', 0.3, 0), ('linea', '#E2BC28', 0.6, 0)):
    m = Mat(k); m.b.inputs['Base Color'].default_value = lin(col); m.b.inputs['Roughness'].default_value = rug; m.b.inputs['Metallic'].default_value = met; MAT[k] = m.m
m = Mat('wood'); m.l(m.rampa(m.ruido(40, 3), '#6B4220', '#93602F'), m.b.inputs['Base Color']); m.b.inputs['Roughness'].default_value = 0.45; MAT['wood'] = m.m
m = Mat('lead'); m.l(m.rampa(m.ruido(5), '#8E979E', '#B7BEC4'), m.b.inputs['Base Color']); m.b.inputs['Metallic'].default_value = 0.85; m.b.inputs['Roughness'].default_value = 0.35; MAT['lead'] = m.m
m = Mat('blind'); m.b.inputs['Base Color'].default_value = lin('#E3DED3'); m.b.inputs['Roughness'].default_value = 0.8
m.b.inputs['Subsurface Weight'].default_value = 0.3; MAT['blind'] = m.m
for k, prendido in (('glassOff', False), ('glass', True)):   # vidrio de verdad: refleja y deja ver la cortina
    m = Mat(k); m.b.inputs['Base Color'].default_value = (0.95, 0.97, 0.98, 1); m.b.inputs['Roughness'].default_value = 0.0
    m.b.inputs['Transmission Weight'].default_value = 1.0; m.b.inputs['IOR'].default_value = 1.5
    if prendido and noche: m.b.inputs['Emission Color'].default_value = lin('#FFC477'); m.b.inputs['Emission Strength'].default_value = 3.0
    MAT[k] = m.m
m = Mat('adoquin'); br, nb = m.ladrillo('#7a5446', '#8e6a5c', '#3f3833', 0.2, 0.1, m.pos(), 0.9)
m.l(m.mezcla(0.4, br.outputs['Color'], m.rampa(m.ruido(6), '#5d473f', '#93786c')), m.b.inputs['Base Color']); m.l(nb, m.b.inputs['Normal']); m.b.inputs['Roughness'].default_value = 0.9; MAT['adoquin'] = m.m
m = Mat('losa'); m.l(m.suciedad('#6b6658', 0.2, 0.3)(m.rampa(m.ruido(6), '#9C978C', '#B8B3A8')), m.b.inputs['Base Color']); m.b.inputs['Roughness'].default_value = 0.9; MAT['losa'] = m.m
m = Mat('vitral')   # vitral: de afuera se ve oscuro con reflejos y algo de color; de noche brilla
m.l(m.rampa(m.ruido(14, 2), '#2a3552', '#5a2c2c', 0.3, 0.7), m.b.inputs['Base Color']); m.b.inputs['Roughness'].default_value = 0.05; m.b.inputs['Metallic'].default_value = 0.3
m.b.inputs['Coat Weight'].default_value = 1.0
if noche: m.l(m.rampa(m.ruido(14, 2), '#E0A040', '#C04030'), m.b.inputs['Emission Color']); m.b.inputs['Emission Strength'].default_value = 2.0
MAT['vitral'] = m.m
m = Mat('palma'); m.l(m.rampa(m.ruido(8), '#2C4A1C', '#5E7A34'), m.b.inputs['Base Color']); m.b.inputs['Roughness'].default_value = 0.7; MAT['palma'] = m.m
m = Mat('asfalto'); m.l(m.rampa(m.ruido(40), '#3c3f43', '#55585c'), m.b.inputs['Base Color']); m.b.inputs['Roughness'].default_value = 0.9; MAT['asfalto'] = m.m
m = Mat('farol'); m.b.inputs['Base Color'].default_value = lin('#FFF4DA')
if noche: m.b.inputs['Emission Color'].default_value = lin('#FFD28A'); m.b.inputs['Emission Strength'].default_value = 30.0
MAT['farol'] = m.m
m = Mat('copa'); m.l(m.rampa(m.ruido(3), '#1d3014', '#2c4520'), m.b.inputs['Base Color']); m.b.inputs['Roughness'].default_value = 0.9; MAT['hoja'] = m.m
m = Mat('cedro'); m.b.inputs['Base Color'].default_value = lin('#1a2a1d'); m.b.inputs['Roughness'].default_value = 0.95; MAT['cedro'] = m.m
m = Mat('tronco'); m.l(m.rampa(m.ruido(20), '#2e231a', '#4a3a2c'), m.b.inputs['Base Color']); m.l(m.bump(m.ruido(40, 8), 0.6), m.b.inputs['Normal']); m.b.inputs['Roughness'].default_value = 0.95; MAT['tronco'] = m.m

# ---------- hojas (tarjetas con forma de hoja, para instanciar) ----------
oculto = bpy.data.collections.new('hojas'); sc.collection.children.link(oculto)
def hoja(nombre, c0, c1, ancho, largo):
    me = bpy.data.meshes.new(nombre)
    me.from_pydata([(-ancho / 2, 0, 0), (ancho / 2, 0, 0), (ancho / 2, largo, 0), (-ancho / 2, largo, 0)], [], [(0, 1, 2, 3)])
    me.uv_layers.new(); uv = me.uv_layers[0].data
    for i, (u, v) in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): uv[i].uv = (u, v)
    ob = bpy.data.objects.new(nombre, me); oculto.objects.link(ob); ob.location = (0, 0, -500)
    m = Mat(nombre + '_m')
    tc = m.n('ShaderNodeTexCoord'); mp = m.n('ShaderNodeMapping'); m.l(tc.outputs['UV'], mp.inputs['Vector'])
    mp.inputs['Location'].default_value = (-1.0, -1.0, 0); mp.inputs['Scale'].default_value = (2.0, 2.0, 1)
    gr = m.n('ShaderNodeTexGradient', gradient_type='SPHERICAL'); m.l(mp.outputs['Vector'], gr.inputs['Vector'])
    gt = m.n('ShaderNodeMath', operation='GREATER_THAN'); gt.inputs[1].default_value = 0.02; m.l(gr.outputs['Fac'], gt.inputs[0])
    oi = m.n('ShaderNodeObjectInfo'); col = m.rampa(oi.outputs['Random'], c0, c1, 0.0, 1.0)
    m.l(col, m.b.inputs['Base Color']); m.b.inputs['Roughness'].default_value = 0.6
    tr = m.n('ShaderNodeBsdfTranslucent'); m.l(col, tr.inputs['Color'])
    mixl = m.n('ShaderNodeMixShader'); mixl.inputs['Fac'].default_value = 0.25; m.l(m.b.outputs['BSDF'], mixl.inputs[1]); m.l(tr.outputs['BSDF'], mixl.inputs[2])
    tp = m.n('ShaderNodeBsdfTransparent'); mx = m.n('ShaderNodeMixShader'); m.l(gt.outputs['Value'], mx.inputs['Fac'])
    m.l(tp.outputs['BSDF'], mx.inputs[1]); m.l(mixl.outputs['Shader'], mx.inputs[2]); m.l(mx.outputs['Shader'], m.out.inputs['Surface'])
    ob.data.materials.append(m.m)
    return ob
HOJA = hoja('hoja', '#284A1C', '#5E8A34', 0.16, 0.24)
FLOR = hoja('flor', '#8A72C8', '#BBA6E6', 0.13, 0.2)
AGUJA = hoja('aguja', '#18281B', '#34503A', 0.12, 0.36)

def follaje(o, inst, cuantas, tam):
    o.modifiers.new('hojas', 'PARTICLE_SYSTEM')
    ps = o.particle_systems[-1].settings
    ps.type = 'HAIR'; ps.use_advanced_hair = True; ps.count = cuantas; ps.hair_length = 0.3
    ps.emit_from = 'FACE'; ps.distribution = 'RAND'; ps.use_emit_random = True
    ps.render_type = 'OBJECT'; ps.instance_object = inst
    ps.particle_size = tam; ps.size_random = 0.5
    ps.use_rotations = True; ps.rotation_mode = 'NOR'; ps.rotation_factor_random = 0.9; ps.phase_factor_random = 2.0
    o.show_instancer_for_render = True

def suave(o):
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.002); bm.to_mesh(o.data); bm.free()
    for p in o.data.polygons: p.use_smooth = True

hojas_total = 0
for o in sc.objects:
    if o.type == 'MESH' and o.data.materials and o.data.materials[0] and 'flor' in o.data.materials[0].keys(): o['_flor'] = 1
# nivel 2: tierra removida (Hockey Pavilion) y alias de los solados que usan la textura de hormigón sin color propio
m = Mat('tierra'); col = m.rampa(m.ruido(3, 6), '#5E4632', '#8A6A4A', 0.3, 0.75)
m.l(col, m.b.inputs['Base Color']); m.l(m.bump(m.ruido(25, 6), 0.4, 0.01), m.b.inputs['Normal']); m.b.inputs['Roughness'].default_value = 0.97; MAT['tierra'] = m.m
MAT['hormigon'] = MAT['losa']; MAT['lajas'] = MAT['losa']
MAT['baldosas'] = MAT['losa']; MAT['vereda'] = MAT['losa']; MAT['ripio'] = MAT['tierra']   # pisos de las recetas del nivel 2 sin material propio (salían blancos)
PISOS = {'baldosa': 'adoquin', 'ladrillo': 'adoquin', 'cantero': 'tierra'}
for o in list(sc.objects):
    if o.type != 'MESH' or oculto in o.users_collection: continue
    clave = o.data.materials[0].name.split('.')[0] if o.data.materials else ''
    if clave == 'franja': bpy.data.objects.remove(o); continue
    if clave in MAT:
        o.data.materials.clear(); o.data.materials.append(MAT[clave])
    elif clave in PISOS:
        # pisos con textura en la app y sin color propio: llegan blancos del glb (si traen color, como la terraza gris del Hockey Pavilion, se respeta)
        bs = o.data.materials[0].node_tree.nodes.get('Principled BSDF') if o.data.materials[0].use_nodes else None
        if bs and min(bs.inputs['Base Color'].default_value[:3]) > 0.7:
            o.data.materials.clear(); o.data.materials.append(MAT[PISOS[clave]])
    if clave in ('hoja', 'cedro', 'tronco', 'stone', 'dark', 'lead', 'reloj', 'farol'): suave(o)
    if clave == 'hoja':
        # la copa del kit son tarjetas grandes: en el render solo se ven las hojas que nacen de ellas
        r = max(o.dimensions) / 2; n = int(min(40000, 320 * 4 * math.pi * r * r)); hojas_total += n
        follaje(o, FLOR if o.get('_flor') else HOJA, n, 1.5 + 0.1 * r); o.show_instancer_for_render = False
    elif clave == 'cedro':
        r = max(o.dimensions[0], o.dimensions[1]) / 2; n = int(min(16000, 160 * math.pi * r * r * 1.6)); hojas_total += n
        follaje(o, AGUJA, n * 2, 2.2)
        o.show_instancer_for_render = False   # el cono no se ve: sólo las agujas, así la silueta queda despareja como un cedro real
        ps = o.particle_systems[-1].settings; ps.size_random = 0.7; ps.rotation_factor_random = 1.0
print('hojas', hojas_total, flush=True)

# ---------- pasto con franjas de corte ----------
bpy.ops.mesh.primitive_plane_add(size=1400, location=(0, 0, 0))
g = bpy.context.object; m = Mat('pasto')
fino = m.ruido(300, 3); medio = m.ruido(0.15, 6)
col = m.rampa(medio, '#2D4E17', '#5A7F31', 0.3, 0.75)
col = m.mezcla(m.rampa(m.ruido(1.2, 8), '#000000', '#FFFFFF', 0.45, 0.65), col, lin('#6F8A3A'))
col = m.mezcla(0.25, col, m.rampa(fino, '#2a4a18', '#79A04A'))
sep = m.n('ShaderNodeSeparateXYZ'); m.l(m.pos(), sep.inputs['Vector'])
mul = m.n('ShaderNodeMath', operation='MULTIPLY'); mul.inputs[1].default_value = math.pi / 9; m.l(sep.outputs['X'], mul.inputs[0])
wv = m.n('ShaderNodeMath', operation='SINE'); m.l(mul.outputs['Value'], wv.inputs[0])
st = m.n('ShaderNodeMath', operation='GREATER_THAN'); st.inputs[1].default_value = 0.0; m.l(wv.outputs['Value'], st.inputs[0])
lejos = m.n('ShaderNodeMath', operation='LESS_THAN'); lejos.inputs[1].default_value = -40; m.l(sep.outputs['Y'], lejos.inputs[0])
fr = m.n('ShaderNodeMath', operation='MULTIPLY'); m.l(st.outputs['Value'], fr.inputs[0]); m.l(lejos.outputs['Value'], fr.inputs[1])
fr2 = m.n('ShaderNodeMath', operation='MULTIPLY'); fr2.inputs[1].default_value = 0.2; m.l(fr.outputs['Value'], fr2.inputs[0])
col = m.mezcla(fr2.outputs['Value'], col, lin('#86AA55'))
m.l(col, m.b.inputs['Base Color']); m.l(m.bump(fino, 0.6, 0.02), m.b.inputs['Normal']); m.b.inputs['Roughness'].default_value = 0.95
g.data.materials.append(m.m)

# ---------- cielo y sol (misma lógica de hora que la página) ----------
t = min(max((HORA - 6) / 14, 0), 1)
el = math.sin(t * math.pi) * 60 - (max(HORA - 20, 0) * 7) - (2 if HORA < 6.6 else 0)
az = -110 + 220 * t
world = bpy.data.worlds.new('cielo'); sc.world = world; world.use_nodes = True; wn = world.node_tree; wn.nodes.clear()
sky = wn.nodes.new('ShaderNodeTexSky')
for tipo in ('MULTIPLE_SCATTERING', 'NISHITA', 'HOSEK_WILKIE'):
    try: sky.sky_type = tipo; break
    except Exception: pass
rot = math.radians(az)
try:
    sky.sun_elevation = math.radians(max(el, -8)); sky.sun_rotation = math.pi / 2 - rot + math.pi
    sky.altitude = 30; sky.air_density = 1.0; sky.dust_density = 1.5; sky.sun_disc = False
except Exception: pass
bg = wn.nodes.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value = 0.045
wo = wn.nodes.new('ShaderNodeOutputWorld'); wn.links.new(sky.outputs['Color'], bg.inputs['Color']); wn.links.new(bg.outputs['Background'], wo.inputs['Surface'])
if el <= 0:
    wn.links.remove(bg.inputs['Color'].links[0]); bg.inputs['Color'].default_value = (0.004, 0.007, 0.02, 1); bg.inputs['Strength'].default_value = 1.0
d = Vector((math.sin(rot) * math.cos(math.radians(el)), -math.cos(rot) * math.cos(math.radians(el)), math.sin(math.radians(el))))
sol = bpy.data.lights.new('sol', 'SUN'); sol.angle = math.radians(0.55)
sol.energy = 3.2 if el > 0 else 0.15
if el <= 0: sol.color = (0.6, 0.7, 1.0); d = Vector((-0.5, -0.4, 0.75))
elif el < 15: sol.color = (1.0, 0.75, 0.5)
so = bpy.data.objects.new('sol', sol); sc.collection.objects.link(so)
so.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
if noche:   # una luz en cada farol del modelo
    for f in [o for o in sc.objects if o.type == 'MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name.startswith('farol')]:
        cen = sum((f.matrix_world @ Vector(c) for c in f.bound_box), Vector()) / 8
        L = bpy.data.lights.new('farol', 'POINT'); L.energy = 250; L.color = (1.0, 0.78, 0.48); L.shadow_soft_size = 0.2
        lo = bpy.data.objects.new('farol', L); lo.location = cen - Vector((0, 0, 0.15)); sc.collection.objects.link(lo)

# ---------- cámara (mismas vistas que la página; three (x,y,z) -> Blender (x,-z,y)) ----------
VISTAS = {'frente': ((0, 3.2, 34), (0, 6.4, -4), 40), 'lejos': ((6, 2.2, 115), (0, 6, -6), 22),
          'dron': ((0, 42, 58), (0, 3, -9), 40), 'atras': ((-14, 30, -80), (0, 3, -14), 40)}
if ',' in VISTA:
    n = [float(x) for x in VISTA.split(',')]; p, tg, fov = n[0:3], n[3:6], n[6]
else:
    p, tg, fov = VISTAS[VISTA]
cam = bpy.data.cameras.new('cam'); cam.sensor_fit = 'VERTICAL'; cam.angle_y = math.radians(fov)
co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
co.location = (p[0], -p[2], p[1])
co.rotation_euler = (Vector((tg[0], -tg[2], tg[1])) - co.location).to_track_quat('-Z', 'Y').to_euler()

# ---------- render ----------
sc.render.engine = 'CYCLES'
sc.cycles.samples = MUESTRAS; sc.cycles.use_denoising = True
sc.cycles.max_bounces = 8; sc.cycles.transparent_max_bounces = 16
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast' if el > 0 else 'None'
sc.view_settings.exposure = 0.0 if el > 0 else 0.6
sc.render.resolution_x, sc.render.resolution_y = 1600, 1000
sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = OUT
print('render', VISTA, HORA, 'elev', round(el, 1), flush=True)
bpy.ops.render.render(write_still=True)
print('listo', OUT, flush=True)
