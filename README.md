# Examen Systèmes Distribués Agentiques

**Majda Ait Lamoden · BDCC**

Pr. Mohamed YOUSSFI · Durée : 3 h

[Rapport PDF](docs/report/rapport.pdf) · [Guide des captures](docs/GUIDE_CAPTURES.md) · [Source du rapport](docs/report/rapport.tex)

## Avancement

| Question | Livrable | État |
| --- | --- | --- |
| 1 | Préparation, dépôt, projet Maven et rapport | Socle local vérifié ; formalités externes à compléter |
| 2 | Architecture technique et diagramme de classes global | À traiter après accord |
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

Le dépôt Git local préexistant est conservé, sans nouveau commit ni modification de son historique. Les suppressions de ses anciens diagrammes étaient présentes avant cette intervention.

### Emplacements des captures — aucune capture fournie

**Capture 1 — Validation Maven à insérer.** Le réacteur et `BUILD SUCCESS` doivent être visibles.

<!-- Décommenter uniquement après avoir fourni la capture réelle :
![Validation Maven du projet](docs/screenshots/q1-maven-validation.png)
-->

**Capture 2 — Dépôt privé à insérer après correction de sa visibilité.**

<!-- Décommenter uniquement après avoir fourni la capture réelle :
![Dépôt GitHub privé](docs/screenshots/q1-github-prive.png)
-->

**Capture 3 — Inscription Google Sheet à insérer après réception du lien et inscription.**

<!-- Décommenter uniquement après avoir fourni la capture réelle :
![Inscription au Google Sheet](docs/screenshots/q1-google-sheet.png)
-->

Suivre le [guide détaillé](docs/GUIDE_CAPTURES.md) pour capturer, nommer et insérer les images, puis régénérer le PDF. Le rapport reste incomplet tant que ces preuves ne sont pas fournies.

## Régénérer le rapport

Depuis `output/`, avec XeLaTeX installé :

```bash
xelatex -interaction=nonstopmode -halt-on-error -output-directory=docs/report docs/report/rapport.tex
```

Les images présentes sous les noms attendus sont automatiquement intégrées au PDF. Le README s’actualise en retirant les commentaires autour des images correspondantes.
