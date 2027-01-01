import { useState } from 'react';
import { StyleSheet, Text, Alert, Keyboard } from 'react-native';
import Ecran from '../composants/Ecran';
import Champ from '../composants/Champ';
import Bouton from '../composants/Bouton';
import { envoyerMessageSupport } from '../../../utils/compte';

// Un seul formulaire pour : contact, problème technique, signalement, suggestion
const TYPES = {
  contact: {
    titre: 'Contacter le support',
    intro: 'Une question, un souci avec ton compte ? Dis-nous tout, on te répond par e-mail.',
    placeholder: 'Ton message…',
  },
  probleme: {
    titre: 'Signaler un problème',
    intro: 'Explique ce qui ne marche pas et ce que tu faisais juste avant. Ça nous aide à corriger vite.',
    placeholder: 'Ex : l’appli se ferme quand j’ouvre une vidéo…',
  },
  signalement: {
    titre: 'Signaler un contenu ou un utilisateur',
    intro: 'Un contenu choquant, du harcèlement, un faux compte ? Notre équipe examine chaque signalement.',
    placeholder: 'Décris ce qui pose problème…',
  },
  suggestion: {
    titre: 'Envoyer une suggestion',
    intro: 'Une idée pour améliorer Capsule ? On lit toutes les suggestions.',
    placeholder: 'Ce serait génial si…',
  },
};

export default function FormulaireSupport({ moi, type, retour }) {
  const t = TYPES[type] || TYPES.contact;
  const [message, setMessage] = useState('');
  const [cible, setCible] = useState('');
  const [enCours, setEnCours] = useState(false);

  const envoyer = async () => {
    Keyboard.dismiss();
    setEnCours(true);
    try {
      await envoyerMessageSupport(moi.id, type, message, type === 'signalement' ? cible : null);
      Alert.alert('Merci !', 'Ton message a bien été envoyé.', [{ text: 'OK', onPress: retour }]);
    } catch (e) {
      Alert.alert('Envoi impossible', e.message);
      setEnCours(false);
    }
  };

  return (
    <Ecran titre={t.titre} onRetour={retour}>
      <Text style={styles.intro}>{t.intro}</Text>
      {type === 'signalement' && (
        <Champ
          label="Pseudo concerné (facultatif)"
          value={cible}
          onChangeText={setCible}
          placeholder="@pseudo"
          autoCapitalize="none"
          autoCorrect={false}
        />
      )}
      <Champ
        label="Message"
        value={message}
        onChangeText={setMessage}
        placeholder={t.placeholder}
        multiligne
        maxLength={2000}
        aide={`${message.length} / 2000`}
      />
      <Bouton texte="Envoyer" onPress={envoyer} desactive={message.trim().length < 3} enCours={enCours} />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  intro: { fontSize: 15, lineHeight: 22, color: '#3B3858' },
});
