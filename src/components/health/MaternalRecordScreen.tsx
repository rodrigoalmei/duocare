import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppScreenContainer } from '@/components/layout';
import { BackHeader } from '@/components/navigation';
import { ErrorState, LoadingState } from '@/components/system';
import { AppText, Card, Chip, PrimaryButton, TextField } from '@/components/ui';
import { colors } from '@/constants/colors';
import { spacing } from '@/constants/spacing';
import { useMaternalRecords } from '@/hooks/useMaternalRecords';
import { repositories } from '@/repositories';
import type { MaternalRecord } from '@/types';
import { formatLocalIsoDate, isValidIsoDate } from '@/utils/dates';

export function MaternalRecordScreen({ area }: { area: MaternalRecord['area'] }) {
  const isPostpartum = area === 'postpartum';
  const title = isPostpartum ? 'Acompanhamento pós-parto' : 'Saúde Perineal';
  const { data, loading, error, refresh, setData } = useMaternalRecords(area);
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>('daily');
  const [date, setDate] = useState(() => formatLocalIsoDate(new Date()));
  const [bleeding, setBleeding] = useState('');
  const [discomfort, setDiscomfort] = useState('');
  const [observation, setObservation] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!isValidIsoDate(date) || (!bleeding.trim() && !discomfort.trim() && !observation.trim())) {
      setMessage('Informe uma data válida e pelo menos um campo.'); return;
    }
    setSaving(true);
    try {
      const next = await repositories.maternalRecords.add({ area, frequency: isPostpartum ? frequency : undefined, date, bleeding: isPostpartum ? bleeding.trim() : undefined, discomfort: isPostpartum ? discomfort.trim() : undefined, observation: observation.trim() });
      setData(next); setBleeding(''); setDiscomfort(''); setObservation(''); setMessage('Registro salvo neste dispositivo durante a sessão.');
    } catch (cause) { setMessage(cause instanceof Error ? cause.message : 'Não foi possível salvar.'); }
    finally { setSaving(false); }
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState title={`Não foi possível carregar ${title}`} description={error} hint="Tente novamente." actionLabel="Atualizar" onAction={() => void refresh()} />;
  return <AppScreenContainer scroll keyboard edges={['top', 'bottom', 'left', 'right']} contentStyle={styles.screen}>
    <BackHeader title={title} />
    <View style={styles.heading}><AppText variant="h1">{title}</AppText><AppText variant="body" color={colors.textSecondary}>Registre suas informações sem interpretação clínica.</AppText></View>
    <Card style={styles.form}>
      {isPostpartum ? <View style={styles.chips}><Chip label="Diário" selected={frequency === 'daily'} onPress={() => setFrequency('daily')} /><Chip label="Semanal" selected={frequency === 'weekly'} onPress={() => setFrequency('weekly')} /></View> : null}
      <TextField label="Data do registro" value={date} onChangeText={setDate} placeholder="AAAA-MM-DD" />
      {isPostpartum ? <><TextField label="Sangramento (descrição livre)" value={bleeding} onChangeText={setBleeding} /><TextField label="Dor ou desconforto (descrição livre)" value={discomfort} onChangeText={setDiscomfort} /></> : null}
      <TextField label={isPostpartum ? 'Observação' : 'Informações e observações'} value={observation} onChangeText={setObservation} multiline placeholder="Escreva o que deseja registrar" />
      <PrimaryButton label="Salvar registro" loading={saving} onPress={() => void save()} />
      {message ? <AppText variant="caption" color={colors.textSecondary}>{message}</AppText> : null}
    </Card>
    <View style={styles.heading}><AppText variant="h3">Histórico</AppText>{!data?.length ? <AppText variant="body" color={colors.textSecondary}>Nenhum registro ainda.</AppText> : null}</View>
    {data?.map((item) => <Card key={item.id} style={styles.entry}><AppText variant="label">{item.date}{item.frequency ? ` · ${item.frequency === 'daily' ? 'Diário' : 'Semanal'}` : ''}</AppText>{item.bleeding ? <AppText variant="body">Sangramento: {item.bleeding}</AppText> : null}{item.discomfort ? <AppText variant="body">Dor/desconforto: {item.discomfort}</AppText> : null}{item.observation ? <AppText variant="body">{item.observation}</AppText> : null}</Card>)}
    <Card><AppText variant="body" color={colors.textSecondary}>Campos e conteúdos definitivos dependem de validação profissional.</AppText></Card>
  </AppScreenContainer>;
}
const styles = StyleSheet.create({ screen: { gap: spacing[5] }, heading: { gap: spacing[2] }, form: { gap: spacing[3] }, chips: { flexDirection: 'row', gap: spacing[2] }, entry: { gap: spacing[2] } });
