import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Href } from 'expo-router';
import { useRouter } from 'expo-router';

import { BabySummaryCard } from '@/components/baby';
import { AppScreenContainer } from '@/components/layout';
import { BackHeader } from '@/components/navigation';
import { EmptyState, ErrorState, LoadingState } from '@/components/system';
import { AppText, Card, PrimaryButton, TextField } from '@/components/ui';
import { colors } from '@/constants/colors';
import { spacing } from '@/constants/spacing';
import { useData } from '@/contexts/DataContext';
import { useResponsive } from '@/hooks/useResponsive';
import { pickLocalPhoto } from '@/hooks/useLocalPhotoPicker';
import { useGrowth } from '@/hooks/useBabyDevelopment';
import type { BabyProfile } from '@/types';
import { isValidBirthDate } from '@/utils/dates';

export default function EditBabyScreen() {
  const router = useRouter();
  const growth = useGrowth();
  const { isTabletLayout } = useResponsive();
  const { baby, loading, error, refresh, updateBaby } = useData();

  if (loading) return <LoadingState />;
  if (error) return <ErrorState title="Não foi possível carregar os dados do bebê" description={error} hint="Tente novamente." actionLabel="Tentar novamente" onAction={() => void refresh()} />;
  if (!baby) return <EmptyState title="Dados do bebê não encontrados" description="Ainda não há dados para editar." hint="Atualize para verificar novamente." actionLabel="Atualizar" onAction={() => void refresh()} />;
  return <EditBabyForm key={baby.id} baby={baby} isTabletLayout={isTabletLayout} updateBaby={updateBaby} records={growth.data?.records ?? []} onOpenHistory={() => router.push('/growth' as Href)} />;
}

function EditBabyForm({ baby, isTabletLayout, updateBaby, records, onOpenHistory }: {
  baby: BabyProfile;
  isTabletLayout: boolean;
  updateBaby: (profile: Partial<BabyProfile>) => Promise<BabyProfile>;
  records: { id: string; date: string; weight: number; length: number }[];
  onOpenHistory: () => void;
}) {
  const [name, setName] = useState(baby.name);
  const [date, setDate] = useState(baby.birthDate ?? '');
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string>();
  const [confirm, setConfirm] = useState(false);
  const changePhoto = async () => {
    try { const uri = await pickLocalPhoto(); if (uri) await updateBaby({ avatar: { uri } }); }
    catch (cause) { setSaveError(cause instanceof Error ? cause.message : 'Não foi possível alterar a foto.'); }
  };

  const save = async () => {
    setSubmitted(true);
    setSaved(false);
    setSaveError(undefined);
    if (name.trim().length < 2 || !isValidBirthDate(date)) return;
    setSaving(true);
    try {
      await updateBaby({ name: name.trim(), birthDate: date.trim() });
      setSaved(true);
    } catch (cause) {
      setSaveError(cause instanceof Error ? cause.message : 'Não foi possível salvar as alterações.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppScreenContainer scroll keyboard edges={['top', 'bottom', 'left', 'right']} maxWidth={900} contentStyle={styles.screen}>
      <BackHeader title="Editar dados do bebê" />
      <View style={styles.heading}><AppText variant="caption" color={colors.status.warning}>MEU BEBÊ</AppText><AppText variant="h1">Editar dados do bebê</AppText><AppText variant="bodyLarge" color={colors.textSecondary}>Informações agrupadas em um espaço dedicado.</AppText></View>
      <BabySummaryCard baby={baby} />
      <Card style={styles.notice}><AppText variant="label">{baby.name}</AppText><AppText variant="body">Nascimento: {baby.birthDate ?? 'Não informado'}</AppText><AppText variant="body">{baby.weightLabel} · {baby.lengthLabel}</AppText><AppText variant="caption">{records.length} registros de medidas</AppText></Card>
      <PrimaryButton label="Alterar foto do bebê" onPress={() => void changePhoto()} />
      <View style={[styles.formRow, isTabletLayout && styles.formRowTablet]}><View style={styles.field}><TextField label="Nome" value={name} onChangeText={setName} error={submitted && name.trim().length < 2 ? 'Informe o nome do bebê.' : undefined} /></View><View style={styles.field}><TextField label="Data de nascimento" placeholder="DD/MM/AAAA" value={date} onChangeText={setDate} error={submitted && !isValidBirthDate(date) ? 'Informe uma data válida em DD/MM/AAAA.' : undefined} keyboardType="numbers-and-punctuation" /></View></View>
      <TextField label="Informações adicionais" placeholder="Campos sujeitos à validação" helperText="Nenhuma classificação clínica será gerada." multiline />
      <Card style={styles.notice}><AppText variant="label">Feedback de edição</AppText><AppText variant="body" color={colors.textSecondary}>{saveError ?? (saved ? 'Alterações salvas.' : 'Alterações ainda não salvas.')}</AppText></Card>
      <PrimaryButton label="Editar dados do bebê · Salvar alterações" loading={saving} onPress={() => setConfirm(true)} />
      {confirm ? <Card style={styles.notice}><AppText variant="body">Deseja realmente atualizar essas informações?</AppText><PrimaryButton label="Confirmar" onPress={() => { setConfirm(false); void save(); }} /><PrimaryButton label="Cancelar" onPress={() => setConfirm(false)} /></Card> : null}
      <PrimaryButton label="Ver histórico de peso e comprimento" onPress={onOpenHistory} />
    </AppScreenContainer>
  );
}
const styles = StyleSheet.create({ screen: { gap: spacing[5] }, heading: { gap: spacing[2] }, formRow: { gap: spacing[4] }, formRowTablet: { flexDirection: 'row' }, field: { flex: 1, minWidth: 0 }, notice: { gap: spacing[1], backgroundColor: colors.neutral[100] } });
