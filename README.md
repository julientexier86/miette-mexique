# La poursuite de Miette · Mexique 2027

**V100 · Référence candidate pour février 2027**  
[Ouvrir le jeu](https://julientexier86.github.io/miette-mexique/) · [Code du 20 décembre 2026](https://github.com/julientexier86/miette-mexique/tree/5886bb1289d7f804ae0094c565583abc46887b5e) · [Guide iPhone et iPad](docs/VOYAGE.md) · [Tests et suivi](docs/TESTS.md)

Camille et Clara poursuivent une pie mécanique à travers le Yucatán. Six chapitres, 18 niveaux et un épilogue relient Valladolid, Cobá, Tulum, Bacalar, Puerto Morelos et Holbox.

[Fiche autonome à enregistrer pour le voyage](https://julientexier86.github.io/miette-mexique/docs/Miette-V100-Voyage.html)

## Avant de partir

1. Dans Safari, ouvrir le jeu en Wi-Fi et l’ajouter à l’écran d’accueil. Ouvrir ensuite **Miette depuis son icône**.
2. Aller dans **Carte du Mexique → Bilan** et descendre jusqu’à **V100 · Jeu et sons disponibles hors ligne · 92/92**.
3. Depuis la carte, toucher **♫ Tester le son**. Écouter les trois notes puis la musique.
4. En mode avion, Wi-Fi coupé, fermer complètement le jeu et le relancer depuis son icône. Refaire le test sonore, jouer et vérifier la reprise.
5. Conserver une sauvegarde JSON dans Fichiers sur chaque appareil. Suivre le [guide de voyage](docs/VOYAGE.md) pour la restauration.

Le site public peut évoluer. Le numéro affiché dans le bilan identifie la version à tester. Si ce numéro change, refaire les contrôles. La validation sur appareils reste ouverte.

## Jouer

Choisir Camille ou Clara, ou reprendre la partie proposée à l’accueil. **Carte du Mexique** permet de choisir une étape accessible et **Bilan** affiche la progression. Les personnages partagent la campagne du même espace de stockage. Le mode [essai libre](https://julientexier86.github.io/miette-mexique/?libre=1) permet d’explorer sans enregistrer. Revenir au lien normal pour jouer durablement.

| Action | Écran tactile | Clavier |
| --- | --- | --- |
| Changer la course | À l’accueil, toucher le mode de course | Sélectionner la même commande |
| Se déplacer en manuel | Flèches ou joystick selon la scène | ← et → |
| Freiner en automatique | Freiner | ↓ ou Maj |
| Sauter | A | Espace ou ↑ |
| Agir quand proposé | B | E ou Entrée |
| Pause | Bouton pause | P ou Échap |

Les épreuves spéciales ont leurs propres consignes. Pour les petits écrans, essayer le paysage.

## Exécuter la référence sur ordinateur

Avec Git et Python 3, depuis une nouvelle copie du dépôt, se placer sur la révision exacte.

```sh
git clone https://github.com/julientexier86/miette-mexique.git
cd miette-mexique
git switch --detach 5886bb1289d7f804ae0094c565583abc46887b5e
python3 -m http.server 8000 --bind 127.0.0.1
```

Ouvrir [localhost](http://localhost:8000/) sur ce même ordinateur. Aucun assemblage ni serveur applicatif requis. Sur téléphone ou tablette, utiliser le site HTTPS. Une page ouverte directement depuis un ZIP ou en file:// ne permet pas l’installation hors ligne.

## Hébergement et maintenance

Servir le contenu du dépôt à plat en HTTPS. Garder les chemins relatifs, la casse, les paramètres de version et les types MIME des scripts, images, fichiers M4A et du manifeste. Éviter les redirections vers une page HTML en cas de fichier absent.

- `index.html`, `style.css`, `game.js` portent l’interface, le moteur, le stockage local et l’état du téléchargement.
- `journal.js` gère la carte et les échanges JSON. `soundscape.js` gère le son. La voix du prologue dépend de la synthèse vocale de l’appareil.
- `manifest.webmanifest` démarre à la racine relative. `sw.js` remplit le cache `miette-valladolid-v100`, vérifie les URL et peut retélécharger celles qui manquent.
- Les pages parkour, descente et surf portent le même identifiant de version que l’accueil. Lors d’une évolution, synchroniser les quatre marqueurs HTML, les URL versionnées et le nom du cache, puis refaire les tests sur une installation neuve et une installation existante.

Avant tout changement d’adresse, de navigateur ou d’installation, exporter la progression. Pour revenir à la référence, préférer tester le commit dans un environnement distinct, puis importer une copie de la sauvegarde après vérification. La compatibilité des sauvegardes de versions ultérieures reste à vérifier.

[Notes de version](RELEASE-V100.md) · [Résultats et protocole](docs/TESTS.md)
