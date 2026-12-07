# Question 3 — Exécuter le service des bénéficiaires

Depuis la racine `output/`. Prérequis : Java 17, Maven, Docker et les ports 8024, 8124 et 18081 disponibles. Le service utilise 8081 par défaut ; les vérifications ci-dessous le déplacent sur 18081.

## 1. Compiler

```bash
mvn -B -pl beneficiary-service -am package
```

Dans l’environnement de ce projet, Maven est disponible avec cette commande, qui réutilise le cache téléchargé :

```bash
/home/majdaal/.m2/wrapper/dists/apache-maven-3.9.16/56ba1f9f/bin/mvn -B -Dmaven.repo.local="$PWD/.cache/m2" -pl beneficiary-service -am package
```

Le résultat attendu est `BUILD SUCCESS` et le fichier `beneficiary-service/target/beneficiary-service-1.0.0-SNAPSHOT.jar`. Il n’y a pas de suite de tests permanente : les vérifications HTTP sont décrites ci-dessous.

## 2. Démarrer Axon Server

Si le conteneur `mock-exam-axon` existe déjà :

```bash
docker start mock-exam-axon
```

Pour une première installation uniquement :

```bash
mkdir -p .runtime/axon/data .runtime/axon/events
docker run -d --name mock-exam-axon \
  -p 127.0.0.1:8024:8024 -p 127.0.0.1:8124:8124 \
  -e AXONIQ_AXONSERVER_STANDALONE=true \
  -e AXONIQ_AXONSERVER_HOSTNAME=localhost \
  --mount "type=bind,source=$PWD/.runtime/axon/data,target=/axonserver/data" \
  --mount "type=bind,source=$PWD/.runtime/axon/events,target=/axonserver/events" \
  docker.axoniq.io/axoniq/axonserver:2024.2.4
```

L’interface d’administration est sur `http://localhost:8024`. Les événements persistent dans `.runtime/axon/`. Ne pas supprimer ce dossier pour un simple redémarrage.

## 3. Démarrer le service

Dans un premier terminal, depuis `output/` :

```bash
SERVER_PORT=18081 java -jar beneficiary-service/target/beneficiary-service-1.0.0-SNAPSHOT.jar
```

Attendre `Started BeneficiaryApplication` et la connexion au contexte `default` d’Axon Server. La base de lecture H2 est `.runtime/beneficiary/read-db`. Pour une base ou un serveur Axon différents, utiliser `BENEFICIARY_DB_URL` et `AXON_SERVERS`.

## 4. Créer et consulter

Dans un second terminal :

```bash
curl -i -X POST http://localhost:18081/api/beneficiaries/commands \
  -H 'Content-Type: application/json' \
  -d '{"lastName":"Test","firstName":"Majda","rib":"123456789012345678901234","personType":"PHYSIQUE"}'

curl -i http://localhost:18081/api/beneficiaries/queries
```

La création renvoie **201**, un UUID et un en-tête `Location`. La liste renvoie **200** et les données projetées. La projection étant asynchrone, relancer la lecture si le nouvel élément n’est pas encore visible.

Pour une personne morale, réexécuter le POST avec `"personType":"MORALE"`. Copier l’UUID créé et remplacer `UUID_ICI` pour la lecture ciblée :

```bash
curl -i http://localhost:18081/api/beneficiaries/queries/UUID_ICI
```

Une recherche avec un UUID valide inexistant renvoie **404** ; un UUID mal formé renvoie **400**.

## 5. Vérifier les rejets

```bash
curl -i -X POST http://localhost:18081/api/beneficiaries/commands \
  -H 'Content-Type: application/json' \
  -d '{"lastName":"Test","firstName":"Majda","rib":"123","personType":"PHYSIQUE"}'

curl -i -X POST http://localhost:18081/api/beneficiaries/commands \
  -H 'Content-Type: application/json' \
  -d '{"lastName":"Test","firstName":"Majda","rib":"000000000000000000000000","personType":"PHYSIQUE"}'

curl -i -X POST http://localhost:18081/api/beneficiaries/commands \
  -H 'Content-Type: application/json' \
  -d '{"lastName":"","firstName":"Majda","rib":"123456789012345678901234","personType":"PHYSIQUE"}'
```

Ces requêtes doivent renvoyer **400**. Les deux premières exposent le code métier `INVALID_RIB`. Aucun événement de création n’est émis pour les commandes refusées ; la liste des bénéficiaires ne doit pas s’allonger.

La méthode privée `validateRib` simule une validation externe : exactement 24 chiffres et rejet du RIB entièrement nul. Elle ne calcule pas la clé d’un RIB bancaire réel. Les noms sont obligatoires, limités à 100 caractères, et le type vaut `PHYSIQUE` ou `MORALE`.

## 6. Vérifier le rejeu des événements

1. Consulter la liste et noter les UUID des bénéficiaires créés.
2. Arrêter le service avec `Ctrl+C` dans le premier terminal.
3. Redémarrer Axon Server en conservant ses données :

   ```bash
   docker restart mock-exam-axon
   ```

4. Démarrer le service avec une **nouvelle base H2**, ce qui crée aussi de nouveaux jetons de suivi :

   ```bash
   SERVER_PORT=18081 \
   BENEFICIARY_DB_URL=jdbc:h2:file:./.runtime/beneficiary/read-replay-q3 \
   java -jar beneficiary-service/target/beneficiary-service-1.0.0-SNAPSHOT.jar
   ```

   Le fichier `read-replay-q3.mv.db` doit être absent avant cette démonstration. S’il existe déjà, choisir un autre nom inutilisé, sans supprimer vos données existantes.

5. Attendre le démarrage, puis exécuter dans le second terminal :

   ```bash
   curl -i http://localhost:18081/api/beneficiaries/queries
   ```

6. Après rattrapage du processeur, les mêmes UUID et données doivent réapparaître **sans nouveau POST**. Cela montre la reconstruction des projections depuis les événements conservés par Axon Server.

Le changement de base est une démonstration locale de rejeu, pas une API de réinitialisation à exposer aux clients.

## Arrêt

Arrêter le service avec `Ctrl+C`. Pour arrêter Axon Server sans effacer ses données :

```bash
docker stop mock-exam-axon
```

## Références utilisées

- [Intégration Spring Boot d’Axon Framework 4.11](https://docs.axoniq.io/axon-framework-reference/4.11/spring-boot-integration/).
- [Installation Docker d’Axon Server](https://docs.axoniq.io/axon-server-installation/developer/docker/).
- [Images et versions d’Axon Server](https://docs.axoniq.io/axon-server-installation/extra/choosing-docker-image/).
