import { useState } from 'react';
import {
  StyleSheet, Text, View, Pressable, ScrollView, Image, TextInput,
  KeyboardAvoidingView, Platform, Alert, Keyboard, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import Verre from '../../composants/Verre';
import ImageFond from '../../composants/ImageFond';
import ChoixAmis from '../publication/composants/ChoixAmis';
import { useDonnees } from '../../utils/donnees';

// Écran pour créer un groupe : photo, nom, membres, premier sujet
export default function CreerGroupe({ onCreer, onRetour }) {
  const [nom, setNom] = useState('');
  const [photo, setPhoto] = useState(null); // uri de la photo choisie
  const [membres, setMembres] = useState([]); // identifiants des amis cochés
  const [question, setQuestion] = useState('');
  const [choixOuvert, setChoixOuvert] = useState(false);
  const [enCours, setEnCours] = useState(false); // création en cours (envoi au serveur)
  const { amis } = useDonnees();

  // On peut créer seulement s'il y a un nom et au moins 1 ami
  const pret = nom.trim().length > 0 && membres.length > 0;

  const choisirPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Accès refusé', "Autorise l'accès à tes photos dans les réglages.");
      return;
    }
    const resultat = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 10],
      quality: 0.7,
    });
    if (!resultat.canceled) setPhoto(resultat.assets[0].uri);
  };

  const creer = async () => {
    if (!pret || enCours) return;
    Keyboard.dismiss();
    setEnCours(true);
    try {
      await onCreer({ nom: nom.trim(), image: photo, membres, question: question.trim() });
    } catch (e) {
      Alert.alert('Création impossible', e.message);
      setEnCours(false);
    }
  };

  // Les amis cochés (pour afficher leurs photos)
  const amisChoisis = amis.filter((a) => membres.includes(a.id));

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.contenu}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* En-tête */}
          <View style={styles.entete}>
            <Pressable onPress={onRetour} hitSlop={10}>
              <Ionicons name="chevron-back" size={30} color="#1E1B4B" />
            </Pressable>
            <Text style={styles.titre}>Nouveau groupe</Text>
            <View style={{ width: 30 }} />
          </View>

          {/* Photo du groupe */}
          <Pressable onPress={choisirPhoto} style={({ pressed }) => pressed && { opacity: 0.8 }}>
            {photo ? (
              <ImageFond uri={photo} style={styles.photo} rayon={26} />
            ) : (
              <Verre rayon={26} style={[styles.photo, styles.photoVide]}>
                <Ionicons name="image-outline" size={38} color="#7D4CF0" />
                <Text style={styles.textePhoto}>Ajouter une photo</Text>
              </Verre>
            )}
          </Pressable>

          {/* Nom */}
          <Text style={styles.label}>Nom du groupe</Text>
          <Verre rayon={20} style={styles.champ}>
            <TextInput
              value={nom}
              onChangeText={setNom}
              placeholder="Ex : La team du lycée"
              placeholderTextColor="#9A94B8"
              style={styles.input}
              maxLength={30}
              returnKeyType="done"
            />
          </Verre>

          {/* Membres */}
          <Text style={styles.label}>Membres</Text>
          <Pressable onPress={() => { Keyboard.dismiss(); setChoixOuvert(true); }}>
            <Verre rayon={20} style={[styles.champ, styles.ligneMembres]}>
              {amisChoisis.length === 0 ? (
                <Text style={styles.placeholder}>Choisir des amis</Text>
              ) : (
                <View style={styles.avatars}>
                  {amisChoisis.slice(0, 6).map((a, i) => (
                    <Image key={a.id} source={a.photo ? { uri: a.photo } : undefined} style={[styles.avatar, { marginLeft: i === 0 ? 0 : -10 }]} />
                  ))}
                  <Text style={styles.nbMembres}>
                    {amisChoisis.length} ami{amisChoisis.length > 1 ? 's' : ''} + toi
                  </Text>
                </View>
              )}
              <Ionicons name="person-add" size={22} color="#7D4CF0" />
            </Verre>
          </Pressable>

          {/* Premier sujet (facultatif) */}
          <Text style={styles.label}>Premier sujet <Text style={styles.facultatif}>(facultatif)</Text></Text>
          <Verre rayon={20} style={styles.champ}>
            <TextInput
              value={question}
              onChangeText={setQuestion}
              placeholder="Ex : Ta plus belle photo de la semaine"
              placeholderTextColor="#9A94B8"
              style={styles.input}
              maxLength={80}
              returnKeyType="done"
            />
          </Verre>
          <Text style={styles.aide}>Tout le monde y répond avec une capsule. Révélation dans 7 jours.</Text>

          {/* Créer */}
          <Pressable
            onPress={creer}
            disabled={!pret || enCours}
            style={({ pressed }) => [styles.bouton, (!pret || enCours) && { opacity: 0.45 }, pressed && { transform: [{ scale: 0.97 }] }]}
          >
            {enCours ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="people" size={22} color="#fff" />
                <Text style={styles.texteBouton}>Créer le groupe</Text>
              </>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <ChoixAmis
        visible={choixOuvert}
        plusieurs
        selection={membres}
        onValider={(ids) => { setMembres(ids); setChoixOuvert(false); }}
        onFermer={() => setChoixOuvert(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEEAFB' },
  contenu: { paddingTop: 70, paddingHorizontal: 20, paddingBottom: 60 },
  entete: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 },
  titre: { fontSize: 22, fontWeight: 'bold', color: '#1E1B4B' },
  photo: { width: '100%', height: 170 },
  photoVide: { justifyContent: 'center', alignItems: 'center', gap: 8 },
  textePhoto: { fontSize: 15, fontWeight: '600', color: '#5B5675' },
  label: { fontSize: 16, fontWeight: 'bold', color: '#1E1B4B', marginTop: 22, marginBottom: 8 },
  facultatif: { fontWeight: 'normal', color: '#8A84A8' },
  champ: { paddingHorizontal: 16, minHeight: 56, justifyContent: 'center' },
  input: { fontSize: 16, color: '#1E1B4B', paddingVertical: 14 },
  ligneMembres: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  placeholder: { fontSize: 16, color: '#9A94B8' },
  avatars: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatar: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: '#fff', backgroundColor: '#D3CAF7' },
  nbMembres: { marginLeft: 10, fontSize: 15, fontWeight: '600', color: '#1E1B4B' },
  aide: { marginTop: 8, fontSize: 13, color: '#6B6690' },
  bouton: {
    marginTop: 34, height: 60, borderRadius: 30, backgroundColor: '#7D4CF0',
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10,
  },
  texteBouton: { fontSize: 17, fontWeight: '700', color: '#fff' },
});
