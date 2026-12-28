"""Affiche personnelle d'Abdy Mohameden, « la personne derrière le code » : une pièce construite avec ses projets.

    python affiche/source/affiche.py            écrit le projet Blender (abdy_personal_poster.blend)
    python affiche/source/affiche.py rendu 4x5  rouvre ce projet et calcule l'image finale (4x5 ou carre)
    python affiche/source/affiche.py essai 4x5  petite image rapide, à côté du projet

Il faut Python 3.13 et `pip install bpy==5.3.1 fonttools brotli`.
"""
import math
import sys
import tempfile
from pathlib import Path

import bpy  # avant bmesh, mathutils et numpy, qui viennent avec lui
import bmesh
import numpy as np
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from mathutils import Vector

ICI = Path(__file__).resolve().parent
SORTIE, RACINE = ICI.parent, ICI.parent.parent
PROJET = SORTIE / 'abdy_personal_poster.blend'
POLICE = RACINE / 'node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2'
FORMATS = {'4x5': ('Affiche 4x5', 2700, 'abdy_personal_poster_4x5.png'), 'carre': ('Affiche carrée', 2160, 'abdy_personal_poster_square.png')}

BLEU, NUIT = '#0b54e8', '#0a1b38'  # les couleurs du site
CAMERA = Vector((0, -13, 4.2))
OUVERTURE = 34  # degrés entre le fond et chaque mur

# Ce qui change d'un format à l'autre. `cadre` : largeur vue et bas de l'image, en mètres, au niveau du portrait (y = 0).
# `nom` et `infos` sont aussi des hauteurs dans l'image, voir `place_image`.
REGLAGES = {
    '4x5': dict(cadre=(7.4, -2.12), nom=(-.44, .66), infos=(-1.25, -1.6, -1.87)),
    'carre': dict(cadre=(7.6, -.5), nom=(.98,), infos=(.32, -.02, -.28)),
}
ECRAN, RANGS, HAUT = (3.35, 2.08), (5.7, 3.27), 6.96
COIN = .15  # entre l'angle des deux murs et les écrans
# Capture, titre, part gardée de la capture et début de cette part à gauche. Rang du haut puis rang du bas ; le côté caché par la tête est toujours le moins utile de la capture.
MURS = {
    -1: [('mauritanie-1', 'Mauritanie Explorer', .9, .05), ('litha-1', 'Litha Coffee Loader', .77, .035)],
    1: [('gravity-1', 'Gravity Lab', 1, 0), ('pharmacie-1', 'Pharmacie', 1, 0)],
}
PODIUMS = 'Four podiums: Nuit de l’Info 2025 and 2026, Défis du Ramadan 2026'  # voir src/data/journey.ts

rangement = None  # la collection où vont les nouveaux objets


# ---------------------------------------------------------------- outils

def rvb(hexa):
    valeurs = [int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in valeurs)


def place_image(x, y, z):
    """Le point de la scène, à la profondeur y, que la caméra voit en (x, z) dans l'image. Les textes s'alignent ainsi malgré la perspective."""
    k = (y - CAMERA.y) / -CAMERA.y
    return x * k, y, CAMERA.z + (z - CAMERA.z) * k


def ranger(scene, nom):
    global rangement
    rangement = bpy.data.collections.new(f'{nom} ({scene.name})')
    scene.collection.children.link(rangement)


def poser(nom, donnees, place=(0, 0, 0), rotation=(0, 0, 0), parent=None):
    objet = bpy.data.objects.new(nom, donnees)
    rangement.objects.link(objet)
    objet.location, objet.rotation_euler, objet.parent = place, [math.radians(a) for a in rotation], parent
    return objet


def matiere(nom, couleur, rugosite=.5, lueur=0, vernis=0, metal=0):
    if nom in bpy.data.materials:
        return bpy.data.materials[nom]
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF'].inputs
    p['Base Color'].default_value = p['Emission Color'].default_value = (*rvb(couleur), 1)
    p['Roughness'].default_value, p['Metallic'].default_value = rugosite, metal
    p['Emission Strength'].default_value, p['Coat Weight'].default_value = lueur, vernis
    return m


