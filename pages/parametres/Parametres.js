import { StyleSheet, Text, View, Pressable, ScrollView, Alert, Image, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Section from './composants/Section';
import LigneReglage from './composants/LigneReglage';
import { supabase } from '../../utils/supabase';
import { annulerNotifications, demanderPermission } from '../../utils/notifications';
import { CONTACT_EMAIL } from '../../config';

export default function Parametres({ reglages, onChanger, onRetour, onModifierProfil, onMonQRCode, profil, email }) {
  // Activer une notification : on demande d'abord la permission au téléphone
  const basculerNotif = async (cle, valeur) => {
    if (valeur && !(await demanderPermission())) {
      Alert.alert('Notifications bloquées', 'Autorise les notifications de l’appli dans les réglages du téléphone.');
      return;
    }
    onChanger(cle, valeur);
  };

  const contacter = () => {
    Linking.openURL(`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Capsule : aide')}`).catch(() =>
      Alert.alert('Aide et contact', `Écris-nous à ${CONTACT_EMAIL}`)
    );
  };

  // Android accepte 3 boutons maximum dans une alerte : parfait pour les 3 durées
  const choisirDuree = () => {
    Alert.alert('Durée par défaut', 'Durée proposée quand tu crées une capsule', [
      { text: '48 h', onPress: () => onChanger('dureeParDefaut', '48 h') },
      { text: '7 j', onPress: () => onChanger('dureeParDefaut', '7 j') },
      { text: '1 mois', onPress: () => onChanger('dureeParDefaut', '1 mois') },
    ]);
  };

  // On demande confirmation, puis Supabase ferme la session.
  // App.js entend la déconnexion et affiche l'écran de connexion tout seul.
  const seDeconnecter = () => {
    Alert.alert('Se déconnecter', 'Tu devras te reconnecter pour retrouver tes capsules.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Se déconnecter',
        style: 'destructive',
        onPress: async () => {
          await annulerNotifications().catch(() => {}); // plus de rappels pour ce compte
          const { error } = await supabase.auth.signOut();
          if (error) Alert.alert('Oups', 'La déconnexion a échoué, réessaie.');
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contenu}>
      {/* En-tête */}
      <View style={styles.entete}>
        <Pressable onPress={onRetour} style={styles.retour} hitSlop={10}>
          <Ionicons name="chevron-back" size={22} color="#1E1B4B" />
        </Pressable>
        <Text style={styles.titre}>Réglages</Text>
      </View>

      {/* Profil */}
      <Pressable
        onPress={onModifierProfil}
        style={({ pressed }) => [styles.profil, pressed && styles.appui]}
      >
        <View style={styles.avatar}>
          {profil?.photo ? (
            <Image source={{ uri: profil.photo }} style={styles.avatarPhoto} />
          ) : (
            <Ionicons name="person" size={28} color="#3A2E7A" />
          )}
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={styles.nom}>{profil ? profil.pseudo : 'Chargement…'}</Text>
          <Text style={styles.pseudo} numberOfLines={1}>{email}</Text>
          <Text style={styles.modifier}>Modifier le profil</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#5B5675" />
      </Pressable>

      <Section titre="Mes capsules">
        <LigneReglage
          premiere
          icone="hourglass-outline"
          label="Durée par défaut"
          valeur={reglages.dureeParDefaut}
          onPress={choisirDuree}
        />
        <LigneReglage
          icone="eye-off-outline"
          label="Flouter les capsules fermées"
          aide="Garde la surprise jusqu’à l’ouverture"
          active={reglages.flou}
          onBasculer={(v) => onChanger('flou', v)}
        />
      </Section>

      <Section titre="Notifications">
        <LigneReglage
          premiere
          icone="notifications-outline"
          label="Une capsule s’ouvre"
          aide="Les tiennes et celles de tes amis"
          active={reglages.notifOuverture}
          onBasculer={(v) => basculerNotif('notifOuverture', v)}
        />
        <LigneReglage
          icone="moon-outline"
          label="Rappel la veille de l’ouverture"
          active={reglages.rappelVeille}
          onBasculer={(v) => basculerNotif('rappelVeille', v)}
        />
      </Section>

      <Section titre="Général">
        <LigneReglage premiere icone="qr-code-outline" label="Mon QR code" onPress={onMonQRCode} />
        {CONTACT_EMAIL ? (
          <LigneReglage icone="help-circle-outline" label="Aide et contact" onPress={contacter} />
        ) : null}
      </Section>

      <Pressable
        onPress={seDeconnecter}
        style={({ pressed }) => [styles.deconnexion, pressed && styles.appui]}
      >
        <Text style={styles.texteDeconnexion}>Se déconnecter</Text>
      </Pressable>

      <Text style={styles.version}>Capsule · version 1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEEAFB',
  },
  contenu: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 50,
    gap: 24,
  },
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  retour: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  titre: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E1B4B',
  },
  profil: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 24,
    backgroundColor: '#fff',
  },
  appui: {
    opacity: 0.7,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#D9D0FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarPhoto: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  nom: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E1B4B',
  },
  pseudo: {
    fontSize: 14,
    color: '#5B5675',
  },
  modifier: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5B3FD9',
  },
  deconnexion: {
    height: 56,
    borderRadius: 24,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  texteDeconnexion: {
    fontSize: 16,
    fontWeight: '600',
    color: '#B42840',
  },
  version: {
    textAlign: 'center',
    fontSize: 13,
    color: '#5B5675',
  },
});
