# Guide manuel des captures — Questions 1 à 6

Aucune capture n’a été réalisée par l’assistant. Votre capture `q1-maven-validation.png` a été fournie, vérifiée et intégrée. Les autres emplacements attendent vos images réelles. Les diagrammes générés sont des livrables de conception, distincts des captures manuelles.

La capture `q3-build.png` a également été fournie et vérifiée : elle montre la compilation réussie du service bénéficiaires et est intégrée au rapport.

Les trois autres images Q3 sont aussi fournies : création/lecture et rejets de RIB visibles ; la capture nommée `q3-rejeu.png` montre seulement une liste et reste à compléter avec la nouvelle URL H2 et la comparaison avant/après.

## 1. Validation Maven

1. Ouvrir un terminal et exécuter :

   ```bash
   cd /home/majdaal/Downloads/mock-exam/output
   /home/majdaal/.m2/wrapper/dists/apache-maven-3.9.16/56ba1f9f/bin/mvn -o -B validate
   ```

2. Attendre la fin de la commande. Agrandir le terminal pour afficher la commande, le résumé du parent et des six modules, leurs statuts `SUCCESS` et `BUILD SUCCESS`.
3. Si une erreur apparaît, la résoudre et relancer la commande avant de documenter une réussite. `validate` contrôle la structure Maven, sans test métier ni compilation.
4. Utiliser manuellement l’outil de capture du système pour capturer cette zone.
5. Enregistrer en PNG : `output/docs/screenshots/q1-maven-validation.png`.
6. Dans `output/README.md`, retirer les commentaires HTML autour de :

   ```markdown
   ![Validation Maven du projet](docs/screenshots/q1-maven-validation.png)
   ```

## 2. Dépôt GitHub privé

1. Ouvrir le navigateur et se connecter au compte propriétaire du dépôt.
2. Aller à `https://github.com/majda-22/AitLamouden-majda-examen-sd-enset`.
3. Le dépôt a été observé public. Pour respecter la consigne pendant l’épreuve, ouvrir **Settings → General → Danger Zone → Change repository visibility**, sélectionner **Private** et suivre les confirmations GitHub.
4. Revenir à l’onglet **Code**. Attendre que le nom du dépôt et le badge **Private** soient visibles. Ne pas présenter le badge Public comme preuve de confidentialité.
5. Capturer manuellement la zone contenant le propriétaire, le nom du dépôt et le badge Private. Aucun code n’a été poussé automatiquement ; cette capture atteste uniquement la visibilité du dépôt.
6. Enregistrer : `output/docs/screenshots/q1-github-prive.png`.
7. Dans `output/README.md`, retirer les commentaires autour de :

   ```markdown
   ![Dépôt GitHub privé](docs/screenshots/q1-github-prive.png)
   ```

À la fin de l’épreuve, revenir au même réglage pour rendre le dépôt public, conformément au sujet.

## 3. Google Sheet

1. Récupérer le lien officiel auprès de l’enseignant ou dans Classroom ; aucun lien n’a été fourni ici.
2. Ouvrir ce lien dans le navigateur avec le compte autorisé.
3. Suivre les colonnes demandées et renseigner votre ligne : **Majda Ait Lamoden**, **BDCC**, lien du dépôt et tout autre champ demandé. Ne pas modifier les lignes des autres étudiants.
4. Attendre la confirmation d’enregistrement de Google Sheets.
5. Capturer manuellement les en-têtes utiles et votre ligne complétée, en cadrant sur vos propres informations.
6. Enregistrer : `output/docs/screenshots/q1-google-sheet.png`.
7. Dans `output/README.md`, retirer les commentaires autour de :

   ```markdown
   ![Inscription au Google Sheet](docs/screenshots/q1-google-sheet.png)
   ```

## Mise à jour du PDF et suivi Git

1. Enregistrer les images dans le dossier exact indiqué ci-dessus.
2. Depuis `output/`, lancer :

   ```bash
   xelatex -interaction=nonstopmode -halt-on-error -output-directory=docs/report docs/report/rapport.tex
   ```

3. Ouvrir `output/docs/report/rapport.pdf` et vérifier la présence et la lisibilité des images. Les cadres de remplacement disparaissent automatiquement pour les fichiers présents. Actualiser aussi les statuts textuels du README et du rapport après avoir réellement terminé les formalités.
4. Toutes les 15 minutes de travail, inspecter `git status` et `git diff`, sélectionner uniquement les changements voulus puis effectuer votre commit manuellement. Le dépôt contient des suppressions antérieures : les examiner avant toute sélection globale.
5. Message proposé pour cette étape : `chore(q1): préparer les six modules Maven et le rapport initial`.
6. Après ajout des preuves et publication finale du code, déposer le code source et le PDF dans Classroom. Aucun dépôt Classroom n’a été effectué par l’assistant.