def matiere_lettres(nom, face, cote, lueur):
    """Face claire et tranche foncée sur un vrai objet texte, qui reste modifiable."""
    if nom in bpy.data.materials:
        return bpy.data.materials[nom]
    m = matiere(nom, face, .42, lueur, .15)
    arbre, p = m.node_tree, m.node_tree.nodes['Principled BSDF']
    repere, axes = arbre.nodes.new('ShaderNodeTexCoord'), arbre.nodes.new('ShaderNodeSeparateXYZ')
    devant, choix = arbre.nodes.new('ShaderNodeMath'), arbre.nodes.new('ShaderNodeMix')
    devant.operation, devant.inputs[1].default_value = 'GREATER_THAN', .55
    choix.data_type = 'RGBA'
    choix.inputs[6].default_value, choix.inputs[7].default_value = (*rvb(cote), 1), (*rvb(face), 1)
    arbre.links.new(repere.outputs['Normal'], axes.inputs[0])
    arbre.links.new(axes.outputs[2], devant.inputs[0])
    arbre.links.new(devant.outputs[0], choix.inputs[0])
    for entree in ('Base Color', 'Emission Color'):
        arbre.links.new(choix.outputs[2], p.inputs[entree])
    return m


def matiere_image(nom, fichier, part=1, eclaire=0, rugosite=.2, decoupe=False):
    """Une image qui garde ses vraies couleurs. `part` vient d'elle-même, `eclaire` des lampes de la scène."""
    if nom in bpy.data.materials:
        return bpy.data.materials[nom]
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    arbre, p = m.node_tree, m.node_tree.nodes['Principled BSDF'].inputs
    image = arbre.nodes.new('ShaderNodeTexImage')
    image.image, image.interpolation = bpy.data.images.load(str(fichier), check_existing=True), 'Cubic'
    fonce = arbre.nodes.new('ShaderNodeVectorMath')
    fonce.operation, fonce.inputs[3].default_value = 'SCALE', eclaire
    arbre.links.new(image.outputs['Color'], fonce.inputs[0])
    arbre.links.new(fonce.outputs[0], p['Base Color'])
    arbre.links.new(image.outputs['Color'], p['Emission Color'])
    p['Emission Strength'].default_value, p['Roughness'].default_value = part, rugosite
    if decoupe:
        arbre.links.new(image.outputs['Alpha'], p['Alpha'])
        p['Specular IOR Level'].default_value = .1
    return m


def contour(largeur, hauteur, rayon, pas=10):
    points = []
    for sx, sy, depart in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(pas + 1):
            a = math.radians(depart + i * 90 / pas)
            points.append((sx * (largeur / 2 - rayon) + rayon * math.cos(a), sy * (hauteur / 2 - rayon) + rayon * math.sin(a)))
    return points


def bloc(nom, points, epaisseur, m, place, a_plat=False, biseau=.03, rotation=(0, 0, 0), parent=None):
    """Donne de l'épaisseur à un contour, posé au sol (vers le bas) ou debout (vers le fond)."""
    n = len(points)
    if a_plat:
        sommets = [(x, y, 0) for x, y in points] + [(x, y, -epaisseur) for x, y in points]
    else:
        sommets = [(x, 0, z) for x, z in points] + [(x, epaisseur, z) for x, z in points]
    maille = bpy.data.meshes.new(nom)
    maille.from_pydata(sommets, [], [list(range(n)), list(range(n, 2 * n))[::-1]] + [[i, i + n, (i + 1) % n + n, (i + 1) % n] for i in range(n)])
    forme = bmesh.new()
    forme.from_mesh(maille)
    bmesh.ops.recalc_face_normals(forme, faces=forme.faces)
    forme.to_mesh(maille)
    forme.free()
    maille.materials.append(m)
    objet = poser(nom, maille, place, rotation, parent)
    if biseau:
        arrondi = objet.modifiers.new('Biseau', 'BEVEL')
        arrondi.width, arrondi.segments, arrondi.limit_method = biseau, 4, 'ANGLE'
    return objet


