import { useState } from 'react';
import { StyleSheet, Text, View, Alert, Keyboard } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Ecran from '../composants/Ecran';
import Champ from '../composants/Champ';
import Bouton from '../composants/Bouton';
import { supprimerMonCompte } from '../../../utils/compte';
import { annulerNotifications } from '../../../utils/notifications';

const MOT = 'SUPPRIMER';

// Procédure en 2 étapes : taper SUPPRIMER, puis confirmer dans une alerte
export default function SupprimerCompte({ retour }) {
  const [saisie, setSaisie] = useState('');
  const [enCours, setEnCours] = useState(false);

  const supprimer = () => {
    Keyboard.dismiss();
    Alert.alert('Dernière confirmation', 'Ton compte et tout son contenu seront effacés. C’est irréversible.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer pour toujours',
        style: 'destructive',
        onPress: async () => {
          setEnCours(true);
          try {
            await annulerNotifications().catch(() => {});
            await supprimerMonCompte(); // App.js voit la déconnexion et revient à l'écran de connexion
          } catch (e) {
            setEnCours(false);
            Alert.alert('Suppression impossible', e.message);
          }
        },
      },
    ]);
  };

  return (
    <Ecran titre="Supprimer mon compte" onRetour={retour}>
      <View style={styles.alerte}>
        <Ionicons name="warning-outline" size={26} color="#B42840" />
        <Text style={styles.titreAlerte}>Cette action est définitive</Text>
        <Text style={styles.texte}>Seront effacés pour toujours :</Text>
        <Text style={styles.liste}>
          • ton profil, ta photo et ton pseudo{'\n'}
          • toutes tes capsules, ouvertes ou encore scellées{'\n'}
          • tes lettres, photos et vidéos{'\n'}
          • tes amitiés, tes groupes créés et tes préférences
        </Text>
        <Text style={styles.texte}>Les capsules que tes amis t’ont envoyées restent à eux.</Text>
      </View>

      <Champ
        label={`Pour confirmer, écris ${MOT}`}
        value={saisie}
        onChangeText={setSaisie}
        autoCapitalize="characters"
        autoCorrect={false}
        placeholder={MOT}
      />
      <Bouton texte="Supprimer mon compte" danger onPress={supprimer} desactive={saisie.trim() !== MOT} enCours={enCours} />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  alerte: { padding: 20, borderRadius: 24, backgroundColor: '#fff', gap: 8 },
  titreAlerte: { fontSize: 18, fontWeight: 'bold', color: '#B42840' },
  texte: { fontSize: 15, lineHeight: 22, color: '#3B3858' },
  liste: { fontSize: 15, lineHeight: 24, color: '#1E1B4B' },
});
