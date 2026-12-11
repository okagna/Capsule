# Capsule

Application mobile de **capsules temporelles** : on dépose une photo, une vidéo ou une lettre, on choisit quand elle s'ouvrira, et elle reste scellée jusque-là.

> Projet en cours, développé avec **React Native** et **Expo**.

---

## Fonctionnalités

- **Créer une capsule** :
  - **photo ou vidéo** choisie dans la galerie du téléphone, avec un choix de visibilité ;
  - ou **lettre** écrite dans l'application, pour soi ou pour un ou plusieurs amis.
- **Choisir la durée** avant ouverture : 48 h, 7 jours, 1 mois… La date d'ouverture est calculée automatiquement.
- **Accueil** : capsules en attente sous forme de pile de cartes, compte à rebours jusqu'à la prochaine ouverture, et capsules déjà révélées.
- **Lire une capsule ouverte**, par exemple une lettre écrite il y a un an.
- **Amis** : liste d'amis et ajout de nouveaux amis.
- **Réglages** : durée par défaut, flou des capsules fermées, notifications, compte privé…
- **Écran d'ouverture** animé et **barre de navigation** en bas.

## Prochaines étapes

- Comptes utilisateurs et base de données (les données sont pour l'instant gardées dans l'application)
- Envoi réel des capsules aux amis
- Notifications à l'ouverture d'une capsule

## Technologies

React Native, Expo (`expo-image`, `expo-image-picker`, `expo-blur`), JavaScript.

## Lancer le projet

```bash
npm install
npx expo start
```

Scanne ensuite le QR code avec l'application **Expo Go** sur ton téléphone, ou appuie sur `a` pour ouvrir un émulateur Android.

## Structure

```
├── App.js        → navigation entre les onglets, liste des capsules, réglages
├── pages/        → accueil, publication, amis, paramètres, ouverture, barre de navigation
├── composants/   → éléments réutilisables
├── donnees/      → données de démonstration (amis, capsules partagées)
└── utils/        → calcul des dates d'ouverture, gestion des médias
```

---

Développé par **Yohann Ondongo Okagna** · [Portfolio](https://okagna.github.io/portfolio)
