# Media Library Backoffice - Next.js

Interface moderne de gestion de bibliothèque multimédia construite avec Next.js, TypeScript et Tailwind CSS.

## 🚀 Démarrage

```bash
# Installer les dépendances
npm install

# Lancer en mode développement
npm run dev

# Build pour production
npm run build

# Lancer en production
npm start
```

L'application sera accessible sur [http://localhost:4000](http://localhost:4000)

## ✨ Fonctionnalités

- 📤 Upload de fichiers (images et vidéos)
- ▶️ Ajout de vidéos YouTube via URL
- 📁 Gestion de dossiers
- 🏷️ Métadonnées (titres, descriptions, tags)
- 🔍 Recherche et filtres
- ✏️ Édition de médias
- 🗑️ Suppression de médias

## 🛠️ Technologies

- **Next.js 16** - Framework React
- **TypeScript** - Typage statique
- **Tailwind CSS** - Styles modernes
- **IndexedDB** - Stockage local

## 📁 Structure

```
backoffice-next/
├── app/              # Pages Next.js (App Router)
├── components/       # Composants React
├── lib/              # Logique métier (database, media-manager)
└── public/           # Assets statiques
```
