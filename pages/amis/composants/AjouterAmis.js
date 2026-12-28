import { useState } from 'react';
import { StyleSheet, Text, View, Pressable, TextInput, Image, Alert, Share, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDonnees } from '../../../utils/donnees';

export default function AjouterAmis({ onRetour, onScanner, onMonQRCode }) {
  const {
    moi, amis, demandesRecues, demandesEnvoyees,
    accepterDemande, refuserDemande, envoyerDemande, rechercher,
  } = useDonnees();

  const [recherche, setRecherche] = useState('');
  const [resultats, setResultats] = useState(null); // null = pas encore cherché
  const [enCours, setEnCours] = useState(false);

  // Petite aide : lance une action et affiche l'erreur si ça rate
  const essayer = async (action) => {
    try {
      await action();
    } catch (e) {
      Alert.alert('Oups', e.message);
    }
  };

  const accepter = (demande) =>
    essayer(async () => {
      await accepterDemande(demande.amitieId);
      Alert.alert('Ami ajouté', `@${demande.nom} fait maintenant partie de tes amis.`);
    });

  const refuser = (demande) => essayer(() => refuserDemande(demande.amitieId));

  const partagerLien = async () => {
    await Share.share({
      message: `Rejoins-moi sur Capsule ⏳ Mon pseudo : @${moi.pseudo}`,
    });
  };

  const lancerRecherche = async () => {
    const texte = recherche.trim();
    if (texte.length < 2) return;
    setEnCours(true);
    try {
      setResultats(await rechercher(texte));
    } catch (e) {
      Alert.alert('Recherche impossible', e.message);
    }
    setEnCours(false);
  };

  // Où en est-on avec cette personne ?
  const etatDe = (id) => {
    if (amis.some((a) => a.id === id)) return 'ami';
    if (demandesEnvoyees.includes(id)) return 'envoyee';
    if (demandesRecues.some((d) => d.id === id)) return 'recue';
    return 'aucun';
  };

  const ajouter = (personne) =>
    essayer(async () => {
      await envoyerDemande(personne.id);
      Alert.alert('Demande envoyée', `@${personne.nom} doit maintenant accepter.`);
    });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled">
      <Pressable onPress={onRetour} style={styles.retour} hitSlop={10}>
        <Ionicons name="chevron-back" size={26} color="#1E1B4B" />
      </Pressable>

      <Text style={styles.titre}>Ajouter des amis</Text>
      <Text style={styles.sousTitre}>Rejoins tes proches sur Capsule</Text>

      {/* Recherche par pseudo */}
      <View style={styles.recherche}>
        <Ionicons name="search-outline" size={20} color="#5B5675" />
        <TextInput
          style={styles.champ}
          value={recherche}
          onChangeText={setRecherche}
          onSubmitEditing={lancerRecherche}
          placeholder="Rechercher un pseudo"
          placeholderTextColor="#8A85A3"
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
        />
        {enCours && <ActivityIndicator color="#7D61F4" />}
      </View>

      {/* Résultats de la recherche */}
      {resultats !== null && (
        <View style={styles.listeDemandes}>
          {resultats.length === 0 ? (
            <Text style={styles.aucune}>Aucun résultat pour « {recherche.trim()} ».</Text>
          ) : (
            resultats.map((p) => {
              const etat = etatDe(p.id);
              return (
                <View key={p.id} style={styles.demande}>
                  <Image source={p.photo ? { uri: p.photo } : undefined} style={styles.photo} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.nom}>@{p.nom}</Text>
                    <Text style={styles.texteDemande}>
                      {etat === 'ami' ? 'Déjà ami' : etat === 'envoyee' ? 'Demande envoyée' : etat === 'recue' ? 'T’a envoyé une demande' : ''}
                    </Text>
                  </View>
                  {etat === 'aucun' && (
                    <Pressable onPress={() => ajouter(p)} style={styles.boutonAccepter} hitSlop={6}>
                      <Ionicons name="person-add" size={20} color="#fff" />
                    </Pressable>
                  )}
                </View>
              );
            })
          )}
        </View>
      )}

      {/* Actions */}
      <View style={styles.bloc}>
        <Pressable onPress={onScanner} style={({ pressed }) => [styles.action, pressed && styles.appui]}>
          <Ionicons name="qr-code-outline" size={24} color="#7D61F4" />
          <Text style={styles.texteAction}>Scanner un QR code</Text>
          <Ionicons name="chevron-forward" size={20} color="#5B5675" />
        </Pressable>

        <View style={styles.separateur} />

        <Pressable onPress={onMonQRCode} style={({ pressed }) => [styles.action, pressed && styles.appui]}>
          <Ionicons name="qr-code" size={24} color="#7D61F4" />
          <Text style={styles.texteAction}>Mon QR code</Text>
          <Ionicons name="chevron-forward" size={20} color="#5B5675" />
        </Pressable>

        <View style={styles.separateur} />

        <Pressable onPress={partagerLien} style={({ pressed }) => [styles.action, pressed && styles.appui]}>
          <Ionicons name="link-outline" size={24} color="#7D61F4" />
          <Text style={styles.texteAction}>Partager mon pseudo</Text>
          <Ionicons name="chevron-forward" size={20} color="#5B5675" />
        </Pressable>
      </View>

      {/* Demandes reçues */}
      <Text style={styles.titreSection}>Demandes ({demandesRecues.length})</Text>

      {demandesRecues.length === 0 ? (
        <Text style={styles.aucune}>Aucune demande pour l'instant.</Text>
      ) : (
        <View style={styles.listeDemandes}>
          {demandesRecues.map((d) => (
            <View key={d.amitieId} style={styles.demande}>
              <Image source={d.photo ? { uri: d.photo } : undefined} style={styles.photo} />

              <View style={{ flex: 1 }}>
                <Text style={styles.nom}>@{d.nom}</Text>
                <Text style={styles.texteDemande}>souhaite t'ajouter</Text>
              </View>

              <Pressable onPress={() => refuser(d)} style={styles.boutonRefuser} hitSlop={6}>
                <Ionicons name="close" size={22} color="#5B5675" />
              </Pressable>

              <Pressable onPress={() => accepter(d)} style={styles.boutonAccepter} hitSlop={6}>
                <Ionicons name="checkmark" size={22} color="#fff" />
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEEAFB',
  },
  contenu: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 160,
  },
  retour: {
    width: 44,
    height: 44,
    justifyContent: 'center',
  },
  titre: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#1E1B4B',
    marginTop: 8,
  },
  sousTitre: {
    fontSize: 16,
    color: '#5B5675',
    marginTop: 6,
    marginBottom: 24,
  },
  recherche: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 56,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  champ: {
    flex: 1,
    height: '100%', // le champ prend toute la hauteur de la barre
    paddingVertical: 0, // Android ajoute une marge invisible qui coupait le texte
    includeFontPadding: false,
    textAlignVertical: 'center',
    fontSize: 16,
    color: '#1E1B4B',
  },
  bloc: {
    marginTop: 20,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.7)',
    overflow: 'hidden',
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 18,
    height: 64,
  },
  texteAction: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#1E1B4B',
  },
  separateur: {
    height: 1,
    marginHorizontal: 18,
    backgroundColor: 'rgba(167, 150, 240, 0.25)',
  },
  appui: {
    opacity: 0.6,
  },
  titreSection: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E1B4B',
    marginTop: 30,
    marginBottom: 12,
  },
  aucune: {
    fontSize: 15,
    color: '#5B5675',
  },
  listeDemandes: {
    gap: 10,
  },
  demande: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  photo: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#D3CAF7',
  },
  nom: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E1B4B',
  },
  texteDemande: {
    fontSize: 13,
    color: '#5B5675',
    marginTop: 2,
  },
  boutonRefuser: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  boutonAccepter: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#7D61F4',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
