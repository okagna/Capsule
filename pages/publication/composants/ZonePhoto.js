import { StyleSheet, Text, View, Pressable, Alert, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formaterDuree } from '../../../utils/media';

export default function ZonePhoto({ media, onChoisir }) {

  
  const onpressretour=() => {
    Alert.alert("retour nappuyé");
  };


  return (
    <View style={styles.container}>

      

      {/* En-tête */}
      <View style={styles.entete}>
        <Pressable onPress={onpressretour} style={styles.boutonRetour}>
          <Ionicons name="chevron-back" size={22} color="#1E1B4B" />
        </Pressable>


        <View style={{ width: 44 }} />
      </View>

      {/* Zone photo */}
      <Pressable
        onPress={onChoisir}
        style={[styles.zonePhoto, media && styles.zoneRemplie]}
      >
        {!media && (
          <>
            <View style={styles.rondIcone}>
              <Ionicons name="image-outline" size={28} color="#6E4FE8" />
            </View>
            <Text style={styles.textePhoto}>Ajouter une photo ou une vidéo</Text>
            <Text style={styles.sousTexte}>Ce que tu veux revoir plus tard</Text>
          </>
        )}

        {/* Une photo a été choisie : on l'affiche */}
        {media && media.type === 'image' && (
          <Image source={{ uri: media.uri }} style={styles.apercu} />
        )}

        {/* Une vidéo a été choisie : pour l'instant, une icône et sa durée */}
        {media && media.type === 'video' && (
          <View style={styles.apercuVideo}>
            <Ionicons name="videocam" size={36} color="#fff" />
            <Text style={styles.texteVideo}>Vidéo choisie · {formaterDuree(media.duration)}</Text>
          </View>
        )}

        {/* Petit rappel qu'on peut changer */}
        {media && (
          <View style={styles.changer}>
            <Ionicons name="refresh" size={14} color="#fff" />
            <Text style={styles.texteChanger}>Changer</Text>
          </View>
        )}
      </Pressable>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  boutonRetour: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  titre: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E1B4B',
  },

  zonePhoto: {
    marginTop: 20,
    height: 180,
    borderRadius: 28,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#A796F0',
    backgroundColor: '#F7F5FE',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  zoneRemplie: {
    borderWidth: 0,
    overflow: 'hidden',
  },
  apercu: {
    width: '100%',
    height: '100%',
  },
  apercuVideo: {
    width: '100%',
    height: '100%',
    backgroundColor: '#3A2E7A',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  texteVideo: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  changer: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  texteChanger: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  rondIcone: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E2DBFB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textePhoto: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E1B4B',
  },
  sousTexte: {
    fontSize: 13,
    color: '#5B5675',
  },
});