## Question 2 — Consultation des diagrammes (captures facultatives)

Les deux diagrammes sont déjà intégrés directement au PDF ; aucune capture de test de service n’est requise pour cette question de conception. Ces captures facultatives servent uniquement à illustrer votre consultation des livrables.

### Architecture technique

1. Ouvrir le gestionnaire de fichiers et naviguer vers `output/docs/diagrams/`.
2. Ouvrir `q2-architecture.pdf` dans votre lecteur PDF habituel. Aucune commande n’est nécessaire.
3. Ajuster la page entière ou le zoom pour rendre lisibles le frontend, la passerelle, les trois services fonctionnels, Eureka, Config, les bases H2, Axon Server et les flèches MCP.
4. Lorsque le diagramme est entièrement affiché, utiliser manuellement l’outil de capture du système. Ce visuel documente la conception, sans prouver un déploiement.
5. Enregistrer au format PNG : `output/docs/screenshots/q2-architecture-consultation.png`.
6. Dans `output/README.md`, décommenter l’image correspondante :

   ```markdown
   ![Consultation de l’architecture technique](docs/screenshots/q2-architecture-consultation.png)
   ```

### Diagramme de classes global

1. Dans le même dossier, ouvrir `q2-classes.pdf` avec le lecteur PDF.
2. Ajuster le zoom pour voir les deux agrégats, les attributs de `Beneficiary` et `Transfer`, les trois énumérations et la référence par identifiant. Aucune commande n’est nécessaire.
3. Attendre que les textes soient nets ; effectuer votre capture manuellement. Aucun serveur ne doit être démarré.
4. Enregistrer : `output/docs/screenshots/q2-classes-consultation.png`.
5. Dans `output/README.md`, décommenter :

   ```markdown
   ![Consultation du diagramme de classes](docs/screenshots/q2-classes-consultation.png)
   ```

Ces captures facultatives s’affichent dans le README après décommentage des images correspondantes. Le rapport PDF conserve directement les diagrammes originaux, conformément à votre mise en page actuelle. Message de commit proposé : `docs(q2): ajouter l’architecture technique et le diagramme de classes global`.

## Question 3 — Tests du service bénéficiaires

Suivre d’abord [le guide d’exécution](Q3_UTILISATION.md). Ouvrir deux terminaux dans `output/` : le premier pour le service, le second pour les requêtes. Aucune capture de cette question n’a été produite par l’assistant.

### Q3.1 — Compilation

1. Ouvrir un terminal dans `output/`.
2. Exécuter la commande Maven de la section **1. Compiler** du guide d’exécution.
3. Attendre la fin. Afficher la commande, le résumé du parent et de `beneficiary-service`, ainsi que `BUILD SUCCESS`. L’absence de tests Maven permanents est normale ; les tests HTTP se font ensuite.
4. Capturer cette zone manuellement et enregistrer `output/docs/screenshots/q3-build.png`.
5. Décommenter dans le README :

   ```markdown
   ![Compilation du service bénéficiaires](docs/screenshots/q3-build.png)
   ```

### Q3.2 — Création et lecture

1. Démarrer Axon Server puis le service selon les sections **2** et **3** du guide d’exécution.
2. Dans le second terminal, exécuter le POST puis les GET de la section **4. Créer et consulter**.
3. Répéter le POST avec `MORALE` pour vérifier le second type de personne. Copier les UUID des réponses pour les lectures ciblées.
4. Une fois la projection à jour, afficher le POST avec **201**, un UUID et `Location`, ainsi que la liste **200** contenant les données. Si nécessaire, agrandir le terminal et relancer uniquement la lecture.
5. Capturer manuellement et enregistrer `output/docs/screenshots/q3-creation-lecture.png`.
6. Décommenter :

   ```markdown
   ![Création et lecture des bénéficiaires](docs/screenshots/q3-creation-lecture.png)
   ```

### Q3.3 — Rejets métier

