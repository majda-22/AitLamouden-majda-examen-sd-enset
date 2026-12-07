# Examen Systèmes Distribués Agentiques

**Majda Ait Lamoden · BDCC**

Pr. Mohamed YOUSSFI · Durée : 3 h

[Rapport PDF](docs/report/rapport.pdf) · [Guide des captures](docs/GUIDE_CAPTURES.md) · [Source du rapport](docs/report/rapport.tex)

## Avancement

| Question | Livrable | État |
| --- | --- | --- |
| 1 | Préparation, dépôt, projet Maven et rapport | Socle local vérifié ; formalités externes à compléter |
| 2 | Architecture technique et diagramme de classes global | Conception terminée ; diagrammes et rapport vérifiés |
| 3 | Bénéficiaires : CQRS, Event Sourcing, validation du RIB | Terminé ; compilation, 17 vérifications et rejeu réussis |
| 4 | Virements : règles métier, CQRS et transitions d’état | Terminé ; compilation, 51 vérifications et rejeu réussis |
| 5 | Assistant conversationnel connecté par MCP | Implémenté ; 27 contrôles MCP/orchestration réussis, fournisseur réel à valider |
| 6 | Discovery, Gateway réactive et Config | Terminé ; compilation et 37 contrôles intégrés réussis |
| 7 | Interface web React ou Angular | À traiter |
| 8 | Docker, Compose et pipeline DevOps | À traiter |
| 9 | Proposition de sécurité | À traiter |

## 1. Préparation et consignes à respecter

### Projet Maven

![Organisation des modules Maven](docs/diagrams/q1-modules.svg)

*Socle créé à la question 1 : un parent Maven et six modules JAR. Bénéficiaires, virements et chatbot sont développés aux questions 3 à 5 ; les services techniques sont intégrés à la question 6.*

Java 17 est disponible. Depuis `output/`, avec Maven installé :

```bash
mvn -B validate
```

Dans cet environnement, Maven est disponible hors du PATH :

```bash
/home/majdaal/.m2/wrapper/dists/apache-maven-3.9.16/56ba1f9f/bin/mvn -o -B -Dmaven.repo.local="$PWD/.cache/m2" validate
```

**Résultat obtenu :** `BUILD SUCCESS`, parent et six modules `SUCCESS`. [Journal réel](docs/verification/q1-maven-validate.txt). Cette commande valide les POM et le réacteur ; elle ne compile pas de code et ne teste pas de services.

### Formalités et remise