def vitre(nom, largeur, hauteur, m, image, place, parent, garde=1, debut=0, rayon=.05):
    """La surface d'un écran. La capture est recadrée par le bas et les côtés, jamais déformée."""
    points = contour(largeur, hauteur, rayon)
    maille = bpy.data.meshes.new(nom)
    maille.from_pydata([(x, 0, z) for x, z in points], [], [list(range(len(points)))])
    maille.materials.append(m)
    part = min(1, garde * hauteur / largeur * image.size[0] / image.size[1])
    uv = maille.uv_layers.new()
    for boucle in maille.loops:
        x, _, z = maille.vertices[boucle.vertex_index].co
        uv.data[boucle.index].uv = (debut + garde * (x / largeur + .5), 1 - part * (.5 - z / hauteur))
    return poser(nom, maille, place, parent=parent)


def texte(scene, nom, mots, police, m, place, largeur=None, taille=None, relief=.02, biseau=.004, droite=False, parent=None, espace=1.0, rotation=(90, 0, 0)):
    """Un objet texte aligné au millimètre sur son bord gauche (ou droit). `largeur` calcule la taille."""
    courbe = bpy.data.curves.new(nom, 'FONT')
    courbe.body, courbe.font, courbe.size, courbe.extrude, courbe.space_character = mots, police, taille or 1, relief, espace
    courbe.bevel_depth, courbe.bevel_resolution, courbe.resolution_u = biseau, 3, 16
    courbe.materials.append(m)
    objet = poser(nom, courbe, place, rotation, parent)

    def bords():
        scene.view_layers[0].update()
        x = [c[0] for c in objet.bound_box]
        return min(x), max(x)
    if largeur:
        a, b = bords()
        courbe.size = largeur / (b - a)
    a, b = bords()
    objet.location.x -= b if droite else a
    return objet


def lampe(nom, place, vers, taille, force, couleur='#ffffff'):
    donnees = bpy.data.lights.new(nom, 'AREA')
    donnees.size, donnees.energy, donnees.color = taille, force, rvb(couleur)
    objet = poser(nom, donnees, place)
    objet.rotation_euler = (Vector(vers) - Vector(place)).to_track_quat('-Z', 'Y').to_euler()


# ---------------------------------------------------------------- éléments

def decor(profondeur=7, sol=-1.4):
    """Le fond bleu : une seule courbe, du sol au ciel."""
    profil = [(-40, sol), (profondeur - 4, sol)] + [(profondeur - 4 + 4 * math.sin(t / 20 * math.pi / 2), sol + 4 * (1 - math.cos(t / 20 * math.pi / 2))) for t in range(1, 21)] + [(profondeur, 60)]
    n = len(profil)
    maille = bpy.data.meshes.new('Fond')
    maille.from_pydata([(x, y, z) for x in (-60, 60) for y, z in profil], [], [[i, i + n, i + n + 1, i + 1] for i in range(n - 1)])
    maille.materials.append(matiere('Bleu du fond', BLEU, .9, .3))
    maille.polygons.foreach_set('use_smooth', [True] * (n - 1))
    poser('Fond', maille)


def murs(scene, moyen):
    largeur, hauteur = ECRAN
    blanc, bord, encre = matiere('Mur blanc', '#fbfcff', .6, .08), matiere('Bord des écrans', '#0a1b38', .3, 0, .5), matiere('Encre', '#16305f', .6)
    for cote, nom in ((-1, 'gauche'), (1, 'droit')):
        pivot = poser(f'Mur {nom}', None, (0, 2.6, 0), (0, 0, -cote * OUVERTURE))
        milieu = cote * (largeur / 2 + COIN)
        haut, bas = HAUT, -1.4
        bloc(f'Mur {nom}, structure', contour(largeur + COIN + .27, haut - bas, .06), .45, blanc, (cote * (largeur + COIN + .15) / 2, .1, (haut + bas) / 2), parent=pivot)
        for z, (capture, titre, garde, debut) in zip(RANGS, MURS[cote]):
            fichier = RACINE / f'src/assets/projects/{capture}.webp'
            m = matiere_image(f'Capture {titre}', fichier)
            image = bpy.data.images.load(str(fichier), check_existing=True)
            bloc(f'Écran {titre}, cadre', contour(largeur + .07, hauteur + .07, .07), .13, bord, (milieu, 0, z), biseau=.015, parent=pivot)
            vitre(f'Écran {titre}, image', largeur, hauteur, m, image, (milieu, -.006, z), pivot, garde, debut)
            exterieur = milieu + cote * largeur / 2
            if moyen:
                texte(scene, f'Légende {titre}', titre, moyen, encre, (exterieur, .095, z - hauteur / 2 - .255), taille=.225, relief=.004, biseau=0, droite=cote > 0, parent=pivot)


