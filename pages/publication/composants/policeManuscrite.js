import { Platform } from 'react-native';

// Une police "écrite à la main" déjà présente sur le téléphone (rien à installer)
export const POLICE_MANUSCRITE = Platform.select({
  ios: 'Snell Roundhand',
  android: 'casual',
  default: undefined,
});
