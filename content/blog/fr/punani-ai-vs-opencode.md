---
title: Punani AI vs OpenCode : un agent de code gratuit fabriqué en Allemagne
description: Punani AI et OpenCode ont résolu la même petite tâche avec le même modèle gratuit. Les deux ont réussi. Ce qui les distingue, et où Punani AI accuse encore du retard.
date: 2026-12-08
cover: /blog-images/punani-cover.svg
keywords: Punani AI, alternative à OpenCode, agent de code IA gratuit, agent de code IA Allemagne
---

OpenCode est un agent de code open source pour le terminal. Punani AI est plus jeune, conçu par Naga Codex à Hambourg. Les deux tournent dans le terminal et sont sous licence MIT. Ils ne mettent pas l'accent sur les mêmes choses.

En bref : OpenCode est le projet le plus grand et le plus établi. Punani AI privilégie d'abord les modèles gratuits et demande confirmation avant les actions risquées. Nous avons fait tourner les deux sur une même petite tâche. C'est le seul test que nous avons réalisé, décrit plus bas.

## En un coup d'œil

| | Punani AI | OpenCode |
|---|---|---|
| Licence | MIT | MIT |
| Développé par | Naga Codex, Hambourg | anomalyco/opencode (à l'origine SST) |
| Installation | `npm i -g punani-powerd` | script curl, npm, Homebrew |
| Interface navigateur | Oui, `punani web` sur votre machine | Non vérifié ici |
| Dépendances d'exécution | Une seule (`zustand`) | Non vérifié ici |
| Taille de la communauté | Petite | Très grande (231 767 étoiles GitHub au moment de la rédaction) |
| Tâche test : `npm test` | 4 sur 4 réussis | 4 sur 4 réussis |
| Tâche test : validations demandées | 1 | 0 |
| Tâche test : durée, un seul essai | 28 s | 111 s |

Les informations sur les projets proviennent des pages des projets, du code et de GitHub, au 8 décembre 2026. Les lignes de test proviennent de l'essai décrit ci-dessous.

## Ce que nous avons testé

Le 8 décembre 2026, nous avons donné la même tâche aux deux outils, une seule fois, avec le même modèle gratuit (`nvidia/nemotron-3.5-super-vl:free` via OpenRouter). Chaque outil a reçu une copie neuve du même petit projet Node, qui contient `src/prices.js`, `test/prices.test.js` et `node --test` comme commande de test. Les versions étaient Punani AI 1.1.3 et OpenCode 1.19.5. Un assistant IA (Claude) a lancé le test sur une machine de Naga Codex, avec la configuration de chaque outil telle qu'elle était sur cette machine.

La tâche :

```text
Add a function slugify(title) to
src/slug.js that lowercases the text,
replaces every run of non-alphanumeric
characters with a single hyphen, and
removes leading and trailing hyphens.
Add tests in test/slug.test.js
(node:test) covering:
"Hello World" -> "hello-world",
"  Naga Codex!! Blog  " ->
"naga-codex-blog",
and "---" -> "".
Run npm test and make sure it passes.
Do not change src/prices.js.
```

Punani AI a tourné dans une session de terminal interactive. OpenCode a tourné avec `opencode run`, sans son option `--auto`.

**Les deux ont réussi.** Chacun a ajouté `src/slug.js` et `test/slug.test.js`, n'a rien modifié d'autre et a réussi les 4 tests. Les deux fonctions se comportent de la même façon.

![Fenêtre de terminal affichant npm test avec 4 tests sur 4 réussis, après un essai d'OpenCode sur la même tâche](/blog-images/punani-opencode-test-run.jpg)

*Capture d'écran d'un second essai d'OpenCode sur la même tâche et le même modèle, le 8 décembre 2026, dans une copie neuve du projet. La dernière sortie de `npm test` correspond au tableau ci-dessus.*

**Là où OpenCode a fait mieux :** il a terminé sans rien demander. Punani AI s'est arrêté une fois pour demander une validation avant de lancer `npm test`.

**Là où Punani AI a fait mieux :** il a été plus rapide, 28 secondes contre 111. Les deux durées n'ont pas été mesurées exactement de la même façon (celle d'OpenCode inclut le démarrage), et un seul essai avec un modèle gratuit dit peu de chose sur la vitesse.

Une petite tâche ne montre pas quel outil écrit le meilleur code, et nous ne prétendons pas le contraire.

## Un bug trouvé et corrigé

Pendant les tests, le premier essai de Punani AI a écrit ses fichiers dans le dossier personnel au lieu de la copie du projet. Nous avons supprimé ces fichiers. La cause : lancé depuis le dossier personnel, `punani` a considéré tout le dossier personnel comme le projet, et avait donc le droit d'y écrire.

La correction a été écrite le 8 décembre 2026 dans le dépôt de Punani AI. Quand le projet est le dossier personnel ou un dossier parent, Punani AI affiche désormais un avertissement au démarrage et demande une validation avant les actions sur les fichiers et le shell, sauf si vous répondez « always » pour la session.

![Fenêtre de terminal après le lancement de punani depuis le dossier personnel, avec l'avertissement que chaque action sur un fichier ou dans le shell demande d'abord une validation](/blog-images/punani-home-warning.png)

*Punani AI 1.1.3 lancé depuis le dossier personnel, avec la correction installée. Il affiche l'avertissement et suggère `punani -C <dir>`.*

La correction n'est pas encore dans le paquet npm publié. `punani-powerd` 1.1.3 sur npm ne contient pas l'avertissement, donc `npm i -g punani-powerd` installe la version sans la correction.

## Ce qui distingue Punani AI

- **Les modèles gratuits d'abord.** Punani AI classe les fournisseurs gratuits en premier. Son site cite les modèles gratuits d'OpenRouter, Groq, Cerebras, NVIDIA NIM et Ollama en local.
- **Demandes de validation pour les actions risquées.** Les commandes susceptibles de faire perdre du travail affichent une demande de validation. Répondez « always » pour ne plus être sollicité pendant la session.
- **Vos clés.** Vous collez votre propre clé API. Le README indique qu'il n'y a aucune majoration sur les jetons.
- **Les mêmes règles dans le terminal et dans le navigateur.** `punani web` fait tourner le même agent sur votre ordinateur, derrière un jeton privé.
- **Conçu en Allemagne.** Naga Codex le développe à Hambourg, sous licence MIT.

## Là où il accuse du retard

Soyez clair sur ce point avant de le choisir :

- OpenCode a beaucoup plus d'étoiles GitHub et d'utilisateurs. Si vous avez besoin de nombreux plugins ou de l'aide d'une grande communauté, vérifiez d'abord qu'OpenCode couvre votre cas.
- Punani AI est jeune et compte peu d'utilisateurs. Consultez son [dépôt GitHub](https://github.com/Nagacash/Punani-Power-Agent) pour les problèmes ouverts avant de vous en servir sur un gros projet.
- Nous n'avons fait tourner qu'une seule petite tâche sur les deux outils. Nous ne pouvons donc pas dire lequel écrit le meilleur code. Le test raisonnable est celui de votre propre dépôt.

## Essayer Punani AI

```bash
npm i -g punani-powerd
punani --init
cd ~/code/my-project
punani
```

Il faut Node 20 ou plus récent. `punani --init` demande un fournisseur et une clé, et vous pouvez commencer avec un modèle gratuit.

## Questions et réponses

### Punani AI est-il gratuit ?

L'agent est sous licence MIT et gratuit à installer. L'accès aux modèles dépend du fournisseur : certains proposent des offres gratuites, et les fournisseurs payants vous facturent directement.

### Punani AI fonctionne-t-il hors ligne ?

Oui, si vous faites tourner un modèle local avec Ollama. L'agent lui-même tourne sur votre ordinateur.

### Puis-je utiliser OpenCode et Punani AI ensemble ?

Oui. Ce sont des outils distincts qui tournent chacun dans le dossier de votre projet. Utilisez celui qui convient à la tâche.

### À qui s'adresse Punani AI ?

Aux développeurs qui veulent utiliser des modèles gratuits, et à ceux qui veulent valider les commandes risquées avant leur exécution.
