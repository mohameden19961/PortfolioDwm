"""Le pingouin de Linux, debout, qui montre les compétences avec son bâton.

Il est livré en trois couches de même taille (corps, tête, bras), que le site superpose et fait bouger un peu.

    python affiche/source/linux.py essai    images rapides, dans le dossier temporaire
    python affiche/source/linux.py          images finales, src/assets/linux/

Il faut Python 3.13 et `pip install bpy==5.3.1 pillow`.
D'après Tux, dessiné par Larry Ewing (lewing@isc.tamu.edu) avec The GIMP, qui autorise à le reprendre en le citant.
"""
import math
import sys
import tempfile
from pathlib import Path

import bpy  # avant mathutils et numpy, qui viennent avec lui
import numpy as np
from mathutils import Matrix, Vector
from PIL import Image

NOIR, BLANC, JAUNE, BLEU = '#0d1526', '#ffffff', '#ffb400', '#0b54e8'
LARGEUR, HAUTEUR = 1020, 660
VUE = 3.4  # largeur vue par la caméra, en mètres


def rvb(hexa):
    v = [int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v)


def matiere(nom, couleur, rugosite=.4, vernis=0., attribut=None):
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF'].inputs
    p['Base Color'].default_value = (*rvb(couleur), 1)
    p['Roughness'].default_value, p['Coat Weight'].default_value, p['Coat Roughness'].default_value = rugosite, vernis, .15
    if attribut:
        n = m.node_tree.nodes.new('ShaderNodeVertexColor')
        n.layer_name = attribut
        m.node_tree.links.new(n.outputs['Color'], p['Base Color'])
    return m


def maillage(nom, points, faces, m, parent):
    d = bpy.data.meshes.new(nom)
    d.from_pydata([tuple(map(float, p)) for p in points], [], faces)
    d.polygons.foreach_set('use_smooth', [True] * len(faces))
    o = bpy.data.objects.new(nom, d)
    bpy.context.scene.collection.objects.link(o)
    d.materials.append(m)
    o.parent = parent
    return o


def boule(rx, ry, rz, centre=(0, 0, 0), tour=None, n=48, forme=None):
    """Points et faces d'une boule étirée. `forme` déplace ses points avant de la tourner."""
    pts = [(0, 0, -1)]
    for i in range(1, n):
        a = math.pi * i / n - math.pi / 2
        pts += [(math.cos(a) * math.cos(b), math.cos(a) * math.sin(b), math.sin(a)) for b in (2 * math.pi * j / n for j in range(n))]
    pts = np.array(pts + [(0, 0, 1)]) * (rx, ry, rz)
    if forme:
        pts = forme(pts)
    if tour is not None:
        pts = pts @ np.array(tour).T
    faces = [(0, 1 + (j + 1) % n, 1 + j) for j in range(n)]
    for i in range(n - 2):
        faces += [(1 + i * n + j, 1 + i * n + (j + 1) % n, 1 + (i + 1) * n + (j + 1) % n, 1 + (i + 1) * n + j) for j in range(n)]
    d, h = 1 + (n - 2) * n, len(pts) - 1
    return pts + centre, faces + [(d + j, d + (j + 1) % n, h) for j in range(n)]


def lisse(v, u):
    """Passe par toutes les valeurs de v sans angle (Catmull-Rom)."""
    v = np.array(v, float)
    e = np.concatenate([[2 * v[0] - v[1]], v, [2 * v[-1] - v[-2]]])
    i = np.minimum(u.astype(int), len(v) - 2)
    f, a, b, c, d = u - i, e[i], e[i + 1], e[i + 2], e[i + 3]
    return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3)


def revolution(profil, n=96):
    """Un volume tourné autour de l'axe vertical, à partir d'une ligne lisse (rayon, hauteur)."""
    r, z = np.array(profil).T
    u = np.linspace(0, len(r) - 1, 120)
    r, z = np.maximum(lisse(r, u), .001), lisse(z, u)
    pts = np.array([(a * math.cos(b), a * math.sin(b) * .92, c) for a, c in zip(r, z) for b in (2 * math.pi * j / n for j in range(n))])
    faces = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(r) - 1) for j in range(n)]
    return pts, faces + [tuple(range(n))[::-1], tuple(range(len(pts) - n, len(pts)))]


