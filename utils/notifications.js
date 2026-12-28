import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

// =====================================================================
// Notifications LOCALES : le téléphone les programme lui-même, à l'avance.
// Elles marchent dans Expo Go, même appli fermée.
// (Les notifications "push" envoyées par un serveur, comme une nouvelle
//  demande d'ami, demandent un vrai build de l'appli : ce sera pour plus tard.)
// =====================================================================

const JOUR = 24 * 60 * 60 * 1000;
const MAX = 60; // iOS garde au maximum 64 notifications programmées

// Même appli ouverte, on affiche la notification
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Demande la permission (une seule fois : ensuite le téléphone retient la réponse)
export async function demanderPermission() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Capsules',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const actuel = await Notifications.getPermissionsAsync();
  if (actuel.granted) return true;
  const reponse = await Notifications.requestPermissionsAsync();
  return reponse.granted;
}

export async function annulerNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

// Reprogramme toutes les notifications à partir des capsules
// mesCapsules / capsulesAmis : les listes de utils/donnees.js
// reglages : { notifOuverture, rappelVeille }
export async function programmerNotifications({ mesCapsules, capsulesAmis, reglages }) {
  // On repart de zéro à chaque fois : plus simple que de retrouver ce qui a changé
  await annulerNotifications();
  if (!reglages.notifOuverture && !reglages.rappelVeille) return;
  if (!(await demanderPermission())) return;

  const maintenant = Date.now();
  const aProgrammer = [];

  const ajouter = (capsule, titre, texte) => {
    if (reglages.notifOuverture && capsule.ouverture > maintenant) {
      aProgrammer.push({ date: capsule.ouverture, titre, texte });
    }
    const veille = capsule.ouverture - JOUR;
    if (reglages.rappelVeille && veille > maintenant) {
      aProgrammer.push({ date: veille, titre: 'Demain, ça s’ouvre ⏳', texte });
    }
  };

  mesCapsules.forEach((c) => {
    const lettre = c.media && c.media.type === 'lettre';
    ajouter(c, lettre ? 'Ta lettre s’ouvre 💌' : 'Ta capsule s’ouvre 🎉', 'Viens découvrir ton souvenir.');
  });
  capsulesAmis.forEach((c) => {
    ajouter(c, `La capsule de ${c.nom} s’ouvre 🎉`, 'Viens voir ce qu’elle cachait.');
  });

  // Les plus proches d'abord, dans la limite d'iOS
  aProgrammer.sort((a, b) => a.date - b.date);
  for (const n of aProgrammer.slice(0, MAX)) {
    await Notifications.scheduleNotificationAsync({
      content: { title: n.titre, body: n.texte },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(n.date) },
    });
  }
}
