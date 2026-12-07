# Examen Systèmes Distribués Agentiques

**Majda Ait Lamoden · BDCC**

Pr. Mohamed YOUSSFI · Durée : 3 h

[Rapport PDF](docs/report/rapport.pdf) · [Guide des captures](docs/GUIDE_CAPTURES.md) · [Source du rapport](docs/report/rapport.tex)

## Avancement

| Question | Livrable | État |
| --- | --- | --- |
| 1 | Préparation, dépôt, projet Maven et rapport | Socle local vérifié ; formalités externes à compléter |
| 2 | Architecture technique et diagramme de classes global | Conception terminée ; diagrammes et rapport vérifiés |
| 3 | Bénéficiaires : CQRS, Event Sourcing, validation du RIB | À traiter |
| 4 | Virements : règles métier, CQRS et transitions d’état | À traiter |
| 5 | Assistant conversationnel connecté par MCP | À traiter |
| 6 | Discovery, Gateway réactive et Config | À traiter |
| 7 | Interface web React ou Angular | À traiter |
| 8 | Docker, Compose et pipeline DevOps | À traiter |
| 9 | Proposition de sécurité | À traiter |

## 1. Préparation et consignes à respecter

### Projet Maven

![Organisation des modules Maven](docs/diagrams/q1-modules.svg)

*Un parent Maven et six modules JAR. Les modules sont des squelettes ; aucune application Spring Boot n’est encore implémentée.*

Java 17 est disponible. Depuis `output/`, avec Maven installé :

```bash
mvn -o -B validate
```

Dans cet environnement, Maven est disponible hors du PATH :

```bash
/home/majdaal/.m2/wrapper/dists/apache-maven-3.9.16/56ba1f9f/bin/mvn -o -B validate
```

**Résultat obtenu :** `BUILD SUCCESS`, parent et six modules `SUCCESS`. [Journal réel](docs/verification/q1-maven-validate.txt). Cette commande valide les POM et le réacteur ; elle ne compile pas de code et ne teste pas de services.

### Formalités et remise

