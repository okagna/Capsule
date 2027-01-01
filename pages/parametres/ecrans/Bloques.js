import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, Image, Pressable, Alert, TextInput, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Ecran from '../composants/Ecran';
import Section from '../composants/Section';
import { listeBloques, bloquer, debloquer } from '../../../utils/compte';
import { useDonnees } from '../../../utils/donnees';

export default function Bloques({ moi, retour }) {
  const { rechercher, recharger } = useDonnees();
  const [bloques, setBloques] = useState(null);
  const [recherche, setRecherche] = useState('');
  const [resultats, setResultats] = useState([]);

  const charger = () => listeBloques(moi.id).then(setBloques).catch((e) => Alert.alert('Erreur', e.message));
  useEffect(() => {
    charger();
  }, []);

  // Recherche d'un pseudo à bloquer (dès 2 lettres)
  useEffect(() => {
    const texte = recherche.trim();
    if (texte.length < 2) {
      setResultats([]);
      return;
    }
    const minuteur = setTimeout(() => {
      rechercher(texte).then(setResultats).catch(() => setResultats([]));
    }, 300);
    return () => clearTimeout(minuteur);
  }, [recherche]);

  const confirmerBlocage = (p) => {
    Alert.alert(
      `Bloquer @${p.nom} ?`,
      'Vous ne serez plus amis, il ne pourra plus t’envoyer de demande et tu ne verras plus ses capsules.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Bloquer',
          style: 'destructive',
          onPress: async () => {
            try {
              await bloquer(moi.id, p.id);
              setRecherche('');
              await charger();
              await recharger();
            } catch (e) {
              Alert.alert('Impossible', e.message);
            }
          },
        },
      ]
    );
  };

  const confirmerDeblocage = (p) => {
    Alert.alert(`Débloquer @${p.nom} ?`, 'Il pourra de nouveau t’envoyer une demande d’ami.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Débloquer',
        onPress: async () => {
          try {
            await debloquer(moi.id, p.id);
            await charger();
          } catch (e) {
            Alert.alert('Impossible', e.message);
          }
        },
      },
    ]);
  };

  const idsBloques = (bloques || []).map((b) => b.id);

  const ligne = (p, i, bouton) => (
    <View key={p.id} style={[styles.ligne, i > 0 && styles.bordure]}>
      <Image source={p.photo ? { uri: p.photo } : undefined} style={styles.photo} />
      <Text style={styles.nom} numberOfLines={1}>@{p.nom}</Text>
      {bouton}
    </View>
  );

  return (
    <Ecran titre="Utilisateurs bloqués" onRetour={retour}>
      <View style={styles.recherche}>
        <Ionicons name="search" size={18} color="#5B5675" />
        <TextInput
          value={recherche}
          onChangeText={setRecherche}
          placeholder="Bloquer quelqu’un (pseudo)"
          placeholderTextColor="#8E88AE"
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.champ}
          accessibilityLabel="Chercher un pseudo à bloquer"
        />
      </View>

      {resultats.length > 0 && (
        <Section titre="Résultats">
          {resultats
            .filter((p) => !idsBloques.includes(p.id))
            .map((p, i) =>
              ligne(p, i,
                <Pressable onPress={() => confirmerBlocage(p)} style={styles.boutonRouge}>
                  <Text style={styles.texteRouge}>Bloquer</Text>
                </Pressable>
              )
            )}
        </Section>
      )}

      <Section titre={`Bloqués · ${bloques ? bloques.length : '…'}`}>
        {bloques === null ? (
          <ActivityIndicator style={{ padding: 20 }} color="#6E4FE8" />
        ) : bloques.length === 0 ? (
          <Text style={styles.vide}>Tu n’as bloqué personne.</Text>
        ) : (
          bloques.map((p, i) =>
            ligne(p, i,
              <Pressable onPress={() => confirmerDeblocage(p)} style={styles.bouton}>
                <Text style={styles.texteBouton}>Débloquer</Text>
              </Pressable>
            )
          )
        )}
      </Section>
    </Ecran>
  );
}

const styles = StyleSheet.create({
  recherche: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 50,
    paddingHorizontal: 14,
    borderRadius: 25,
    backgroundColor: '#fff',
  },
  champ: { flex: 1, fontSize: 16, color: '#1E1B4B' },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10 },
  bordure: { borderTopWidth: 1, borderTopColor: '#EEEAFB' },
  photo: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#D3CAF7' },
  nom: { flex: 1, fontSize: 16, fontWeight: '600', color: '#1E1B4B' },
  bouton: { height: 36, paddingHorizontal: 14, borderRadius: 18, backgroundColor: '#EEEAFB', justifyContent: 'center' },
  texteBouton: { fontSize: 14, fontWeight: '600', color: '#3A2E7A' },
  boutonRouge: { height: 36, paddingHorizontal: 14, borderRadius: 18, backgroundColor: '#FBE9EC', justifyContent: 'center' },
  texteRouge: { fontSize: 14, fontWeight: '600', color: '#B42840' },
  vide: { padding: 16, fontSize: 14, color: '#5B5675' },
});
