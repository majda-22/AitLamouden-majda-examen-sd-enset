# Question 4 — Exécuter le service des virements

Depuis `output/`. Java 17, Maven et le conteneur Axon de la question 3 sont nécessaires. Le service utilise 8082 par défaut ; les vérifications ci-dessous utilisent 18082 pour éviter les conflits de ports.

## Compiler et démarrer

Avec Maven installé :

```bash
mvn -B -pl transfer-service -am package
```

Dans cet environnement, avec le cache déjà téléchargé :

```bash
/home/majdaal/.m2/wrapper/dists/apache-maven-3.9.16/56ba1f9f/bin/mvn -o -B -Dmaven.repo.local="$PWD/.cache/m2" -pl transfer-service -am package
```

Dans un premier terminal :

```bash
docker start mock-exam-axon
SERVER_PORT=18082 java -jar transfer-service/target/transfer-service-1.0.0-SNAPSHOT.jar
```

Si le conteneur n’existe pas encore, suivre sa création dans [le guide Q3](Q3_UTILISATION.md). Attendre le démarrage et la connexion du service à Axon Server. La base H2 propre aux virements est `.runtime/transfer/read-db` ; les bénéficiaires restent dans leur propre base.

## Créer et lire un virement

Dans un second terminal, remplacer le UUID ci-dessous par celui d’un bénéficiaire créé en Q3. Le POC stocke cette référence logique sans vérifier son existence à distance ; il n’est pas nécessaire de laisser le service bénéficiaires démarré.

```bash
curl -i -X POST http://localhost:18082/api/transfers/commands \
  -H 'Content-Type: application/json' \
  -d '{"beneficiaryId":"00000000-0000-0000-0000-000000000001","sourceRib":"123456789012345678901234","amount":100.01,"description":"Virement de démonstration","type":"NORMAL"}'

curl -i http://localhost:18082/api/transfers/queries
```

Résultat attendu : **201** avec un UUID, `status: PENDING` et `Location`, puis **200** avec les données projetées et la date générée par le serveur. Relancer la lecture si la projection asynchrone n’est pas encore à jour.

Copier l’UUID du virement et remplacer la valeur suivante :

```bash
TRANSFER_ID='UUID_DU_VIREMENT'
curl -i "http://localhost:18082/api/transfers/queries/$TRANSFER_ID"
```

Créer aussi un virement de type `INSTANTANE` avec `amount: 10000`. Les deux types suivent le même cycle d’état dans ce POC ; aucun traitement automatique n’est lancé.

## Tester les règles de création

Réutiliser le POST précédent en ne changeant que le champ à tester :

| Modification | Résultat attendu |
| --- | --- |
| `amount: 100`, `99.99`, `0` ou `-1` | 400, `INVALID_AMOUNT` |
| `amount: 100.01` | 201 |
| `amount: 10000` | 201, limite du solde acceptée |
| `amount: 10000.01` | 400, `INSUFFICIENT_BALANCE` |
| RIB court, non numérique ou entièrement nul | 400, `INVALID_SOURCE_RIB` |
| Bénéficiaire absent, montant absent, type invalide, description vide ou trop longue | 400 |

Le RIB source suit le format du POC : 24 chiffres non tous nuls. La description est obligatoire et limitée à 255 caractères. `hasSufficientBalance` est une méthode privée qui simule **10 000 DH disponibles pour chaque vérification**. Le POC ne débite pas de compte, ne réserve pas de fonds et ne cumule pas les montants des différents virements.

Après les rejets, relancer la liste : aucune création refusée ne doit y apparaître.

## Tester les transitions

Pour un virement encore `PENDING` :

```bash
curl -i -X PATCH "http://localhost:18082/api/transfers/commands/$TRANSFER_ID/status" \
  -H 'Content-Type: application/json' -d '{"status":"EXECUTED"}'

curl -i "http://localhost:18082/api/transfers/queries/$TRANSFER_ID"
```

Attendre **204**, puis une lecture **200** avec `EXECUTED`. Créer deux autres virements `PENDING` pour essayer séparément `REJECTED` et `CANCELED` : chaque transition autorisée doit donner **204**.

| État courant → demandé | PENDING | EXECUTED | REJECTED | CANCELED |
| --- | --- | --- | --- | --- |
| PENDING | 409 | 204 | 204 | 204 |
| EXECUTED | 409 | 409 | 409 | 409 |
| REJECTED | 409 | 409 | 409 | 409 |
| CANCELED | 409 | 409 | 409 | 409 |

Pour tester `PENDING → PENDING`, utiliser un virement qui n’a pas encore changé d’état. Répéter ensuite les quatre demandes de statut sur chaque état terminal. Les refus donnent **409**, code `INVALID_TRANSITION`, sans modification de l’état.

Un UUID inconnu donne **404** à la lecture et à la mise à jour. Un UUID mal formé, un statut absent ou une valeur de statut inconnue donnent **400**.

## Rejouer les créations et changements d’état

1. Consulter la liste et conserver les UUID, montants, dates et états.
2. Arrêter le service avec `Ctrl+C`.
3. Redémarrer Axon Server sans effacer les événements :

   ```bash
   docker restart mock-exam-axon
   ```

4. Relancer le service avec une base H2 dont le nom n’a jamais été utilisé :

   ```bash
   SERVER_PORT=18082 \
   TRANSFER_DB_URL=jdbc:h2:file:./.runtime/transfer/read-replay-q4 \
   java -jar transfer-service/target/transfer-service-1.0.0-SNAPSHOT.jar
   ```

   Si `read-replay-q4.mv.db` existe, choisir un nouveau nom. Ne pas supprimer les données existantes. La nouvelle base contient aussi de nouveaux jetons de suivi, ce qui permet le rejeu complet.

5. Sans aucun nouveau POST ni PATCH, relancer :

   ```bash
   curl -i http://localhost:18082/api/transfers/queries
   ```

6. Après rattrapage de la projection, retrouver les mêmes UUID et les mêmes états terminaux. Réessayer un PATCH vers `PENDING` sur un état terminal : **409** confirme aussi que l’agrégat rechargé applique encore les règles.

## Arrêter

Arrêter le service avec `Ctrl+C`. Pour arrêter Axon en conservant ses données :

```bash
docker stop mock-exam-axon
```

Les résultats de vérification réels sont conservés dans `docs/verification/q4-http-results.json`. Les scripts temporaires utilisés pour ces vérifications ne constituent pas une suite de tests permanente.
