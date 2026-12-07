# Question 6 — Eureka, Config et Gateway

Toutes les commandes partent de `output/`. Spring Cloud **2025.0.0** est utilisé avec Spring Boot **3.5.0**. Les trois services techniques sont exécutables ; la passerelle utilise WebFlux / Netty.

## 1. Compiler

```bash
mvn -B clean package
```

Dans cet environnement :

```bash
/home/majdaal/.m2/wrapper/dists/apache-maven-3.9.16/56ba1f9f/bin/mvn -o -B -Dmaven.repo.local="$PWD/.cache/m2" clean package
```

La reconstruction propre évite de réutiliser un JAR contenant d’anciennes dépendances. Guava est alignée en 33.3.1-jre pour la compatibilité Eureka / gRPC Axon.

La première compilation nécessite le téléchargement des dépendances Spring Cloud ; retirer `-o` si elles ne sont pas encore disponibles.

## 2. Préparer les terminaux

Ouvrir six terminaux pour les services et un septième pour les requêtes. Dans chacun :

```bash
cd /home/majdaal/Downloads/mock-exam/output
```

Arrêter vos anciens processus Java Q3–Q5 avec `Ctrl+C` dans leurs terminaux. Les nouveaux JAR contiennent les clients Eureka et Config ; relancer uniquement un ancien JAR déjà chargé ne met pas le processus à jour. Ne pas démarrer deux processus sur le même port ni la même base H2.

Conserver Axon et ses données :

```bash
docker start mock-exam-axon
```

## 3. Terminal A — Eureka

```bash
java -jar discovery-service/target/discovery-service-1.0.0-SNAPSHOT.jar
```

Attendre le démarrage sur **8761**. Ouvrir manuellement `http://localhost:8761` dans le navigateur pour consulter le registre. Le serveur ne s’enregistre pas auprès de lui-même.

## 4. Terminal B — Config Server

```bash
java -jar config-service/target/config-service-1.0.0-SNAPSHOT.jar
```

Attendre le démarrage sur **9999**. Le profil `native` lit `file:./config-repo`, relativement au dossier de lancement `output/`. Lancer depuis un autre dossier sans adapter `CONFIG_REPO` empêcherait de trouver les fichiers.

Dans le terminal de requêtes :

```bash
curl -sS http://localhost:9999/beneficiary-service/default | python3 -m json.tool
curl -sS http://localhost:9999/gateway-service/default | python3 -m json.tool
```

Chaque réponse doit contenir `propertySources` : le fichier commun `application.properties` et le fichier du service. Les variables `${...}` peuvent apparaître telles quelles dans cette réponse : elles sont résolues par le client dans son propre environnement.

Pour un autre emplacement ou registre :

```bash
CONFIG_REPO="file:$PWD/config-repo" \
EUREKA_URL=http://localhost:8761/eureka/ \
java -jar config-service/target/config-service-1.0.0-SNAPSHOT.jar
```

## 5. Terminaux C et D — services métier

Terminal C :

```bash
SERVER_PORT=18081 java -jar beneficiary-service/target/beneficiary-service-1.0.0-SNAPSHOT.jar
```

Terminal D :

```bash
SERVER_PORT=18082 java -jar transfer-service/target/transfer-service-1.0.0-SNAPSHOT.jar
```

Les ports 18081 et 18082 conservent les habitudes des guides précédents. Config Server applique ces variables ; la passerelle découvrira les ports réels dans Eureka.

Vérifier la configuration effective, dans le terminal de requêtes :

```bash
curl -sS http://localhost:18081/actuator/info | python3 -m json.tool
curl -sS http://localhost:18082/actuator/info | python3 -m json.tool
```

Résultat attendu : `config-source: central-native` et le nom du service. Cet indicateur vient du fichier commun distant, pas des propriétés locales.

## 6. Terminal E — chatbot

Le diagnostic MCP ne nécessite pas de clé IA :

```bash
SERVER_PORT=18083 \
BENEFICIARY_MCP_URL=http://localhost:18081 \
TRANSFER_MCP_URL=http://localhost:18082 \
java -jar chat-bot-service/target/chat-bot-service-1.0.0-SNAPSHOT.jar
```

Pour utiliser le fournisseur réel, configurer la clé dans **ce terminal** selon le guide Q5 et ajouter `--spring.profiles.active=llm`. La vérification technique de Q6 utilise le mode diagnostic et n’appelle pas de fournisseur IA.

## 7. Terminal F — passerelle réactive

```bash
java -jar gateway-service/target/gateway-service-1.0.0-SNAPSHOT.jar
```

Attendre le démarrage sur **8888**, puis les cinq inscriptions `UP` dans Eureka : `CONFIG-SERVICE`, `GATEWAY-SERVICE`, `BENEFICIARY-SERVICE`, `TRANSFER-SERVICE`, `CHAT-BOT-SERVICE`. L’enregistrement et les caches prennent quelques secondes ; actualiser le navigateur si nécessaire.

