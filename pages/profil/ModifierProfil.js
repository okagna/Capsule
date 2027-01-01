import { useState } from 'react';
import {
  StyleSheet, Text, View, Pressable, TextInput, Image, Alert, ActivityIndicator,
  KeyboardAvoidingView, ScrollView, Platform, Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import Verre from '../../composants/Verre';
import { supabase } from '../../utils/supabase';

// Modifier sa photo, son prénom et nom, son pseudo et sa bio.
// La photo va dans le bucket public "avatars", dans le dossier de l'utilisateur.
export default function ModifierProfil({ moi, onEnregistre, onRetour }) {
  const [pseudo, setPseudo] = useState(moi.pseudo === '…' ? '' : moi.pseudo);
  const [prenom, setPrenom] = useState(moi.prenom || '');
  const [nomFamille, setNomFamille] = useState(moi.nom || '');
  const [bio, setBio] = useState(moi.bio || '');
  const [nouvellePhoto, setNouvellePhoto] = useState(null); // photo choisie mais pas encore envoyée
  const [photoRetiree, setPhotoRetiree] = useState(false);
  const [enCours, setEnCours] = useState(false);

  // La photo à afficher : la nouvelle, sinon l'actuelle (sauf si on l'a retirée)
  const photoAffichee = nouvellePhoto ? nouvellePhoto.uri : photoRetiree ? null : moi.photo;

  const choisirPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Accès refusé', "Autorise l'accès à tes photos dans les réglages du téléphone.");
      return;
    }
    const resultat = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1], // photo carrée, recadrée par l'utilisateur
      quality: 0.6,
    });
    if (!resultat.canceled) {
      setNouvellePhoto(resultat.assets[0]);
      setPhotoRetiree(false);
    }
  };

  const optionsPhoto = () => {
    if (!photoAffichee) {
      choisirPhoto();
      return;
    }
    Alert.alert('Photo de profil', '', [
      { text: 'Choisir une autre photo', onPress: choisirPhoto },
      {
        text: 'Retirer la photo',
        style: 'destructive',
        onPress: () => {
          setNouvellePhoto(null);
          setPhotoRetiree(true);
        },
      },
      { text: 'Annuler', style: 'cancel' },
    ]);
  };

  // Envoie la photo dans avatars/<id>/... et renvoie son adresse publique
  const envoyerPhoto = async (asset) => {
    const extension = (asset.uri.split('.').pop() || 'jpg').toLowerCase().split('?')[0];
    const chemin = `${moi.id}/avatar-${Date.now()}.${extension}`;
    const contenu = await fetch(asset.uri).then((r) => r.arrayBuffer());
    const { error } = await supabase.storage.from('avatars').upload(chemin, contenu, {
      contentType: asset.mimeType || 'image/jpeg',
    });
    if (error) throw new Error('Envoi de la photo impossible : ' + error.message);
    return supabase.storage.from('avatars').getPublicUrl(chemin).data.publicUrl;
  };

  const enregistrer = async () => {
    Keyboard.dismiss();
    const nom = pseudo.trim();
    if (!/^[a-zA-Z0-9_.]{3,20}$/.test(nom)) {
      Alert.alert('Pseudo invalide', 'De 3 à 20 caractères : lettres, chiffres, _ ou . (sans espace).');
      return;
    }

    setEnCours(true);
    try {
      let photo = moi.photo;
      if (nouvellePhoto) photo = await envoyerPhoto(nouvellePhoto);
      else if (photoRetiree) photo = null;

      const { data, error } = await supabase
        .from('profils')
        .update({
          pseudo: nom,
          photo,
          prenom: prenom.trim() || null,
          nom: nomFamille.trim() || null,
          bio: bio.trim() || null,
        })
        .eq('id', moi.id)
        .select('pseudo, photo, prenom, nom, bio, visible_recherche')
        .single();

      if (error) {
        // 23505 = valeur déjà prise (le pseudo est "unique" dans la base)
        throw new Error(error.code === '23505' ? 'Ce pseudo est déjà pris.' : error.message);
      }
      onEnregistre(data); // App met à jour le profil partout
      onRetour();
    } catch (e) {
      Alert.alert('Enregistrement impossible', e.message);
      setEnCours(false);
    }
  };

  const rienAChanger =
    pseudo.trim() === moi.pseudo &&
    prenom.trim() === (moi.prenom || '') &&
    nomFamille.trim() === (moi.nom || '') &&
    bio.trim() === (moi.bio || '') &&
    !nouvellePhoto &&
    !photoRetiree;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled">
        {/* En-tête */}
        <View style={styles.entete}>
          <Pressable onPress={onRetour} hitSlop={10}>
            <Ionicons name="chevron-back" size={30} color="#1E1B4B" />
          </Pressable>
          <Text style={styles.titre}>Modifier le profil</Text>
          <View style={{ width: 30 }} />
        </View>

        {/* Photo */}
        <Pressable onPress={optionsPhoto} style={styles.zonePhoto}>
          <Verre rayon={60} style={styles.cadrePhoto}>
            {photoAffichee ? (
              <Image source={{ uri: photoAffichee }} style={styles.photo} />
            ) : (
              <Ionicons name="person" size={56} color="#7D4CF0" />
            )}
          </Verre>
          <View style={styles.badge}>
            <Ionicons name="camera" size={18} color="#fff" />
          </View>
        </Pressable>
        <Pressable onPress={optionsPhoto} hitSlop={8}>
          <Text style={styles.lienPhoto}>{photoAffichee ? 'Changer la photo' : 'Ajouter une photo'}</Text>
        </Pressable>

        {/* Pseudo */}
        <Text style={styles.label}>Pseudo</Text>
        <View style={styles.champ}>
          <Text style={styles.arobase}>@</Text>
          <TextInput
            style={styles.input}
            value={pseudo}
            onChangeText={setPseudo}
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={20}
            placeholder="ton_pseudo"
            placeholderTextColor="#9A94B8"
            returnKeyType="done"
            onSubmitEditing={enregistrer}
          />
        </View>
        <Text style={styles.aide}>3 à 20 caractères : lettres, chiffres, _ ou .</Text>

        {/* Prénom et nom (facultatifs) */}
        <Text style={styles.label}>Prénom</Text>
        <View style={styles.champ}>
          <TextInput
            style={styles.input}
            value={prenom}
            onChangeText={setPrenom}
            maxLength={40}
            placeholder="Facultatif"
            placeholderTextColor="#9A94B8"
            autoComplete="given-name"
            textContentType="givenName"
            accessibilityLabel="Prénom"
          />
        </View>
        <Text style={styles.label}>Nom</Text>
        <View style={styles.champ}>
          <TextInput
            style={styles.input}
            value={nomFamille}
            onChangeText={setNomFamille}
            maxLength={40}
            placeholder="Facultatif"
            placeholderTextColor="#9A94B8"
            autoComplete="family-name"
            textContentType="familyName"
            accessibilityLabel="Nom"
          />
        </View>

        {/* Bio */}
        <Text style={styles.label}>Biographie</Text>
        <View style={[styles.champ, styles.champBio]}>
          <TextInput
            style={[styles.input, styles.inputBio]}
            value={bio}
            onChangeText={setBio}
            maxLength={160}
            multiline
            textAlignVertical="top"
            placeholder="Quelques mots sur toi"
            placeholderTextColor="#9A94B8"
            accessibilityLabel="Biographie"
          />
        </View>
        <Text style={styles.aide}>{bio.length} / 160</Text>

        {/* Enregistrer */}
        <Pressable
          onPress={enregistrer}
          disabled={enCours || rienAChanger}
          style={({ pressed }) => [
            styles.bouton,
            (enCours || rienAChanger) && { opacity: 0.45 },
            pressed && { transform: [{ scale: 0.97 }] },
          ]}
        >
          {enCours ? <ActivityIndicator color="#fff" /> : <Text style={styles.texteBouton}>Enregistrer</Text>}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  champBio: { height: 110, alignItems: 'flex-start', paddingTop: 12 },
  inputBio: { height: 90 },
  container: { flex: 1, backgroundColor: '#EEEAFB' },
  contenu: { paddingTop: 70, paddingHorizontal: 20, paddingBottom: 60 },
  entete: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titre: { fontSize: 20, fontWeight: 'bold', color: '#1E1B4B' },
  zonePhoto: { alignSelf: 'center', marginTop: 30 },
  cadrePhoto: { width: 120, height: 120, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  photo: { width: 120, height: 120, borderRadius: 60 },
  badge: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#7D4CF0',
    borderWidth: 3,
    borderColor: '#EEEAFB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lienPhoto: { marginTop: 12, textAlign: 'center', fontSize: 15, fontWeight: '600', color: '#5B3FD9' },
  label: { marginTop: 32, marginBottom: 8, marginLeft: 4, fontSize: 15, fontWeight: '600', color: '#1E1B4B' },
  champ: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#fff',
  },
  arobase: { fontSize: 17, color: '#6B6690', marginRight: 2 },
  input: { flex: 1, fontSize: 17, color: '#1E1B4B' },
  aide: { marginTop: 8, marginLeft: 4, fontSize: 13, color: '#6B6690' },
  bouton: {
    marginTop: 34,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#7D4CF0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  texteBouton: { fontSize: 17, fontWeight: '700', color: '#fff' },
});
