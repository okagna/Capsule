import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, Alert, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { miniatureDe } from '../../../utils/media';
import { estOuverte, tempsRestant, formaterDate } from '../../../utils/dates';
import { useDonnees } from '../../../utils/donnees';
import ImageFond from '../../../composants/ImageFond';

// capsules : MES capsules. Les lettres reçues viennent directement de useDonnees().
export default function ListeCapsules({ capsules, onRetour, flou = true, onOuvrir, onSupprimer }) {
  const { nomsDestinataires, capsulesAmis, nouvellesLettres, filDeLettre, amis, lettresMasquees, supprimerConversation } = useDonnees();
  const idsNouvelles = nouvellesLettres.map((l) => l.id);
  const [onglet, setOnglet] = useState('lettres'); // 'lettres' ou 'medias'
  const [toutVoir, setToutVoir] = useState({}); // sections dépliées : { 'À moi': true, ... }

  // On range les capsules dans les bonnes cases
  const estLettre = (c) => c.media && c.media.type === 'lettre';
  const mesLettres = capsules.filter(estLettre);
  const aMoi = mesLettres.filter((c) => !c.media.destinataires || c.media.destinataires.length === 0);
  const envoyees = mesLettres.filter((c) => c.media.destinataires && c.media.destinataires.length > 0);
  const recues = capsulesAmis
    .filter((c) => estLettre(c) && c.pourMoi)
    .sort((a, b) => b.creation - a.creation);
  const medias = capsules.filter((c) => !estLettre(c));

  // ---------------------------------------------------------------
  // Conversations : les lettres envoyées et reçues qui sont dans le même fil
  // ne font qu'UNE ligne. On les regroupe par la première lettre du fil.
  // ---------------------------------------------------------------
  const parFil = {};
  [...envoyees, ...recues].forEach((l) => {
    const fil = filDeLettre(l.id);
    const racine = fil.length > 0 ? fil[0].id : l.id;
    if (!parFil[racine]) parFil[racine] = { id: racine, lettres: fil.length > 0 ? fil : [l] };
  });

  const conversations = Object.values(parFil)
    .map((conv) => {
      const lettres = conv.lettres; // de la plus ancienne à la plus récente
      const derniere = lettres[lettres.length - 1];
      const ouvertes = lettres.filter((l) => estOuverte(l.ouverture));

      // Avec qui ? L'auteur d'une lettre reçue, sinon le destinataire de ma lettre
      const recue = lettres.find((l) => l.nom);
      const mienne = envoyees.find((e) => lettres.some((l) => l.id === e.id));
      let nom = recue ? recue.nom : '';
      let photo = recue ? capsulesAmis.find((c) => c.id === recue.id)?.photo : null;
      if (!recue && mienne) {
        const ami = amis.find((a) => a.id === mienne.media.destinataires[0]);
        nom = nomsDestinataires(mienne.media.destinataires);
        photo = ami ? ami.photo : null;
      }

      return {
        id: conv.id,
        nom,
        photo,
        lettres,
        derniere,
        aLire: ouvertes.length > 0 ? ouvertes[ouvertes.length - 1] : null, // la plus récente déjà ouverte
        nouvelle: lettres.some((l) => idsNouvelles.includes(l.id)),
        titre: [...lettres].reverse().find((l) => l.media && l.media.titre)?.media.titre,
      };
    })
    // Conversation supprimée : toutes ses lettres sont masquées → on ne l'affiche plus
    .filter((conv) => !conv.lettres.every((l) => lettresMasquees.includes(l.id)))
    .sort((a, b) => b.derniere.creation - a.derniere.creation); // les plus actives d'abord

  const effacerConversation = (conv) => {
    const n = conv.lettres.filter((l) => !l.nom).length;
    Alert.alert(
      `Supprimer la conversation avec ${conv.nom} ?`,
      `${n > 0 ? `Tes ${n} lettre${n > 1 ? 's' : ''} ser${n > 1 ? 'ont effacées' : 'a effacée'} pour toujours. ` : ''}Celles de ${conv.nom} disparaîtront de ta liste (s’il te répond, la conversation reviendra).`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await supprimerConversation(conv.lettres);
            } catch (e) {
              Alert.alert('Suppression impossible', e.message);
            }
          },
        },
      ]
    );
  };

  const nbLettres = aMoi.length + envoyees.length + recues.length;

  const ouvrirConversation = (conv) => {
    if (!conv.aLire) {
      Alert.alert('Pas encore ouverte 🔒', `La lettre se révélera ${tempsRestant(conv.derniere.ouverture).toLowerCase()}.`);
      return;
    }
    onOuvrir(conv.aLire); // la lettre s'ouvre avec la bande du fil en haut
  };

  // Une ligne = une conversation
  const ligneConversation = (conv) => {
    const n = conv.lettres.length;
    const derniereOuverte = estOuverte(conv.derniere.ouverture);
    return (
      <Pressable
        key={conv.id}
        onPress={() => ouvrirConversation(conv)}
        style={({ pressed }) => [styles.ligne, pressed && styles.appui]}
      >
        <View style={styles.miniature}>
          <Image source={conv.photo ? { uri: conv.photo } : undefined} style={styles.avatar} />
          <View style={styles.pastilleEnveloppe}>
            <Text style={styles.texteNombre}>{n}</Text>
          </View>
        </View>

        <View style={{ flex: 1 }}>
          <View style={styles.lignePrincipal}>
            <Text style={[styles.principal, { flexShrink: 1 }]} numberOfLines={1}>{conv.nom}</Text>
            {conv.nouvelle && (
              <View style={styles.nouvelle}>
                <Text style={styles.texteNouvelle}>Nouvelle</Text>
              </View>
            )}
          </View>
          {conv.titre && <Text style={styles.detail} numberOfLines={1}>« {conv.titre} »</Text>}
          <Text style={styles.etat}>
            {n} lettre{n > 1 ? 's' : ''} ·{' '}
            {derniereOuverte
              ? `dernière le ${formaterDate(conv.derniere.creation)}`
              : `prochaine ${tempsRestant(conv.derniere.ouverture).toLowerCase()}`}
          </Text>
        </View>

        <Pressable onPress={() => effacerConversation(conv)} hitSlop={10} style={styles.poubelle}>
          <Ionicons name="trash-outline" size={20} color="#D64545" />
        </Pressable>
      </Pressable>
    );
  };

  // Demande confirmation avant de supprimer
  const supprimer = (c) => {
    Alert.alert(
      estLettre(c) ? 'Supprimer cette lettre ?' : 'Supprimer cette capsule ?',
      'Elle sera effacée pour toujours, pour toi et pour ceux qui pouvaient la voir.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await onSupprimer(c);
            } catch (e) {
              Alert.alert('Suppression impossible', e.message);
            }
          },
        },
      ]
    );
  };

  // Une ligne de la liste
  const ligne = (c) => {
    const recue = !!c.auteurId; // une lettre reçue a un auteur ; les miennes non
    const ouverte = estOuverte(c.ouverture);
    const titre = c.media && c.media.titre;

    // Ce qu'on écrit sous le titre
    let detail = null;
    if (recue) detail = `De ${c.nom}`;
    else if (c.media.destinataires && c.media.destinataires.length > 0) detail = `Pour ${nomsDestinataires(c.media.destinataires)}`;
    else if (c.media.visibilite) detail = `Visible par ${c.media.visibilite.toLowerCase()}`;

    const principal = titre || (estLettre(c) ? `Lettre${c.duree ? ' · ' + c.duree : ''}` : c.duree);
    const etat = ouverte ? 'Ouverte' : tempsRestant(c.ouverture);

    return (
      <Pressable
        key={c.id}
        onPress={() => onOuvrir && onOuvrir(c)}
        style={({ pressed }) => [styles.ligne, pressed && styles.appui]}
      >
        {estLettre(c) ? (
          recue && c.photo ? (
            // Lettre reçue : la photo de l'ami avec une petite enveloppe
            <View style={styles.miniature}>
              <Image source={{ uri: c.photo }} style={styles.avatar} />
              <View style={styles.pastilleEnveloppe}>
                <Ionicons name="mail" size={12} color="#fff" />
              </View>
            </View>
          ) : (
            <View style={[styles.miniature, styles.enveloppe]}>
              <Ionicons name={ouverte ? 'mail-open-outline' : 'mail-outline'} size={26} color="#8A6F55" />
            </View>
          )
        ) : (
          <ImageFond uri={miniatureDe(c)} style={styles.miniature} rayon={14} flou={!ouverte && flou ? 12 : 0}>
            {c.media && c.media.type === 'video' && (
              <View style={styles.play}>
                <Ionicons name="play" size={14} color="#fff" />
              </View>
            )}
          </ImageFond>
        )}

        <View style={{ flex: 1 }}>
          <View style={styles.lignePrincipal}>
            <Text style={[styles.principal, { flexShrink: 1 }]} numberOfLines={1}>{principal}</Text>
            {idsNouvelles.includes(c.id) && (
              <View style={styles.nouvelle}>
                <Text style={styles.texteNouvelle}>Nouvelle</Text>
              </View>
            )}
          </View>
          {detail && <Text style={styles.detail} numberOfLines={1}>{detail}</Text>}
          <Text style={styles.etat}>{etat}</Text>
        </View>

        <Ionicons name={ouverte ? 'lock-open-outline' : 'lock-closed-outline'} size={20} color="#A796F0" />

        {/* On ne peut supprimer que ses propres capsules */}
        {onSupprimer && !recue && (
          <Pressable onPress={() => supprimer(c)} hitSlop={10} style={styles.poubelle}>
            <Ionicons name="trash-outline" size={20} color="#D64545" />
          </Pressable>
        )}
      </Pressable>
    );
  };

  // Une section avec son titre et ses lignes
  const MAX = 5; // au-delà, on replie la section
  const section = (titre, icone, liste, vide, rendu = ligne) => (
    <View style={styles.section}>
      <View style={styles.enteteSection}>
        <Ionicons name={icone} size={18} color="#6E4FE8" />
        <Text style={styles.titreSection}>{titre}</Text>
        <Text style={styles.compteSection}>{liste.length}</Text>
      </View>
      {liste.length === 0 ? (
        <Text style={styles.vide}>{vide}</Text>
      ) : (
        (toutVoir[titre] ? liste : liste.slice(0, MAX)).map(rendu)
      )}
      {liste.length > MAX && (
        <Pressable onPress={() => setToutVoir({ ...toutVoir, [titre]: !toutVoir[titre] })} style={styles.voirPlus}>
          <Text style={styles.texteVoirPlus}>
            {toutVoir[titre] ? 'Voir moins' : `Voir les ${liste.length - MAX} autres`}
          </Text>
          <Ionicons name={toutVoir[titre] ? 'chevron-up' : 'chevron-down'} size={16} color="#7D61F4" />
        </Pressable>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <Pressable onPress={onRetour} style={styles.retour}>
        <Ionicons name="chevron-back" size={26} color="#3A2E7A" />
      </Pressable>

      <Text style={styles.titre}>Mes Capsules</Text>

      {/* Les 2 onglets */}
      <View style={styles.onglets}>
        <Onglet
          texte={`Lettres · ${nbLettres}`}
          icone="mail"
          actif={onglet === 'lettres'}
          onPress={() => setOnglet('lettres')}
          point={idsNouvelles.length > 0}
        />
        <Onglet
          texte={`Photos & vidéos · ${medias.length}`}
          icone="images"
          actif={onglet === 'medias'}
          onPress={() => setOnglet('medias')}
        />
      </View>

      <ScrollView contentContainerStyle={styles.liste} showsVerticalScrollIndicator={false}>
        {onglet === 'lettres' ? (
          <>
            {section('À moi', 'person', aMoi, 'Aucune lettre à ton futur toi pour l’instant.')}
            {section('Conversations', 'chatbubbles', conversations, 'Aucune lettre échangée avec tes amis pour l’instant.', ligneConversation)}
          </>
        ) : (
          section('Mes photos & vidéos', 'images', medias, 'Aucune photo ni vidéo scellée pour l’instant.')
        )}
      </ScrollView>
    </View>
  );
}

// Un bouton d'onglet : violet plein quand il est actif
function Onglet({ texte, icone, actif, onPress, point }) {
  return (
    <Pressable onPress={onPress} style={[styles.onglet, actif && styles.ongletActif]}>
      <Ionicons name={icone} size={17} color={actif ? '#FFFFFF' : '#5B5675'} />
      <Text style={[styles.texteOnglet, actif && { color: '#FFFFFF' }]} numberOfLines={1}>{texte}</Text>
      {/* Petit point : il y a des lettres pas encore lues */}
      {point && <View style={[styles.point, actif && { backgroundColor: '#FFFFFF' }]} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEEAFB',
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 150,
  },
  retour: { width: 44, height: 44, justifyContent: 'center' },
  titre: { fontSize: 28, color: '#3A2E7A', marginTop: 10 },
  onglets: {
    flexDirection: 'row',
    marginTop: 16,
    marginBottom: 8,
    padding: 5,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  onglet: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 17,
  },
  ongletActif: { backgroundColor: '#7D4CF0' },
  texteOnglet: { fontSize: 14, fontWeight: '600', color: '#5B5675' },
  liste: { paddingBottom: 20 },
  section: { marginTop: 18 },
  enteteSection: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  titreSection: { fontSize: 18, fontWeight: '700', color: '#1E1B4B' },
  compteSection: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6E4FE8',
    backgroundColor: '#E4DCFC',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: 'hidden',
  },
  vide: { fontSize: 14, color: '#6B6690', paddingVertical: 10 },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(167, 150, 240, 0.25)',
  },
  appui: { opacity: 0.6 },
  miniature: { width: 56, height: 56, justifyContent: 'center', alignItems: 'center' },
  enveloppe: { borderRadius: 14, backgroundColor: '#FFF3E3' },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#D3CAF7' },
  pastilleEnveloppe: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#EEEAFB',
    backgroundColor: '#6E4FE8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  play: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lignePrincipal: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nouvelle: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, backgroundColor: '#7D4CF0' },
  texteNouvelle: { fontSize: 11, fontWeight: '700', color: '#fff' },
  point: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#7D4CF0' },
  texteNombre: { fontSize: 11, fontWeight: '700', color: '#fff' },
  voirPlus: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 12 },
  texteVoirPlus: { fontSize: 14, fontWeight: '600', color: '#7D61F4' },
  principal: { fontSize: 17, fontWeight: '600', color: '#3A2E7A' },
  detail: { fontSize: 13, color: '#5B5675', marginTop: 2 },
  etat: { fontSize: 12, color: '#8A84A8', marginTop: 2 },
  poubelle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(214, 69, 69, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
