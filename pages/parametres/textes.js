// Les textes des pages d'aide et d'information.
// Les pages légales (bientot: true) seront remplacées par les textes fournis par le client.

export const PAGES = {
  presentation: {
    titre: 'Présentation',
    sections: [
      {
        titre: 'Capsule, c’est quoi ?',
        texte:
          'Capsule te permet d’enfermer un souvenir aujourd’hui (une photo, une vidéo ou une lettre) et de choisir quand il s’ouvrira. Jusqu’à cette date, personne ne peut le voir, pas même toi.',
      },
      {
        titre: 'Pour toi ou pour les autres',
        texte:
          'Écris une lettre à ton futur toi, envoie une capsule à un ami, ou partage un souvenir avec tes abonnés. Avec les capsules collectives, un groupe répond au même sujet et tout se révèle en même temps.',
      },
      {
        titre: 'Le plaisir d’attendre',
        texte:
          'Ici, pas de fil infini : chaque capsule arrive à son heure. L’attente fait partie du souvenir.',
      },
    ],
  },

  guide: {
    titre: 'Centre d’aide',
    sections: [
      {
        titre: 'Créer une capsule',
        texte:
          'Touche le bouton + puis choisis Photo / Vidéo ou Lettre. Ajoute ton contenu, choisis le délai d’ouverture (48 h, 7 jours ou 1 mois) puis scelle la capsule.',
      },
      {
        titre: 'Quand s’ouvre-t-elle ?',
        texte:
          'Le compte à rebours de l’accueil montre la prochaine capsule à s’ouvrir. À la date choisie, elle se révèle, et tu es prévenu si les notifications sont activées.',
      },
      {
        titre: 'Écrire à un ami',
        texte:
          'Dans Lettre, choisis « Un ami » ou « Plusieurs ». Ta lettre est privée : seules les personnes choisies pourront la lire, une fois ouverte. Elles peuvent te répondre, et vos lettres forment une conversation.',
      },
      {
        titre: 'Ajouter des amis',
        texte:
          'Depuis l’écran Amis, cherche un pseudo, scanne un QR code ou partage le tien. Ton ami doit accepter ta demande.',
      },
      {
        titre: 'Capsules collectives',
        texte:
          'Crée un groupe, invite tes amis et proposez un sujet. Chacun dépose sa capsule ; on voit qui a participé, mais rien n’est visible avant la révélation commune.',
      },
    ],
  },

  donnees: {
    titre: 'Protection des données',
    sections: [
      {
        titre: 'Ce que nous conservons',
        texte:
          'Ton adresse e-mail, ton profil (pseudo, photo, nom, biographie), tes capsules et leurs fichiers, tes amis et tes préférences. Rien d’autre.',
      },
      {
        titre: 'Où et comment',
        texte:
          'Les données sont hébergées dans un centre de données en Europe (Irlande). Les fichiers des capsules sont privés : ils ne sont accessibles qu’aux personnes autorisées par leur créateur.',
      },
      {
        titre: 'Tes droits',
        texte:
          'Tu peux modifier tes informations à tout moment dans Mon profil, et supprimer définitivement ton compte et tout son contenu dans Mon compte. Pour toute autre demande, écris-nous depuis Aide et assistance.',
      },
    ],
  },

  cgu: { titre: 'Conditions générales d’utilisation', bientot: true },
  confidentialite: { titre: 'Politique de confidentialité', bientot: true },
  mentions: { titre: 'Mentions légales', bientot: true },
  regles: { titre: 'Règles communautaires', bientot: true },
};

export const FAQ = [
  {
    question: 'Puis-je ouvrir une capsule avant sa date ?',
    reponse: 'Non. C’est tout le principe de Capsule : une fois scellée, une capsule reste fermée jusqu’à sa date, pour tout le monde.',
  },
  {
    question: 'Puis-je modifier une capsule déjà scellée ?',
    reponse: 'Non, elle est figée comme une vraie capsule temporelle. Tu peux seulement la supprimer, depuis Mes Capsules ou ton profil.',
  },
  {
    question: 'Qui peut voir mes capsules ?',
    reponse:
      'Une lettre n’est visible que par les personnes choisies (ou par toi seul). Une photo ou une vidéo est visible par tes abonnés ou par tout le monde, selon ton choix. Avant sa date, elle reste scellée et floutée.',
  },
  {
    question: 'Pourquoi je ne reçois pas de notification ?',
    reponse:
      'Vérifie dans Paramètres › Notifications que la catégorie est activée, puis dans les réglages de ton téléphone que Capsule a le droit d’envoyer des notifications.',
  },
  {
    question: 'Combien d’espace ai-je ?',
    reponse: 'Chaque compte dispose de 2 Go gratuits. Tu peux voir ce qui prend de la place dans Paramètres › Stockage.',
  },
  {
    question: 'Comment supprimer mon compte ?',
    reponse: 'Paramètres › Mon compte › Supprimer mon compte. La suppression est définitive et efface toutes tes capsules.',
  },
];