def nageoire(points, largeurs, epaisseur, plat, n=28, pas=40):
    """Une aile : un tube aplati le long d'une courbe. `plat` est la direction de sa largeur."""
    P, u = np.array(points, float), np.linspace(0, 1, pas)
    noeuds = np.linspace(0, 1, len(P))
    axe = np.array([np.polyval(np.polyfit(noeuds, P[:, k], len(P) - 1), u) for k in range(3)]).T
    larg = np.interp(u, np.linspace(0, 1, len(largeurs)), largeurs) * np.sqrt(np.clip(1 - np.clip((u - .86) / .14, 0, 1) ** 2, .0004, 1))
    pts = []
    for i in range(pas):
        d = axe[min(i + 1, pas - 1)] - axe[max(i - 1, 0)]
        d /= np.linalg.norm(d)
        a = np.array(plat, float) - np.dot(plat, d) * d
        a /= np.linalg.norm(a)
        b = np.cross(d, a)
        pts += [axe[i] + a * larg[i] * math.cos(t) + b * larg[i] * epaisseur * math.sin(t) for t in (2 * math.pi * j / n for j in range(n))]
    faces = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(pas - 1) for j in range(n)]
    return np.array(pts), faces + [tuple(range(n))[::-1], tuple(range((pas - 1) * n, pas * n))]


def fondre(nom, morceaux, m, parent, voxel=.012, lissage=12):
    """Réunit plusieurs volumes en un seul, comme de la pâte à modeler."""
    pts, faces, k = [], [], 0
    for p, f in morceaux:
        pts.append(p)
        faces += [tuple(i + k for i in g) for g in f]
        k += len(p)
    o = maillage(nom, np.concatenate(pts), faces, m, parent)
    r = o.modifiers.new('Réunir', 'REMESH')
    r.mode, r.voxel_size, r.use_smooth_shade = 'VOXEL', voxel, True
    l = o.modifiers.new('Lisser', 'SMOOTH')
    l.factor, l.iterations = .5, lissage
    s = o.modifiers.new('Affiner', 'SUBSURF')
    s.levels = s.render_levels = 1
    neuf = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    o.modifiers.clear()
    o.data = neuf
    return o


def baton(depart, arrivee, rayons, m, parent, nom, n=24):
    a, b = Vector(depart), Vector(arrivee)
    pts = [(r * math.cos(c), r * math.sin(c), t * (b - a).length) for t, r in rayons for c in (2 * math.pi * j / n for j in range(n))]
    k = len(rayons)
    o = maillage(nom, pts, [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(k - 1) for j in range(n)] + [tuple(range(n))[::-1], tuple(range((k - 1) * n, k * n))], m, parent)
    o.matrix_local = Matrix.Translation(a) @ (b - a).to_track_quat('Z', 'Y').to_matrix().to_4x4()
    return o


