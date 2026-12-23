# Suivi d'initiative pour Cyberpunk Red

Outil de suivi d'initiative et de combat pour le jeu de rôle Cyberpunk Red, conçu pour le maître du jeu.
Projet personnel, en cours de développement, mené en TDD (Test-Driven Development).

> Projet non officiel, sans lien avec R. Talsorian Games. Cyberpunk Red est une marque de ses ayants droit.

## Pourquoi ce projet

Je joue et je fais jouer à des jeux de rôle sur table. Suivre l'ordre des tours en plein combat (jets, égalités,
points de vie, arrivées et départs de combattants) est un vrai besoin, et un bon terrain pour pratiquer :
règles métier testables, API, interface accessible et intégration continue.

## Où en est le projet

- [x] Calcul des points de vie maximum
- [x] Création et validation d'un combattant
- [x] Initiative (Réflexe + d10), avec dé injecté pour des tests déterministes
- [x] Tri de l'ordre d'initiative (égalités, groupes simultanés, rangs sans trou)
- [x] Démarrage du combat et passage au tour suivant (rangs, rounds, combattants à terre)
- [ ] Ajout et retrait de combattants en cours de combat (en cours)
- [ ] Dégâts et soins
- [ ] API REST et base de données PostgreSQL
- [ ] Interface React accessible (clavier, lecteur d'écran)
- [ ] Tests de bout en bout avec Cypress
- [ ] Intégration continue

## Règles implémentées

Le détail est dans [docs/regles.md](docs/regles.md). En résumé :
- Initiative = Réflexe (2 à 8) + d10. Les joueurs sont tirés par l'application, les PNJ saisis par le MJ.
- Tri par total décroissant, puis Réflexe décroissant. À égalité complète, les combattants agissent en même temps.
- Les combattants à terre restent dans l'ordre et leur tour est sauté.
- Un combattant ajouté en cours de round rejoint l'ordre au round suivant.

## Choix de conception

- **Un domaine pur** (`api/src/domain`), sans dépendance à Express : les règles se testent sans serveur.
- **Les dés sont injectés** dans les fonctions de règles, ce qui rend les tests déterministes.
- **Des états immuables** : chaque action renvoie un nouvel état, ce qui facilitera l'interface React.
- **Les combattants se suivent par identifiant**, pas par nom ni par numéro de rang (les rangs sont recalculés).

## Stratégie de test

Chaque règle est écrite en test avant le code (Jest). Les tests couvrent les valeurs limites, les cas invalides,
l'immutabilité des états et les cas d'égalité. Des fonctions d'aide communes se trouvent dans `api/tests/helpers`.

## Lancer le projet

```bash
cd api
npm install
npm test        # lance les tests
npm run dev     # démarre l'API sur http://localhost:3000 (GET /health)
```

## Structure

```
api/
  src/domain/   règles du jeu (combattant, dés, initiative, combat)
  src/app.ts    application Express
  tests/        tests unitaires et d'API
docs/
  regles.md     règles figées de la version 1
```

## Accessibilité (objectifs de l'interface)

Utilisation complète au clavier, annonce du changement de tour aux lecteurs d'écran, contrastes suffisants.

## Usage de l'IA

Développé avec l'aide de Claude, comme tuteur et relecteur : je rédige les tests et le code, puis je les fais relire,
et je m'assure de comprendre chaque morceau avant de le conserver.