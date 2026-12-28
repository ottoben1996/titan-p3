# Titan · Programme 3 — version web 1.7.0

Application de suivi des séances du **Programme 3** (deux profils : Ottman et Laura), 8 semaines de 4 séances par cycle, avec chrono de repos, charges, XP, niveaux, rangs et sceaux.

- Page en ligne : https://ottoben1996.github.io/titan-p3/
- Aucune installation : s'ouvre dans le navigateur du téléphone, peut s'ajouter à l'écran d'accueil (PWA) et fonctionne hors ligne.
- **Tes données restent sur l'appareil** (stockage local du navigateur, aucun compte, aucun serveur). Le journal est au format `titan-p3-1`, le même que l'application Android : export / import depuis Réglages.
- Aucune dépendance, aucune étape de build : ES modules natifs servis tels quels.

## Nouveautés de la 1.7

Consulte les 32 séances dans Mon évolution → Saison. L’ouverture d’une semaine ne modifie pas le journal. Le défi Duo et les bilans utilisent les séances comptées du même journal local. Les téléphones ne synchronisent pas leurs données.

Avant de restaurer un fichier, compare les deux profils et les repos actifs. Si un autre onglet a écrit dans le journal, exporte ta copie avant de relire la version récente. En cas d’erreur d’écriture, garde l’application ouverte et utilise Réessayer ou Exporter.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | coque de l'application (même arbre que l'écran Compose : barre haute, contenu, pied, feuilles) |
| `app.css` | thème identique à l'APK : fond `#090A0E`, cartes `#1C1D25`, feuilles `#171821`, accents `#FF7954` (Ottman) / `#C799FF` (Laura), verre `LiquidDroid` |
| `program.js` | le programme (2 profils × 4 séances : échauffement, renforcement, cardio, retour au calme) |
| `season.js`, `season.css` | Carte, cumul, défi et aperçu de restauration |
| `storage.js` | Écritures exclusives et contrôle de la version locale |
| `engine.js` | moteur : XP, niveaux, rangs, séances comptées, annulation de série, Duo, CSV, validation du journal (portage direct de `Journal.kt`, `Evolution.kt`, `Cancel.kt`, `Duo.kt`, `SetCsv.kt`) |
| `progress.js` | courbes, séries par exercice, résumés de séance et de semaine (`Progress.kt`, `ExerciseHistory.kt`, `SessionRecap.kt`) |
| `skins.js` | sceaux et emblèmes des 7 rangs, tirages de l'accent (`Sceau.kt`, `Ranks.kt`) |
| `coach.js` | consignes d'exécution, astuces du coach, vidéos et démos (`Coach.kt`, `VideoGuide.kt`, `Demo.kt`) |
| `app.js` | interface : Accueil, Séance, Duo, Suivi, Mon évolution, Réglages, feuilles, promotion, impression des bilans |
| `fonts/anton.ttf`, `img/`, `licences/` | police Anton, emblèmes et démos WorkoutX, licences |
| `manifest.webmanifest`, `sw.js`, `icons/` | installation sur l'écran d'accueil et hors ligne (`titan-p3-v4`) |

## Barème

25 XP par séance comptée (terminée avec au moins un exercice principal validé) · +20 XP à 3 séances dans la semaine · +30 XP semaine complète · +10 XP par semaine de série (plafond 40) · +15 XP pour le bilan · plafond **205 XP par semaine**.

Niveau : 100 XP, puis +25 XP par niveau. Rangs (sceaux) : Recrue 0 · Combattant 4 · Guerrier 12 · Élite 24 · Champion 40 · Titan 64 · Légende 100 séances comptées.

Rien ne se perd : une semaine sans séance ne retire ni XP ni rang.

## Mises à jour

Pour publier une modification, remplacer les fichiers à la racine de la branche `main` (et changer le nom du cache dans `sw.js` pour que les appareils récupèrent la nouvelle version).
