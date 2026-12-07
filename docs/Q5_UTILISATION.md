# Question 5 — Assistant conversationnel et MCP

Depuis `output/`. Java 17, Maven et Axon Server sont nécessaires pour les lectures métier. Spring AI 1.1.0 fournit les clients et serveurs MCP en **Streamable HTTP**, ainsi que le client de modèle compatible OpenAI.

## 1. Compiler les trois services

```bash
mvn -B -pl beneficiary-service,transfer-service,chat-bot-service -am package
```

Dans cet environnement, avec le cache téléchargé :

```bash
/home/majdaal/.m2/wrapper/dists/apache-maven-3.9.16/56ba1f9f/bin/mvn -o -B -Dmaven.repo.local="$PWD/.cache/m2" -pl beneficiary-service,transfer-service,chat-bot-service -am package
```

Relancer les services métier avec les nouveaux JAR : un ancien processus Q3 ou Q4 ne possède pas encore les endpoints MCP.

## 2. Démarrer les services métier

Vérifier qu’aucun ancien service n’occupe les ports choisis. Arrêter seulement vos anciens processus Java avec `Ctrl+C` dans leurs terminaux ; ne pas lancer deux processus sur une même base H2.

Dans un premier terminal :

```bash
docker start mock-exam-axon
SERVER_PORT=18081 java -jar beneficiary-service/target/beneficiary-service-1.0.0-SNAPSHOT.jar
```

Dans un deuxième terminal, depuis `output/` :

```bash
SERVER_PORT=18082 java -jar transfer-service/target/transfer-service-1.0.0-SNAPSHOT.jar
```

Attendre le démarrage et la connexion à Axon. Chaque service expose maintenant `/mcp` en plus de son API existante. Les outils MCP passent par `QueryGateway`, jamais par `CommandGateway`.

## 3. Vérifier MCP sans clé IA

Dans un troisième terminal, depuis `output/` :

```bash
SERVER_PORT=18083 \
BENEFICIARY_MCP_URL=http://localhost:18081 \
TRANSFER_MCP_URL=http://localhost:18082 \
java -jar chat-bot-service/target/chat-bot-service-1.0.0-SNAPSHOT.jar
```

Dans un quatrième terminal :

```bash
curl -sS http://localhost:18083/api/chat/tools | python3 -m json.tool
```

Quatre outils sont attendus : `list_beneficiaries`, `get_beneficiary`, `list_transfers` et `get_transfer`. Le client peut préfixer leurs noms pour identifier le serveur.

Ce démarrage sans profil `llm` permet le diagnostic MCP. Un POST de conversation renvoie **503**, avec une indication de configuration manquante ; aucune réponse IA n’est simulée par l’application livrée.

## 4. Où mettre exactement la clé API

La clé se place dans **l’environnement du terminal qui lance le chatbot**, pas dans les fichiers Java, XML ou properties.

Dans le troisième terminal, arrêter le chatbot avec `Ctrl+C`, puis exécuter :

```bash
read -rsp "Clé API : " OPENAI_API_KEY
export OPENAI_API_KEY
echo
```

Coller la clé après l’invite, puis appuyer sur Entrée. La saisie reste invisible et la clé n’est pas enregistrée comme texte dans l’historique de commandes. Pour vérifier uniquement sa présence, sans l’afficher :

```bash
test -n "$OPENAI_API_KEY" && echo "Clé configurée"
```

La variable vaut uniquement dans ce terminal et ses processus enfants. Un `export` dans un autre terminal ne configure pas automatiquement celui du chatbot ni les outils de l’assistant.

Configurer aussi le fournisseur et le modèle. Exemple **pour l’API OpenAI** :

```bash
export OPENAI_BASE_URL=https://api.openai.com
export OPENAI_MODEL=gpt-4o-mini
```

Pour un autre fournisseur compatible, remplacer ces deux valeurs par celles de sa documentation. Le modèle doit accepter les appels d’outils. L’URL est la base à laquelle Spring AI ajoute `/v1/chat/completions` : ne pas ajouter `/v1` une seconde fois. Aucune URL ni aucun modèle personnalisés n’ont été fournis pendant l’implémentation.

