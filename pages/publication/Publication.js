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
import { useDonnees } from '../../utils/donnees';

// sujet (facultatif) : le sujet de groupe auquel on répond. La capsule s'ouvrira
// à la révélation du groupe, donc on ne demande pas de durée.
// reponse (facultatif) : { id, auteurId, nom } la lettre reçue à laquelle on répond.
// On écrit alors directement une lettre, adressée seulement à son auteur.
export default function Publication({
  capsules, onAjouter, sujet, onFinSujet, reponse, onFinReponse, onRepondreLettre, dureeParDefaut = '48 h', visibiliteParDefaut = 'Mes abonnés', flou = true,
}) {
  // L'étape affichée :
  // photo/vidéo : 'creer' → 'duree' → 'confirmation' → retour à 'creer'
  // lettre      : 'creer' → 'confirmation' → retour à 'creer'
  const { supprimerCapsule } = useDonnees();
  const [etape, setEtape] = useState('creer');
  const [duree, setDuree] = useState(dureeParDefaut);
  const [media, setMedia] = useState(null); // null = rien de choisi

  // Type de capsule : 'media' (photo / vidéo) ou 'lettre'
  const [type, setType] = useState(reponse ? 'lettre' : 'media');
  const [texte, setTexte] = useState('');
  const [titre, setTitre] = useState(''); // titre de la lettre (facultatif)
  const [pour, setPour] = useState(reponse ? 'Un ami' : 'Moi');
  // identifiants des amis choisis (lettres) ; pour une réponse : l'auteur de la lettre, et lui seul
  const [destinataires, setDestinataires] = useState(reponse ? [reponse.auteurId] : []);
  const [visibilite, setVisibilite] = useState(visibiliteParDefaut); // photos / vidéos (réglage dans Paramètres)
  const [dureeLettre, setDureeLettre] = useState(reponse ? '1 mois' : '1 an');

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
  const [origine, setOrigine] = useState('creer'); // l'écran où revenir en fermant la lettre

  // Appui sur une de tes capsules
  const ouvrirCapsule = (capsule) => {
    if (!estOuverte(capsule.ouverture)) {
      Alert.alert('Capsule scellée 🔒', `Elle se révélera ${tempsRestant(capsule.ouverture).toLowerCase()}.`);
      return;
    }
    if (capsule.media && capsule.media.type === 'lettre') {
      setCapsuleLue(capsule);
      setOrigine(etape);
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
      Alert.alert(
        'Ta lettre est vide',
        reponse ? `Écris au moins quelques mots à ${reponse.nom}.` : 'Écris au moins quelques mots à ton futur toi.'
      );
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
        onSupprimer={supprimerCapsule}
        onRetour={() => setEtape('creer')}
      />
    );
  }

  if (etape === 'lire' && capsuleLue) {
    return (
      <LettreOuverte
        capsule={capsuleLue}
        auteur={capsuleLue.nom} // vide pour mes lettres, le pseudo de l'ami pour une lettre reçue
        onSupprimer={supprimerCapsule}
        // Le bouton « Répondre » n'apparaît que sur une lettre reçue qui m'est adressée
        onRepondre={(l) => onRepondreLettre({ id: l.id, auteurId: l.auteurId, nom: l.nom })}
        onFermer={() => setEtape(origine)}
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
          ? { type: 'lettre', texte, titre, destinataires: sujet ? [] : destinataires }
          : { ...media, visibilite };
        await onAjouter({ ouverture, media: contenu, sujet, repondA: reponse ? reponse.id : null });

        if (reponse) {
          onFinReponse(); // retour à la liste des amis
          return;
        }
        if (sujet) {
          onFinSujet(); // retour au groupe
          return;
        }
        // On vide tout pour la prochaine capsule
        setTexte('');
        setTitre('');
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
      {/* Réponse à une lettre : on rappelle à qui on répond */}
      {reponse && !clavierOuvert && (
        <View style={styles.bandeau}>
          <Text style={styles.texteBandeau} numberOfLines={1}>Réponse à la lettre de {reponse.nom}</Text>
        </View>
      )}
      {/* Pour un groupe : photo ou vidéo seulement. Pour une réponse : lettre seulement */}
      {!clavierOuvert && !sujet && !reponse && <SelecteurType type={type} onChange={setType} />}

      {type === 'lettre' ? (
        <>
          {/* Lettre : la feuille + "pour qui" + la durée */}
          <ZoneLettre
            texte={texte}
            onChangeTexte={setTexte}
            titre={titre}
            onChangeTitre={setTitre}
            pour={pour}
            onChangePour={setPour}
            destinataires={destinataires}
            onChangeDestinataires={setDestinataires}
            duree={dureeLettre}
            onChangeDuree={setDureeLettre}
            clavierOuvert={clavierOuvert}
            destinataireFixe={reponse ? reponse.nom : null}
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