1. Laisser le service démarré. Ouvrir le second terminal.
2. Exécuter les trois POST de la section **5. Vérifier les rejets** : RIB court, RIB entièrement nul et nom vide.
3. Afficher les trois statuts **400**, les codes `INVALID_RIB` des deux premières réponses et le champ invalide de la troisième.
4. Relancer `curl -i http://localhost:18081/api/beneficiaries/queries` et vérifier qu’aucun bénéficiaire supplémentaire ne correspond aux demandes rejetées.
5. Capturer les requêtes et réponses manuellement ; enregistrer `output/docs/screenshots/q3-rejets.png`.
6. Décommenter :

   ```markdown
   ![Rejet des demandes invalides](docs/screenshots/q3-rejets.png)
   ```

### Q3.4 — Event Sourcing et reconstruction de la lecture

1. Dans le second terminal, consulter la liste et garder les UUID visibles dans l’historique du terminal.
2. Suivre exactement la section **6. Vérifier le rejeu des événements** : arrêter le service, redémarrer Axon Server, puis démarrer le service avec une base H2 dont le nom n’a jamais été utilisé.
3. Ne pas envoyer de nouveau POST. Attendre le démarrage et le rattrapage du processeur, puis relancer le GET de la liste.
4. Afficher la commande de lancement avec la **nouvelle URL H2**, ainsi que les listes avant et après. Les mêmes UUID et données doivent être visibles. Utiliser deux fenêtres côte à côte si nécessaire.
5. Capturer manuellement cette comparaison et enregistrer `output/docs/screenshots/q3-rejeu.png`.
6. Décommenter :

   ```markdown
   ![Reconstruction de la lecture depuis les événements](docs/screenshots/q3-rejeu.png)
   ```

Les quatre images doivent être enregistrées sous les noms exacts dans `output/docs/screenshots/`. Régénérer ensuite le PDF avec la commande XeLaTeX présentée plus haut ; les images remplaceront les cadres de la section Q3. Vérifier leur lisibilité avant le commit.

## Question 4 — Tests du service virements

Aucune capture Q4 n’a été fournie ou produite. Suivre [le guide d’exécution Q4](Q4_UTILISATION.md), depuis `output/`, avec deux terminaux : un pour le service, un pour les requêtes. Les images attendues et leur emplacement dans le README sont détaillés ci-dessous.

### Q4.1 — Compilation

1. Ouvrir un terminal dans `output/` et exécuter la commande Maven de **Compiler et démarrer** du guide Q4.
2. Attendre la fin. Afficher la commande, le résumé du parent et de `transfer-service`, puis `BUILD SUCCESS`. La compilation ne remplace pas les tests HTTP suivants.
3. Capturer cette zone manuellement et enregistrer `output/docs/screenshots/q4-build.png`.
4. Décommenter l’image du README :

   ```markdown
   ![Compilation du service virements](docs/screenshots/q4-build.png)
   ```

### Q4.2 — Création et lecture

1. Démarrer Axon puis `transfer-service` sur 18082, comme indiqué dans le guide Q4.
2. Dans le second terminal, exécuter le POST de **Créer et lire un virement**, avec l’UUID d’un bénéficiaire Q3, le type `NORMAL` et le montant `100.01`.
3. Copier l’UUID du virement dans `TRANSFER_ID`, puis exécuter le GET ciblé. Attendre que la projection soit à jour.
4. Effectuer aussi une création `INSTANTANE` à `10000` DH et relancer la liste.
5. Afficher les réponses **201**, les UUID, l’état `PENDING`, les montants et les données lues avec **200**. La date est produite par le serveur.
6. Capturer manuellement et enregistrer `output/docs/screenshots/q4-creation-lecture.png`.
7. Décommenter :

   ```markdown
   ![Création et lecture des virements](docs/screenshots/q4-creation-lecture.png)
   ```

### Q4.3 — Montant et solde

1. Dans le second terminal, reprendre le même POST en conservant un bénéficiaire et un RIB source valides.
2. Envoyer successivement `amount: 100`, puis `amount: 10000.01`. Les deux réponses doivent être **400**, avec respectivement `INVALID_AMOUNT` et `INSUFFICIENT_BALANCE`.
3. Tester aussi `99.99`, `0`, `-1`, un RIB source court et un champ obligatoire absent, selon le tableau **Tester les règles de création** du guide Q4.
4. Relancer `curl -i http://localhost:18082/api/transfers/queries` : aucune demande refusée ne doit créer de ligne supplémentaire.
5. Afficher au minimum les deux montants limites refusés, les réponses avec leurs codes métier, et la liste de contrôle. Capturer manuellement après réception complète des réponses.
6. Enregistrer `output/docs/screenshots/q4-regles-metier.png`, puis décommenter :

   ```markdown
   ![Rejet des montants et soldes invalides](docs/screenshots/q4-regles-metier.png)
   ```