Toujours dans ce même terminal :

```bash
SERVER_PORT=18083 \
BENEFICIARY_MCP_URL=http://localhost:18081 \
TRANSFER_MCP_URL=http://localhost:18082 \
java -jar chat-bot-service/target/chat-bot-service-1.0.0-SNAPSHOT.jar \
  --spring.profiles.active=llm
```

Si le fournisseur utilise un autre chemin de complétion, ajouter son paramètre Spring à cette commande, par exemple `--spring.ai.openai.chat.completions-path=/chat/completions` lorsque l’URL de base inclut déjà `/v1`.

Ne jamais partager la clé dans le chat, une capture ou un commit. Aucun fichier de secrets n’est nécessaire pour cette configuration.

## 5. Poser une question

Dans le quatrième terminal :

```bash
curl -sS -X POST http://localhost:18083/api/chat \
  -H 'Content-Type: application/json' \
  -d '{"message":"Liste mes bénéficiaires en indiquant leurs UUID."}' \
  | python3 -m json.tool

curl -sS -X POST http://localhost:18083/api/chat \
  -H 'Content-Type: application/json' \
  -d '{"message":"Quels sont mes virements, leurs montants en DH et leurs états ?"}' \
  | python3 -m json.tool
```

Une réponse **200** contient `conversationId` et `answer`. Vérifier les informations contre les GET des services métier. Les UUID, montants et états doivent provenir des outils MCP, pas d’une réponse inventée.

Pour conserver le contexte, réutiliser le même UUID de conversation :

```bash
curl -sS -X POST http://localhost:18083/api/chat \
  -H 'Content-Type: application/json' \
  -d '{"message":"Et le RIB de ce bénéficiaire ?","conversationId":"UUID_DE_LA_CONVERSATION"}' \
  | python3 -m json.tool
```

Remplacer `UUID_DE_LA_CONVERSATION` par la valeur réelle d’une réponse précédente. Un nouveau `conversationId` représente une conversation distincte. L’historique est conservé en mémoire, jusqu’à 20 messages par conversation, et disparaît au redémarrage.

## 6. Erreurs et périmètre

| Cas | Résultat |
| --- | --- |
| Message vide, absent ou dépassant 4000 caractères | 400 |
| UUID de conversation mal formé | 400 |
| Aucun profil IA actif | 503 avec explication |
| Fournisseur refusant la requête, indisponible ou outil en échec | 502 lorsque l’erreur est reconnue |
| Demande de création ou modification bancaire | Aucun outil d’écriture n’est disponible ; le prompt indique cette limite |

Le chatbot ne dispose d’aucune commande bancaire. Ses quatre outils lisent les deux modèles H2. Les descriptions retournées par les outils sont traitées comme des données dans les instructions du modèle.

## 7. Vérifications réellement effectuées

Les services métier, Axon Server, les serveurs MCP, les sessions MCP, la découverte et les appels d’outils sont **réels**. Le fournisseur de modèle utilisé pendant les tests est un **simulateur HTTP local temporaire**, avec une fausse clé.

Ces tests vérifient le contrat compatible OpenAI, les appels d’outils passant réellement par MCP, les données retournées et le contexte de conversation. Ils ne vérifient ni la compréhension d’un vrai modèle ni l’accès à votre compte fournisseur. L’application livrée n’inclut pas ce simulateur.

**27 contrôles réussis.** Résultats : `docs/verification/q5-results.json` ; requêtes et retours du modèle simulé : `docs/verification/q5-simulated-model-traces.json`. Le script et le simulateur temporaires ont été supprimés. Le test avec votre fournisseur réel reste à effectuer après configuration de la clé, de l’URL et du modèle dans votre terminal.

Références : [serveurs MCP Spring AI 1.1](https://docs.spring.io/spring-ai/reference/1.1/api/mcp/mcp-server-boot-starter-docs.html), [clients MCP Spring AI 1.1](https://docs.spring.io/spring-ai/reference/1.1/api/mcp/mcp-client-boot-starter-docs.html).
