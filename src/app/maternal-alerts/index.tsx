import { StyleSheet, View } from 'react-native';
import { AppScreenContainer } from '@/components/layout';
import { BackHeader } from '@/components/navigation';
import { AppText, Card } from '@/components/ui';
import { colors } from '@/constants/colors';
import { spacing } from '@/constants/spacing';

export default function MaternalAlertsScreen() {
  return <AppScreenContainer scroll edges={['top', 'bottom', 'left', 'right']} contentStyle={styles.screen}>
    <BackHeader title="Sinais de Alerta" />
    <View style={styles.section}><AppText variant="h1">Sinais de Alerta</AppText><AppText variant="body" color={colors.textSecondary}>Conteúdos de orientação sobre saúde materna. Esta área não faz diagnóstico.</AppText></View>
    {['Mastite', 'Vermelhidão', 'Outros sinais'].map((title) => <Card key={title} style={styles.section}><AppText variant="title">{title}</AppText><AppText variant="body" color={colors.textSecondary}>Conteúdo aguardando validação profissional.</AppText></Card>)}
  </AppScreenContainer>;
}
const styles = StyleSheet.create({ screen: { gap: spacing[5] }, section: { gap: spacing[2] } });
