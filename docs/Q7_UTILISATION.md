# Question 7 — Interface React

L’interface est dans `output/frontend/`. Elle consomme uniquement les chemins `/api/...` de la passerelle. Les pages sont en français : vue d’ensemble, bénéficiaires, virements et assistant.

## 1. Démarrer les services

Suivre [le guide Q6](Q6_UTILISATION.md) pour lancer Eureka, Config, bénéficiaires, virements, chatbot et Gateway. La passerelle doit répondre sur `http://localhost:8888`.

Le chatbot peut rester en diagnostic pour utiliser les fonctions bancaires. Pour obtenir de vraies réponses IA, configurer le fournisseur et lancer le chatbot avec le profil `llm`, selon [le guide Q5](Q5_UTILISATION.md). Sa clé reste dans le terminal du **backend**, jamais dans celui du frontend ni dans le code React.

## 2. Préparer Node.js

Vite 7 nécessite Node.js 20.19+ ou 22.12+. Cet environnement dispose d’une version portable **22.16.0**, installée et vérifiée dans le cache du projet.

Si `node` et `npm` ne sont pas déjà disponibles dans votre terminal :

```bash
cd /home/majdaal/Downloads/mock-exam/output
export PATH="$PWD/.cache/node/node-v22.16.0-linux-x64/bin:$PATH"
node --version
npm --version
```

Ce cache n’est pas versionné. Sur une nouvelle machine, installer une version compatible de Node.js avant les commandes suivantes.

## 3. Installer et lancer l’interface

Dans ce même terminal :

```bash
cd /home/majdaal/Downloads/mock-exam/output/frontend
npm ci
npm run dev
```

Ouvrir `http://localhost:5173` dans le navigateur. Les dépendances sont verrouillées dans `package-lock.json`.

Le serveur Vite relaie `/api` vers `http://127.0.0.1:8888`. Pour une passerelle sur un autre port :

```bash
GATEWAY_URL=http://127.0.0.1:18888 npm run dev
```

Ce paramètre configure le proxy du serveur de développement. L’application navigateur garde des URLs relatives et n’appelle pas directement les ports des services métier. Aucune modification CORS n’est nécessaire pour ce fonctionnement à même origine.

## 4. Parcours bénéficiaires

1. Aller dans **Bénéficiaires**.
2. Cliquer sur **Ajouter un bénéficiaire**.
3. Renseigner nom, prénom, type de personne et RIB.
4. Cliquer sur **Enregistrer le bénéficiaire**.
5. Après actualisation de la projection, retrouver la nouvelle ligne. La recherche accepte un nom ou un RIB.

Les noms sont limités à 100 caractères. Le RIB doit contenir exactement 24 chiffres et ne pas être entièrement nul. Les validations du navigateur accompagnent les contrôles métier du backend.

## 5. Parcours virements

1. Aller dans **Virements**, puis **Nouveau virement**.
2. Choisir un bénéficiaire existant, renseigner le RIB source, un montant, une description et le type.
3. Cliquer sur **Créer le virement**.
4. Vérifier l’état **En attente** dans la liste.
5. Ouvrir **Détails** pour consulter le RIB source, la description, le type, la date et l’UUID.
6. Choisir **Exécuter**, **Rejeter** ou **Annuler le virement**, puis confirmer.

La saisie des montants se fait au centime, avec au maximum deux décimales et un montant strictement supérieur à 100 DH. Le solde reste contrôlé par le backend : le POC refuse un montant supérieur au solde simulé de 10 000 DH.

Une confirmation est demandée avant le changement d’état. Les états terminaux n’exposent plus ces actions. Si une autre opération a déjà changé l’état, la liste est actualisée et un message explique le conflit.

Utiliser la recherche et le filtre d’état pour retrouver une opération. Les montants sont affichés en DH ; les dates sont présentées dans le fuseau Africa/Casablanca. Le tableau de bord calcule ses indicateurs depuis les données reçues et n’invente pas de solde de compte.

## 6. Utiliser l’assistant

1. Aller dans **Assistant**.
2. Poser une question ou choisir une suggestion.
3. Envoyer avec le bouton **Envoyer** ou la touche Entrée. Maj + Entrée ajoute une ligne.
4. Poser une question de suivi : le même `conversationId` est transmis au backend.
5. **Nouvelle conversation** efface le contexte conservé par l’interface et démarre une nouvelle conversation au prochain message.

Sans modèle backend actif, l’interface affiche une indisponibilité et conserve le texte saisi pour réessayer. Elle ne montre pas de paramètres ni de clé IA. L’historique de l’interface est conservé pendant la session de la page, pas après rechargement.

Le navigateur affiche les réponses comme du texte ; du HTML dans une réponse n’est pas exécuté.

## 7. Affichage mobile et erreurs

Les pages et formulaires s’adaptent aux petites largeurs. Sur mobile, les tableaux deviennent des listes de cartes lisibles. La navigation, les boutons et les dialogues restent accessibles au clavier ; Échap ferme un dialogue hors enregistrement.

En cas de panne d’une lecture, une alerte propose de réessayer. Les anciennes données peuvent rester visibles avec un avertissement ; les indicateurs indisponibles ne deviennent pas de faux zéros. **Actualiser** relance les deux lectures.

Après une commande acceptée, l’interface attend brièvement la projection avant de recharger les données. Si elle tarde, le message confirme l’enregistrement et demande une nouvelle actualisation. Aucun POST bancaire n’est automatiquement répété.

## 8. Construire la version distribuable

Depuis `output/frontend/` :

```bash
npm run build
npm run preview
```

Ouvrir `http://localhost:4173` pour l’aperçu local. Le dossier `dist/` contient les fichiers construits ; l’aperçu utilise également le proxy `/api` vers Gateway. Le déploiement et le reverse proxy de production restent réservés à la Q8.

Le frontend est indépendant des modules Maven : Maven compile les six services Java, npm construit React. Aucun secret ne doit être placé dans une variable `VITE_*`, car ces variables sont destinées au navigateur.

## Captures

Vous avez explicitement autorisé les captures de l’interface pour la Q7. Elles sont enregistrées dans `docs/screenshots/` et intégrées au rapport : vue d’ensemble, bénéficiaires, virements, formulaire, assistant et affichage mobile.

La vue de l’assistant ne constitue pas une preuve d’appel à votre fournisseur réel. Les tests de dialogue utilisent un fournisseur local simulé ; les lectures et écritures bancaires passent par les vrais services.

Référence : [prérequis et commandes Vite](https://vite.dev/guide/).