def pas_doux(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def pingouin():
    tux = bpy.data.objects.new('Pingouin', None)
    bpy.context.scene.collection.objects.link(tux)
    jaune, blanc, noir = matiere('Jaune', JAUNE, .38, .35), matiere('Oeil', BLANC, .2, .6), matiere('Pupille', '#05070d', .12, .8)

    # Corps et ailes d'un seul morceau, puis le ventre blanc peint dessus.
    corps = revolution([(.02, .1), (.34, .13), (.55, .32), (.62, .58), (.58, .85), (.47, 1.1), (.385, 1.3), (.385, 1.5), (.395, 1.66), (.335, 1.84), (.2, 1.965), (.09, 2.01), (.01, 2.022)])
    main, pointe = Vector((-.83, -.42, 1.24)), Vector((-2.2, -.86, .74))
    sens = (pointe - main).normalized()
    bras = nageoire([(-.3, -.02, 1.08), (-.6, -.2, 1.1), (-.86, -.4, 1.25)], [.13, .15, .13, .11, .1], .6, (.2, .3, 1))
    poing = boule(.1, .1, .12, main + Vector((.01, .01, -.02)), Matrix.Rotation(math.radians(-24), 3, 'Y'))
    pouce = boule(.042, .06, .085, main + Vector((.075, -.075, .025)), Matrix.Rotation(math.radians(-24), 3, 'Y'))
    repos = nageoire([(.36, .0, 1.16), (.66, -.02, .92), (.78, -.08, .6)], [.14, .17, .17, .14, .08], .36, (.1, 1, .1))
    peau = fondre('Corps', [corps, bras, poing, pouce, repos], matiere('Peau', NOIR, .36, .45, 'Couleur'), tux)
    v = np.empty(len(peau.data.vertices) * 3)
    peau.data.vertices.foreach_get('co', v)
    x, y, z = v.reshape(-1, 3).T
    ouvert = lisse([30, 50, 59, 63, 62, 57, 49, 39, 22], np.clip((z - .1) / .16, 0, 7.999))  # degrés blancs de chaque côté, tous les 16 cm
    angle = np.degrees(np.arctan2(np.abs(x), -y))
    rayon = np.interp(z, [.1, .3, .58, .85, 1.1, 1.3, 1.5], [.3, .56, .63, .59, .49, .41, .4])
    part = pas_doux(1.2, -1.2, angle - ouvert) * (z < 1.4) * (np.hypot(x, y / .92) < rayon + .05) * (y < 0)
    couleur = np.ones((len(x), 4))
    couleur[:, :3] = np.array(rvb(NOIR)) * (1 - part[:, None]) + np.array(rvb('#f7faff')) * part[:, None]
    peau.data.color_attributes.new('Couleur', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', couleur.ravel())

    # Le visage.
    for c in (-1, 1):
        t = Matrix.Rotation(math.radians(20 * c), 3, 'Z') @ Matrix.Rotation(math.radians(-8), 3, 'X')
        maillage('Oeil', *boule(.118, .05, .155, (.135 * c, -.335, 1.665), t), blanc, tux)
        maillage('Pupille', *boule(.055, .03, .078, (.125 * c - .035, -.379, 1.645), t), noir, tux)
        maillage('Reflet', *boule(.018, .012, .024, (.125 * c - .05, -.407, 1.675), t), matiere('Reflet', BLANC, .2), tux)

    def bec(haut):
        def forme(p):
            q, avant = p.copy(), np.clip(-p[:, 1] / .3, 0, 1)
            q[:, 0] *= 1 - .42 * avant ** 2
            q[:, 2] = np.where(p[:, 2] * haut > 0, p[:, 2], p[:, 2] * .12) + .55 * p[:, 0] ** 2 + .05 * avant * (1 - avant) * haut
            return q
        return forme
    maillage('Bec du haut', *boule(.255, .3, .105, (0, -.33, 1.475), None, 64, bec(1)), jaune, tux)
    maillage('Bec du bas', *boule(.225, .255, .085, (0, -.33, 1.462), None, 64, bec(-1)), matiere('Jaune du bas', '#f59a00', .4, .3), tux)

    # Les pattes, bien à plat.
    for c in (-1, 1):
        doigts = [boule(.105, .24, .07, (.27 * c + dx, -.3 + dy, .075), Matrix.Rotation(math.radians(a), 3, 'Z')) for dx, dy, a in ((-.13, .02, -16), (0, -.05, 0), (.13, .02, 16))]
        patte = fondre('Patte', doigts + [boule(.17, .2, .1, (.27 * c, -.12, .09)), boule(.13, .13, .2, (.27 * c, -.05, .2))], jaune, tux, .012, 14)
        d = Matrix.Translation((.27 * c, -.12, 0)) @ Matrix.Rotation(math.radians(13 * c), 4, 'Z') @ Matrix.Translation((-.27 * c, .12, 0))
        patte.matrix_local = d

    # Le bâton, tenu dans l'aile, et sa pointe au bleu du site.
    bois = matiere('Bois', '#b9793a', .5, .25)
    n = bois.node_tree
    veines, choix, axe = n.nodes.new('ShaderNodeTexNoise'), n.nodes.new('ShaderNodeValToRGB'), n.nodes.new('ShaderNodeMapping')
    repere = n.nodes.new('ShaderNodeTexCoord')
    axe.inputs['Scale'].default_value, veines.inputs['Scale'].default_value = (22, 22, 2.2), 1.6
    choix.color_ramp.elements[0].color, choix.color_ramp.elements[1].color = (*rvb('#8a5222'), 1), (*rvb('#d79a55'), 1)
    choix.color_ramp.elements[0].position, choix.color_ramp.elements[1].position = .35, .68
    for a, b in ((repere.outputs['Object'], axe.inputs[0]), (axe.outputs[0], veines.inputs[0]), (veines.outputs[0], choix.inputs[0]), (choix.outputs[0], n.nodes['Principled BSDF'].inputs['Base Color'])):
        n.links.new(a, b)
    baton(main - sens * .27, pointe, [(0, .002), (.003, .034), (.02, .041), (.5, .037), (1, .03)], bois, tux, 'Bâton')
    baton(pointe - sens * .02, pointe + sens * .13, [(0, .002), (.01, .039), (.6, .037), (.85, .028), (1, .004)], matiere('Pointe', BLEU, .3, .5), tux, 'Pointe')
    tux.rotation_euler.z = math.radians(-14)
    return tux


def lampe(nom, place, vers, force, taille, couleur='#ffffff'):
    d = bpy.data.lights.new(nom, 'AREA')
    d.energy, d.size, d.color = force, taille, rvb(couleur)
    o = bpy.data.objects.new(nom, d)
    bpy.context.scene.collection.objects.link(o)
    o.location = place
    o.rotation_euler = (Vector(vers) - Vector(place)).to_track_quat('-Z', 'Y').to_euler()


def scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    pingouin()
    sol = maillage('Sol', [(-6, -4, 0), (6, -4, 0), (6, 5, 0), (-6, 5, 0)], [(0, 1, 2, 3)], matiere('Sol', BLANC), None)
    sol.is_shadow_catcher = True
    lampe('Face', (-3.2, -5, 4.6), (0, 0, 1), 470, 3.2)
    lampe('Douce', (3.4, -4.4, 2.2), (0, 0, 1), 170, 3.5, '#eaf1ff')
    lampe('Contour gauche', (-2.6, 2.6, 2.8), (0, 0, 1.2), 260, 1.6, '#8fb6ff')
    lampe('Contour droit', (2.8, 2.2, 2.4), (0, 0, 1.1), 380, 1.6, '#8fb6ff')
    s.world = bpy.data.worlds.new('Ciel')
    s.world.use_nodes = True
    s.world.node_tree.nodes['Background'].inputs[0].default_value = (*rvb('#dfeaff'), 1)
    s.world.node_tree.nodes['Background'].inputs[1].default_value = .45
    c = bpy.data.cameras.new('Caméra')
    c.type, c.ortho_scale = 'ORTHO', VUE
    o = bpy.data.objects.new('Caméra', c)
    s.collection.objects.link(o)
    a, haut = math.radians(5), VUE * HAUTEUR / LARGEUR
    centre = Vector((-.785, 0, haut / 2 - .1))
    o.location = centre + Vector((0, -12 * math.cos(a), 12 * math.sin(a)))
    o.rotation_euler = (math.pi / 2 - a, 0, 0)
    s.camera = o
    return s


def calculer(s, fichier, passes, sol):
    r = s.render
    r.engine, r.film_transparent = 'CYCLES', True
    bpy.data.objects['Sol'].hide_render = not sol
    s.cycles.samples, s.cycles.use_denoising, s.cycles.seed = passes, True, 7
    s.view_settings.view_transform = 'Khronos PBR Neutral'
    r.resolution_x, r.resolution_y = LARGEUR, HAUTEUR
    r.image_settings.file_format, r.image_settings.color_mode = 'PNG', 'RGBA'
    r.filepath = str(fichier)
    bpy.ops.render.render(write_still=True)
    return np.asarray(Image.open(fichier).convert('RGBA'), float) / 255


def assembler(seul, sol):
    """L'ombre s'efface en s'éloignant des pattes, pour que l'image n'ait pas de bord visible."""
    a = seul[..., 3]
    ombre = np.clip((sol[..., 3] - a) / np.maximum(1 - a, .02), 0, 1)
    yy, xx = np.mgrid[:HAUTEUR, :LARGEUR]
    loin = np.hypot((xx - .783 * LARGEUR) / (.21 * LARGEUR), (yy - .945 * HAUTEUR) / (.052 * HAUTEUR))
    ombre *= pas_doux(1, .25, loin) * (1 - a)
    total = a + ombre
    image = seul.copy()
    image[..., :3] = (seul[..., :3] * a[..., None] + np.array([7, 17, 38]) / 255 * ombre[..., None]) / np.maximum(total, 1e-4)[..., None]
    image[..., 3] = total
    return Image.fromarray((image * 255).round().astype('uint8'), 'RGBA')


def couches(image):
    """Sépare la tête au cou et le bras à l'épaule. Le corps reste plein sous ces bords fondus : au repos, on retrouve l'image entière."""
    y, x = np.mgrid[:HAUTEUR, :LARGEUR].astype(float)
    fondu = 9
    cou = np.where(x > 612, y - 246, 99)
    epaule = np.where((x < 612) & (y > 215) & (y < 356), (x - 586) * .955 + (y - 300) * .295, np.where(x < 470, -99, 99))
    parts = {'corps': (cou > -fondu) & (epaule > -fondu), 'tete': pas_doux(fondu, -fondu, cou), 'bras': pas_doux(fondu, -fondu, epaule)}
    points = np.asarray(image, float)
    for nom, part in parts.items():
        c = points.copy()
        c[..., 3] *= part
        yield nom, Image.fromarray(c.round().astype('uint8'), 'RGBA').resize((768, round(768 * HAUTEUR / LARGEUR)), Image.LANCZOS)


if __name__ == '__main__':
    essai = sys.argv[1:2] == ['essai']
    sortie = Path(tempfile.gettempdir()) / 'linux-essai' if essai else Path(__file__).resolve().parents[2] / 'src/assets/linux'
    with tempfile.TemporaryDirectory() as t:
        s = scene()
        image = assembler(calculer(s, Path(t) / 'seul.png', 24 if essai else 256, False), calculer(s, Path(t) / 'sol.png', 16 if essai else 64, True))
    sortie.mkdir(exist_ok=True)
    for nom, couche in couches(image):
        couche.save(sortie / f'{nom}.webp', quality=86, method=6)
    print(sortie)
