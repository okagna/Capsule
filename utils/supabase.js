import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// Les clés viennent du fichier .env (jamais écrites en dur dans le code)
// Le préfixe EXPO_PUBLIC_ permet à Expo de les rendre lisibles ici
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const cle = process.env.EXPO_PUBLIC_SUPABASE_KEY;

if (!url || !cle) {
  console.warn('Supabase : URL ou clé manquante dans le fichier .env');
}

// Le client Supabase, à importer partout où on parle à la base :
// import { supabase } from '../utils/supabase';
export const supabase = createClient(url, cle, {
  auth: {
    storage: AsyncStorage, // garde la session sur le téléphone
    autoRefreshToken: true, // renouvelle la connexion tout seul
    persistSession: true, // l'utilisateur reste connecté après avoir fermé l'appli
    detectSessionInUrl: false, // utile seulement sur le web
  },
});
