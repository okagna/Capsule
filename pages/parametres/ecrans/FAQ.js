import { useState } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Ecran from '../composants/Ecran';
import { FAQ as QUESTIONS } from '../textes';

// Questions fréquentes : on touche une question pour voir la réponse
export default function FAQ({ retour, aller }) {
  const [ouverte, setOuverte] = useState(null);

  return (
    <Ecran titre="Questions fréquentes" onRetour={retour}>
      <View style={styles.carte}>
        {QUESTIONS.map((q, i) => {
          const visible = ouverte === i;
          return (
            <View key={q.question} style={i > 0 && styles.bordure}>
              <Pressable
                onPress={() => setOuverte(visible ? null : i)}
                style={styles.question}
                accessibilityRole="button"
                accessibilityState={{ expanded: visible }}
              >
                <Text style={styles.texteQuestion}>{q.question}</Text>
                <Ionicons name={visible ? 'chevron-up' : 'chevron-down'} size={18} color="#5B5675" />
              </Pressable>
              {visible && <Text style={styles.reponse}>{q.reponse}</Text>}
            </View>
          );
        })}
      </View>

      <Pressable onPress={() => aller('formulaire', { type: 'contact' })} style={styles.lien}>
        <Text style={styles.texteLien}>Tu ne trouves pas ta réponse ? Écris-nous</Text>
      </Pressable>
    </Ecran>
  );
}

const styles = StyleSheet.create({
  carte: { borderRadius: 24, backgroundColor: '#fff', overflow: 'hidden' },
  bordure: { borderTopWidth: 1, borderTopColor: '#EEEAFB' },
  question: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 16 },
  texteQuestion: { flex: 1, fontSize: 16, fontWeight: '600', color: '#1E1B4B' },
  reponse: { paddingHorizontal: 16, paddingBottom: 16, fontSize: 15, lineHeight: 22, color: '#3B3858' },
  lien: { alignItems: 'center', paddingVertical: 8 },
  texteLien: { fontSize: 15, fontWeight: '600', color: '#5B3FD9' },
});
