import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Pressable, Alert, Image, ScrollView, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CarteProchaine from './composants/CarteProchaine';
import StoriesRevelees from './composants/StoriesRevelees';
import { ouverteAujourdhui } from '../../utils/dates';
import { CAPSULES_PARTAGEES } from '../../donnees/capsulesPartagees';

export default function Accueil({ capsules = [], onOuvrirAmis, onCreer, onOuvrirReglages, flou }) {
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(0);

  // L'heure actuelle, mise à jour toutes les 30 secondes
  // pour que le compte à rebours avance tout seul
  const [maintenant, setMaintenant] = useState(Date.now());
  useEffect(() => {
    const minuteur = setInterval(() => setMaintenant(Date.now()), 30 * 1000);
    return () => clearInterval(minuteur); // on arrête le minuteur quand on quitte l'écran
  }, []);

  const largeurCarte = width - 40;
  const espace = 16;

  // Capsules des gens que tu suis, encore fermées, de la plus proche à la plus lointaine
  const aVenir = CAPSULES_PARTAGEES
    .filter((c) => c.ouverture > maintenant)
    .sort((a, b) => a.ouverture - b.ouverture);

  // Capsules des gens que tu suis, ouvertes dans les dernières 24 h
  const revelees = CAPSULES_PARTAGEES.filter((c) => ouverteAujourdhui(c.ouverture, maintenant));

  // Tes capsules encore scellées
  const mesScellees = capsules.filter((c) => c.ouverture > maintenant).length;

  const onPressprofil = () => {
    Alert.alert('Profil', 'Cette page arrive bientôt.');
  };

  // Pendant qu'on fait glisser : quelle carte est affichée ?
  const onGlisse = (e) => {
    const x = e.nativeEvent.contentOffset.x;
    const index = Math.round(x / (largeurCarte + espace));
    const indexValide = Math.max(0, Math.min(index, aVenir.length - 1));
    if (indexValide !== page) {
      setPage(indexValide);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.contenu} showsVerticalScrollIndicator={false}>

        {/* En-tête : profil | Bonjour + logo | réglages */}
        <View style={styles.entete}>
          <Pressable onPress={onPressprofil} style={styles.avatar} hitSlop={6}>
            <Ionicons name="person" size={22} color="#3A2E7A" />
          </Pressable>

          <View style={{ flex: 1 }}>
            <Text style={styles.bonjour}>Bonjour 👋</Text>
            <View style={styles.logoTitre}>
              <Image source={require('../../assets/logo.png')} style={styles.logo} resizeMode="contain" />
              <Text style={styles.titre}>Capsule</Text>
            </View>
          </View>

          <Pressable onPress={onOuvrirReglages} style={styles.boutonRond} hitSlop={6}>
            <Ionicons name="settings-outline" size={22} color="#1E1B4B" />
          </Pressable>
        </View>

        {/* Capsules ouvertes aujourd'hui (seulement s'il y en a) */}
        {revelees.length > 0 && <StoriesRevelees capsules={revelees} />}

        {/* Prochaines capsules */}
        <View style={styles.section}>
          <View style={styles.enteteSection}>
            <Text style={styles.titreSection}>Prochaine capsule</Text>
            {aVenir.length > 0 && (
              <Text style={styles.compteSection}>{page + 1} sur {aVenir.length}</Text>
            )}
          </View>

          <View>
            {aVenir.length === 0 ? (
              <View style={styles.vide}>
                <Ionicons name="hourglass-outline" size={40} color="#A796F0" />
                <Text style={styles.texteVide}>Aucune capsule en attente</Text>
                <Text style={styles.sousTexteVide}>Ajoute des amis pour voir leurs capsules</Text>
              </View>
            ) : (
              <ScrollView
                horizontal
                style={styles.carrousel}
                showsHorizontalScrollIndicator={false}
                snapToInterval={largeurCarte + espace}
                decelerationRate="fast"
                onScroll={onGlisse}
                scrollEventThrottle={16}
                contentContainerStyle={{ paddingHorizontal: 20, gap: espace }}
              >
                {aVenir.map((c) => (
                  <CarteProchaine
                    key={c.id}
                    capsule={c}
                    largeur={largeurCarte}
                    flou={flou}
                    maintenant={maintenant}
                  />
                ))}
              </ScrollView>
            )}

            {/* Bouton amis posé sur le coin de la carte */}
            <Pressable
              onPress={onOuvrirAmis}
              style={({ pressed }) => [styles.boutonAmis, pressed && styles.appui]}
            >
              <Ionicons name="people-outline" size={28} color="#fff" />
            </Pressable>
          </View>

          {/* Points */}
          {aVenir.length > 1 && (
            <View style={styles.points}>
              {aVenir.map((c, index) => (
                <View key={c.id} style={[styles.point, index === page && styles.pointActif]} />
              ))}
            </View>
          )}
        </View>

        {/* Deux petits compteurs */}
        <View style={styles.compteurs}>
          <View style={styles.compteurCarte}>
            <Text style={styles.compteurNombre}>{aVenir.length}</Text>
            <Text style={styles.compteurTexte}>en attente pour toi</Text>
          </View>
          <View style={styles.compteurCarte}>
            <Text style={styles.compteurNombre}>{mesScellees}</Text>
            <Text style={styles.compteurTexte}>scellée{mesScellees > 1 ? 's' : ''} par toi</Text>
          </View>
        </View>
      </ScrollView>

      {/* Gros bouton + en bas */}
      <Pressable
        onPress={onCreer}
        style={({ pressed }) => [styles.boutonPlus, pressed && styles.appui]}
      >
        <Ionicons name="add" size={42} color="#fff" />
      </Pressable>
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
    paddingHorizontal: 20,
    paddingBottom: 140, // laisse la place au bouton +
    gap: 22,
  },

  // En-tête
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#fff',
    backgroundColor: '#D9D0FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bonjour: {
    fontSize: 13,
    color: '#5B5675',
  },
  logoTitre: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  logo: {
    width: 22,
    height: 22,
  },
  titre: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1E1B4B',
  },
  boutonRond: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Section "Prochaine capsule"
  section: {
    gap: 10,
  },
  enteteSection: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  titreSection: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1E1B4B',
  },
  compteSection: {
    fontSize: 13,
    color: '#5B5675',
  },
  carrousel: {
    flexGrow: 0,
    marginHorizontal: -20, // les cartes peuvent aller jusqu'aux bords de l'écran
  },
  boutonAmis: {
    position: 'absolute',
    top: -6,
    right: -4,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#8B6CF6',
    borderWidth: 4,
    borderColor: '#EEEAFB',
    justifyContent: 'center',
    alignItems: 'center',
    boxShadow: '0 6px 16px rgba(123, 96, 246, 0.4)',
  },
  appui: {
    transform: [{ scale: 0.94 }],
  },
  vide: {
    height: 220,
    marginTop: 14,
    borderRadius: 30,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#C9BDF7',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  texteVide: {
    fontSize: 17,
    fontWeight: '600',
    color: '#3A2E7A',
  },
  sousTexteVide: {
    fontSize: 14,
    color: '#5B5675',
  },

  // Points
  points: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  point: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#C2B5F5',
  },
  pointActif: {
    width: 22,
    backgroundColor: '#6E4FE8',
  },

  // Compteurs
  compteurs: {
    flexDirection: 'row',
    gap: 10,
  },
  compteurCarte: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 2,
  },
  compteurNombre: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1E1B4B',
  },
  compteurTexte: {
    fontSize: 13,
    color: '#5B5675',
  },

  // Bouton +
  boutonPlus: {
    position: 'absolute',
    bottom: 34,
    alignSelf: 'center',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#6E4FE8',
    justifyContent: 'center',
    alignItems: 'center',
    boxShadow: '0 10px 26px rgba(110, 79, 232, 0.45)',
  },
});
