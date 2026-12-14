import { useState, useEffect, useRef } from 'react';
import {
  StyleSheet, View, Text, Alert, Keyboard, KeyboardAvoidingView, TouchableWithoutFeedback, Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import ZonePhoto from './composants/ZonePhoto';
import MesCapsules from './composants/MesCapsules';
import BoutonSceller from './composants/BoutonSceller';
import ChoixDuree from './composants/ChoixDuree';
import Confirmation from './composants/Confirmation';
import ListeCapsules from './composants/ListeCapsules';
import SelecteurType from './composants/SelecteurType';
import ZoneLettre from './composants/ZoneLettre';
import LettreOuverte from './composants/LettreOuverte';
import PourQui from './composants/PourQui';
import Visibilite from './composants/Visibilite';
import { estOuverte, tempsRestant, calculerOuverture } from '../../utils/dates';

// sujet (facultatif) : le sujet de groupe auquel on répond. La capsule s'ouvrira
// à la révélation du groupe, donc on ne demande pas de durée.
export default function Publication({ capsules, onAjouter, sujet, onFinSujet, dureeParDefaut = '48 h', flou = true }) {
  // L'étape affichée :
  // photo/vidéo : 'creer' → 'duree' → 'confirmation' → retour à 'creer'
  // lettre      : 'creer' → 'confirmation' → retour à 'creer'
  const [etape, setEtape] = useState('creer');
  const [duree, setDuree] = useState(dureeParDefaut);
  const [media, setMedia] = useState(null); // null = rien de choisi

  // Type de capsule : 'media' (photo / vidéo) ou 'lettre'
  const [type, setType] = useState('media');
  const [texte, setTexte] = useState('');
  const [pour, setPour] = useState('Moi');
  const [destinataires, setDestinataires] = useState([]); // identifiants des amis choisis (lettres)
  const [visibilite, setVisibilite] = useState('Mes abonnés'); // photos / vidéos
  const [dureeLettre, setDureeLettre] = useState('1 an');

  // true quand le clavier est affiché
  const [clavierOuvert, setClavierOuvert] = useState(false);
  useEffect(() => {
    const ouvert = Keyboard.addListener('keyboardDidShow', () => setClavierOuvert(true));
    const ferme = Keyboard.addListener('keyboardDidHide', () => setClavierOuvert(false));
    return () => {
      ouvert.remove();
      ferme.remove();
    };
  }, []);

  // Évite d'envoyer deux fois la même capsule si on appuie deux fois
  const envoiEnCours = useRef(false);

  // La capsule ouverte qu'on est en train de lire
  const [capsuleLue, setCapsuleLue] = useState(null);

  // Appui sur une de tes capsules
  const ouvrirCapsule = (capsule) => {
    if (!estOuverte(capsule.ouverture)) {
      Alert.alert('Capsule scellée 🔒', `Elle se révélera ${tempsRestant(capsule.ouverture).toLowerCase()}.`);
      return;
    }
    if (capsule.media && capsule.media.type === 'lettre') {
      setCapsuleLue(capsule);
      setEtape('lire');
      return;
    }
    Alert.alert('Capsule ouverte', 'La lecture des photos et vidéos arrive bientôt.');
  };

  // Si "Un ami" ou "Plusieurs" est choisi, il faut au moins une personne
  const destinatairesOK = () => {
    if (pour !== 'Moi' && destinataires.length === 0) {
      Alert.alert('Pour qui ?', 'Choisis à quel ami envoyer ta capsule.');
      return false;
    }
    return true;
  };

  // Bouton "Sceller la lettre"
  const scellerLettre = () => {
    Keyboard.dismiss();
    if (!sujet && !destinatairesOK()) return;
    if (texte.trim().length < 10) {
      Alert.alert('Ta lettre est vide', 'Écris au moins quelques mots à ton futur toi.');
      return;
    }
    setEtape('confirmation');
  };

  // Ouvre la galerie du téléphone pour choisir une photo ou une vidéo
  const choisirMedia = async () => {
    // 1. Demander la permission d'accéder aux photos
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Accès refusé', "Autorise l'accès à tes photos dans les réglages du téléphone.");
      return;
    }

    // 2. Ouvrir la galerie
    const resultat = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      quality: 0.8,
    });

    // 3. Si quelque chose a été choisi, on le garde
    if (!resultat.canceled) {
      setMedia(resultat.assets[0]);
    }
  };

  // Bouton Continuer : impossible sans photo ou vidéo
  const continuer = () => {
    if (!media) {
      Alert.alert('Il manque ton souvenir', 'Choisis une photo ou une vidéo pour ta capsule.');
      return;
    }
    // Réponse à un groupe : la date est déjà fixée, on passe directement à la confirmation
    setEtape(sujet ? 'confirmation' : 'duree');
  };

  if (etape === 'liste') {
    return (
      <ListeCapsules
        capsules={capsules}
        flou={flou}
        onOuvrir={ouvrirCapsule}
        onRetour={() => setEtape('creer')}
      />
    );
  }

  if (etape === 'lire' && capsuleLue) {
    return (
      <LettreOuverte
        capsule={capsuleLue}
        onFermer={() => setEtape('creer')}
        onRepondre={() => {
          setType('lettre');
          setTexte('');
          setEtape('creer');
        }}
      />
    );
  }

  if (etape === 'duree') {
    return (
      <ChoixDuree
        media={media}
        duree={duree}
        onChange={setDuree}
        onRetour={() => setEtape('creer')}
        onSuivant={() => setEtape('confirmation')}
      />
    );
  }

  if (etape === 'confirmation') {
    const estLettre = type === 'lettre';

    // Envoi à la base (photo / vidéo envoyée dans le stockage, puis la capsule)
    const valider = async () => {
      if (envoiEnCours.current) return;
      envoiEnCours.current = true;
      try {
        const ouverture = sujet ? sujet.revelation : calculerOuverture(estLettre ? dureeLettre : duree);
        const contenu = estLettre
          ? { type: 'lettre', texte, destinataires: sujet ? [] : destinataires }
          : { ...media, visibilite };
        await onAjouter({ ouverture, media: contenu, sujet });

        if (sujet) {
          onFinSujet(); // retour au groupe
          return;
        }
        // On vide tout pour la prochaine capsule
        setTexte('');
        setMedia(null);
        setDuree(dureeParDefaut);
        setPour('Moi');
        setDestinataires([]);
        setEtape('creer');
      } catch (e) {
        Alert.alert('Envoi impossible', e.message + '\nVérifie ta connexion et réessaie.');
      } finally {
        envoiEnCours.current = false;
      }
    };

    return (
      <Confirmation
        titre={estLettre ? 'Lettre scellée.' : 'Capsule confiée.'}
        duree={sujet ? `Révélation ${tempsRestant(sujet.revelation).toLowerCase()}` : estLettre ? dureeLettre : duree}
        onValider={valider}
      />
    );
  }

  // Étape 'creer'
  // - TouchableWithoutFeedback : un appui en dehors du texte ferme le clavier
  // - KeyboardAvoidingView : remonte l'écran pour que le clavier ne cache pas la feuille
  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
    {/* Les marges sont sur cette View : KeyboardAvoidingView écrase son propre paddingBottom */}
    <View style={[styles.container, clavierOuvert && styles.containerClavier]}>
      {/* Réponse à un sujet de groupe : on rappelle la question */}
      {sujet && !clavierOuvert && (
        <View style={styles.bandeau}>
          <Text style={styles.texteBandeau} numberOfLines={2}>Réponse à « {sujet.question} »</Text>
        </View>
      )}
      {/* Pour un groupe : photo ou vidéo seulement */}
      {!clavierOuvert && !sujet && <SelecteurType type={type} onChange={setType} />}

      {type === 'lettre' ? (
        <>
          {/* Lettre : la feuille + "pour qui" + la durée */}
          <ZoneLettre
            texte={texte}
            onChangeTexte={setTexte}
            pour={pour}
            onChangePour={setPour}
            destinataires={destinataires}
            onChangeDestinataires={setDestinataires}
            duree={dureeLettre}
            onChangeDuree={setDureeLettre}
            clavierOuvert={clavierOuvert}
          />
          {!clavierOuvert && (
            <BoutonSceller texte="Sceller la lettre" icone="mail-outline" onPress={scellerLettre} />
          )}
        </>
      ) : (
        <>
          {/* Photo / vidéo : pour tes abonnés ou pour tout le monde */}
          <ZonePhoto media={media} onChoisir={choisirMedia} />
          {!sujet && <Visibilite valeur={visibilite} onChange={setVisibilite} />}
          <BoutonSceller onPress={continuer} />
          {/* L'espace libre pousse "Mes Capsules" vers le bas */}
          <View style={{ flex: 1 }} />
          <MesCapsules
            capsules={capsules}
            flou={flou}
            onOuvrir={ouvrirCapsule}
            onVoirTout={() => setEtape('liste')}
          />
        </>
      )}
    </View>
    </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEEAFB',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 180, // laisse la place à la barre du bas
    gap: 18,
  },
  bandeau: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: '#E4DCFC',
  },
  texteBandeau: {
    fontSize: 15,
    fontWeight: '600',
    color: '#3A2E7A',
    textAlign: 'center',
  },
  // Clavier ouvert : la barre du bas est cachée derrière, plus besoin de cette marge
  containerClavier: {
    paddingBottom: 12,
  },
});
