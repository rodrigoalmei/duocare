import type { Href } from 'expo-router';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { HealthChartCard } from '@/components/health';
import { AppScreenContainer } from '@/components/layout';
import { BackHeader } from '@/components/navigation';
import { EmptyState, ErrorState, LoadingState } from '@/components/system';
import { AppText, Card } from '@/components/ui';
import { colors } from '@/constants/colors';
import { spacing } from '@/constants/spacing';
import { useSleepDetail } from '@/hooks/useHealthDetails';

export default function SleepDetailScreen() {
  const router = useRouter();
  const { data, loading, error, refresh } = useSleepDetail();

  if (loading) return <LoadingState />;
  if (error) return <ErrorState title="Não foi possível carregar o sono" description={error} hint="Tente novamente." actionLabel="Atualizar" onAction={() => void refresh()} />;
  if (!data) return <EmptyState title="Sem dados de sono" description="Não há dispositivo com dados de sono conectado, ou ainda não há dados disponíveis." hint="Conecte um dispositivo para acompanhar o sono da mãe." actionLabel="Ver dispositivos" onAction={() => router.push('/devices' as Href)} />;

  return <AppScreenContainer scroll edges={['top', 'bottom', 'left', 'right']} contentStyle={styles.screen}>
    <BackHeader title="Sono da mãe" />
    <View style={styles.section}><AppText variant="h1">Sono da mãe</AppText><AppText variant="body" color={colors.textSecondary}>Acompanhamento por dispositivo. A integração com wearables ainda não está disponível.</AppText></View>
    <Card style={styles.section}>
      <AppText variant="h3">{data.value}</AppText>
      <AppText variant="caption" color={colors.textSecondary}>{data.source === 'demonstrative' ? 'Dado demonstrativo de wearable · sem sincronização real' : 'Dado do dispositivo conectado'}</AppText>
      <AppText variant="body" color={colors.textSecondary}>{data.description}</AppText>
    </Card>
    <HealthChartCard title="Sono ao longo da semana" demonstrative={data.source === 'demonstrative'} values={data.chartValues} labels={['S', 'T', 'Q', 'Q', 'S', 'S', 'D']} />
  </AppScreenContainer>;
}

const styles = StyleSheet.create({ screen: { gap: spacing[5] }, section: { gap: spacing[3] } });
