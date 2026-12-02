import { useState } from 'react';
import { StyleSheet, View, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import ZonePhoto from './composants/ZonePhoto';
import MesCapsules from './composants/MesCapsules';
import BoutonSceller from './composants/BoutonSceller';
import ChoixDuree from './composants/ChoixDuree';
import Confirmation from './composants/Confirmation';
import ListeCapsules from './composants/ListeCapsules';

export default function Publication({ capsules, onAjouter, dureeParDefaut = '48 h', flou = true }) {
  // L'étape affichée : 'creer' → 'duree' → 'confirmation' → retour à 'creer'
  const [etape, setEtape] = useState('creer');
  const [duree, setDuree] = useState(dureeParDefaut);
  const [media, setMedia] = useState(null); // null = rien de choisi

  // Ouvre la galerie du téléphone pour choisir une photo ou une vidéo
  const choisirMedia = async () => {
    // 1. Demander la permission d'accéder aux photos
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Accès refusé', "Autorise l'accès à tes photos dans les réglages du téléphone.");
      return;
    }

    // 2. Ouvrir la galerie
    const resultat = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      quality: 0.8,
    });

    // 3. Si quelque chose a été choisi, on le garde
    if (!resultat.canceled) {
      setMedia(resultat.assets[0]);
    }
  };

  // Bouton Continuer : impossible sans photo ou vidéo
  const continuer = () => {
    if (!media) {
      Alert.alert('Il manque ton souvenir', 'Choisis une photo ou une vidéo pour ta capsule.');
      return;
    }
    setEtape('duree');
  };

  if (etape === 'liste') {
    return <ListeCapsules capsules={capsules} flou={flou} onRetour={() => setEtape('creer')} />;
  }

  if (etape === 'duree') {
    return (
      <ChoixDuree
        media={media}
        duree={duree}
        onChange={setDuree}
        onRetour={() => setEtape('creer')}
        onSuivant={() => setEtape('confirmation')}
      />
    );
  }

  if (etape === 'confirmation') {
    return (
      <Confirmation
        duree={duree}
        onValider={() => {
          onAjouter(duree, media);
          setMedia(null); // on vide pour la prochaine capsule
          setDuree(dureeParDefaut);
          setEtape('creer');
        }}
      />
    );
  }

  // Étape 'creer' : la photo + la petite zone Mes Capsules + le bouton
  return (
    <View style={styles.container}>
      <ZonePhoto media={media} onChoisir={choisirMedia} />
      <View style={{ flex: 1 }} />
      <MesCapsules capsules={capsules} flou={flou} onVoirTout={() => setEtape('liste')} />
      <BoutonSceller onPress={continuer} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEEAFB',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 180,
    gap: 22,
  },
});
