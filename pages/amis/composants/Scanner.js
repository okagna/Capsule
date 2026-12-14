import { useState } from 'react';
import { StyleSheet, Text, View, Pressable, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { lireQRCode } from '../../../donnees/profil';
import { supabase } from '../../../utils/supabase';
import { useDonnees } from '../../../utils/donnees';

// Écran caméra qui lit le QR code d'un ami
export default function Scanner({ moi, onRetour, onMonQRCode }) {
  const [permission, demanderPermission] = useCameraPermissions();
  // Une fois un code lu, on arrête de scanner (sinon la caméra le lit 30 fois par seconde)
  const [enPause, setEnPause] = useState(false);
  const { recharger } = useDonnees();

  const reprendre = () => setEnPause(false);

  const codeLu = async ({ data }) => {
    setEnPause(true);
    const id = lireQRCode(data);

    if (!id) {
      Alert.alert('Code inconnu', 'Ce QR code ne vient pas de Capsule.', [{ text: 'OK', onPress: reprendre }]);
      return;
    }
    if (id === moi.id) {
      Alert.alert('C’est toi 😄', 'Fais scanner ce code à un ami plutôt.', [{ text: 'OK', onPress: reprendre }]);
      return;
    }

    // 1. La personne existe-t-elle ?
    const { data: personne } = await supabase.from('profils').select('id, pseudo').eq('id', id).maybeSingle();
    if (!personne) {
      Alert.alert('Profil introuvable', 'Ce compte n’existe plus.', [{ text: 'OK', onPress: reprendre }]);
      return;
    }

    // 2. Y a-t-il déjà un lien entre nous (dans un sens ou dans l'autre) ?
    const { data: lien } = await supabase
      .from('amities')
      .select('id, statut, demandeur_id')
      .or(`and(demandeur_id.eq.${moi.id},ami_id.eq.${id}),and(demandeur_id.eq.${id},ami_id.eq.${moi.id})`)
      .maybeSingle();

    if (lien && lien.statut === 'acceptee') {
      Alert.alert('Déjà ami', `@${personne.pseudo} fait déjà partie de tes amis.`, [{ text: 'OK', onPress: reprendre }]);
      return;
    }
    if (lien && lien.demandeur_id === moi.id) {
      Alert.alert('Déjà demandé', `Ta demande à @${personne.pseudo} attend sa réponse.`, [{ text: 'OK', onPress: reprendre }]);
      return;
    }
    if (lien) {
      // C'est elle qui m'avait demandé : scanner son code = accepter
      Alert.alert('Accepter ?', `@${personne.pseudo} t’a déjà envoyé une demande.`, [
        { text: 'Plus tard', style: 'cancel', onPress: reprendre },
        {
          text: 'Accepter',
          onPress: async () => {
            const { error } = await supabase.from('amities').update({ statut: 'acceptee' }).eq('id', lien.id);
            if (error) Alert.alert('Oups', error.message, [{ text: 'OK', onPress: reprendre }]);
            else {
              recharger();
              Alert.alert('C’est fait 🎉', `Toi et @${personne.pseudo} êtes amis.`, [{ text: 'OK', onPress: onRetour }]);
            }
          },
        },
      ]);
      return;
    }

    // 3. Aucun lien : on envoie une demande d'ami
    Alert.alert('Ajouter cette personne ?', `Une demande d’ami sera envoyée à @${personne.pseudo}.`, [
      { text: 'Annuler', style: 'cancel', onPress: reprendre },
      {
        text: 'Envoyer',
        onPress: async () => {
          const { error } = await supabase.from('amities').insert({ demandeur_id: moi.id, ami_id: id });
          if (error) {
            Alert.alert('Oups', error.message, [{ text: 'OK', onPress: reprendre }]);
            return;
          }
          recharger();
          Alert.alert('Demande envoyée', 'Elle apparaîtra quand la personne aura accepté.', [
            { text: 'OK', onPress: onRetour },
          ]);
        },
      },
    ]);
  };

  // 1) On ne sait pas encore si on a le droit d'utiliser la caméra
  if (!permission) return <View style={styles.noir} />;

  // 2) Pas encore autorisé : on explique et on demande
  if (!permission.granted) {
    return (
      <View style={styles.demande}>
        <Ionicons name="camera-outline" size={56} color="#7D4CF0" />
        <Text style={styles.titreDemande}>Accès à la caméra</Text>
        <Text style={styles.texteDemande}>Capsule a besoin de la caméra pour scanner le QR code de tes amis.</Text>
        <Pressable onPress={demanderPermission} style={styles.boutonDemande}>
          <Text style={styles.texteBouton}>Autoriser</Text>
        </Pressable>
        <Pressable onPress={onRetour} hitSlop={10}>
          <Text style={styles.annuler}>Annuler</Text>
        </Pressable>
      </View>
    );
  }

  // 3) Autorisé : la caméra en plein écran
  return (
    <View style={styles.noir}>
      <CameraView
        style={styles.plein}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={enPause ? undefined : codeLu}
      />

      {/* Par-dessus la caméra : le cadre et les boutons */}
      <View style={styles.plein} pointerEvents="box-none">
        <View style={styles.entete}>
          <Pressable onPress={onRetour} hitSlop={10} style={styles.rond}>
            <Ionicons name="close" size={26} color="#fff" />
          </Pressable>
        </View>

        <View style={styles.zoneCadre} pointerEvents="none">
          <View style={styles.cadre} />
          <Text style={styles.consigne}>Place le QR code d’un ami dans le cadre</Text>
        </View>

        <Pressable onPress={onMonQRCode} style={styles.boutonMonCode}>
          <Ionicons name="qr-code" size={20} color="#1E1B4B" />
          <Text style={styles.texteMonCode}>Mon QR code</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  noir: { flex: 1, backgroundColor: '#000' },
  plein: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  entete: { paddingTop: 60, paddingHorizontal: 20 },
  rond: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center',
  },
  zoneCadre: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  cadre: { width: 250, height: 250, borderRadius: 32, borderWidth: 4, borderColor: '#FFFFFF' },
  consigne: { marginTop: 20, fontSize: 16, fontWeight: '600', color: '#fff' },
  boutonMonCode: {
    alignSelf: 'center', marginBottom: 60,
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 22, height: 50, borderRadius: 25, backgroundColor: '#FFFFFF',
  },
  texteMonCode: { fontSize: 16, fontWeight: '700', color: '#1E1B4B' },
  demande: {
    flex: 1, backgroundColor: '#EEEAFB', justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 30, gap: 14,
  },
  titreDemande: { fontSize: 22, fontWeight: 'bold', color: '#1E1B4B' },
  texteDemande: { fontSize: 15, color: '#5B5675', textAlign: 'center' },
  boutonDemande: {
    marginTop: 10, height: 56, alignSelf: 'stretch', borderRadius: 28,
    backgroundColor: '#7D4CF0', justifyContent: 'center', alignItems: 'center',
  },
  texteBouton: { fontSize: 17, fontWeight: '700', color: '#fff' },
  annuler: { fontSize: 16, color: '#5B5675', marginTop: 6 },
});
