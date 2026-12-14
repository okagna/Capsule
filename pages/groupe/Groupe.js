import { useState } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView, Image, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Verre from '../../composants/Verre';
import ImageFond from '../../composants/ImageFond';
import { tempsRestant, formaterDate } from '../../utils/dates';

export default function Groupe({ groupe, onRetour }) {
  const [onglet, setOnglet] = useState('sujet'); // 'sujet' ou 'historique'
  const [jaiDepose, setJaiDepose] = useState(false);

  const total = groupe.membres.length;
  const deposees = groupe.sujet.deposees + (jaiDepose ? 1 : 0);

  const deposer = () => {
    if (jaiDepose) {
      Alert.alert('Déjà déposée', 'Ta capsule attend la révélation avec celles du groupe.');
      return;
    }
    Alert.alert(
      'Déposer ta capsule ?',
      `Elle répondra à « ${groupe.sujet.question} » et se révélera en même temps que celles du groupe.`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Déposer', onPress: () => setJaiDepose(true) },
      ]
    );
  };

  const options = () => {
    Alert.alert(groupe.nom, '', [
      { text: 'Inviter quelqu’un', onPress: () => Alert.alert('Bientôt', 'Cette fonction arrive bientôt.') },
      { text: 'Quitter le groupe', style: 'destructive', onPress: () => Alert.alert('Bientôt', 'Cette fonction arrive bientôt.') },
      { text: 'Annuler', style: 'cancel' },
    ]);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.contenu} showsVerticalScrollIndicator={false}>
        {/* En-tête : retour et options */}
        <View style={styles.entete}>
          <Pressable onPress={onRetour} hitSlop={10}>
            <Ionicons name="chevron-back" size={30} color="#1E1B4B" />
          </Pressable>
          <Pressable onPress={options} hitSlop={10}>
            <Ionicons name="ellipsis-horizontal" size={28} color="#1E1B4B" />
          </Pressable>
        </View>

        {/* Bannière + icône du groupe */}
        <ImageFond uri={groupe.image} style={styles.banniere} rayon={30} />
        <Verre rayon={44} style={styles.iconeGroupe}>
          <Ionicons name="people" size={40} color="#7D4CF0" />
        </Verre>

        <Text style={styles.nom}>{groupe.nom}</Text>
        <Text style={styles.membres}>{total} membres</Text>

        {/* Onglets */}
        <Verre rayon={999} style={styles.onglets}>
          {[
            { id: 'sujet', label: 'Sujet en cours' },
            { id: 'historique', label: 'Historique' },
          ].map((o) => {
            const actif = onglet === o.id;
            return (
              <Pressable
                key={o.id}
                onPress={() => setOnglet(o.id)}
                style={[styles.onglet, actif && styles.ongletActif]}
              >
                <Text style={[styles.texteOnglet, actif && styles.texteOngletActif]}>{o.label}</Text>
              </Pressable>
            );
          })}
        </Verre>

        {onglet === 'sujet' ? (
          <>
            {/* Le sujet en cours */}
            <Verre rayon={28} style={styles.carte}>
              <Pressable
                onPress={() => Alert.alert('Capsules déposées', `${deposees} membres sur ${total} ont répondu.`)}
                style={styles.ligne}
              >
                <Ionicons name="sparkles" size={28} color="#7D4CF0" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.question}>{groupe.sujet.question}</Text>
                  <Text style={styles.detail}>{deposees}/{total} capsules déposées</Text>
                </View>
                <Ionicons name="chevron-forward" size={22} color="#3B3858" />
              </Pressable>

              <View style={styles.separateur} />

              <View style={styles.ligne}>
                <Ionicons name="calendar-outline" size={24} color="#3B3858" />
                <Text style={styles.revelation}>
                  Révélation {tempsRestant(groupe.sujet.revelation).toLowerCase()}
                </Text>
              </View>
            </Verre>

            {/* Zone pour déposer sa capsule */}
            <Verre rayon={36} style={styles.zoneDepot}>
              <Pressable onPress={deposer} style={({ pressed }) => pressed && { transform: [{ scale: 0.94 }] }}>
                <Image source={require('../../assets/bouton-capsule.png')} style={styles.capsule} />
              </Pressable>
              <Text style={styles.texteDepot}>
                {jaiDepose ? 'Ta capsule est déposée ✓' : 'Touche pour déposer ta capsule'}
              </Text>
            </Verre>
          </>
        ) : (
          // Les anciens sujets du groupe
          <View style={{ gap: 12 }}>
            {groupe.historique.map((h) => (
              <Pressable key={h.id} onPress={() => Alert.alert(h.question, 'La galerie des réponses arrive bientôt.')}>
                <Verre rayon={24} style={[styles.carte, styles.ligne]}>
                  <Ionicons name="lock-open-outline" size={24} color="#7D4CF0" />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.question}>{h.question}</Text>
                    <Text style={styles.detail}>
                      Révélé le {formaterDate(h.revelation)} · {h.deposees}/{total} capsules
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={22} color="#3B3858" />
                </Verre>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEEAFB',
  },
  contenu: {
    paddingTop: 60,
    paddingHorizontal: 22,
    paddingBottom: 60,
    gap: 16,
  },
  entete: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  banniere: {
    height: 170,
  },
  iconeGroupe: {
    alignSelf: 'center',
    width: 88,
    height: 88,
    marginTop: -58,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nom: {
    marginTop: -4,
    textAlign: 'center',
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1E1B4B',
  },
  membres: {
    marginTop: -10,
    textAlign: 'center',
    fontSize: 16,
    color: '#5B5675',
  },
  onglets: {
    flexDirection: 'row',
    padding: 5,
  },
  onglet: {
    flex: 1,
    height: 46,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ongletActif: {
    backgroundColor: '#7D61F4',
    boxShadow: '0 6px 16px rgba(125, 97, 244, 0.4)',
  },
  texteOnglet: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E1B4B',
  },
  texteOngletActif: {
    color: '#fff',
  },
  carte: {
    paddingHorizontal: 18,
    paddingVertical: 6,
  },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
  },
  separateur: {
    height: 1,
    backgroundColor: 'rgba(125, 97, 244, 0.15)',
  },
  question: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1E1B4B',
  },
  detail: {
    marginTop: 3,
    fontSize: 14,
    color: '#4A4570',
  },
  revelation: {
    fontSize: 16,
    fontWeight: '500',
    color: '#3B3858',
  },
  zoneDepot: {
    marginTop: 6,
    paddingVertical: 26,
    alignItems: 'center',
    gap: 12,
  },
  capsule: {
    width: 50,
    height: 96,
  },
  texteDepot: {
    fontSize: 14,
    color: '#5B5675',
  },
});
