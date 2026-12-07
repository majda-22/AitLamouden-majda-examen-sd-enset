# Guide manuel des captures — Question 1

Aucune capture n’a été réalisée par l’assistant. Les trois emplacements du rapport attendent vos images réelles.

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
