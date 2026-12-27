"""Image de partage de l'accueil, dessinée en 3D avec Blender : python partage/accueil.py

Abdy sort d'une fenêtre de navigateur, avec son nom en lettres 3D et ses six projets autour.
Il faut Python 3.13 et `pip install bpy fonttools brotli`. Compter environ 6 minutes par langue sur un processeur à 4 cœurs.
Pour un essai rapide : python partage/accueil.py essai

Mêmes règles que build.mjs : le nom et le visage tiennent dans le carré du centre, et l'image pèse moins de 300 ko.
"""
import math
import sys
import tempfile
from pathlib import Path

import bpy  # avant bmesh et mathutils, qui viennent avec lui
import bmesh
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from mathutils import Vector

VERSION = 1  # le même numéro que dans build.mjs et src/head.ts
ESSAI = 'essai' in sys.argv
RACINE = Path(__file__).resolve().parent.parent
POLICE = RACINE / 'node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2'
METIER = {'en': 'Developer and designer', 'fr': 'Développeur et designer'}
# Capture, couleur du cadre, place (x, y, z) et inclinaison en degrés
ECRANS = [
    ('mauritanie-1', '#1f9a50', (-4.3, .9, 2.5), (-12, 3, 18)), ('gravity-1', '#9072ff', (4.3, .9, 2.5), (-12, -3, -18)),
    ('pharmacie-1', '#58b4ff', (-4.85, .1, .92), (-12, -4, 24)), ('humanity-1', '#f2c230', (4.85, .1, .92), (-12, 4, -24)),
    ('litha-1', '#f28a2a', (-4.35, -1.5, -.32), (-12, 3, 18)), ('cinescope-1', '#ff4d7d', (4.35, -1.5, -.32), (-12, -3, -18)),
]
CAMERA, VISE = Vector((0, -16.5, 6.4)), Vector((0, -.4, .52))


def rvb(hexa):
    valeurs = [int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in valeurs)


def degres(*angles):
    return [math.radians(a) for a in angles]


def ajouter(objet):
    bpy.context.scene.collection.objects.link(objet)
    return objet


def matiere(couleur, rugosite=.35, lueur=0, vernis=0):
    m = bpy.data.materials.new('matiere')
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF'].inputs
    p['Base Color'].default_value = p['Emission Color'].default_value = (*rvb(couleur), 1)
    p['Roughness'].default_value, p['Emission Strength'].default_value, p['Coat Weight'].default_value = rugosite, lueur, vernis
    return m


def matiere_image(fichier, reflet=0, decoupe=False):
    """L'image garde ses vraies couleurs : elle éclaire elle-même, sans dépendre des lampes."""
    m = bpy.data.materials.new('image')
    m.use_nodes = True
    arbre = m.node_tree
    arbre.nodes.clear()
    image = arbre.nodes.new('ShaderNodeTexImage')
    image.image, image.interpolation = bpy.data.images.load(str(fichier)), 'Cubic'
    rendu = arbre.nodes.new('ShaderNodeEmission')
    arbre.links.new(image.outputs['Color'], rendu.inputs['Color'])

    def melange(facteur, a, b):
        noeud = arbre.nodes.new('ShaderNodeMixShader')
        if isinstance(facteur, float):
            noeud.inputs[0].default_value = facteur
        else:
            arbre.links.new(facteur, noeud.inputs[0])
        arbre.links.new(a.outputs[0], noeud.inputs[1])
        arbre.links.new(b.outputs[0], noeud.inputs[2])
        return noeud

    if reflet:
        brillant = arbre.nodes.new('ShaderNodeBsdfGlossy')
        brillant.inputs['Roughness'].default_value = .12
        rendu = melange(reflet, rendu, brillant)
    if decoupe:
        rendu = melange(image.outputs['Alpha'], arbre.nodes.new('ShaderNodeBsdfTransparent'), rendu)
    sortie = arbre.nodes.new('ShaderNodeOutputMaterial')
    arbre.links.new(rendu.outputs[0], sortie.inputs['Surface'])
    return m


def contour(largeur, hauteur, rayon, pas=10):
    points = []
    for sx, sy, depart in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(pas + 1):
            a = math.radians(depart + i * 90 / pas)
            points.append((sx * (largeur / 2 - rayon) + rayon * math.cos(a), sy * (hauteur / 2 - rayon) + rayon * math.sin(a)))
    return points


def bloc(points, epaisseur, m, place=(0, 0, 0), a_plat=False, biseau=.05, parent=None):
    """Donne de l'épaisseur à un contour, posé au sol ou debout face à la caméra."""
    n = len(points)
    if a_plat:
        sommets = [(x, y, 0) for x, y in points] + [(x, y, -epaisseur) for x, y in points]
    else:
        sommets = [(x, 0, z) for x, z in points] + [(x, epaisseur, z) for x, z in points]
    faces = [list(range(n)), list(range(n, 2 * n))[::-1]] + [[i, i + n, (i + 1) % n + n, (i + 1) % n] for i in range(n)]
    maille = bpy.data.meshes.new('bloc')
    maille.from_pydata(sommets, [], faces)
    forme = bmesh.new()
    forme.from_mesh(maille)
    bmesh.ops.recalc_face_normals(forme, faces=forme.faces)
    forme.to_mesh(maille)
    forme.free()
    maille.materials.append(m)
    objet = ajouter(bpy.data.objects.new('bloc', maille))
    objet.location, objet.parent = place, parent
    arrondi = objet.modifiers.new('biseau', 'BEVEL')
    arrondi.width, arrondi.segments, arrondi.limit_method = biseau, 4, 'ANGLE'
    return objet