| Consigne | Situation réelle / action restante |
| --- | --- |
| Dépôt GitHub privé | [Dépôt fourni](https://github.com/majda-22/AitLamouden-majda-examen-sd-enset) existant, observé public. Le rendre privé pendant l’épreuve. La connexion disponible n’a pas les droits de modification ; `gh` local doit être reconnecté. |
| Google Sheet | Lien non fourni ; inscription non effectuée. |
| Commits toutes les 15 min | À effectuer manuellement, sur les changements réalisés. Aucun commit automatique. |
| Rapport PDF avec captures | PDF initial généré ; emplacements réservés, captures à fournir manuellement. |
| Fin d’épreuve | Rendre le dépôt public, vérifier son contenu et remettre code source + PDF dans Classroom. Remise non effectuée. |

Message de commit proposé :

```text
chore(q1): préparer les six modules Maven et le rapport initial
```

Le commit local `be19bde` a été vérifié : il contient le socle de la question 1. Les suppressions des anciens diagrammes étaient déjà présentes avant cette intervention et sont laissées en l’état. Aucun commit automatique n’est effectué.

### Captures de la question 1

**Capture 1 — Validation Maven fournie et vérifiée.** Le parent, les six modules et `BUILD SUCCESS` sont visibles.

![Validation Maven du projet](docs/screenshots/q1-maven-validation.png)

**Capture 2 — Dépôt privé à insérer après correction de sa visibilité.**

<!-- Décommenter uniquement après avoir fourni la capture réelle :
![Dépôt GitHub privé](docs/screenshots/q1-github-prive.png)
-->

**Capture 3 — Inscription Google Sheet à insérer après réception du lien et inscription.**

<!-- Décommenter uniquement après avoir fourni la capture réelle :
![Inscription au Google Sheet](docs/screenshots/q1-google-sheet.png)
-->

Suivre le [guide détaillé](docs/GUIDE_CAPTURES.md) pour compléter les preuves restantes, puis régénérer le PDF.

## 2. Architecture technique et diagramme de classes global

Conception cible du POC, sans service déployé à ce stade. Choix simples : **React**, **Eureka**, **H2 par service métier** et configuration centralisée sur fichiers locaux. Axon Server conserve les événements persistants ; les vues H2 peuvent être reconstruites par rejeu.

### Architecture technique

![Architecture technique cible](docs/diagrams/q2-architecture.png)

*Orange : appels métier et messages émis. Bleu pointillé : lectures MCP ou événements consommés par les projections. Vert pointillé : services techniques.*

[PDF vectoriel](docs/diagrams/q2-architecture.pdf) · [Source TikZ éditable](docs/diagrams/q2-architecture.tex)

| Composant | Technologie / rôle | Port prévu |
| --- | --- | --- |
| Frontend | React, interface Web et mobile via navigateur | 5173 |
| gateway-service | Spring Cloud Gateway réactive, routage HTTP | 8888 |
| beneficiary-service | Spring Boot / Axon, bénéficiaires et serveur MCP de lecture | 8081 |
| transfer-service | Spring Boot / Axon, virements et serveur MCP de lecture | 8082 |
| chat-bot-service | Assistant IA et client MCP | 8083 |
| discovery-service | Eureka Server | 8761 |
| config-service | Spring Cloud Config, fichiers locaux pour le POC | 9999 |
| Axon Server | Bus de messages et Event Store | 8124 gRPC / 8024 administration |

Flux retenus :

1. L’interface appelle les services par la passerelle. Les commandes passent par `CommandGateway` vers les agrégats Axon.
2. Après validation métier, les agrégats émettent des événements conservés par Axon Server. Les projections alimentent les bases H2 indépendantes.
3. Les contrôleurs de lecture et outils MCP utilisent `QueryGateway` et ses gestionnaires de requêtes. Le chatbot consulte ces lectures via MCP ; aucun outil d’écriture n’est exposé.
4. Chaque service applicatif s’enregistre dans Eureka et reçoit sa configuration du service Config. Le chatbot appelle un fournisseur de modèle IA configuré extérieurement.

Les projections sont mises à jour de façon asynchrone : une lecture peut brièvement suivre la commande avec retard. Les vérifications du RIB et du solde restent des méthodes privées simulées, conformément au sujet ; aucun micro-service de comptes supplémentaire n’est introduit.

### Diagramme de classes global

![Diagramme de classes global cible](docs/diagrams/q2-classes.png)

*Agrégats Axon en orange, modèles de lecture en vert, types et assistant en bleu. Les flèches pointillées indiquent les dépendances ou la projection des événements.*

[PDF vectoriel](docs/diagrams/q2-classes.pdf) · [Source TikZ éditable](docs/diagrams/q2-classes.tex)

`Transfer.beneficiaryId` référence un bénéficiaire : **un bénéficiaire peut recevoir zéro à plusieurs virements ; chaque virement cible un bénéficiaire**. Ce lien est logique, sans association JPA ni clé étrangère entre bases distinctes. Les UUID identifient les objets ; le montant utilise `BigDecimal`, exprimé en DH, et la date utilise `Instant`.

Règles à implémenter aux questions suivantes : RIB valide ; montant strictement supérieur à 100 DH ; solde simulé suffisant. Le statut initial sera `PENDING`, avec transitions proposées vers `EXECUTED`, `REJECTED` ou `CANCELED`, tous terminaux. Les événements prévus sont `BeneficiaryCreatedEvent`, `TransferCreatedEvent` et `TransferStatusChangedEvent`. Le diagramme abrège le dernier en `StatusChangedEvent` pour la lisibilité.

### Vérification et captures

Les deux sources TikZ compilent en PDF vectoriel puis en PNG. Les diagrammes ont été relus pour contrôler les attributs du sujet, les énumérations, la cardinalité, l’isolation des bases et le périmètre MCP. Il s’agit d’une validation de conception ; aucun test d’exécution de micro-service n’est revendiqué.

Les diagrammes générés sont déjà intégrés au rapport. Deux emplacements supplémentaires permettent d’ajouter vos captures manuelles de leur consultation, selon le [guide](docs/GUIDE_CAPTURES.md).

**Capture Q2.1 — Architecture consultée, à fournir si souhaité.**

<!-- Décommenter après ajout de votre capture réelle :
![Consultation de l’architecture technique](docs/screenshots/q2-architecture-consultation.png)
-->

**Capture Q2.2 — UML consulté, à fournir si souhaité.**

<!-- Décommenter après ajout de votre capture réelle :
![Consultation du diagramme de classes](docs/screenshots/q2-classes-consultation.png)
-->

Pour régénérer les diagrammes depuis `output/` :

```bash
bash docs/diagrams/generate.sh
```

Prérequis : XeLaTeX, TikZ, police DejaVu Sans et `pdftoppm` (Poppler). Les journaux sont conservés dans `docs/verification/`.

Message de commit proposé :

```text
docs(q2): ajouter l’architecture technique et le diagramme de classes global
```

Question 2 terminée. La question 3 attend votre instruction explicite.

## Régénérer le rapport

Depuis `output/`, avec XeLaTeX installé :

```bash
xelatex -interaction=nonstopmode -halt-on-error -output-directory=docs/report docs/report/rapport.tex
```

Les images présentes sous les noms attendus sont automatiquement intégrées au PDF. Le README s’actualise en retirant les commentaires autour des images correspondantes.
