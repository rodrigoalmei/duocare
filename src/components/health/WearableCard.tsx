import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { colors } from '@/constants/colors';
import { radius } from '@/constants/radius';
import { spacing } from '@/constants/spacing';
import type { WearableDevice } from '@/types';

import { AppText } from '../ui';

export function WearableCard({
  device,
  onPress,
  style,
}: {
  device: WearableDevice;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const content = <>
      <View style={styles.iconCircle}>
        <Ionicons name="watch-outline" size={22} color={colors.text} />
      </View>
      <View style={styles.copy}>
        <AppText variant="caption" color={colors.status.info} style={styles.kicker}>
          {device.demonstrative ? 'DISPOSITIVO DEMONSTRATIVO' : 'DISPOSITIVO CONECTADO'}
        </AppText>
        <AppText variant="title">{device.name}</AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          {device.lastSync}
        </AppText>
      </View>
      {onPress ? <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} /> : null}
    </>;

  const accessibilityLabel = `${device.demonstrative ? 'Dispositivo demonstrativo' : 'Dispositivo conectado'}: ${device.name}`;
  if (!onPress) return <View accessibilityLabel={accessibilityLabel} style={[styles.card, style]}>{content}</View>;

  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress} style={({ pressed }) => [styles.card, style, pressed && styles.pressed]}>{content}</Pressable>;
}

const styles = StyleSheet.create({
  card: { width: '100%', minHeight: 94, flexDirection: 'row', alignItems: 'center', gap: spacing[3], padding: spacing[4], borderRadius: radius.lg, backgroundColor: colors.status.infoSurface },
  iconCircle: { width: 48, height: 48, borderRadius: radius.full, backgroundColor: colors.brand.contrastBlue, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, minWidth: 0, gap: spacing[1] },
  kicker: { fontFamily: 'Inter_600SemiBold' },
  pressed: { opacity: 0.78 },
});
