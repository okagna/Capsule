import { useState } from 'react';
import {
  StyleSheet, Text, View, TextInput, Pressable, Image, Alert, ActivityIndicator,
  KeyboardAvoidingView, ScrollView, Platform,
} from 'react-native';
import { supabase } from '../../utils/supabase';

// Écran de connexion / création de compte.
// Quand ça marche, on ne fait rien ici : App.js entend le changement de session
// (onAuthStateChange) et affiche l'appli tout seul.
export default function Connexion() {
  const [mode, setMode] = useState('connexion'); // 'connexion' ou 'inscription'
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [pseudo, setPseudo] = useState('');
  const [chargement, setChargement] = useState(false);

  const inscription = mode === 'inscription';

  // Traduit les messages d'erreur de Supabase les plus courants
  const messageErreur = (erreur) => {
    const m = erreur.message || '';
    if (m.includes('Invalid login credentials')) return 'Email ou mot de passe incorrect.';
    if (m.includes('User already registered')) return 'Un compte existe déjà avec cet email.';
    if (m.includes('Email not confirmed')) return 'Confirme ton email avant de te connecter.';
    if (m.includes('Password should be')) return 'Le mot de passe doit faire au moins 6 caractères.';
    if (m.includes('Database error saving new user')) return 'Ce pseudo est déjà pris.';
    if (m.includes('valid email') || m.includes('invalid')) return 'Cet email n’est pas valide.';
    return m || 'Une erreur est survenue.';
  };

  const valider = async () => {
    const mail = email.trim().toLowerCase();
    const nom = pseudo.trim();

    // Vérifications avant d'appeler le serveur
    if (!mail || !motDePasse) {
      Alert.alert('Il manque quelque chose', 'Remplis ton email et ton mot de passe.');
      return;
    }
    if (inscription && !/^[a-zA-Z0-9_.]{3,20}$/.test(nom)) {
      Alert.alert('Pseudo invalide', 'De 3 à 20 caractères : lettres, chiffres, _ ou . (sans espace).');
      return;
    }
    if (inscription && motDePasse.length < 6) {
      Alert.alert('Mot de passe trop court', 'Il faut au moins 6 caractères.');
      return;
    }

    setChargement(true);

    if (inscription) {
      // Le pseudo part dans les "metadata" : la base crée le profil toute seule
      const { data, error } = await supabase.auth.signUp({
        email: mail,
        password: motDePasse,
        options: { data: { pseudo: nom } },
      });
      setChargement(false);
      if (error) {
        Alert.alert('Inscription impossible', messageErreur(error));
        return;
      }
      // Si la confirmation par email est activée dans Supabase, il n'y a pas encore de session
      if (!data.session) {
        Alert.alert('Vérifie tes mails', 'Clique sur le lien reçu pour activer ton compte, puis connecte-toi.');
        setMode('connexion');
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: mail, password: motDePasse });
      setChargement(false);
      if (error) Alert.alert('Connexion impossible', messageErreur(error));
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contenu}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.haut}>
          <Image source={require('../../assets/logo-capsule.png')} style={styles.logo} />
          <Text style={styles.titre}>{inscription ? 'Crée ton compte' : 'Bon retour !'}</Text>
          <Text style={styles.sousTitre}>
            {inscription ? 'Tes souvenirs t’attendent.' : 'Connecte-toi pour retrouver tes capsules.'}
          </Text>
        </View>

        <View style={styles.carte}>
          {inscription && (
            <TextInput
              style={styles.champ}
              placeholder="Pseudo"
              placeholderTextColor="#8E89A8"
              value={pseudo}
              onChangeText={setPseudo}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={20}
            />
          )}
          <TextInput
            style={styles.champ}
            placeholder="Email"
            placeholderTextColor="#8E89A8"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
            autoComplete="email"
          />
          <TextInput
            style={styles.champ}
            placeholder="Mot de passe"
            placeholderTextColor="#8E89A8"
            value={motDePasse}
            onChangeText={setMotDePasse}
            secureTextEntry
            textContentType={inscription ? 'newPassword' : 'password'}
            autoComplete={inscription ? 'new-password' : 'current-password'}
            onSubmitEditing={valider}
          />
        </View>

        <Pressable
          onPress={valider}
          disabled={chargement}
          style={({ pressed }) => [styles.bouton, (pressed || chargement) && styles.appui]}
        >
          {chargement ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.texteBouton}>{inscription ? 'Créer mon compte' : 'Se connecter'}</Text>
          )}
        </Pressable>

        <Pressable onPress={() => setMode(inscription ? 'connexion' : 'inscription')} hitSlop={10}>
          <Text style={styles.bascule}>
            {inscription ? 'Déjà un compte ? ' : 'Pas encore de compte ? '}
            <Text style={styles.lien}>{inscription ? 'Se connecter' : 'Créer un compte'}</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEEAFB',
  },
  contenu: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 60,
    gap: 24,
  },
  haut: {
    alignItems: 'center',
    gap: 8,
  },
  logo: {
    width: 110,
    height: 110,
    marginBottom: 8,
  },
  titre: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#1E1B4B',
  },
  sousTitre: {
    fontSize: 16,
    color: '#5B5675',
    textAlign: 'center',
  },
  carte: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 8,
    gap: 4,
  },
  champ: {
    height: 54,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: '#F7F5FE',
    fontSize: 16,
    color: '#1E1B4B',
  },
  bouton: {
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6E4FE8',
    justifyContent: 'center',
    alignItems: 'center',
    boxShadow: '0 8px 22px rgba(110, 79, 232, 0.4)',
  },
  appui: {
    opacity: 0.7,
  },
  texteBouton: {
    fontSize: 17,
    fontWeight: '600',
    color: '#fff',
  },
  bascule: {
    textAlign: 'center',
    fontSize: 15,
    color: '#5B5675',
  },
  lien: {
    fontWeight: '600',
    color: '#5B3FD9',
  },
});
