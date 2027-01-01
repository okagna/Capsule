import { StyleSheet, Text, View, ScrollView, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ImageFond from '../../composants/ImageFond';
import { useDonnees } from '../../utils/donnees';

// La liste de mes groupes, depuis le profil
export default function MesGroupes({ onRetour, onOuvrirGroupe, onCreerGroupe }) {
  const { groupes } = useDonnees();

  return (
    <View style={styles.container}>
      <Pressable onPress={onRetour} style={styles.retour} hitSlop={10}>
        <Ionicons name="chevron-back" size={28} color="#1E1B4B" />
      </Pressable>
      <Text style={styles.titre}>Mes groupes</Text>
      <Text style={styles.nombre}>
        {groupes.length} groupe{groupes.length > 1 ? 's' : ''}
      </Text>

      <ScrollView contentContainerStyle={{ gap: 12, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <Pressable onPress={onCreerGroupe} style={({ pressed }) => [styles.creer, pressed && { opacity: 0.7 }]}>
          <Ionicons name="add-circle" size={24} color="#7D4CF0" />
          <Text style={styles.texteCreer}>Créer un groupe</Text>
        </Pressable>

        {groupes.map((g) => (
          <Pressable key={g.id} onPress={() => onOuvrirGroupe(g.id)} style={({ pressed }) => [styles.carte, pressed && { opacity: 0.8 }]}>
            {g.image ? (
              <ImageFond uri={g.image} style={styles.image} rayon={16} />
            ) : (
              <View style={[styles.image, styles.imageVide]}>
                <Ionicons name="people" size={22} color="#7D4CF0" />
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Text style={styles.nom} numberOfLines={1}>{g.nom}</Text>
              <Text style={styles.info}>
                {g.membres.length} membres · {g.sujet ? '1 sujet en cours' : 'aucun sujet en cours'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#A796F0" />
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEEAFB', paddingTop: 60, paddingHorizontal: 24 },
  retour: { width: 44, height: 44, justifyContent: 'center' },
  titre: { fontSize: 28, fontWeight: 'bold', color: '#1E1B4B', marginTop: 6 },
  nombre: { fontSize: 14, color: '#6B6690', marginTop: 2, marginBottom: 16 },
  creer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 56,
    borderRadius: 20, borderWidth: 2, borderStyle: 'dashed', borderColor: '#B9A6F5',
  },
  texteCreer: { fontSize: 16, fontWeight: '700', color: '#7D4CF0' },
  carte: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderRadius: 22, backgroundColor: '#FFFFFF' },
  image: { width: 56, height: 56 },
  imageVide: { borderRadius: 16, backgroundColor: '#E4DCFC', justifyContent: 'center', alignItems: 'center' },
  nom: { fontSize: 17, fontWeight: '700', color: '#1E1B4B' },
  info: { marginTop: 2, fontSize: 13, color: '#5B5675' },
});
