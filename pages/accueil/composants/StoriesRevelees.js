import { StyleSheet, Text, View, Pressable, Image, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Rangée de ronds (façon "stories") pour les capsules ouvertes aujourd'hui
export default function StoriesRevelees({ capsules }) {
  const ouvrir = (capsule) => {
    Alert.alert(capsule.nom, 'Sa capsule est ouverte ! (la lecture arrive bientôt)');
  };

  return (
    <View style={styles.zone}>
      <View style={styles.entete}>
        <Text style={styles.titre}>Révélées aujourd’hui</Text>
        <Text style={styles.compte}>
          {capsules.length} nouvelle{capsules.length > 1 ? 's' : ''}
        </Text>
      </View>

      <View style={styles.ligne}>
        {capsules.map((c) => (
          <Pressable key={c.id} onPress={() => ouvrir(c)} style={styles.story}>
            <View style={styles.anneau}>
              <Image source={{ uri: c.miniature }} style={styles.image} />
              <View style={styles.play}>
                <Ionicons name="play" size={18} color="#fff" />
              </View>
            </View>
            <Text style={styles.nom} numberOfLines={1}>{c.nom}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  zone: {
    gap: 10,
  },
  entete: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  titre: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1E1B4B',
  },
  compte: {
    fontSize: 13,
    color: '#5B5675',
  },
  ligne: {
    flexDirection: 'row',
    gap: 14,
  },
  story: {
    alignItems: 'center',
    gap: 6,
    width: 62,
  },
  anneau: {
    width: 62,
    height: 62,
    borderRadius: 31,
    padding: 3,
    backgroundColor: '#6E4FE8',
  },
  image: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#EEEAFB',
  },
  play: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nom: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E1B4B',
  },
});
