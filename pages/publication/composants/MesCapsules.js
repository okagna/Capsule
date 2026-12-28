import { StyleSheet, Text, View, ScrollView, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CarteCapsule from './CarteCapsule';
import { useDonnees } from '../../../utils/donnees';

export default function MesCapsules({ capsules, onVoirTout, flou, onOuvrir }) {
  const { nouvellesLettres } = useDonnees();
  const nb = nouvellesLettres.length;
  return (
    <View style={styles.zone}>
      {/* Titre + lien "Voir tout" */}
      <View style={styles.entete}>
        <Text style={styles.titre}>Mes Capsules</Text>
        <Pressable onPress={onVoirTout} style={styles.voirTout} hitSlop={10}>
          {/* Nouvelles lettres reçues : une pastille */}
          {nb > 0 && (
            <View style={styles.pastille}>
              <Ionicons name="mail" size={11} color="#fff" />
              <Text style={styles.textePastille}>{nb}</Text>
            </View>
          )}
          <Text style={styles.texteVoirTout}>Voir tout</Text>
          <Ionicons name="chevron-forward" size={16} color="#7D61F4" />
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.liste}
      >
        {capsules.map((c) => (
          <CarteCapsule key={c.id} capsule={c} flou={flou} onOuvrir={onOuvrir} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  zone: {
    gap: 10,
  },
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titre: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E1B4B',
  },
  voirTout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  texteVoirTout: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7D61F4',
  },
  pastille: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginRight: 6,
    paddingHorizontal: 7,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#7D4CF0',
  },
  textePastille: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
  liste: {
    gap: 10,
  },
});
