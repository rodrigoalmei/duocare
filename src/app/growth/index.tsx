import type { Href } from 'expo-router';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { HealthChartCard } from '@/components/health';
import { AppScreenContainer, ResponsiveGrid } from '@/components/layout';
import { BackHeader } from '@/components/navigation';
import { ErrorState, LoadingState } from '@/components/system';
import { AppText, Card, Chip, PrimaryButton, TextField } from '@/components/ui';
import { colors } from '@/constants/colors';
import { spacing } from '@/constants/spacing';
import { useData } from '@/contexts/DataContext';
import { useBabyDevelopment, useGrowth } from '@/hooks/useBabyDevelopment';
import { repositories } from '@/repositories';
import { formatLocalIsoDate, isValidIsoDate } from '@/utils/dates';

export default function GrowthScreen() {
  const router = useRouter();
  const { updateBaby } = useData();
  const growth = useGrowth();
  const development = useBabyDevelopment();
  const [date, setDate] = useState(() => formatLocalIsoDate(new Date()));
  const [weight, setWeight] = useState('');
  const [length, setLength] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [period, setPeriod] = useState('0–3 meses');
  const records = growth.data?.records ?? [];
  const milestones = development.data?.milestones ?? [];
  const selectedMilestones = milestones.filter((item) => item.title === period);

  const save = async () => {
    const parsedWeight = Number(weight.replace(',', '.'));
    const parsedLength = Number(length.replace(',', '.'));
    if (!isValidIsoDate(date) || !Number.isFinite(parsedWeight) || !Number.isFinite(parsedLength) || parsedWeight <= 0 || parsedLength <= 0) { setMessage('Informe data, peso e comprimento válidos.'); return; }
    setSaving(true);
    try {
      const next = await repositories.growth.addRecord({ date, weight: parsedWeight, length: parsedLength });
      growth.setData(next);
      await updateBaby({ weightLabel: `Peso ${parsedWeight} kg`, lengthLabel: `Comprimento ${parsedLength} cm` });
      setWeight(''); setLength(''); setConfirm(false); setMessage('Registro adicionado ao histórico.');
    } catch (cause) { setMessage(cause instanceof Error ? cause.message : 'Não foi possível salvar.'); }
    finally { setSaving(false); }
  };
  const requestSave = () => {
    const parsedWeight = Number(weight.replace(',', '.'));
    const parsedLength = Number(length.replace(',', '.'));
    if (!isValidIsoDate(date) || !Number.isFinite(parsedWeight) || !Number.isFinite(parsedLength) || parsedWeight <= 0 || parsedLength <= 0) { setMessage('Informe data, peso e comprimento válidos.'); return; }
    setMessage('');
    setConfirm(true);
  };
  if (growth.loading || development.loading) return <LoadingState />;
  if (growth.error || development.error) return <ErrorState title="Não foi possível carregar os dados do bebê" description={growth.error ?? development.error ?? ''} hint="Tente novamente." actionLabel="Atualizar" onAction={() => void Promise.all([growth.refresh(), development.refresh()])} />;
  return <AppScreenContainer scroll keyboard edges={['top', 'bottom', 'left', 'right']} contentStyle={styles.screen}>
    <BackHeader title="Crescimento e Desenvolvimento" />
    <View style={styles.section}><AppText variant="h1">Crescimento e Desenvolvimento</AppText><AppText variant="body" color={colors.textSecondary}>Registros do bebê sem interpretação clínica.</AppText></View>
    <Card style={styles.section}><AppText variant="label">Sobre o ritmo do bebê</AppText><AppText variant="body" color={colors.textSecondary}>Cada bebê se desenvolve no seu próprio ritmo. Os marcos abaixo representam períodos de referência para acompanhar o desenvolvimento.</AppText></Card>
    <View style={styles.section}><AppText variant="h3">Peso e comprimento</AppText><Card style={styles.section}><TextField label="Data" value={date} onChangeText={(value) => { setDate(value); setMessage(''); setConfirm(false); }} placeholder="AAAA-MM-DD" /><TextField label="Peso (kg)" value={weight} onChangeText={(value) => { setWeight(value); setMessage(''); setConfirm(false); }} keyboardType="decimal-pad" /><TextField label="Comprimento (cm)" value={length} onChangeText={(value) => { setLength(value); setMessage(''); setConfirm(false); }} keyboardType="decimal-pad" /><PrimaryButton label="Adicionar registro" loading={saving} onPress={requestSave} />{confirm ? <Card style={styles.section}><AppText variant="body">Deseja realmente atualizar essas informações?</AppText><View style={styles.chips}><Chip label="Cancelar" onPress={() => setConfirm(false)} /><Chip label="Confirmar" onPress={() => void save()} /></View></Card> : null}{message ? <AppText variant="caption">{message}</AppText> : null}</Card></View>
    {records.length ? <><HealthChartCard title="Peso (kg)" demonstrative={false} values={records.map((item) => item.weight)} labels={records.map((item) => item.date.slice(5))} /><HealthChartCard title="Comprimento (cm)" demonstrative={false} values={records.map((item) => item.length)} labels={records.map((item) => item.date.slice(5))} /></> : <Card><AppText variant="body" color={colors.textSecondary}>Nenhuma medida registrada ainda.</AppText></Card>}
    <View style={styles.section}><AppText variant="h3">Histórico de medidas</AppText>{records.map((item) => <Card key={item.id}><AppText variant="body">{item.date} · {item.weight} kg · {item.length} cm</AppText></Card>)}</View>
    <View style={styles.section}><AppText variant="h3">Marcos do desenvolvimento</AppText><View style={styles.chips}>{['0–3 meses', '4–6 meses', '7–9 meses', '10–12 meses'].map((label) => <Chip key={label} label={label} selected={period === label} onPress={() => setPeriod(label)} />)}</View><ResponsiveGrid smallPhoneColumns={1} phoneColumns={1} tabletColumns={2} largeTabletColumns={2}>{selectedMilestones.map((item) => <Card key={item.id} style={styles.section}><AppText variant="title">{item.title}</AppText><AppText variant="body" color={colors.textSecondary}>{item.description}</AppText></Card>)}</ResponsiveGrid></View>
    {development.data?.featuredContent ? <Card style={styles.section}><AppText variant="h3">Conteúdo relacionado</AppText><AppText variant="body">{development.data.featuredContent.title}</AppText><PrimaryButton label="Ver conteúdo" onPress={() => router.push('/content' as Href)} /></Card> : null}
    <PrimaryButton label="Ver atividades para estimular" onPress={() => router.push('/exercises?tab=baby' as Href)} />
  </AppScreenContainer>;
}
const styles = StyleSheet.create({ screen: { gap: spacing[5] }, section: { gap: spacing[3] }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] } });
