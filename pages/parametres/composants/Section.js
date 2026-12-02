import { StyleSheet, Text, View } from 'react-native';

// Un titre gris + une carte blanche qui contient des lignes de réglages
export default function Section({ titre, children }) {
  return (
    <View style={styles.section}>
      <Text style={styles.titre}>{titre}</Text>
      <View style={styles.carte}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 10,
  },
  titre: {
    marginLeft: 6,
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: '#5B5675',
  },
  carte: {
    backgroundColor: '#fff',
    borderRadius: 24,
    overflow: 'hidden',
  },
});
