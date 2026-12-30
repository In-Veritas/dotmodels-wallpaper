# Dotmodels Wallpaper

[English](README.md) · **Français** &nbsp; | &nbsp; [Installation](#installation-sous-kde-plasma-6) · [Commandes](#commandes) · [Restauration](#retrouver-son-fond-décran)

Un fond d’écran animé pour **KDE Plasma 6**. Regardez une baleine bleue traverser votre bureau, faites-la pivoter à la souris, puis regardez sa silhouette s’effacer à mesure que le modèle suivant prend forme.

![Une orque laisse place à une baleine à bosse pendant que le curseur ouvre et réduit Dolphin sur le bureau Plasma](docs/swimmers.gif)

[Voir les six modèles à 60 images par seconde](https://gabrielverite.com/assets/images/projects/dotmodels-wallpaper.mp4) · 30 secondes

*L’aperçu associe le rendu du fond d’écran à un bureau Plasma simulé. Les changements de modèle sont accélérés. Sur votre bureau, ils ont lieu toutes les cinq minutes. Vos raccourcis, vos fenêtres et votre tableau de bord restent en place.*

J’ai créé les premiers de ces nuages de points pour [Dotmodels](https://github.com/In-Veritas/dotmodels) avant de les intégrer à [mon site](https://gabrielverite.com). Pour le fond d’écran, j’ai gardé les modèles et quelques particules qui dérivent dans l’eau. Tout fonctionne hors ligne, y compris l’animation 3D.

## Installation sous KDE Plasma 6

Il vous faut Python 3, l’outil en ligne de commande D-Bus de Qt 6, Qt WebEngine pour QML, le gestionnaire de tâches de Plasma et un pilote graphique compatible avec WebGL 2. Le fond d’écran a été testé sous Plasma 6.6.7 avec Wayland et un processeur graphique Intel.

### Installation en un seul fichier

[Téléchargez dotmodels-wallpaper.pyz](https://github.com/In-Veritas/dotmodels-wallpaper/releases/latest/download/dotmodels-wallpaper.pyz). Ouvrez un terminal dans le dossier du téléchargement et lancez la commande suivante.

```sh
python3 dotmodels-wallpaper.pyz
```

Sélectionnez **Installer ou mettre à jour** dans la fenêtre KDE. Si KDialog est indisponible, tapez **1** dans le terminal. Utilisez votre compte habituel. Aucune extraction, installation de Git ou élévation de privilèges n’est nécessaire. Gardez ce fichier pour pouvoir rétablir votre fond d’écran précédent.

### Depuis le code source

Ouvrez un terminal dans votre session Plasma et exécutez les commandes suivantes.

```sh
git clone https://github.com/In-Veritas/dotmodels-wallpaper.git
cd dotmodels-wallpaper
python3 desktop.py status
python3 desktop.py install
```

Vous pouvez aussi [télécharger le ZIP](https://github.com/In-Veritas/dotmodels-wallpaper/archive/refs/heads/main.zip), le décompresser et exécuter les deux commandes Python dans le dossier obtenu.

Le programme sauvegarde votre fond d’écran actuel et active Dotmodels sur tous les écrans connectés de l’activité en cours. L’installation se limite à votre compte utilisateur. Vous pouvez la relancer après avoir branché un autre écran. Tous les modèles sont fournis, il n’y a rien à compiler.

**Pour essayer avant l’installation**, ouvrez le fichier [`package/contents/web/index.html`](package/contents/web/index.html) de votre copie locale dans un navigateur compatible avec WebGL 2. Conservez l’arborescence des fichiers. Aucun serveur n’est nécessaire.

## Commandes

Placez le pointeur sur une zone vide du bureau. La touche Maj permet de conserver les gestes habituels de Plasma.

| Action | Plasma | Navigateur |
| --- | --- | --- |
| Faire pivoter le modèle | Maj + cliquer-glisser avec le bouton gauche | Cliquer-glisser avec le bouton gauche |
| Zoomer | Maj + molette | Molette |
| Réinitialiser la vue | Maj + double-clic | Double-clic |

La vue se réinitialise à chaque changement de modèle. Le cadrage automatique tient compte de toute l’amplitude du mouvement, de la brusque accélération d’un brochet au battement de la nageoire caudale d’une baleine. Le zoom manuel permet d’observer les détails de plus près.

## Des récifs aux protéines

![Le terminal se ferme sur un corail torche. La souris fait pivoter l’insuline, puis une colonie de Xenia palpite derrière le gestionnaire de fichiers.](docs/detail.gif)

*Corail torche Dragon Soul → insuline → Xenia pulsatile.*

La collection compte **17 scènes**. Elles défilent toutes dans un ordre aléatoire avant le début du cycle suivant. Les écrans partagent la même horloge et restent synchronisés, même après une pause.

- **Mammifères marins** · Baleine bleue, baleine franche australe, baleine à bosse, vaquita et orque.
- **Poissons** · Requin-baleine, grand brochet, couple de poissons-clowns de Darwin et groupe composé d’un poisson-ange empereur adulte et de trois juvéniles.
- **Coraux** · Corail torche Dragon Soul, xénia pulsatile et corail rouge de Méditerranée.
- **Protéines** · Insuline [1MSO](https://www.rcsb.org/structure/1MSO), variant de la myoglobine humaine [3RGK](https://www.rcsb.org/structure/3RGK), myoglobine de cachalot [1A6M](https://www.rcsb.org/structure/1A6M), nucléoprotéine du virus de la fièvre de la vallée du Rift [3LYF](https://www.rcsb.org/structure/3LYF) et ectodomaine de la glycoprotéine Gn du virus Hantaan [5OPG](https://www.rcsb.org/structure/5OPG).

Les coordonnées des protéines proviennent de la Protein Data Bank. Les mouvements illustrent leur flexibilité de façon artistique et ne constituent pas des données de dynamique moléculaire.

## Performances

Le moteur affiche un modèle par écran et vise **30 images par seconde**. La surface de rendu est limitée à environ 2,07 mégapixels par écran. Le modèle s’estompe pendant les six dernières secondes, puis une vague de points dessine le suivant.

L’animation continue derrière les fenêtres maximisées ou en plein écran, ce qui permet de la voir à travers un terminal transparent. Pour économiser de l’énergie, passez `pauseWhenCovered` à `true` dans [wallpaper.js](package/contents/web/wallpaper.js), puis relancez l’installation. Dès que le bureau redevient visible, il affiche le modèle en cours.

## Retrouver son fond d’écran

Relancez le programme et choisissez **Rétablir le fond d’écran précédent**, ou exécutez la commande suivante

```sh
python3 dotmodels-wallpaper.pyz restore
```

Depuis le code source, utilisez `python3 desktop.py restore`.

Cette commande rétablit le fond d’écran précédent sur les bureaux actifs qui utilisent encore Dotmodels. Le module reste installé et les fonds d’écran que vous avez choisis manuellement entre-temps sont conservés.

<details>
<summary>Sauvegardes et dépannage</summary>

Par défaut, le dossier `~/.local/state/dotmodels-wallpaper/` contient les identifiants des modules précédents, une copie de la configuration initiale de Plasma et les anciennes versions du module. Gardez ce dossier privé. Le programme d’installation respecte les répertoires définis par les variables XDG.

- Exécutez `python3 desktop.py logs` pour consulter les messages récents de Plasma. Si le démarrage a réussi, vous verrez le nom du modèle, la taille du rendu et `WebGL2 0`.
- Si Qt WebEngine manque sous Debian ou Ubuntu, vérifiez la disponibilité du paquet `qml6-module-qtwebengine`.
- Si les gestes avec Maj ne répondent pas, vérifiez les raccourcis du bureau.

</details>

<details>
<summary>Tests et création des archives</summary>

Dans le dépôt source, les tests de géométrie nécessitent Node.js 22 ou une version ultérieure. Les tests graphiques utilisent PyQt6 avec Qt Quick et Qt Test.

```sh
node tests/geometry.cjs
python3 -m unittest discover tests
python3 desktop.py probe test
python3 desktop.py probe test-pause
python3 desktop.py probe gallery
python3 tools/pack.py
```

La galerie enregistre les aperçus dans `.work/`. Le script de distribution crée le programme d’installation, une archive pour Plasma et un ZIP pour la version web dans `build/`. Les autres applications de fond d’écran doivent prendre en charge les fichiers HTML locaux, WebGL 2 et la décompression gzip en flux. La gestion des gestes et de la visibilité dépend de l’application.

Pour régénérer les modèles depuis une copie locale du site In:Veritas, exécutez `node tools/import.cjs ../in-veritas`. Conservez les scripts d’animation de ce dépôt.

</details>
