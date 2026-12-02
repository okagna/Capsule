import { StyleSheet, Text, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const TYPES = [
  { id: 'media', label: 'Photo / Vidéo', icone: 'image-outline' },
  { id: 'lettre', label: 'Lettre', icone: 'mail-outline' },
];

// Les deux onglets en haut de la création : Photo / Vidéo | Lettre
export default function SelecteurType({ type, onChange }) {
  return (
    <View style={styles.fond}>
      {TYPES.map((t) => {
        const actif = type === t.id;
        return (
          <Pressable
            key={t.id}
            onPress={() => onChange(t.id)}
            style={[styles.onglet, actif && styles.ongletActif]}
          >
            <Ionicons name={t.icone} size={18} color={actif ? '#fff' : '#5B5675'} />
            <Text style={[styles.texte, actif && styles.texteActif]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  fond: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 999,
    backgroundColor: '#fff',
  },
  onglet: {
    flex: 1,
    height: 42,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ongletActif: {
    backgroundColor: '#6E4FE8',
  },
  texte: {
    fontSize: 15,
    fontWeight: '600',
    color: '#5B5675',
  },
  texteActif: {
    color: '#fff',
  },
});
