# Guide d’administration

L’espace privé est disponible à l’adresse `/admin/`. Il utilise Decap CMS, Netlify Identity et Git Gateway. Les articles, les formules, les coordonnées, les vidéos et les podcasts sont enregistrés dans des fichiers JSON du site.

## Première mise en ligne

1. Créez un dépôt GitHub pour le site et ajoutez-y les fichiers du projet.
2. Créez un site Netlify lié à ce dépôt. Configurez la publication depuis la branche `main` et le dossier racine du dépôt.
3. Dans les réglages Netlify du site, activez Identity et choisissez l’inscription sur invitation uniquement.
4. Activez Git Gateway, puis invitez l’adresse e-mail du professeur dans Identity.
5. Ouvrez `https://votre-domaine.netlify.app/admin/` et connectez-vous avec l’adresse invitée.

Le backend CMS écrit les changements dans le dépôt GitHub via Git Gateway. Il n’y a ni mot de passe administrateur dans le code, ni publication locale simulée. Ne laissez pas l’inscription publique ouverte.

## Modifier et publier

- **Coordonnées et réseaux** : nom, photo, WhatsApp, e-mail, quartiers, liens sociaux et chaînes.
- **Formules de cours** : description, tarif, durée, fréquence et modalités. Décochez « Afficher sur le site » pour masquer une formule.
- **Articles** : ajoutez ou modifiez le titre, la date, la catégorie, le résumé et le contenu. Cochez « Publié sur le site » pour le rendre visible.
- **Avis d’élèves** : publiez uniquement des témoignages dont l’élève ou le parent a autorisé la publication.
- **Vidéos YouTube** : renseignez l’identifiant situé après `v=` dans l’URL YouTube, puis cochez la publication.
- **Podcasts** : ajoutez un lien HTTPS direct vers un fichier audio ou un lien HTTPS vers l’épisode externe.

Les changements enregistrés dans le CMS sont committés dans GitHub; Netlify redéploie ensuite le site. Les contenus non publiés ou masqués ne sont pas affichés sur le site public.

## Essai local

Le chargement des sections et des fichiers JSON utilise `fetch`. Il faut donc ouvrir le dossier avec un serveur local, par exemple l’extension **Live Server** de VS Code, plutôt que d’ouvrir directement `index.html` avec `file://`.
