import { StyleSheet, Text, View, ScrollView, Pressable, Image, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDonnees } from '../../utils/donnees';

// La liste de mes amis, avec la possibilité de se désabonner
export default function MesAmis({ onRetour }) {
  const { amis, retirerAmi } = useDonnees();

  const desabonner = (ami) => {
    Alert.alert(
      `Se désabonner de ${ami.nom} ?`,
      'Vous ne verrez plus les capsules l’un de l’autre. Il faudra renvoyer une demande pour vous suivre à nouveau.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Se désabonner',
          style: 'destructive',
          onPress: async () => {
            try {
              await retirerAmi(ami.id);
            } catch (e) {
              Alert.alert('Impossible', e.message);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Pressable onPress={onRetour} style={styles.retour} hitSlop={10}>
        <Ionicons name="chevron-back" size={28} color="#1E1B4B" />
      </Pressable>
      <Text style={styles.titre}>Mes amis</Text>
      <Text style={styles.nombre}>
        {amis.length} ami{amis.length > 1 ? 's' : ''}
      </Text>

      <ScrollView contentContainerStyle={{ paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
        {amis.length === 0 && <Text style={styles.vide}>Tu ne suis encore personne.</Text>}
        {amis.map((a) => (
          <View key={a.id} style={styles.ligne}>
            <Image source={a.photo ? { uri: a.photo } : undefined} style={styles.photo} />
            <Text style={styles.nom} numberOfLines={1}>{a.nom}</Text>
            <Pressable onPress={() => desabonner(a)} style={({ pressed }) => [styles.bouton, pressed && { opacity: 0.6 }]}>
              <Text style={styles.texteBouton}>Se désabonner</Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEEAFB', paddingTop: 60, paddingHorizontal: 24, paddingBottom: 190 },
  retour: { width: 44, height: 44, justifyContent: 'center' },
  titre: { fontSize: 28, fontWeight: 'bold', color: '#1E1B4B', marginTop: 6 },
  nombre: { fontSize: 14, color: '#6B6690', marginTop: 2, marginBottom: 12 },
  vide: { fontSize: 15, color: '#5B5675', marginTop: 10 },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(167, 150, 240, 0.25)',
  },
  photo: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#D3CAF7' },
  nom: { flex: 1, fontSize: 17, fontWeight: '600', color: '#1E1B4B' },
  bouton: {
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E3B4B4',
    backgroundColor: '#fff',
    justifyContent: 'center',
  },
  texteBouton: { fontSize: 14, fontWeight: '600', color: '#D64545' },
});
