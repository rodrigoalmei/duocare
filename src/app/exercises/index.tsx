import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppScreenContainer, ResponsiveGrid } from '@/components/layout';
import { BackHeader } from '@/components/navigation';
import { ErrorState, LoadingState } from '@/components/system';
import { AppText, Card, Chip, PrimaryButton } from '@/components/ui';
import { colors } from '@/constants/colors';
import { spacing } from '@/constants/spacing';
import { useExercises } from '@/hooks/useContentDomains';
import { repositories } from '@/repositories';
import { formatLocalIsoDate } from '@/utils/dates';

export default function ExercisesScreen() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const [selected, setSelected] = useState<'mother' | 'baby'>(params.tab === 'baby' ? 'baby' : 'mother');
  const [message, setMessage] = useState('');
  const { data, loading, error, refresh, setData } = useExercises();
  const today = formatLocalIsoDate(new Date());
  const items = (data ?? []).filter((item) => item.audience === selected);
  const done = items.filter((item) => item.completedAt && formatLocalIsoDate(new Date(item.completedAt)) === today);
  const toggle = async (id: string, completed: boolean) => {
    try { setData(await repositories.exercises.setCompleted(id, !completed)); setMessage('Registro atualizado nesta sessão.'); }
    catch (cause) { setMessage(cause instanceof Error ? cause.message : 'Não foi possível atualizar.'); }
  };
  if (loading) return <LoadingState />;
  if (error) return <ErrorState title="Não foi possível carregar os exercícios" description={error} hint="Tente novamente." actionLabel="Atualizar" onAction={() => void refresh()} />;
  return <AppScreenContainer scroll edges={['top', 'bottom', 'left', 'right']} contentStyle={styles.screen}>
    <BackHeader title="Exercícios" />
    <View style={styles.section}><AppText variant="h1">Exercícios</AppText><AppText variant="body" color={colors.textSecondary}>Atividades demonstrativas sem prescrição.</AppText></View>
    <View style={styles.tabs}><Chip label="Mãe" selected={selected === 'mother'} onPress={() => { setSelected('mother'); setMessage(''); }} /><Chip label="Bebê" selected={selected === 'baby'} onPress={() => { setSelected('baby'); setMessage(''); }} /></View>
    {selected === 'mother' ? <Card style={styles.section}><AppText variant="h3">Exercícios que fiz hoje</AppText><AppText variant="body" color={colors.textSecondary}>{done.length ? done.map((item) => item.title).join(' · ') : 'Nenhum exercício marcado hoje.'}</AppText></Card> : <Card><AppText variant="body" color={colors.textSecondary}>Atividades de estímulo aguardam validação profissional.</AppText></Card>}
    <ResponsiveGrid smallPhoneColumns={1} phoneColumns={1} tabletColumns={2} largeTabletColumns={2}>
      {items.map((item) => {
        const completed = item.completedAt ? formatLocalIsoDate(new Date(item.completedAt)) === today : false;
        return <Card key={item.id} style={styles.activity}><AppText variant="caption" color={colors.brand.coral}>{selected === 'baby' ? 'ATIVIDADE DEMONSTRATIVA' : completed ? 'REALIZADO HOJE' : 'NÃO REALIZADO'}</AppText><AppText variant="title">{item.title}</AppText><AppText variant="body" color={colors.textSecondary}>{item.description}</AppText>{selected === 'mother' ? <PrimaryButton label={completed ? 'Desmarcar' : 'Marcar como realizado'} onPress={() => void toggle(item.id, completed)} /> : null}</Card>;
      })}
    </ResponsiveGrid>
    {selected === 'mother' ? <View style={styles.section}><AppText variant="h3">Histórico simples</AppText>{(data ?? []).filter((item) => item.audience === 'mother' && item.completedAt).map((item) => <Card key={item.id}><AppText variant="body">{item.title} · {item.completedAt?.slice(0, 10)}</AppText></Card>)}</View> : null}
    {message ? <AppText variant="caption">{message}</AppText> : null}
  </AppScreenContainer>;
}
const styles = StyleSheet.create({ screen: { gap: spacing[5] }, section: { gap: spacing[3] }, tabs: { flexDirection: 'row', gap: spacing[2] }, activity: { minHeight: 190, gap: spacing[3] } });
