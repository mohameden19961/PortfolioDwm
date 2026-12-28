"""Image de partage de l'accueil : l'affiche d'Abdy, recomposée en largeur. python partage/accueil.py

Mêmes murs, mêmes projets, même portrait et mêmes lettres 3D que affiche/source/affiche.py, qui fournit les fonctions.
Il faut Python 3.13 et `pip install bpy==5.3.1 fonttools brotli`. Pour un essai rapide : python partage/accueil.py essai

L'image fait 1200 × 630 px et moins de 300 ko, comme celles de build.mjs. Les petites lignes de l'affiche n'y sont pas :
WhatsApp montre l'image à 360 px de large, elles seraient illisibles.
"""
import sys
import tempfile
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RACINE / 'affiche/source'))
sys.dont_write_bytecode = True
import affiche  # noqa: E402
import bpy  # noqa: E402

VERSION = 2  # le même numéro que dans build.mjs et src/head.ts
METIER = {'en': 'WEB DEVELOPER & UX/UI DESIGNER', 'fr': 'DÉVELOPPEUR WEB & DESIGNER UX/UI'}

# Des écrans plus larges que sur l'affiche, sans légende, et assez loin de l'angle pour que la tête ne cache aucun titre.
affiche.OUVERTURE, affiche.COIN, affiche.ECRAN, affiche.RANGS, affiche.HAUT = 34, 1.2, (3.82, 2.08), (4.62, 2.4), 5.84
affiche.MURS = {
    -1: [('mauritanie-1', 'Mauritanie Explorer', 1, 0), ('litha-1', 'Litha Coffee Loader', .9, .02)],
    1: [('gravity-1', 'Gravity Lab', 1, 0), ('pharmacie-1', 'Pharmacie', 1, 0)],
}
CADRE = (12, -.3)  # largeur vue et bas de l'image, en mètres
TEXTES, NOM, SOUS_TITRE = .76, .98, .24  # part de la largeur prise par les textes, puis leur hauteur


def nom_et_metier(scene, langue, gras):
    marche = affiche.matiere('Bleu des marches', '#0a4ad6', .4, .04)
    lettres = affiche.matiere_lettres('Lettres du nom', '#ffffff', '#08318f', .3)
    petites = affiche.matiere_lettres('Petites lettres', '#ffffff', '#08318f', .7)
    for nom, mots, y, z, m, relief, biseau, espace in (
        ('Nom', 'ABDY  MOHAMEDEN', -2, NOM, lettres, .17, .014, .97),
        ('Métier', METIER[langue], -2.81, SOUS_TITRE, petites, .012, .002, 1),
    ):
        x = affiche.place_image(CADRE[0] / 2 * TEXTES, y - relief, 0)[0]
        affiche.texte(scene, nom, mots, gras, m, (-x, y, affiche.place_image(0, y, z)[2]), 2 * x, relief=relief, biseau=biseau, espace=espace)
    affiche.bloc('Marche', affiche.contour(20, 1.6, .08), 3, marche, (0, -2, affiche.place_image(0, -2, NOM)[2] - .02), a_plat=True)


def image(langue, essai):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.data.scenes[0]
    with tempfile.TemporaryDirectory() as dossier:
        gras, _ = affiche.charger_polices(dossier)
        affiche.ranger(scene, 'Partage')
        affiche.decor()
        affiche.murs(scene, None)
        affiche.portrait(4.85, .3)
        nom_et_metier(scene, langue, gras)
        affiche.eclairage(scene)
        affiche.filmer(scene, CADRE, 1200, 630)
        if essai:
            scene.cycles.samples, scene.render.resolution_percentage = 20, 60
        rendu = scene.render
        rendu.image_settings.file_format, rendu.image_settings.quality = 'JPEG', 90
        rendu.filepath = str((Path(tempfile.gettempdir()) if essai else RACINE / 'public/partage') / f'accueil-{langue}-{VERSION}.jpg')
        bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    for langue in [l for l in METIER if l in sys.argv] or METIER:
        image(langue, 'essai' in sys.argv)
