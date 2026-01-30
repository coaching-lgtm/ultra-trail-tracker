# 🏔️ Ultra Trail Tracker

Application web progressive (PWA) pour le suivi d'entraînement Ultra Trail.

## Fonctionnalités

- 📅 **Visualisation du programme** par semaine avec navigation intuitive
- ✅ **Validation des séances** avec case à cocher
- 😊 **Suivi des ressentis** avec emoji (5 niveaux)
- 💬 **Commentaires** pour chaque entraînement
- 📊 **Statistiques** de progression (séances complétées, série en cours, etc.)
- 📱 **PWA** installable sur l'écran d'accueil iPhone/Android
- 🔄 **Mode hors-ligne** grâce au Service Worker
- 💾 **Stockage local** - aucun compte requis
- 📤 **Export/Import** des données en JSON

## Installation locale

1. Clonez ou téléchargez ce dossier
2. Ouvrez `generate-icons.html` dans un navigateur pour générer les icônes
3. Placez les icônes téléchargées dans le dossier `icons/`

## Déploiement

### Option 1 : GitHub Pages (Recommandé - Gratuit)

1. **Créer un compte GitHub** si vous n'en avez pas : https://github.com

2. **Créer un nouveau repository**
   - Allez sur https://github.com/new
   - Nom : `ultra-trail-tracker`
   - Cochez "Public"
   - Cliquez "Create repository"

3. **Uploader les fichiers**
   ```bash
   cd ultra-trail-tracker
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/VOTRE_USERNAME/ultra-trail-tracker.git
   git push -u origin main
   ```

4. **Activer GitHub Pages**
   - Allez dans Settings > Pages
   - Source : "Deploy from a branch"
   - Branch : `main` / `/ (root)`
   - Cliquez Save

5. **Votre app sera accessible à** : `https://VOTRE_USERNAME.github.io/ultra-trail-tracker/`

### Option 2 : Netlify (Gratuit)

1. Allez sur https://netlify.com et créez un compte
2. Glissez-déposez le dossier `ultra-trail-tracker` sur la page
3. Netlify génère automatiquement une URL

### Option 3 : Vercel (Gratuit)

1. Installez Vercel CLI : `npm i -g vercel`
2. Dans le dossier du projet : `vercel`
3. Suivez les instructions

## Ajouter l'app sur iPhone

1. Ouvrez l'URL de l'app dans **Safari**
2. Appuyez sur le bouton **Partager** (carré avec flèche)
3. Faites défiler et appuyez sur **"Sur l'écran d'accueil"**
4. Donnez un nom et appuyez sur **"Ajouter"**

L'app apparaîtra sur votre écran d'accueil comme une application native !

## Ajouter l'app sur Android

1. Ouvrez l'URL dans **Chrome**
2. Appuyez sur le menu **(⋮)**
3. Sélectionnez **"Ajouter à l'écran d'accueil"**
4. Confirmez

## Importer votre programme

1. Allez dans l'onglet **Réglages**
2. Collez votre programme d'entraînement dans le champ texte
3. Le format attendu est :

```
Semaine 1 - Reprise
Lundi : Repos
Mardi : Footing 45min zone 2
Mercredi : Repos
Jeudi : Côtes - 8x30s + récup
Vendredi : Repos
Samedi : Sortie longue 2h en nature
Dimanche : Récupération active

Semaine 2 - Construction
...
```

4. Cliquez sur **"Importer le programme"**

## Sauvegarde des données

- Les données sont stockées **localement** dans votre navigateur (localStorage)
- Utilisez **"Exporter mes données"** pour créer une sauvegarde JSON
- Utilisez **"Importer des données"** pour restaurer une sauvegarde

⚠️ **Important** : Si vous effacez les données de Safari/Chrome, vous perdrez vos données. Pensez à exporter régulièrement !

## Structure des fichiers

```
ultra-trail-tracker/
├── index.html          # Page principale
├── styles.css          # Styles CSS
├── app.js             # Logique JavaScript
├── manifest.json      # Manifest PWA
├── sw.js              # Service Worker
├── generate-icons.html # Générateur d'icônes
├── icons/
│   ├── icon.svg       # Icône source
│   ├── icon-192.png   # Icônes PNG (à générer)
│   └── ...
└── README.md          # Ce fichier
```

## Personnalisation

### Modifier les couleurs

Éditez les variables CSS au début de `styles.css` :

```css
:root {
    --primary-color: #2d5016;    /* Vert forêt */
    --accent-color: #ff6b35;     /* Orange */
    ...
}
```

### Modifier le programme par défaut

Éditez `DEFAULT_PROGRAM` dans `app.js` pour personnaliser le programme de démonstration.

## Support

Cette application fonctionne sur :
- ✅ iOS Safari 12+
- ✅ Chrome 70+
- ✅ Firefox 65+
- ✅ Edge 79+

## Licence

MIT - Libre d'utilisation et de modification.

---

Créé avec ❤️ pour les traileurs
