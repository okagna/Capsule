import { StyleSheet, Text, Pressable, ActivityIndicator } from 'react-native';

// Le gros bouton violet (ou rouge si danger) des formulaires
export default function Bouton({ texte, onPress, desactive, enCours, danger }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={desactive || enCours}
      style={({ pressed }) => [
        styles.bouton,
        danger && { backgroundColor: '#B42840' },
        (desactive || enCours) && { opacity: 0.45 },
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
    >
      {enCours ? <ActivityIndicator color="#fff" /> : <Text style={styles.texte}>{texte}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bouton: {
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6E4FE8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  texte: { fontSize: 17, fontWeight: '700', color: '#fff' },
});
