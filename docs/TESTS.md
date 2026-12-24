# V100 · Contrôles du 25 décembre 2026

**Décision provisoire — référence documentaire retenue, validation voyage en attente.** Aucun appareil Apple physique testé.

## Contrôles exécutés

| Contrôle | Résultat et limite |
| --- | --- |
| Référence Git | 95 fichiers répertoriés au commit 5886bb1289d7f804ae0094c565583abc46887b5e. Les 68 fichiers de code, manifeste, styles et images utilisés dans le test local correspondent aux empreintes Git. La page d’accueil publique récupérée correspond à index.html. |
| Syntaxe | Les 21 scripts passent node --check sous Node 24.24.0. Les quatre pages HTML indiquent la version 100. |
| Inventaire | 92 URL distinctes dans sw.js, soit la racine et 91 chemins existants, dont 26 M4A. Les 73 noms de fichiers littéraux relevés hors sw.js existent. Les deux images camille.webp et clara.webp hors cache n’ont pas de référence littérale relevée. Les portraits utilisés sont les variantes -visage. Le script sw.js et .nojekyll sont également hors liste. |
| Installation locale | Playwright, Chromium 131.0.6778.0 sans interface, écran tactile simulé 844 × 390, serveur local sous /miette-mexique/. Le service worker a affiché 92/92 avec les réponses audio simulées décrites ci-dessous. |
| Navigation hors réseau | Après fermeture de la page et désactivation du réseau du contexte, une nouvelle page a obtenu l’accueil via le service worker. Choix de Clara, passage de l’intro et enregistrement du personnage réussis. Les trois pages parkour, surf et descente avec ?v=100 sont servies en HTTP 200 par le cache lors de navigations directes. |
| Sauvegarde hors réseau | Export réel d’une partie de test avec personnage et intro. Rejet du JSON {}. Après modification contrôlée du personnage dans le stockage de test, import confirmé et retour à Clara après rechargement. En essai libre les deux boutons sont masqués. |
| Réparation | Réseau simulé rétabli, suppression volontaire de cover.webp dans le cache de test, puis clic sur Réessayer le téléchargement. Retour à 92/92. |

**Limite essentielle** — le serveur de test a fourni 26 réponses HTTP 200 vides de type audio/mp4 à la place des pistes. Aucun son n’a été écouté et aucun M4A réel n’a été décodé. Le compteur a atteint 92/92 dans ces conditions. Il contrôle la présence des URL. Une entrée présente mais inutilisable peut échapper à la réparation. La vérification statique ne couvre pas tous les chemins construits dynamiquement.

Aucun redémarrage du système, parcours complet des 18 niveaux, transfert iOS, test de saturation du stockage ou mesure de conservation sur plusieurs semaines n’a été effectué.

## Feuille de validation sur appareils

Réaliser les étapes du guide de voyage sur chaque appareil. Inscrire OK, ÉCHEC ou À REFAIRE avec le détail du problème. Les tirets indiquent un contrôle en attente.

| Contrôle et résultat attendu | iPhone | iPad |
| --- | --- | --- |
| Modèle, version système, date, testeur | — | — |
| Depuis l’icône, V100 et 92/92 en Wi-Fi | — | — |
| Trois notes puis musique en Wi-Fi | — | — |
| Mode avion, Wi-Fi coupé, fermeture complète et lancement depuis l’icône | — | — |
| Trois notes, musique et effets audibles sur haut-parleurs hors ligne | — | — |
| Casque du voyage, après reconnexion Bluetooth si utilisé | — | — |
| Pause, verrouillage, retour au jeu avec son | — | — |
| Déplacements, saut, changement de scène et reprise enregistrée | — | — |
| Parkour, descente et surf jouables sans réseau, retour au carnet | — | — |
| Export local, fichier visible hors connexion, annulation d’import sans perte | — | — |
| Restauration d’une copie de test, bilan et reprise identiques après relance | — | — |
| Redémarrage de l’appareil hors réseau, nouvelle ouverture et son | — | — |
| Nouvelle vérification la veille du départ | — | — |

Pour tester les épreuves verrouillées, ouvrir l’essai libre en Wi-Fi puis couper le réseau. Consigner ce test séparément s’il se fait dans Safari. Il ne valide pas le stockage de l’icône. Pour vérifier le transfert, copier une sauvegarde d’essai entre les deux appareils avant la coupure, préserver la partie cible et comparer le bilan après import.

**Feu vert par appareil** uniquement après réussite du lancement à froid, du jeu, de la reprise, de la restauration et de l’écoute hors ligne avec la sortie prévue. En cas d’échec, noter l’appareil, la scène, le message exact, la sortie audio et le compteur. Corriger en Wi-Fi puis recommencer hors ligne.