### Q4.4 — Transitions d’état

1. Garder le service démarré. Préparer trois virements distincts encore `PENDING`.
2. Avant tout changement sur le premier, envoyer un PATCH avec `{"status":"PENDING"}` : **409** attendu.
3. Avec les commandes de **Tester les transitions**, faire passer séparément les trois virements à `EXECUTED`, `REJECTED` et `CANCELED`. Chaque PATCH doit donner **204** ; relancer les GET jusqu’à voir les trois états.
4. Sur chacun de ces états terminaux, essayer les quatre statuts du tableau. Tous doivent donner **409** et `INVALID_TRANSITION`. En particulier, une répétition vers le même état est refusée.
5. Afficher les trois états lus et au moins un refus de retour vers `PENDING` et un refus de répétition. Capturer manuellement cette zone ; le tableau complet du guide sert à vérifier les 16 combinaisons.
6. Enregistrer `output/docs/screenshots/q4-transitions.png`, puis décommenter :

   ```markdown
   ![Transitions autorisées et refusées](docs/screenshots/q4-transitions.png)
   ```

### Q4.5 — Rejeu et règles après rechargement

1. Consulter la liste et conserver les UUID et états visibles dans le terminal.
2. Suivre **Rejouer les créations et changements d’état** du guide Q4 : `Ctrl+C`, `docker restart mock-exam-axon`, puis lancement avec une nouvelle URL `TRANSFER_DB_URL` pointant vers une base H2 encore absente.
3. Sans nouveau POST ni changement accepté, attendre le démarrage et relancer le GET de la liste.
4. Vérifier les mêmes UUID, montants, dates et états terminaux. Tenter ensuite un PATCH vers `PENDING` sur un de ces UUID : **409** attendu.
5. Afficher la nouvelle URL H2, les listes avant/après et le refus de transition sur l’agrégat rechargé. Utiliser deux fenêtres côte à côte si nécessaire ; capturer manuellement lorsque tout est lisible.
6. Enregistrer `output/docs/screenshots/q4-rejeu.png`, puis décommenter :

   ```markdown
   ![Rejeu des virements et de leurs états](docs/screenshots/q4-rejeu.png)
   ```

Enregistrer les cinq fichiers sous leurs noms exacts dans `output/docs/screenshots/`, puis régénérer le PDF avec la commande XeLaTeX indiquée plus haut. Les images remplaceront automatiquement les cadres des sections Q4. Vérifier leur lisibilité avant le commit. Message proposé : `feat(q4): développer les virements et leurs transitions avec CQRS et Event Sourcing`.

## Question 5 — Assistant et protocole MCP

Suivre [le guide Q5](Q5_UTILISATION.md). Aucun serveur de modèle simulé n’est inclus dans l’application livrée. Pour une capture de réponse IA réelle, configurer votre fournisseur et ne pas présenter les traces du simulateur de test comme une réponse de ce fournisseur.

### Q5.1 — Compilation des trois services

1. Ouvrir un terminal dans `output/`.
2. Exécuter la commande Maven de **1. Compiler les trois services** du guide Q5.
3. Attendre `BUILD SUCCESS`. Afficher la commande et les statuts du parent, des bénéficiaires, des virements et du chatbot.
4. Capturer manuellement ; enregistrer `output/docs/screenshots/q5-build.png`.
5. Décommenter dans le README :

   ```markdown
   ![Compilation des services MCP et du chatbot](docs/screenshots/q5-build.png)
   ```

### Q5.2 — Découverte des quatre outils MCP

1. Arrêter vos anciens processus métier, puis redémarrer les nouveaux JAR selon **2. Démarrer les services métier** du guide Q5.
2. Démarrer le chatbot sans profil `llm`, selon **3. Vérifier MCP sans clé IA**.
3. Dans un autre terminal, exécuter :

   ```bash
   curl -sS http://localhost:18083/api/chat/tools | python3 -m json.tool
   ```

4. Attendre la réponse. Vérifier quatre noms distincts : listes et recherches par UUID des bénéficiaires et virements, avec préfixes éventuels.
5. Afficher la commande et les quatre outils avec leurs descriptions de lecture. Capturer manuellement ; enregistrer `output/docs/screenshots/q5-outils-mcp.png`.
6. Décommenter :

   ```markdown
   ![Découverte des quatre outils MCP de lecture](docs/screenshots/q5-outils-mcp.png)
   ```

