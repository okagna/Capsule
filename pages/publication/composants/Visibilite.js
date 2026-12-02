import { StyleSheet, Text, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const OPTIONS = [
  { id: 'Mes abonnés', icone: 'people-outline' },
  { id: 'Tout le monde', icone: 'earth-outline' },
];

// Qui verra la photo / vidéo quand elle s'ouvrira
export default function Visibilite({ valeur, onChange }) {
  return (
    <View style={styles.ligne}>
      {OPTIONS.map((o) => {
        const actif = valeur === o.id;
        return (
          <Pressable
            key={o.id}
            onPress={() => onChange(o.id)}
            style={[styles.pastille, actif && styles.pastilleActive]}
            accessibilityLabel={`Visible par ${o.id}`}
          >
            <Ionicons name={o.icone} size={16} color={actif ? '#fff' : '#1E1B4B'} />
            <Text style={[styles.texte, actif && styles.texteActif]}>{o.id}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E1B4B',
    marginRight: 2,
  },
  pastille: {
    flex: 1,
    justifyContent: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D3CAF7',
    backgroundColor: '#fff',
  },
  pastilleActive: {
    backgroundColor: '#1E1B4B',
    borderColor: '#1E1B4B',
  },
  texte: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1E1B4B',
  },
  texteActif: {
    color: '#fff',
    fontWeight: '600',
  },
});