La passerelle nécessite Config Server au démarrage. Les trois services fonctionnels utilisent un import optionnel et gardent leurs réglages locaux pour un lancement autonome ; sans configuration distante, Eureka est désactivé par défaut. Pour une adresse Config différente, définir `CONFIG_SERVER_URL`. Pour un registre différent, définir `EUREKA_URL` dans chaque terminal de lancement concerné.

## 8. Vérifier les routes

Dans le terminal de requêtes :

```bash
curl -i http://localhost:8888/api/beneficiaries/queries
curl -i http://localhost:8888/api/transfers/queries
curl -sS http://localhost:8888/api/chat/tools | python3 -m json.tool
curl -sS http://localhost:8888/actuator/health | python3 -m json.tool
curl -sS http://localhost:8888/actuator/info | python3 -m json.tool
```

Les lectures donnent **200** ; le chatbot expose quatre outils et la santé de la passerelle doit être `UP`. Les routes utilisent `lb://beneficiary-service`, `lb://transfer-service` et `lb://chat-bot-service`. Aucun port métier n’est codé dans les routes.

Pour tester une écriture via la passerelle :

```bash
curl -i -X POST http://localhost:8888/api/beneficiaries/commands \
  -H 'Content-Type: application/json' \
  -d '{"lastName":"TestGateway","firstName":"Majda","rib":"123456789012345678901234","personType":"PHYSIQUE"}'
```

Attendre **201**, copier l’UUID et effectuer le GET ciblé via **8888**. Utiliser aussi les commandes Q4 avec `http://localhost:8888` pour créer un virement et changer son état. Les règles restent appliquées par les agrégats ; la passerelle transmet les statuts 400, 404 ou 409.

En mode diagnostic, un POST valide vers `/api/chat` renvoie **503** parce qu’aucun modèle IA n’est actif. Cela confirme le routage vers le chatbot, sans constituer un dialogue IA réussi.

## 9. Vérifier indisponibilité et redémarrage

1. Garder Eureka, Config, Gateway, bénéficiaires et chatbot démarrés.
2. Dans le terminal D, arrêter seulement `transfer-service` avec `Ctrl+C` et attendre son arrêt.
3. Attendre sa disparition du registre ou son état non disponible, puis exécuter :

   ```bash
   curl -i http://localhost:8888/api/transfers/queries
   curl -i http://localhost:8888/api/beneficiaries/queries
   ```

4. Après actualisation des caches, la route virements doit donner **503** faute d’instance ; les bénéficiaires restent accessibles avec **200**. Juste après l’arrêt, un ancien cache peut encore provoquer une erreur de connexion : attendre puis relancer.
5. Relancer la commande du terminal D. Après réenregistrement et actualisation des caches, le GET des virements revient à **200** avec les données conservées.

## 10. Modifier une configuration

Les fichiers communs sont dans `config-repo/application.properties`, les réglages spécifiques dans les quatre autres fichiers du dossier. Modifier uniquement le fichier voulu, puis consulter à nouveau l’endpoint Config pour vérifier la valeur servie.

Un client déjà démarré ne recharge pas automatiquement cette modification : redémarrer le client concerné. Aucun mécanisme de rafraîchissement à chaud n’est revendiqué. Garder les clés API dans les variables d’environnement ; aucune clé n’est stockée dans `config-repo/`.

## Arrêt

Arrêter d’abord Gateway, puis le chatbot, les services métier, Config et Eureka avec `Ctrl+C` dans leurs terminaux. Conserver les données H2 et Axon. Les flux MCP peuvent retarder l’arrêt ; attendre le retour de l’invite avant de relancer le même service.

## Vérifications effectuées

**37 contrôles réussis**, avec les six services réels, Eureka, Config, Gateway, Axon et H2. Les tests utilisent des ports et bases isolés ainsi qu’une copie temporaire des fichiers centraux, marquée `q6-verification-native`. Les fichiers livrés restent marqués `central-native`.

Les résultats couvrent les cinq enregistrements Eureka, les valeurs centrales effectivement chargées, les routes et commandes via Gateway, les erreurs métier transmises, l’indisponibilité et le réenregistrement des virements, la conservation des données et le lancement autonome sans Config. Aucun fournisseur IA n’est appelé pour ces tests techniques.

Résultats réels : `docs/verification/q6-results.json`. Le script et les bases de vérification temporaires ont été supprimés ; aucune suite de tests permanente n’est ajoutée.

Références : [compatibilité Spring Cloud 2025.0.0 / Boot 3.5.0](https://spring.io/blog/2025/05/29/spring-cloud-2025-0-0-is-abvailable/), [Gateway WebFlux](https://docs.spring.io/spring-cloud-gateway/reference/spring-cloud-gateway-server-webflux/starter.html), [Config Server natif](https://docs.spring.io/spring-cloud-config/reference/server/environment-repository/file-system-backend.html).