def panneau(largeur, hauteur, m, place, parent=None, rayon=0, x0=None, z0=None, couvrir=None):
    """Une surface plate qui porte une image. `couvrir` (hauteur / largeur de l'image) la recadre par le bas au lieu de la déformer."""
    x0, z0 = -largeur / 2 if x0 is None else x0, -hauteur / 2 if z0 is None else z0
    points = contour(largeur, hauteur, rayon) if rayon else [(largeur / 2, hauteur / 2), (-largeur / 2, hauteur / 2), (-largeur / 2, -hauteur / 2), (largeur / 2, -hauteur / 2)]
    points = [(x + largeur / 2 + x0, z + hauteur / 2 + z0) for x, z in points]
    maille = bpy.data.meshes.new('panneau')
    maille.from_pydata([(x, 0, z) for x, z in points], [], [list(range(len(points)))])
    maille.materials.append(m)
    uv = maille.uv_layers.new()
    part = min(1, hauteur / largeur / couvrir) if couvrir else 1
    for boucle in maille.loops:
        x, _, z = maille.vertices[boucle.vertex_index].co
        uv.data[boucle.index].uv = ((x - x0) / largeur, 1 - part * (1 - (z - z0) / hauteur))
    objet = ajouter(bpy.data.objects.new('panneau', maille))
    objet.location, objet.parent = place, parent
    return objet


