import { useState } from 'react';
import { StyleSheet, Text, View, Pressable, Image, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Verre from '../../composants/Verre';
import { useDonnees } from '../../utils/donnees';
import { tempsRestant, formaterDate, formaterHeure } from '../../utils/dates';

// La question de la semaine, partagée avec tous tes amis
export default function QuestionPartagee({ sujet, onRetour }) {
  const [jaiRepondu, setJaiRepondu] = useState(false);
  const { amis: AMIS } = useDonnees();

  const total = AMIS.length + 1; // tes amis + toi
  const reponses = sujet.ontRepondu.length + (jaiRepondu ? 1 : 0);
  const amisQuiOntRepondu = AMIS.filter((a) => sujet.ontRepondu.includes(a.id));

  const repondre = () => {
    if (jaiRepondu) {
      Alert.alert('Déjà répondu', 'Ta réponse attend la révélation avec celles de tes amis.');
      return;
    }
    Alert.alert(
      'Déposer ta réponse ?',
      'Elle restera scellée jusqu’à la révélation. Tu verras alors les réponses de tous tes amis.',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Déposer', onPress: () => setJaiRepondu(true) },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.contenu} showsVerticalScrollIndicator={false}>
        <Pressable onPress={onRetour} hitSlop={10} style={{ alignSelf: 'flex-start' }}>
          <Ionicons name="chevron-back" size={30} color="#1E1B4B" />
        </Pressable>

        {/* La question */}
        <Verre rayon={44} style={styles.icone}>
          <Ionicons name="sparkles" size={40} color="#7D4CF0" />
        </Verre>
        <Text style={styles.surTitre}>Question du moment</Text>
        <Text style={styles.question}>{sujet.question}</Text>

        {/* Qui a répondu + quand ça se révèle */}
        <Verre rayon={28} style={styles.carte}>
          <View style={styles.ligne}>
            <View style={styles.avatars}>
              {amisQuiOntRepondu.map((a, i) => (
                <Image key={a.id} source={{ uri: a.photo }} style={[styles.avatar, i > 0 && { marginLeft: -12 }]} />
              ))}
            </View>
            <Text style={styles.texteLigne}>
              {reponses}/{total} ont répondu
            </Text>
          </View>

          <View style={styles.separateur} />

          <View style={styles.ligne}>
            <Ionicons name="calendar-outline" size={24} color="#3B3858" />
            <View>
              <Text style={styles.texteLigne}>Révélation {tempsRestant(sujet.revelation).toLowerCase()}</Text>
              <Text style={styles.detail}>
                {formaterDate(sujet.revelation)} à {formaterHeure(sujet.revelation)}
              </Text>
            </View>
          </View>
        </Verre>

        {/* Déposer sa réponse */}
        <Verre rayon={36} style={styles.zoneDepot}>
          <Pressable onPress={repondre} style={({ pressed }) => pressed && { transform: [{ scale: 0.94 }] }}>
            <Image source={require('../../assets/bouton-capsule.png')} style={styles.capsule} />
          </Pressable>
          <Text style={styles.texteDepot}>
            {jaiRepondu ? 'Ta réponse est scellée ✓' : 'Touche pour déposer ta réponse'}
          </Text>
        </Verre>

        <Text style={styles.explication}>
          Toutes les réponses restent scellées jusqu’à dimanche soir, puis se révèlent en même temps.
          Une nouvelle question arrive chaque semaine.
        </Text>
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
  icone: {
    alignSelf: 'center',
    width: 88,
    height: 88,
    marginTop: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  surTitre: {
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
    color: '#7D4CF0',
  },
  question: {
    marginTop: -8,
    textAlign: 'center',
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E1B4B',
  },
  carte: {
    paddingHorizontal: 18,
    paddingVertical: 6,
    marginTop: 8,
  },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
  },
  avatars: {
    flexDirection: 'row',
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: '#fff',
  },
  texteLigne: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E1B4B',
  },
  detail: {
    marginTop: 2,
    fontSize: 14,
    color: '#4A4570',
  },
  separateur: {
    height: 1,
    backgroundColor: 'rgba(125, 97, 244, 0.15)',
  },
  zoneDepot: {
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
  explication: {
    textAlign: 'center',
    fontSize: 13,
    color: '#5B5675',
    paddingHorizontal: 10,
  },
});
