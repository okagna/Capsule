import { useState } from 'react';
import { StyleSheet, Text, Alert, Keyboard } from 'react-native';
import Ecran from '../composants/Ecran';
import Champ from '../composants/Champ';
import Bouton from '../composants/Bouton';
import { supabase } from '../../../utils/supabase';

export default function ChangerEmail({ email, retour }) {
  const [nouvel, setNouvel] = useState('');
  const [enCours, setEnCours] = useState(false);

  const valide = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nouvel.trim()) && nouvel.trim().toLowerCase() !== email.toLowerCase();

  const enregistrer = async () => {
    Keyboard.dismiss();
    setEnCours(true);
    // Supabase envoie un lien de confirmation : l'adresse ne change qu'après le clic
    const { error } = await supabase.auth.updateUser({ email: nouvel.trim() });
    setEnCours(false);
    if (error) {
      Alert.alert('Changement impossible', error.message);
      return;
    }
    Alert.alert(
      'Vérifie ta boîte mail',
      'Un lien de confirmation a été envoyé. Ton adresse changera dès que tu l’auras ouvert.',
      [{ text: 'OK', onPress: retour }]
    );
  };

  return (
    <Ecran titre="Adresse e-mail" onRetour={retour}>
      <Text style={styles.texte}>Adresse actuelle : <Text style={styles.gras}>{email}</Text></Text>
      <Champ
        label="Nouvelle adresse"
        value={nouvel}
        onChangeText={setNouvel}
        placeholder="nouvelle@adresse.fr"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
      />
      <Bouton texte="Envoyer le lien de confirmation" onPress={enregistrer} desactive={!valide} enCours={enCours} />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  texte: { fontSize: 15, lineHeight: 22, color: '#3B3858' },
  gras: { fontWeight: '700', color: '#1E1B4B' },
});
