# Media Library - Application Kinect-like

Application web immersive pour la navigation dans une bibliothèque multimédia personnelle utilisant des gestes de la main, inspirée de Microsoft Kinect.

## 🎯 Vue d'ensemble

Cette application se compose de deux modules principaux :

1. **Backoffice** : Interface d'administration web pour gérer votre bibliothèque multimédia
2. **Frontend** : Expérience immersive en plein écran avec navigation par gestes

## ✨ Fonctionnalités

### Backoffice
- 📤 **Upload de médias** : Téléchargez des photos et vidéos
- 📁 **Gestion de dossiers** : Organisez vos médias en dossiers
- 🏷️ **Métadonnées** : Ajoutez des titres, descriptions et tags
- 🔍 **Recherche** : Recherchez vos médias par titre, description ou tags
- ✏️ **Édition** : Modifiez les informations de vos médias
- 🗑️ **Suppression** : Supprimez des médias ou dossiers
- 👁️ **Prévisualisation** : Aperçu des médias avant publication

### Frontend (Navigation par gestes)
- 👆 **Pointage** : Pointez avec l'index pour sélectionner un média
- ✋ **Main ouverte** : Ouvrez la main pour zoomer et afficher le média
- 👊 **Poing** : Fermez le poing pour revenir en arrière
- 👈👉 **Swipe** : Balayez la main pour naviguer entre les médias
- ⏱️ **Hover** : Maintenez le pointage pour sélectionner automatiquement
- 🎬 **Lecture vidéo** : Les vidéos démarrent automatiquement en mode zoom

## 🚀 Installation et Lancement

### Prérequis

- Un navigateur moderne (Chrome, Edge, Firefox recommandé)
- Une caméra webcam pour la détection de gestes
- Python, Node.js, ou PHP (pour le serveur local)

### Méthode rapide (Windows)

1. **Double-cliquez sur `start.bat`**
2. Choisissez l'option souhaitée :
   - Option 1 : Backoffice uniquement
   - Option 2 : Frontend uniquement
   - Option 3 : Les deux applications

### Installation manuelle

#### Option 1 : Python (Recommandé)
```bash
# Vérifier l'installation
python --version

# Lancer le serveur
python -m http.server 8000

# Ouvrir dans le navigateur
# Backoffice: http://localhost:8000/backoffice/
# Frontend: http://localhost:8000/frontend/
```

#### Option 2 : Node.js
```bash
# Installer http-server globalement (optionnel)
npm install -g http-server

# Lancer le serveur
npx http-server -p 8000

# Ouvrir dans le navigateur
# Backoffice: http://localhost:8000/backoffice/
# Frontend: http://localhost:8000/frontend/
```

#### Option 3 : PHP
```bash
# Lancer le serveur
php -S localhost:8000

# Ouvrir dans le navigateur
# Backoffice: http://localhost:8000/backoffice/
# Frontend: http://localhost:8000/frontend/
```

## 📁 Structure du Projet

```
CV2/
├── backoffice/              # Interface d'administration
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   └── components/
│       ├── media-upload.js
│       ├── media-list.js
│       ├── media-editor.js
│       └── folder-manager.js
├── frontend/                # Application de navigation
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   └── components/
│       ├── gesture-detector.js
│       ├── media-navigator.js
│       ├── media-viewer.js
│       └── ui-animations.js
├── shared/                  # Utilitaires partagés
│   ├── database.js         # Gestion IndexedDB
│   ├── media-manager.js    # Gestion des médias
│   └── utils.js            # Fonctions utilitaires
├── config/
│   └── settings.js         # Configuration
├── start.bat               # Script de lancement
└── README.md               # Documentation
```

## 🎮 Utilisation

### Backoffice

1. **Ajouter des médias** :
   - Cliquez sur "Télécharger"
   - Sélectionnez une ou plusieurs images/vidéos
   - Les médias sont automatiquement ajoutés à la bibliothèque

2. **Organiser en dossiers** :
   - Allez dans l'onglet "Dossiers"
   - Créez un nouveau dossier
   - Assignez des médias à des dossiers lors de l'édition

3. **Ajouter des métadonnées** :
   - Cliquez sur un média pour l'éditer
   - Ajoutez un titre, une description et des tags
   - Définissez la visibilité

4. **Rechercher** :
   - Utilisez la barre de recherche
   - Filtrez par dossier ou type de média

### Frontend (Navigation par gestes)

1. **Autoriser l'accès à la caméra** lorsque demandé
2. **Pointez** avec votre index pour sélectionner un média
3. **Ouvrez la main** pour zoomer et afficher le média
4. **Fermez le poing** pour revenir en arrière
5. **Balayez** la main gauche/droite pour naviguer entre les médias

## 🛠️ Technologies Utilisées

- **MediaPipe Hands** : Détection et suivi des gestes de la main
- **IndexedDB** : Stockage local des données
- **HTML5/CSS3** : Interface utilisateur moderne
- **JavaScript ES6+** : Logique de l'application
- **File API** : Gestion des fichiers

## ⚙️ Configuration

Les paramètres peuvent être modifiés dans `config/settings.js` :

- **Gestes** : Seuils de détection, temps de hover, cooldown
- **UI** : Taille des cartes, durée des animations
- **Média** : Types de fichiers autorisés, taille maximale
- **Caméra** : Résolution, FPS
- **Navigation** : Activation clavier/souris

## 📊 Architecture

L'application suit une architecture modulaire et scalable :

- **Séparation des responsabilités** : Backoffice et Frontend sont indépendants
- **Composants réutilisables** : Code partagé dans le dossier `shared/`
- **Base de données locale** : IndexedDB pour la persistance
- **API claire** : Interfaces bien définies entre les modules

## 🔮 Extensions Futures

L'architecture permet d'ajouter facilement :

- **Multi-utilisateurs** : Système d'authentification
- **Stockage cloud** : Intégration avec des services cloud
- **Smart TV** : Support pour les téléviseurs connectés
- **Collections/Playlists** : Organisation avancée
- **Recherche avancée** : Filtres multiples, tri
- **Partage** : Partage de médias entre utilisateurs

## 🐛 Dépannage

### La caméra ne fonctionne pas
- Vérifiez les permissions du navigateur
- Assurez-vous qu'aucune autre application n'utilise la caméra
- Testez dans un autre navigateur

### Les gestes ne sont pas détectés
- Améliorez l'éclairage
- Placez votre main devant la caméra (coin inférieur droit)
- Vérifiez que la caméra fonctionne correctement

### Le serveur ne démarre pas
- Installez Python depuis https://www.python.org/downloads/
- Ou installez Node.js depuis https://nodejs.org/
- Vérifiez que le port 8000 n'est pas utilisé

### Les médias ne s'affichent pas
- Vérifiez que les fichiers sont dans des formats supportés
- Assurez-vous que les médias sont marqués comme "visibles" dans le backoffice
- Vérifiez la console du navigateur pour les erreurs

## 📝 Notes

- Les données sont stockées localement dans le navigateur (IndexedDB)
- Les fichiers sont chargés en mémoire (URL.createObjectURL)
- Pour une utilisation en production, considérez un stockage serveur
- L'application fonctionne entièrement hors ligne après le chargement initial

## 📄 Licence

Ce projet est développé pour le Musée de la Grande Mosquée d'Alger.

## 👥 Support

Pour toute question ou problème, consultez la documentation ou les fichiers de configuration.

---

**Développé avec ❤️ pour une expérience immersive de navigation multimédia**