| Consigne | Situation réelle / action restante |
| --- | --- |
| Dépôt GitHub privé | [Dépôt fourni](https://github.com/majda-22/AitLamouden-majda-examen-sd-enset) existant, observé public. Le rendre privé pendant l’épreuve. La connexion disponible n’a pas les droits de modification ; `gh` local doit être reconnecté. |
| Google Sheet | Lien non fourni ; inscription non effectuée. |
| Commits toutes les 15 min | À effectuer manuellement, sur les changements réalisés. Aucun commit automatique. |
| Rapport PDF avec captures | PDF actualisé ; capture Maven intégrée, autres preuves à compléter manuellement. |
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

Conception cible du POC établie avant l’implémentation de la question 3. Choix simples : **React**, **Eureka**, **H2 par service métier** et configuration centralisée sur fichiers locaux. Axon Server conserve les événements persistants ; les vues H2 peuvent être reconstruites par rejeu.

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

Question 2 terminée ; la question 3 a été autorisée.

## 3. Service de gestion des bénéficiaires

Spring Boot **3.5.0**, Java **17**, Axon Framework **4.11.2**, Axon Server **2024.2.4** et H2. [Démarrage et commandes de vérification](docs/Q3_UTILISATION.md).

![Flux CQRS et Event Sourcing des bénéficiaires](docs/diagrams/q3-beneficiary-flow.png)

[PDF vectoriel](docs/diagrams/q3-beneficiary-flow.pdf) · [Source TikZ éditable](docs/diagrams/q3-beneficiary-flow.tex)

| API | Rôle | Réponse normale |
| --- | --- | --- |
| `POST /api/beneficiaries/commands` | Valider puis créer via `CommandGateway` et l’agrégat | 201, UUID et Location |
| `GET /api/beneficiaries/queries` | Liste via `QueryGateway` et H2 | 200, liste JSON |
| `GET /api/beneficiaries/queries/{id}` | Lecture ciblée | 200, ou 404 si absent |

L’agrégat valide la commande avant d’émettre `BeneficiaryCreatedEvent`. Son état est modifié uniquement par `@EventSourcingHandler`. Le processeur de suivi `beneficiaries` projette les événements dans H2. Les vues sont mises à jour de façon asynchrone et peuvent être reconstruites depuis Axon Server.

Le RIB doit contenir **24 chiffres** ; le RIB entièrement nul est refusé. La méthode privée `validateRib` simule la réponse d’un service externe, sans calcul réel de clé bancaire. Nom et prénom obligatoires, limités à 100 caractères ; type `PHYSIQUE` ou `MORALE`. Les refus métier renvoient 400 sans événement de création.

**Vérification :** compilation et assemblage du JAR réussis ; **17 vérifications réussies** avec un vrai Axon Server et H2. [Journal Maven](docs/verification/q3-build.txt) · [Résultats HTTP et rejeu](docs/verification/q3-http-results.json) · [Validation des sept projets Maven](docs/verification/q3-reactor-validate.txt).

| Vérification | Résultat |
| --- | --- |
| Création PHYSIQUE et MORALE, puis lectures ciblées | 201 puis 200 ; UUID distincts et données conformes |
| RIB court, non numérique ou nul | 400, code `INVALID_RIB` |
| Nom/prénom invalides, type absent ou inconnu, nom trop long, RIB absent | 400 |
| UUID inexistant ou mal formé | 404 ou 400 |
| Liste après les rejets | 200 ; aucun bénéficiaire issu des demandes rejetées |
| Redémarrage Axon Server + nouvelle base H2 et nouveaux jetons | Mêmes données et UUID reconstruits, sans nouveau POST |

La liste transite dans un résultat Axon typé `AllResult`, pour conserver le type des éléments lors de sa désérialisation JSON. L’API REST renvoie toujours un tableau JSON simple.

### Captures à fournir manuellement

Les journaux de vérification sont distincts des captures. Suivre le [guide détaillé](docs/GUIDE_CAPTURES.md) ; aucune capture Q3 n’a été réalisée par l’assistant.

**Q3.1 — Compilation : capture fournie et vérifiée.**

![Compilation du service bénéficiaires](docs/screenshots/q3-build.png)

**Q3.2 — Capture fournie : POST 201 et GET 200.**

![Création et lecture des bénéficiaires](docs/screenshots/q3-creation-lecture.png)

**Q3.3 — Capture fournie : RIB court et nul refusés. Le cas du nom vide reste à illustrer.**

![Rejet des demandes invalides](docs/screenshots/q3-rejets.png)

**Q3.4 — Capture fournie : liste de lecture. Compléter la comparaison avant/après et la commande avec la nouvelle URL H2 pour montrer le rejeu.**

![Reconstruction de la lecture depuis les événements](docs/screenshots/q3-rejeu.png)

Message de commit proposé :

```text
feat(q3): développer le service bénéficiaires avec CQRS et Event Sourcing
```

Le chatbot est développé à la question 5 ; les services techniques sont intégrés à la question 6. Aucun commit automatique n’est effectué.

## 4. Service de gestion des virements

Module `transfer-service`, même pile Spring Boot / Axon que le service bénéficiaires et base H2 indépendante. [Démarrage et commandes de vérification](docs/Q4_UTILISATION.md).

![Transitions d’état des virements](docs/diagrams/q4-transfer-states.png)

[PDF vectoriel](docs/diagrams/q4-transfer-states.pdf) · [Source TikZ éditable](docs/diagrams/q4-transfer-states.tex)

| API | Rôle | Réponse normale |
| --- | --- | --- |
| `POST /api/transfers/commands` | Création après validation métier | 201, UUID, PENDING et Location |
| `PATCH /api/transfers/commands/{id}/status` | Changement d’état après rechargement de l’agrégat | 204 |
| `GET /api/transfers/queries` | Liste des vues H2 via `QueryGateway` | 200 |
| `GET /api/transfers/queries/{id}` | Lecture ciblée | 200, ou 404 si absent |

L’identifiant et la date sont générés côté serveur. Un virement contient la référence UUID du bénéficiaire, le RIB source, le montant `BigDecimal` en DH, la description, le type `NORMAL` ou `INSTANTANE` et l’état. La référence du bénéficiaire est stockée sans contrôle d’existence à distance dans ce POC.

L’agrégat vérifie **montant > 100 DH** et **solde simulé ≥ montant**. La méthode privée `hasSufficientBalance` simule **10 000 DH disponibles par vérification**. Aucun compte n’est débité et les virements ne réservent pas de fonds. Le RIB source doit contenir 24 chiffres non tous nuls ; la description est obligatoire, limitée à 255 caractères.

`TransferCreatedEvent` initialise `PENDING`. Le gestionnaire de changement charge l’agrégat depuis l’Event Store ; l’agrégat vérifie la transition et émet `TransferStatusChangedEvent`. L’état est modifié uniquement par les gestionnaires de sourcing. Le processeur `transfers` projette créations et changements dans H2 ; les lectures peuvent brièvement suivre les commandes avec retard.

| État courant → demandé | PENDING | EXECUTED | REJECTED | CANCELED |
| --- | --- | --- | --- | --- |
| PENDING | 409 | 204 | 204 | 204 |
| EXECUTED | 409 | 409 | 409 | 409 |
| REJECTED | 409 | 409 | 409 | 409 |
| CANCELED | 409 | 409 | 409 | 409 |

Les états terminaux ne peuvent plus changer. Les trois transitions autorisées sont explicites ; les répétitions sont refusées. Les types normal et instantané suivent le même cycle dans ce POC.

**Vérification : 51 contrôles réussis**, dont les 16 combinaisons de transition, avec un vrai Axon Server et H2. [Compilation](docs/verification/q4-build.txt) · [Résultats HTTP et rejeu](docs/verification/q4-http-results.json).

| Groupe vérifié | Résultat |
| --- | --- |
| Créations NORMAL à 100.01 et 250 DH, INSTANTANE à 10000 DH | 201 ; lectures 200 en PENDING |
| Montants 100, 99.99, 0 et -1 DH | 400, INVALID_AMOUNT |
| Montant 10000.01 DH | 400, INSUFFICIENT_BALANCE |
| Champs invalides et RIB source invalide | 400 |
| Transitions autorisées / interdites | 204 / 409, état projeté conforme |
| UUID inexistant / mal formé | 404 / 400, y compris lors d’une mise à jour |
| Rejeu après redémarrage Axon et nouvelle H2 | Mêmes UUID, montants, dates et états terminaux |
| Agrégats rechargés après redémarrage | Retours vers PENDING toujours refusés avec 409 |

H2 stocke le montant dans une colonne `DECFLOAT`, afin de conserver les valeurs décimales sans imposer un arrondi à deux décimales. Ce mapping est propre au choix H2 du POC. [Types numériques H2](https://www.h2database.com/html/datatypes.html).

### Captures à fournir manuellement

Le [guide détaillé](docs/GUIDE_CAPTURES.md) couvre les cinq preuves attendues. Aucune capture Q4 n’a été réalisée par l’assistant.

**Q4.1 — Compilation : emplacement réservé.**

<!-- Décommenter après ajout de votre capture réelle :
![Compilation du service virements](docs/screenshots/q4-build.png)
-->

**Q4.2 — Création et lecture : emplacement réservé.**

<!-- Décommenter après ajout de votre capture réelle :
![Création et lecture des virements](docs/screenshots/q4-creation-lecture.png)
-->

**Q4.3 — Règles métier : emplacement réservé.**

<!-- Décommenter après ajout de votre capture réelle :
![Rejet des montants et soldes invalides](docs/screenshots/q4-regles-metier.png)
-->

**Q4.4 — Transitions : emplacement réservé.**

<!-- Décommenter après ajout de votre capture réelle :
![Transitions autorisées et refusées](docs/screenshots/q4-transitions.png)
-->

**Q4.5 — Rejeu : emplacement réservé.**

<!-- Décommenter après ajout de votre capture réelle :
![Rejeu des virements et de leurs états](docs/screenshots/q4-rejeu.png)
-->

Message de commit proposé :

```text
feat(q4): développer les virements et leurs transitions avec CQRS et Event Sourcing
```

Les scripts temporaires de vérification sont supprimés après exécution. La question 5 a été autorisée.

## 5. Assistant conversationnel connecté par MCP

Spring AI **1.1.0**, transport MCP **Streamable HTTP**, fournisseur de modèle **compatible OpenAI** choisi par l’utilisatrice. [Guide de configuration et de lancement](docs/Q5_UTILISATION.md).

![Assistant et lectures MCP](docs/diagrams/q5-chatbot-mcp.png)

[PDF vectoriel](docs/diagrams/q5-chatbot-mcp.pdf) · [Source TikZ éditable](docs/diagrams/q5-chatbot-mcp.tex)

| Composant | Fonction |
| --- | --- |
| beneficiary-service `/mcp` | `list_beneficiaries`, `get_beneficiary` |
| transfer-service `/mcp` | `list_transfers`, `get_transfer` |
| chat-bot-service `GET /api/chat/tools` | Outils découverts depuis les deux serveurs MCP |
| chat-bot-service `POST /api/chat` | Question, UUID de conversation facultatif ; réponse et UUID |

Les outils métier utilisent uniquement `QueryGateway` et les gestionnaires de lecture existants. Aucun outil de création ou de changement d’état n’est exposé. Le modèle peut sélectionner un outil, recevoir son résultat via MCP puis rédiger une réponse. Le prompt indique le périmètre de lecture et demande de ne pas inventer de données.

Le chatbot conserve jusqu’à 20 messages par conversation UUID en mémoire ; cet historique disparaît au redémarrage. Sans profil `llm`, MCP peut être diagnostiqué mais le dialogue renvoie **503**. Avec ce profil, la clé provient de `OPENAI_API_KEY`, l’URL de `OPENAI_BASE_URL` et le modèle de `OPENAI_MODEL`. Aucun secret n’est inscrit dans le code.

**Où saisir la clé :** dans le terminal qui lance le chatbot, utiliser la saisie masquée du [guide Q5](docs/Q5_UTILISATION.md), puis démarrer le JAR avec `--spring.profiles.active=llm`. L’export dans un autre terminal ne configure pas automatiquement le chatbot.

**Périmètre de vérification :** vrais services métier, Axon Server et sessions MCP ; fournisseur IA simulé localement pour vérifier l’orchestration. Aucun appel au fournisseur réel n’est revendiqué. La compréhension et les réponses du modèle réel restent à contrôler après votre configuration.

**Résultat : 27 contrôles réussis.** [Compilation](docs/verification/q5-build.txt) · [Résultats détaillés](docs/verification/q5-results.json) · [Traces du modèle simulé](docs/verification/q5-simulated-model-traces.json).

| Vérification | Résultat |
| --- | --- |
| Initialisation MCP et découverte sur les deux services | Sessions et deux outils par service |
| Listes et recherches par UUID | Données réelles des modèles de lecture |
| UUID absent ou invalide, outil d’écriture inconnu | Erreur MCP explicite ; HTTP 200 peut contenir `isError: true` ou une erreur JSON-RPC |
| Diagnostic sans profil IA | Quatre outils découverts ; dialogue refusé avec 503 |
| Dialogue et contexte avec modèle simulé | 200 ; outils réellement appelés via MCP ; même conversation UUID |
| Messages invalides ou UUID de conversation invalide | 400 |
| Erreur du fournisseur simulé | 502, sans réponse bancaire inventée |

Le script de vérification et le simulateur temporaires ont été supprimés. Les processus isolés des tests ont été arrêtés, sans arrêter vos services existants.

### Captures à fournir manuellement

Les [instructions détaillées](docs/GUIDE_CAPTURES.md) distinguent diagnostic MCP et dialogue avec votre fournisseur réel. Aucun simulateur ni test permanent n’est livré dans l’application.

**Q5.1 — Compilation : emplacement réservé.**

<!-- Décommenter après ajout de votre capture réelle :
![Compilation des services MCP et du chatbot](docs/screenshots/q5-build.png)
-->

**Q5.2 — Outils MCP : emplacement réservé.**

<!-- Décommenter après ajout de votre capture réelle :
![Découverte des quatre outils MCP de lecture](docs/screenshots/q5-outils-mcp.png)
-->

**Q5.3 — Dialogue avec votre fournisseur réel : à configurer et vérifier.**

<!-- Décommenter après ajout de votre capture réelle :
![Dialogue validé avec le fournisseur IA réel](docs/screenshots/q5-dialogue-reel.png)
-->

**Q5.4 — Contexte de conversation : emplacement réservé.**

<!-- Décommenter après ajout de votre capture réelle :
![Maintien du contexte de conversation](docs/screenshots/q5-conversation.png)
-->

**Q5.5 — Validation et mode sans modèle : emplacement réservé.**

<!-- Décommenter après ajout de votre capture réelle :
![Validation des messages et mode sans modèle](docs/screenshots/q5-erreurs.png)
-->

Message de commit proposé :

```text
feat(q5): connecter le chatbot aux lectures métier par MCP
```

La question 6 a été autorisée. Aucun commit automatique n’est effectué.

## 6. Services techniques Spring Cloud

Spring Cloud **2025.0.0**, compatible avec Spring Boot **3.5.0**. [Guide de démarrage des six services](docs/Q6_UTILISATION.md).

![Découverte, configuration et routage](docs/diagrams/q6-infrastructure.png)

[PDF vectoriel](docs/diagrams/q6-infrastructure.pdf) · [Source TikZ éditable](docs/diagrams/q6-infrastructure.tex)

| Service | Rôle et configuration | Port par défaut |
| --- | --- | --- |
| discovery-service | Eureka Server, sans auto-enregistrement | 8761 |
| config-service | Config Server, profil `native`, fichiers `config-repo/` | 9999 |
| gateway-service | Spring Cloud Gateway WebFlux / Netty, client Config et Eureka | 8888 |

### Configuration centralisée

`config-repo/application.properties` définit les réglages communs Eureka, les endpoints Actuator `health` et `info`, ainsi que l’indicateur `info.config-source=central-native`. Les quatre fichiers nommés d’après les services définissent leurs réglages spécifiques : ports, bases H2, connexion Axon, adresses MCP et routes Gateway.

Les trois services fonctionnels conservent leurs valeurs locales de secours avec un import Config optionnel. La configuration distante est prioritaire lorsqu’elle est disponible ; elle active notamment Eureka. Sans Config, les lancements autonomes Q3–Q5 restent possibles, avec Eureka désactivé par défaut. Gateway exige Config au démarrage. Eureka et Config gardent leur bootstrap local pour éviter un cycle de dépendances.

Contrôle de chargement effectif : `GET /actuator/info` sur un client doit contenir `config-source: central-native` et son nom. Modifier un fichier central modifie la configuration servie ; un client déjà démarré doit être redémarré pour la recharger. Aucun rafraîchissement automatique à chaud n’est implémenté.

### Routage par découverte

| Chemin entrant | Destination Eureka |
| --- | --- |
| `/api/beneficiaries/**` | `lb://beneficiary-service` |
| `/api/transfers/**` | `lb://transfer-service` |
| `/api/chat` et `/api/chat/**` | `lb://chat-bot-service` |

Les chemins sont conservés. La passerelle résout les adresses réelles via Eureka, sans port métier codé dans les routes. Les échanges MCP restent directs entre le chatbot et les deux serveurs de lecture. Les cinq clients enregistrés sont Config, Gateway et les trois services fonctionnels.

Lancer depuis `output/` dans cet ordre : **Eureka → Config → bénéficiaires et virements → chatbot → Gateway**. Le guide utilise 18081–18083 pour les services fonctionnels et les ports par défaut des services techniques. `CONFIG_SERVER_URL`, `EUREKA_URL` et `CONFIG_REPO` permettent de changer les adresses.

Guava est alignée sur **33.3.1-jre** pour la compatibilité Eureka / gRPC Axon. Utiliser une reconstruction propre `mvn clean package` après modification des dépendances. L’archive Gateway est vérifiée avec WebFlux et sans Spring MVC.

**Vérification : 37 contrôles réussis.** [Compilation des six modules](docs/verification/q6-build.txt) · [Résultats détaillés](docs/verification/q6-results.json). Les tests utilisent des ports, des bases H2 et une copie du dossier Config isolés ; l’indicateur de test `q6-verification-native` ne remplace pas le fichier livré `central-native`.

| Groupe vérifié | Résultat |
| --- | --- |
| Config natif, fichiers communs et spécifiques | Sources disponibles et valeurs effectivement chargées par les quatre clients Config |
| Enregistrement Eureka | Config, Gateway et les trois services fonctionnels en UP |
| Gateway WebFlux | Lectures métier et quatre outils MCP accessibles via les noms Eureka |
| Commandes via Gateway | Créations 201, transition 204, état EXECUTED relu ; erreurs métier 400/404/409 conservées |
| Chatbot en diagnostic | 503 transmis sans appel à un modèle IA |
| Service virements arrêté puis relancé | 503 sans instance ; bénéficiaires toujours en 200 ; retour à 200 avec état conservé |
| Modification d’un fichier central | Nouvelle valeur servie ; client existant inchangé tant qu’il n’est pas redémarré |
| Config indisponible pour un lancement autonome | Bénéficiaires accessibles avec leurs valeurs locales de secours |

Les processus et bases temporaires des tests sont arrêtés et supprimés ; aucun test permanent ni aucune capture n’est généré. Les processus utilisateur préexistants sont conservés.

### Captures à fournir manuellement

Suivre le [guide détaillé](docs/GUIDE_CAPTURES.md). Aucune capture Q6 n’a été produite par l’assistant.

**Q6.1 — Compilation : emplacement réservé.**

<!-- Décommenter après ajout de votre capture réelle :
![Compilation des six services](docs/screenshots/q6-build.png)
-->

**Q6.2 — Configuration effective : emplacement réservé.**

<!-- Décommenter après ajout de votre capture réelle :
![Configuration distante et valeur effective](docs/screenshots/q6-config-centralisee.png)
-->

**Q6.3 — Registre Eureka : emplacement réservé.**

<!-- Décommenter après ajout de votre capture réelle :
![Cinq services enregistrés dans Eureka](docs/screenshots/q6-eureka.png)
-->

**Q6.4 — Routage : emplacement réservé.**

<!-- Décommenter après ajout de votre capture réelle :
![Routage des API par la passerelle](docs/screenshots/q6-gateway.png)
-->

**Q6.5 — Indisponibilité et réenregistrement : emplacement réservé.**

<!-- Décommenter après ajout de votre capture réelle :
![Indisponibilité et réenregistrement des virements](docs/screenshots/q6-indisponibilite.png)
-->

Message de commit proposé :

```text
feat(q6): intégrer Eureka, Config Server et la passerelle réactive
```

La question 7 attend votre instruction explicite. Aucun commit automatique n’est effectué.

## Régénérer le rapport

Depuis `output/`, avec XeLaTeX installé :

```bash
xelatex -interaction=nonstopmode -halt-on-error -output-directory=docs/report docs/report/rapport.tex
```

Les images présentes sous les noms attendus sont automatiquement intégrées au PDF. Le README s’actualise en retirant les commentaires autour des images correspondantes.