def portrait(largeur, bas):
    """La photo découpée, sur un léger relief gonflé vers la caméra : elle reçoit la lumière sans que le visage change."""
    fichier = ICI / 'portrait.webp'
    image = bpy.data.images.load(str(fichier), check_existing=True)
    w, h = image.size
    alpha = np.array(image.pixels[:], dtype=np.float32).reshape(h, w, 4)[..., 3]
    nx, ny = 160, 150
    dedans = alpha[np.linspace(0, h - 1, ny).astype(int)][:, np.linspace(0, w - 1, nx).astype(int)] > .5
    u = np.zeros((ny + 2, nx + 2), np.float32)
    for _ in range(1500):
        u[0] = u[1]  # le bas de la photo n'est pas un bord du corps
        u[1:-1, 1:-1] = np.where(dedans, (u[:-2, 1:-1] + u[2:, 1:-1] + u[1:-1, :-2] + u[1:-1, 2:] + 1) / 4, 0)
    relief = np.sqrt(u[1:-1, 1:-1])
    relief *= .5 / relief.max()
    haut, y0 = largeur * h / w, -.2
    sommets, uv = [], []
    for j in range(ny):
        for i in range(nx):
            a, b = i / (nx - 1), j / (ny - 1)
            p = Vector(((a - .4887) * largeur, y0, bas + b * haut))
            sommets.append(p + (CAMERA - p).normalized() * float(relief[j, i]))  # le long du regard : l'image vue ne bouge pas
            uv.append((a, b))
    maille = bpy.data.meshes.new('Portrait')
    maille.from_pydata(sommets, [], [[j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i] for j in range(ny - 1) for i in range(nx - 1)])
    calque = maille.uv_layers.new()
    for boucle in maille.loops:
        calque.data[boucle.index].uv = uv[boucle.vertex_index]
    maille.polygons.foreach_set('use_smooth', [True] * len(maille.polygons))
    maille.materials.append(matiere_image('Portrait', fichier, .86, .26, .7, True))
    poser('Portrait', maille)


def socle_et_nom(scene, r, gras, moyen):
    marche = matiere('Bleu des marches', '#0a4ad6', .34, .04, .3)
    lettres, petites = matiere_lettres('Lettres du nom', '#ffffff', '#08318f', .3), matiere_lettres('Petites lettres', '#ffffff', '#08318f', .7)
    bord = r['cadre'][0] / 2 * .88  # la même marge à gauche et à droite pour tous les textes

    def ligne(nom, mots, y, z, police=gras, m=lettres, taille=None, droite=False, relief=.17, biseau=.014, espace=.97):
        x = place_image(bord, y - relief, 0)[0]  # la face avant des lettres, pas leur milieu
        largeur = None if taille else 2 * x
        return texte(scene, nom, mots, police, m, (x if droite else -x, y, place_image(0, y, z)[2]), largeur, taille, relief, biseau, droite, espace=espace)

    if len(r['nom']) == 2:
        bas, haut = r['nom']
        nom = ligne('MOHAMEDEN', 'MOHAMEDEN', -2, bas)
        ligne('ABDY', 'ABDY', -1.1, haut, taille=nom.data.size * place_image(1, -1.1, 0)[0] / place_image(1, -2, 0)[0])
        bloc('Marche haute', contour(5.9, 1.1, .08), 3, marche, (0, -1.05, place_image(0, -1.1, haut)[2] - .02), a_plat=True)
    else:
        bas = r['nom'][0]
        ligne('ABDY MOHAMEDEN', 'ABDY  MOHAMEDEN', -2, bas)
    bloc('Marche basse', contour(14, 1.6, .08), 3, marche, (0, -2, place_image(0, -2, bas)[2] - .02), a_plat=True)
    y, (haut, milieu, bas) = -2.81, r['infos']
    ligne('Métier', 'WEB DEVELOPER & UX/UI DESIGNER', y, haut, m=petites, relief=.012, biseau=.002, espace=1)
    ligne('Podiums', PODIUMS, y, milieu, moyen, petites, .18, relief=.006, biseau=0, espace=1)
    for mots, droite in (('SupNum, Nouakchott, Mauritania', False), ('abdy-mohameden.vercel.app', True)):
        ligne('Adresse du site' if droite else 'Lieu', mots, y, bas, moyen, petites, .18, droite, .006, 0, 1)


