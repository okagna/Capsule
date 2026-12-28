import { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView, Share, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { POLICE_MANUSCRITE } from './policeManuscrite';
import { formaterDate, estOuverte, tempsRestant } from '../../../utils/dates';
import { useDonnees } from '../../../utils/donnees';

// "il y a 1 an", "il y a 6 mois"... à partir de la date de création
function ilYa(creation) {
  const jours = Math.round((Date.now() - creation) / (24 * 60 * 60 * 1000));
  if (jours < 1) return 'aujourd’hui';
  if (jours >= 330) {
    const ans = Math.round(jours / 365);
    return `il y a ${ans} an${ans > 1 ? 's' : ''}`;
  }
  if (jours >= 28) return `il y a ${Math.round(jours / 30)} mois`;
  return `il y a ${jours} jour${jours > 1 ? 's' : ''}`;
}

// capsule : la lettre sur laquelle on a appuyé
// auteur : le pseudo de l'ami qui l'a écrite (vide = c'est ma lettre)
// onRepondre(lettre) : pour répondre à une lettre reçue
// onSupprimer(lettre) : pour supprimer une de MES lettres
export default function LettreOuverte({ capsule, auteur, onFermer, onRepondre, onSupprimer }) {
  const { filDeLettre, marquerLue } = useDonnees();

  // Le fil : toutes les lettres liées (la lettre d'origine, les réponses, les réponses aux réponses...)
  const fil = filDeLettre(capsule.id);

  // La lettre affichée : au départ celle sur laquelle on a appuyé
  const [courante, setCourante] = useState(
    fil.find((l) => l.id === capsule.id) || { ...capsule, nom: auteur || null }
  );

  const deMoi = !courante.nom; // nom vide = c'est moi qui l'ai écrite

  // Le fil défile tout seul jusqu'à la lettre affichée
  const refFil = useRef(null);
  const positions = useRef({}); // position (x) de chaque pastille dans le fil
  const allerA = (id, anime) => {
    const x = positions.current[id];
    if (refFil.current && x !== undefined) {
      refFil.current.scrollTo({ x: Math.max(0, x - 40), animated: anime });
    }
  };
  useEffect(() => {
    allerA(courante.id, true);
  }, [courante.id]);

  // Une lettre reçue qu'on affiche est lue : elle n'est plus « nouvelle »
  useEffect(() => {
    if (!deMoi) marquerLue(courante.id);
  }, [courante.id]);
  const signataire = courante.nom || 'Toi';
  const creation = courante.creation || courante.ouverture;
  const quand = ilYa(creation);
  const titre = courante.media.titre;

  const partager = async () => {
    await Share.share({ message: (titre ? titre + '\n\n' : '') + courante.media.texte });
  };

  const choisir = (lettre) => {
    if (!estOuverte(lettre.ouverture)) {
      Alert.alert('Pas encore ouverte 🔒', `Cette lettre se révélera ${tempsRestant(lettre.ouverture).toLowerCase()}.`);
      return;
    }
    setCourante(lettre);
  };

  const supprimer = () => {
    Alert.alert('Supprimer cette lettre ?', 'Elle sera effacée pour toujours, pour toi et pour ses destinataires.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          try {
            await onSupprimer(courante);
            onFermer();
          } catch (e) {
            Alert.alert('Suppression impossible', e.message);
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.entete}>
        <Pressable onPress={onFermer} style={styles.rond} hitSlop={8}>
          <Ionicons name="close" size={22} color="#1E1B4B" />
        </Pressable>
        <View style={styles.badge}>
          <Ionicons name="lock-open-outline" size={14} color="#3A2E7A" />
          <Text style={styles.texteBadge}>Ouverte</Text>
        </View>
        {deMoi && onSupprimer ? (
          <Pressable onPress={supprimer} style={styles.rond} hitSlop={8}>
            <Ionicons name="trash-outline" size={20} color="#D64545" />
          </Pressable>
        ) : (
          <View style={{ width: 44 }} />
        )}
      </View>

      {/* Le fil de la conversation (seulement s'il y a plusieurs lettres liées) */}
      {fil.length > 1 && (
        <View style={styles.zoneFil}>
          <Text style={styles.titreFil}>Fil · {fil.length} lettres</Text>
          <ScrollView ref={refFil} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.fil}>
            {fil.map((l, i) => {
              const active = l.id === courante.id;
              const ouverte = estOuverte(l.ouverture);
              return (
                <View
                  key={l.id}
                  style={styles.etapeFil}
                  // On note où est chaque pastille ; dès que celle de la lettre affichée est placée, on y va
                  onLayout={(e) => {
                    positions.current[l.id] = e.nativeEvent.layout.x;
                    if (l.id === courante.id) allerA(l.id, false);
                  }}
                >
                  {i > 0 && <View style={styles.trait} />}
                  <Pressable
                    onPress={() => choisir(l)}
                    style={[styles.pastille, active && styles.pastilleActive, !ouverte && { opacity: 0.6 }]}
                  >
                    <Ionicons
                      name={ouverte ? 'mail-open-outline' : 'lock-closed'}
                      size={14}
                      color={active ? '#fff' : '#6E4FE8'}
                    />
                    <Text style={[styles.textePastille, active && { color: '#fff' }]} numberOfLines={1}>
                      {l.nom || 'Toi'} · {formaterDate(l.creation)}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </ScrollView>
        </View>
      )}

      <Text style={styles.titre} numberOfLines={2}>{titre || (deMoi ? 'Une lettre de toi' : `Une lettre de ${signataire}`)}</Text>
      <Text style={styles.sousTitre}>
        {titre ? `de ${signataire} · ` : ''}écrite {quand} · le {formaterDate(creation)}
      </Text>
      {/* Une réponse : on rappelle la lettre d'origine */}
      {courante.reponseA && fil.length <= 1 && (
        <View style={styles.reponse}>
          <Ionicons name="return-down-forward" size={15} color="#6E4FE8" />
          <Text style={styles.texteReponse}>En réponse à la lettre du {formaterDate(courante.reponseA)}</Text>
        </View>
      )}

      {/* La lettre, comme un papier légèrement penché */}
      <View style={styles.zoneLettre}>
        <View style={styles.derriere} />
        <View style={styles.feuille}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.texte}>{courante.media.texte}</Text>
          </ScrollView>
          <Text style={styles.signature}>— {signataire}, {quand}</Text>
        </View>
      </View>

      <View style={styles.boutons}>
        {/* Partager : seulement mes propres lettres (celle d'un ami lui appartient) */}
        {deMoi && (
          <Pressable onPress={partager} style={({ pressed }) => [styles.bouton, pressed && styles.appui]}>
            <Ionicons name="share-outline" size={19} color="#1E1B4B" />
            <Text style={styles.texteBouton}>Partager</Text>
          </Pressable>
        )}
        {onRepondre && !deMoi && courante.pourMoi && (
          <Pressable
            onPress={() => onRepondre(courante)}
            style={({ pressed }) => [styles.bouton, styles.boutonPrincipal, pressed && styles.appui]}
          >
            <Ionicons name="create-outline" size={19} color="#fff" />
            <Text style={[styles.texteBouton, { color: '#fff' }]}>Répondre à {signataire}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEEAFB',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 190, // laisse la place à la barre du bas
  },
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  zoneFil: {
    marginTop: 16,
  },
  titreFil: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6B6690',
    marginBottom: 8,
  },
  fil: {
    alignItems: 'center',
    paddingRight: 10,
  },
  etapeFil: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trait: {
    width: 14,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#C9BDF7',
  },
  pastille: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 34,
    paddingHorizontal: 12,
    borderRadius: 17,
    backgroundColor: '#fff',
    maxWidth: 200,
  },
  pastilleActive: {
    backgroundColor: '#6E4FE8',
  },
  textePastille: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3A2E7A',
  },
  rond: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 32,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#fff',
  },
  texteBadge: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3A2E7A',
  },
  titre: {
    marginTop: 18,
    textAlign: 'center',
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1E1B4B',
  },
  sousTitre: {
    marginTop: 4,
    textAlign: 'center',
    fontSize: 15,
    color: '#5B5675',
  },
  reponse: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 8,
  },
  texteReponse: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6E4FE8',
  },
  zoneLettre: {
    flex: 1,
    marginTop: 20,
    marginBottom: 18,
  },
  derriere: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: -6,
    height: 120,
    borderRadius: 24,
    backgroundColor: '#D9D0FA',
  },
  feuille: {
    flex: 1,
    borderRadius: 26,
    backgroundColor: '#FFFBF4',
    padding: 24,
    transform: [{ rotate: '-1.2deg' }],
    boxShadow: '0 16px 34px rgba(110, 79, 232, 0.2)',
  },
  texte: {
    fontFamily: 'Apple Chancery, cursive',
    fontSize: 23,
    lineHeight: 34,
    color: '#3B2E25',
  },
  signature: {
    alignSelf: 'flex-end',
    marginTop: 10,
    fontFamily: 'Apple Chancery, cursive',
    fontSize: 21,
    color: '#6E4FE8',
  },
  boutons: {
    flexDirection: 'row',
    gap: 10,
  },
  bouton: {
    flex: 1,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  boutonPrincipal: {
    flex: 1.4,
    backgroundColor: '#6E4FE8',
  },
  texteBouton: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E1B4B',
  },
  appui: {
    opacity: 0.7,
  },
});
