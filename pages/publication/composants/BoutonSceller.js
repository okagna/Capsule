import { StyleSheet, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// texte, icone et style sont optionnels : par défaut "Continuer →"
export default function BoutonSceller({ onPress, texte = 'Continuer', icone = 'arrow-forward', style }) {
  return (
    <Pressable style={[styles.bouton, style]} onPress={onPress}>
      <Text style={styles.texte}>{texte}</Text>
      <Ionicons name={icone} size={22} color="#fff" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bouton: {
    height: 60,
    borderRadius: 30,
    backgroundColor: '#6E4FE8',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    shadowColor: '#6E4FE8',
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  texte: { fontSize: 17, fontWeight: '700', color: '#fff' },
});