import * as ImagePicker from 'expo-image-picker';

export async function pickLocalPhoto() {
  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, quality: 0.8 });
  return result.canceled ? null : result.assets[0]?.uri ?? null;
}
