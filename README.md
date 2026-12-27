# Titan · Programme 3 — version web

Application de suivi des séances du **Programme 3** (deux profils : Ottman et Laura), 8 semaines de 4 séances par cycle, avec chrono de repos, charges, XP, niveaux, rangs et sceaux.

- Page en ligne : https://ottoben1996.github.io/titan-p3/
- Aucune installation : s'ouvre dans le navigateur du téléphone, peut s'ajouter à l'écran d'accueil (PWA) et fonctionne hors ligne.
- **Tes données restent sur l'appareil** (stockage local du navigateur, aucun compte, aucun serveur). Le journal est au format `titan-p3-1`, le même que l'application Android : export / import depuis Réglages.
- Aucune dépendance, aucune étape de build : ES modules natifs servis tels quels.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | coque de l'application |
| `app.css` | thème sombre (fond `#0B0F0E`, accent `#B8F36B`) |
| `program.js` | le programme (2 profils × 4 séances : échauffement, renforcement, cardio, retour au calme) |
| `engine.js` | moteur : XP, niveaux, rangs, séances comptées, annulation de série, Duo, CSV, validation du journal |
| `app.js` | interface : Séance, Duo, Suivi, Mon évolution, Réglages, dialogues, impression des bilans |
| `manifest.webmanifest`, `sw.js`, `icons/` | installation sur l'écran d'accueil et hors ligne |

## Barème

25 XP par séance comptée (terminée avec au moins un exercice principal validé) · +20 XP à 3 séances dans la semaine · +30 XP semaine complète · +10 XP par semaine de série (plafond 40) · +15 XP pour le bilan · plafond **205 XP par semaine**.

Niveau : 100 XP, puis +25 XP par niveau. Rangs (sceaux) : Recrue 0 · Combattant 4 · Guerrier 12 · Élite 24 · Champion 40 · Titan 64 · Légende 100 séances comptées.

Rien ne se perd : une semaine sans séance ne retire ni XP ni rang.

## Mises à jour

Pour publier une modification, remplacer les fichiers à la racine de la branche `main` (et changer le nom du cache dans `sw.js` pour que les appareils récupèrent la nouvelle version).