### Q5.3 — Dialogue avec votre fournisseur réel

1. Arrêter uniquement le chatbot avec `Ctrl+C`. Dans ce même terminal, configurer la clé avec la saisie masquée de **4. Où mettre exactement la clé API** ; ne jamais afficher sa valeur.
2. Configurer l’URL de base et le modèle de votre fournisseur, puis relancer le chatbot avec le profil `llm`.
3. Dans un autre terminal, exécuter les deux POST de **5. Poser une question** : liste des bénéficiaires et liste des virements.
4. Contrôler les réponses contre les lectures directes :

   ```bash
   curl -sS http://localhost:18081/api/beneficiaries/queries | python3 -m json.tool
   curl -sS http://localhost:18082/api/transfers/queries | python3 -m json.tool
   ```

5. Lorsque les réponses sont correctes, afficher les questions, `conversationId`, les réponses IA et les données métier correspondantes. Une erreur de configuration ou une réponse inventée ne doit pas être présentée comme un test réussi.
6. Capturer manuellement sans clé visible ; enregistrer `output/docs/screenshots/q5-dialogue-reel.png`.
7. Décommenter :

   ```markdown
   ![Dialogue validé avec le fournisseur IA réel](docs/screenshots/q5-dialogue-reel.png)
   ```

### Q5.4 — Contexte de conversation

1. Avec le fournisseur réel configuré, demander les informations d’un bénéficiaire identifié par son UUID.
2. Copier le `conversationId` de la réponse.
3. Exécuter le POST de suivi du guide Q5 avec ce même UUID de conversation et la question `Et le RIB de ce bénéficiaire ?`.
4. Vérifier que la réponse concerne le même bénéficiaire et que le RIB correspond au modèle de lecture. Le maintien du contexte dépend aussi de la capacité du modèle réel à choisir le bon outil.
5. Afficher les deux questions/réponses et le même `conversationId`. Capturer manuellement ; enregistrer `output/docs/screenshots/q5-conversation.png`.
6. Décommenter :

   ```markdown
   ![Maintien du contexte de conversation](docs/screenshots/q5-conversation.png)
   ```

### Q5.5 — Validation et absence de modèle

1. Avec le chatbot démarré, tester une demande vide :

   ```bash
   curl -i -X POST http://localhost:18083/api/chat \
     -H 'Content-Type: application/json' -d '{"message":""}'
   ```

2. Vérifier **400**. Arrêter le chatbot puis le relancer sans le profil `llm` avec la commande de diagnostic du guide Q5.
3. Exécuter :

   ```bash
   curl -i -X POST http://localhost:18083/api/chat \
     -H 'Content-Type: application/json' -d '{"message":"Liste mes bénéficiaires"}'
   ```

4. Vérifier **503** et l’indication de configuration du modèle manquante. Cela est attendu pour le mode diagnostic et n’est pas une réussite de dialogue IA.
5. Afficher les deux requêtes et réponses, sans clé visible. Capturer manuellement ; enregistrer `output/docs/screenshots/q5-erreurs.png`.
6. Décommenter :

   ```markdown
   ![Validation des messages et mode sans modèle](docs/screenshots/q5-erreurs.png)
   ```

Enregistrer les images sous ces noms exacts, puis régénérer le PDF depuis `output/` avec la commande XeLaTeX présentée plus haut. Les cadres Q5 sont remplacés automatiquement. Les captures de dialogue réel restent à compléter tant que votre fournisseur n’a pas été configuré et vérifié. Message proposé : `feat(q5): connecter le chatbot aux lectures métier par MCP`.

## Question 6 — Services techniques

Suivre [le guide Q6](Q6_UTILISATION.md). Aucune capture Q6 n’a été produite par l’assistant. Les cinq images suivantes documentent la compilation, la configuration effective, le registre et les appels via la passerelle.

### Q6.1 — Compilation

1. Ouvrir un terminal dans `output/`.
2. Exécuter la commande de **1. Compiler** du guide Q6.
3. Attendre la fin ; afficher le parent, les six modules en `SUCCESS` et `BUILD SUCCESS`. Agrandir le terminal pour garder le résumé entier visible.
4. Capturer manuellement ; enregistrer `output/docs/screenshots/q6-build.png`.
5. Décommenter dans le README :

   ```markdown
   ![Compilation des six services](docs/screenshots/q6-build.png)
   ```