def eclairage(scene):
    lampe('Lumière principale', (-5.2, -8, 9.5), (.3, 0, 2.2), 1.5, 1250, '#fffaf2')
    lampe('Lumière douce de droite', (8, -8, 5), (0, 0, 3), 7, 260, '#eef4ff')
    lampe('Lumière du haut', (0, .3, 12.5), (0, .3, 0), 4, 420)
    monde = bpy.data.worlds.get('Ciel') or bpy.data.worlds.new('Ciel')
    monde.use_nodes = True
    fond = monde.node_tree.nodes['Background'].inputs
    fond[0].default_value, fond[1].default_value = (*rvb('#eef4ff'), 1), .42
    scene.world = monde


def filmer(scene, cadre, largeur, hauteur):
    vue, bas = cadre
    objectif = bpy.data.cameras.new(f'Caméra {scene.name}')
    objectif.sensor_fit, objectif.lens = 'HORIZONTAL', 36 * -CAMERA.y / vue
    objectif.shift_y = (bas + vue * hauteur / largeur / 2 - CAMERA.z) / vue  # caméra de niveau : les verticales restent droites
    scene.camera = poser(f'Caméra {scene.name}', objectif, CAMERA, (90, 0, 0))

    rendu = scene.render
    rendu.engine = 'CYCLES'
    scene.cycles.samples, scene.cycles.adaptive_threshold, scene.cycles.max_bounces = 128, .01, 6
    scene.cycles.use_denoising, scene.cycles.denoiser = True, 'OPENIMAGEDENOISE'
    scene.view_settings.view_transform = 'Standard'  # garde le bleu exact du site
    rendu.resolution_x, rendu.resolution_y = largeur, hauteur
    rendu.image_settings.file_format, rendu.image_settings.color_mode = 'PNG', 'RGB'


def construire(cle, gras, moyen):
    nom, hauteur, fichier = FORMATS[cle]
    r, scene = REGLAGES[cle], bpy.data.scenes.new(nom)
    ranger(scene, 'Décor')
    decor()
    ranger(scene, 'Projets')
    murs(scene, moyen)
    ranger(scene, 'Portrait')
    portrait(4.85, .3)
    ranger(scene, 'Nom')
    socle_et_nom(scene, r, gras, moyen)
    ranger(scene, 'Lumières et caméra')
    eclairage(scene)
    filmer(scene, r['cadre'], 2160, hauteur)
    scene.render.filepath = f'//{fichier}'


def charger_polices(dossier):
    polices = []
    for graisse in (800, 600):  # Blender ne lit pas le format des polices du web
        police = TTFont(POLICE)
        police.flavor = None
        instancer.instantiateVariableFont(police, {'wght': graisse}, inplace=True)
        chemin = f'{dossier}/schibsted-grotesk-{graisse}.ttf'
        police.save(chemin)
        polices.append(bpy.data.fonts.load(chemin))
    return polices


def projet():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0  # pas de copie .blend1
    vide = bpy.data.scenes[0]
    with tempfile.TemporaryDirectory() as dossier:
        polices = charger_polices(dossier)
        for cle in FORMATS:
            construire(cle, *polices)
        bpy.data.scenes.remove(vide)
        bpy.ops.file.pack_all()  # images et polices voyagent dans le fichier
    bpy.ops.wm.save_as_mainfile(filepath=str(PROJET), compress=True)


def lancer():
    mode, choix = (sys.argv[1:] + [None, None])[:2]
    if mode is None:
        projet()
    else:
        bpy.ops.wm.open_mainfile(filepath=str(PROJET))
        scene = bpy.data.scenes[FORMATS[choix][0]]
        if mode == 'essai':
            scene.cycles.samples, scene.render.resolution_percentage = 20, int((sys.argv[3:] or [30])[0])
            scene.render.filepath = f'{tempfile.gettempdir()}/essai-{choix}.png'
        bpy.ops.render.render(scene=scene.name, write_still=True)


if __name__ == '__main__':  # partage/accueil.py se sert des mêmes fonctions
    lancer()
