import { useState } from 'react';
import { Alert, Keyboard } from 'react-native';
import Ecran from '../composants/Ecran';
import Champ from '../composants/Champ';
import Bouton from '../composants/Bouton';
import { supabase } from '../../../utils/supabase';

export default function ChangerMotDePasse({ email, retour }) {
  const [actuel, setActuel] = useState('');
  const [nouveau, setNouveau] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [enCours, setEnCours] = useState(false);

  const assezLong = nouveau.length >= 8;
  const identiques = nouveau === confirmation;
  const valide = actuel.length > 0 && assezLong && identiques;

  const enregistrer = async () => {
    Keyboard.dismiss();
    setEnCours(true);
    // Sécurité : on vérifie d'abord l'ancien mot de passe
    const { error: erreurVerif } = await supabase.auth.signInWithPassword({ email, password: actuel });
    if (erreurVerif) {
      setEnCours(false);
      Alert.alert('Mot de passe actuel incorrect', 'Vérifie-le et réessaie.');
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: nouveau });
    setEnCours(false);
    if (error) {
      Alert.alert('Changement impossible', error.message);
      return;
    }
    Alert.alert('C’est fait', 'Ton mot de passe a été modifié.', [{ text: 'OK', onPress: retour }]);
  };

  return (
    <Ecran titre="Mot de passe" onRetour={retour}>
      <Champ
        label="Mot de passe actuel"
        value={actuel}
        onChangeText={setActuel}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
      />
      <Champ
        label="Nouveau mot de passe"
        value={nouveau}
        onChangeText={setNouveau}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        aide="8 caractères minimum"
      />
      <Champ
        label="Confirme le nouveau mot de passe"
        value={confirmation}
        onChangeText={setConfirmation}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        aide={confirmation.length > 0 && !identiques ? 'Les deux mots de passe ne sont pas identiques' : undefined}
      />
      <Bouton texte="Changer le mot de passe" onPress={enregistrer} desactive={!valide} enCours={enCours} />
    </Ecran>
  );
}