### Q6.2 — Configuration centralisée réellement chargée

1. Démarrer les services selon les sections **3 à 7** du guide Q6.
2. Dans le terminal de requêtes, exécuter :

   ```bash
   curl -sS http://localhost:9999/gateway-service/default | python3 -m json.tool
   curl -sS http://localhost:8888/actuator/info | python3 -m json.tool
   ```

3. Le premier résultat doit montrer les sources `application.properties` et `gateway-service.properties`, ainsi que les routes `lb://`. Le second doit montrer `config-source: central-native` et `service: gateway-service`.
4. Cadrer sur les sources utiles et l’indicateur effectif. Utiliser deux fenêtres côte à côte si les résultats sont trop longs.
5. Capturer manuellement après réception des deux réponses ; enregistrer `output/docs/screenshots/q6-config-centralisee.png`.
6. Décommenter :

   ```markdown
   ![Configuration distante et valeur effective](docs/screenshots/q6-config-centralisee.png)
   ```

### Q6.3 — Enregistrement Eureka

1. Ouvrir le navigateur et aller à `http://localhost:8761`.
2. Attendre les inscriptions et actualiser la page jusqu’à voir `CONFIG-SERVICE`, `GATEWAY-SERVICE`, `BENEFICIARY-SERVICE`, `TRANSFER-SERVICE` et `CHAT-BOT-SERVICE` en état `UP`.
3. Vérifier les ports réels des instances : le guide utilise 18081, 18082 et 18083 pour les services fonctionnels, 8888 pour Gateway et 9999 pour Config.
4. Capturer manuellement la barre d’adresse et le tableau des cinq applications. Eureka ne doit pas figurer comme client enregistré auprès de lui-même.
5. Enregistrer `output/docs/screenshots/q6-eureka.png`, puis décommenter :

   ```markdown
   ![Cinq services enregistrés dans Eureka](docs/screenshots/q6-eureka.png)
   ```

### Q6.4 — Appels par la passerelle

1. Dans le terminal de requêtes, exécuter les GET de **8. Vérifier les routes** du guide Q6, tous sur le port **8888**.
2. Pour des résultats courts et lisibles, effectuer aussi des lectures ciblées avec les UUID obtenus en Q3 et Q4 : `/api/beneficiaries/queries/UUID` et `/api/transfers/queries/UUID`.
3. Tester le POST du guide Q6 sur 8888 et lire le bénéficiaire créé via la même passerelle. Réutiliser les commandes Q4 sur 8888 pour un virement et une transition autorisée si souhaité.
4. Afficher au minimum les réponses **200** des deux lectures et les quatre outils retournés par `/api/chat/tools`. Pour une écriture, inclure le **201** et son UUID. La clé IA n’est pas nécessaire à cette capture.
5. Capturer manuellement les commandes montrant **8888** et les réponses métier ; enregistrer `output/docs/screenshots/q6-gateway.png`.
6. Décommenter :

   ```markdown
   ![Routage des API par la passerelle](docs/screenshots/q6-gateway.png)
   ```

### Q6.5 — Arrêt et réenregistrement d’un service

1. Suivre **9. Vérifier indisponibilité et redémarrage** du guide Q6 : arrêter uniquement le processus Java des virements dans son terminal, sans arrêter Axon ni les autres services.
2. Attendre l’actualisation du registre et des caches, puis exécuter :

   ```bash
   curl -i http://localhost:8888/api/transfers/queries
   curl -i http://localhost:8888/api/beneficiaries/queries
   ```

3. Vérifier **503** pour les virements et **200** pour les bénéficiaires. Si la passerelle utilise encore une ancienne adresse, attendre puis relancer les mêmes lectures.
4. Relancer `transfer-service` avec la commande du terminal D du guide Q6. Attendre son retour `UP` dans Eureka, puis refaire le GET des virements sur 8888 : **200** attendu.
5. Cadrer sur les statuts avant/après et les commandes, en gardant le port de la passerelle visible. Capturer manuellement ; enregistrer `output/docs/screenshots/q6-indisponibilite.png`.
6. Décommenter :

   ```markdown
   ![Indisponibilité et réenregistrement des virements](docs/screenshots/q6-indisponibilite.png)
   ```

Enregistrer les cinq fichiers dans `output/docs/screenshots/`, puis régénérer le PDF avec XeLaTeX. Les cadres Q6 sont remplacés automatiquement. Message proposé : `feat(q6): intégrer Eureka, Config Server et la passerelle réactive`.
