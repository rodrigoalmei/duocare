import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { HealthChartCard } from '@/components/health';
import { AppScreenContainer } from '@/components/layout';
import { BackHeader } from '@/components/navigation';
import { ErrorState, LoadingState } from '@/components/system';
import { AppText, Card, PrimaryButton, TextField } from '@/components/ui';
import { colors } from '@/constants/colors';
import { spacing } from '@/constants/spacing';
import { useSleepDetail } from '@/hooks/useHealthDetails';
import { useRepositoryQuery } from '@/hooks/useRepositoryQuery';
import { repositories } from '@/repositories';

export default function SleepDetailScreen() {
  const detail = useSleepDetail();
  const loader = useCallback(() => repositories.healthDetails.listSleepRecords(), []);
  const records = useRepositoryQuery(loader);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [duration, setDuration] = useState('');
  const [message, setMessage] = useState('');
  const save = async () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !duration.trim()) { setMessage('Informe data e duração.'); return; }
    try { records.setData(await repositories.healthDetails.saveSleepRecord({ date, duration: duration.trim() })); setMessage('Registro manual salvo nesta sessão.'); }
    catch (cause) { setMessage(cause instanceof Error ? cause.message : 'Não foi possível salvar.'); }
  };
  if (detail.loading || records.loading) return <LoadingState />;
  if (detail.error || records.error) return <ErrorState title="Não foi possível carregar o sono" description={detail.error ?? records.error ?? ''} hint="Tente novamente." actionLabel="Atualizar" onAction={() => void Promise.all([detail.refresh(), records.refresh()])} />;
  return <AppScreenContainer scroll keyboard edges={['top', 'bottom', 'left', 'right']} contentStyle={styles.screen}>
    <BackHeader title="Sono da mãe" />
    <View style={styles.section}><AppText variant="h1">Sono da mãe</AppText><AppText variant="body" color={colors.textSecondary}>Registros manuais e dados demonstrativos do dispositivo.</AppText></View>
    {detail.data ? <Card style={styles.section}><AppText variant="h3">{detail.data.value}</AppText><AppText variant="caption">Sincronizado do dispositivo · demonstrativo</AppText><AppText variant="body" color={colors.textSecondary}>{detail.data.description}</AppText></Card> : null}
    {detail.data ? <HealthChartCard title="Sono demonstrativo" values={detail.data.chartValues} labels={['S', 'T', 'Q', 'Q', 'S', 'S', 'D']} /> : null}
    <Card style={styles.section}><AppText variant="h3">Registro manual</AppText><TextField label="Data" value={date} onChangeText={setDate} placeholder="AAAA-MM-DD" /><TextField label="Duração do sono" value={duration} onChangeText={setDuration} placeholder="Ex.: 7 h 30 min" /><PrimaryButton label="Salvar sono" onPress={() => void save()} />{message ? <AppText variant="caption">{message}</AppText> : null}</Card>
    <View style={styles.section}><AppText variant="h3">Histórico</AppText>{records.data?.length ? records.data.map((item) => <Card key={item.id} style={styles.section}><AppText variant="label">{item.date} · {item.duration}</AppText><AppText variant="caption" color={colors.textSecondary}>{item.source === 'manual' ? 'Informado manualmente' : 'Sincronizado do dispositivo'}</AppText></Card>) : <AppText variant="body" color={colors.textSecondary}>Nenhum registro manual ainda.</AppText>}</View>
  </AppScreenContainer>;
}
const styles = StyleSheet.create({ screen: { gap: spacing[5] }, section: { gap: spacing[3] } });
