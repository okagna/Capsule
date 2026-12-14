import { StyleSheet, Text, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Verre from '../../../composants/Verre';

import { questionDeLaSemaine } from '../../../donnees/questions';

export default function QuestionDuMoment({ onPress }) {
  // La question de la semaine, partagée avec tous tes amis
  const { question } = questionDeLaSemaine();

  return (
    <Pressable onPress={() => onPress && onPress(question)} style={({ pressed }) => pressed && { opacity: 0.8 }}>
      <Verre rayon={30} style={styles.carte}>
        <Ionicons name="sparkles" size={30} color="#7D4CF0" />
        <View style={{ flex: 1 }}>
          <Text style={styles.titre}>Question du moment</Text>
          <Text style={styles.question}>{question}</Text>
        </View>
        <Ionicons name="chevron-forward" size={22} color="#3B3858" />
      </Verre>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  carte: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 18,
    paddingHorizontal: 20,
  },
  titre: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1E1B4B',
  },
  question: {
    marginTop: 3,
    fontSize: 15,
    color: '#4A4570',
  },
});