def texte(mots, police, taille, place, relief, face, cote, incline=77, biseau=.012, parent=None):
    courbe = bpy.data.curves.new(mots, 'FONT')
    courbe.body, courbe.font, courbe.size, courbe.extrude = mots, police, taille, relief
    courbe.bevel_depth, courbe.bevel_resolution, courbe.align_x, courbe.space_character, courbe.resolution_u = biseau, 3, 'CENTER', .965, 16
    provisoire = ajouter(bpy.data.objects.new(mots, courbe))
    maille = bpy.data.meshes.new_from_object(provisoire.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(provisoire)
    maille.materials.clear()
    maille.materials.append(face)
    maille.materials.append(cote)
    for polygone in maille.polygons:
        polygone.material_index = 0 if polygone.normal.z > .6 else 1
    objet = ajouter(bpy.data.objects.new(mots, maille))
    objet.location, objet.rotation_euler, objet.parent = place, degres(incline, 0, 0), parent
    return objet


def support(place, rotation):
    objet = ajouter(bpy.data.objects.new('support', None))
    objet.location, objet.rotation_euler = place, degres(*rotation)
    return objet


def lampe(place, vers, taille, force, couleur='#ffffff'):
    donnees = bpy.data.lights.new('lampe', 'AREA')
    donnees.size, donnees.energy, donnees.color = taille, force, rvb(couleur)
    objet = ajouter(bpy.data.objects.new('lampe', donnees))
    objet.location, objet.rotation_euler = place, (Vector(vers) - Vector(place)).to_track_quat('-Z', 'Y').to_euler()


def scene(langue, gras, moyen):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    gras, moyen = bpy.data.fonts.load(gras), bpy.data.fonts.load(moyen)
    blanc, cote, gris = matiere('#ffffff', .3, .55, .3), matiere('#1f5fee', .5), matiere('#28406f', .6)

    # Le fond : une seule courbe bleue, du sol au ciel
    profil = [(-40, -1.3), (14, -1.3)] + [(14 + 9 * math.sin(t / 12 * math.pi / 2), -1.3 + 9 * (1 - math.cos(t / 12 * math.pi / 2))) for t in range(1, 13)] + [(23, 40)]
    n = len(profil)
    fond = bpy.data.meshes.new('fond')
    fond.from_pydata([(x, y, z) for x in (-60, 60) for y, z in profil], [], [[i, i + n, i + n + 1, i + 1] for i in range(n - 1)])
    fond.materials.append(matiere('#0b54e8', .95, .62))
    fond.polygons.foreach_set('use_smooth', [True] * (n - 1))
    ajouter(bpy.data.objects.new('fond', fond))
    bloc(contour(7.3, 3.3, .55), .5, matiere('#2d74fa', .5, .14, .15), (0, -2, -.43), a_plat=True)
    bloc(contour(9.3, 5.6, .8), .5, matiere('#0d55e6', .5, .14, .15), (0, -2.4, -.86), a_plat=True)

    # La fenêtre du navigateur
    y, largeur, hauteur, z = .55, 5.5, 4.25, 1.22
    haut = z + hauteur / 2 - .34
    bloc(contour(largeur, hauteur, .3), .22, matiere('#ffffff', .35, .42, .2), (0, y, z), biseau=.04)
    bloc(contour(largeur - .34, hauteur - .86, .14), .05, matiere('#9cc4ff', .6, .35), (0, y - .03, z - .26), biseau=.01)
    bloc(contour(3.3, .36, .18), .04, matiere('#d9e6fb', .6, .15), (.45, y - .03, haut), biseau=.01)
    texte('abdy-mohameden.vercel.app', moyen, .225, (.45, y - .06, haut - .075), .004, gris, gris, 90, 0)
    for i, couleur in enumerate(('#ff5f6d', '#ffc24d', '#2fc46b')):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.095, segments=40, ring_count=20, location=(-largeur / 2 + .36 + i * .27, y - .02, haut))
        bpy.context.object.scale.y = .6
        bpy.context.object.data.materials.append(matiere(couleur, .3, .2, .4))
        bpy.ops.object.shade_smooth()

    # Le portrait, juste derrière les lettres
    portrait = bpy.data.images.load(str(RACINE / 'partage/portrait.webp'))
    large = 3.98
    corps = panneau(large, large * portrait.size[1] / portrait.size[0], matiere_image(RACINE / 'partage/portrait.webp', decoupe=True), (0, -2.34, -.5), x0=-.477 * large, z0=0)
    corps.rotation_euler[0] = -math.atan2(CAMERA.z - VISE.z, 15.5) * .6

    # Les six projets
    for nom, couleur, place, rotation in ECRANS:
        e = support(place, rotation)
        fichier = RACINE / f'src/assets/projects/{nom}.webp'
        taille = bpy.data.images.load(str(fichier)).size
        bloc(contour(2.59, 1.671, .2), .11, matiere(couleur, .25, .12, .6), parent=e, biseau=.03)
        panneau(2.45, 1.531, matiere_image(fichier, reflet=.045), (0, -.012, 0), e, rayon=.13, couvrir=taille[1] / taille[0])

    # Deux touches : le code et le design
    code, design = support((-2.42, -1, 1.32), (-10, 5, 16)), support((2.42, -1, 1.32), (-10, -5, -16))
    bloc(contour(1.02, 1.02, .24), .26, matiere('#0a3cb4', .3, .12, .5), parent=code, biseau=.07)
    texte('</>', gras, .5, (0, -.03, -.165), .04, blanc, blanc, 90, .008, code)
    bloc(contour(1.02, 1.02, .24), .26, matiere('#ffffff', .3, .12, .5), parent=design, biseau=.07)
    fleche = [(.235, -.075), (.03, -.09), (.135, -.31), (.03, -.36), (-.075, -.135), (-.22, -.27), (-.22, .32)]
    bloc(fleche, .1, matiere('#0b54e8', .35, .1, .4), (0, -.09, 0), biseau=.02, parent=design)

    texte('Abdy Mohameden', gras, .805, (0, -2.78, -.235), .13, blanc, cote)
    texte(METIER[langue], moyen, .5, (0, -3.98, -.7), .06, blanc, cote, biseau=.007)

    lampe((-7, -8, 11), (0, 0, 0), 6, 820)
    lampe((9, -6, 7), (0, 0, 1), 7, 330, '#cfe0ff')
    lampe((0, 9, 9), (0, 0, 0), 7, 620, '#dbe8ff')
    s.world = bpy.data.worlds.new('ciel')
    s.world.use_nodes = True
    ciel = s.world.node_tree.nodes['Background'].inputs
    ciel[0].default_value, ciel[1].default_value = (*rvb('#d3e2ff'), 1), .55

    objectif = bpy.data.cameras.new('camera')
    objectif.lens = 48
    s.camera = ajouter(bpy.data.objects.new('camera', objectif))
    s.camera.location, s.camera.rotation_euler = CAMERA, (VISE - CAMERA).to_track_quat('-Z', 'Y').to_euler()

    s.render.engine = 'CYCLES'
    s.cycles.samples, s.cycles.max_bounces, s.cycles.use_denoising = 12 if ESSAI else 200, 5, True
    s.view_settings.view_transform = 'Standard'
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = 1200, 630, 60 if ESSAI else 100
    s.render.image_settings.file_format, s.render.image_settings.quality = 'JPEG', 90
    dossier = Path(tempfile.gettempdir()) if ESSAI else RACINE / 'public/partage'
    s.render.filepath = str(dossier / f'accueil-{langue}-{VERSION}.jpg')
    bpy.ops.render.render(write_still=True)


with tempfile.TemporaryDirectory() as dossier:
    polices = []
    for graisse in (800, 600):  # Blender ne lit pas le format des polices du web
        police = TTFont(POLICE)
        police.flavor = None
        instancer.instantiateVariableFont(police, {'wght': graisse}, inplace=True)
        polices.append(f'{dossier}/{graisse}.ttf')
        police.save(polices[-1])
    for langue in [l for l in METIER if l in sys.argv] or METIER:
        scene(langue, *polices)
