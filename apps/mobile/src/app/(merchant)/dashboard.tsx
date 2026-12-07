import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppLogo } from '@/components/ui/app-logo';
import { AppText } from '@/components/ui/app-text';
import { useTheme } from '@/hooks/use-theme';
import { spacing } from '@/constants/theme';

export default function MerchantDashboardScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppLogo size="lg" tagline />

      <View style={styles.content}>
        <AppText variant="heading1">Welcome to Connective!</AppText>

        <AppText color="textSecondary">Your business, connected.</AppText>

        <AppText variant="body">Your merchant workspace is ready.</AppText>
      </View>

      <Pressable
        style={[styles.catalogueCard, { backgroundColor: colors.surface }]}
        onPress={() => router.push('/(merchant)/catalogue')}
      >
        <AppText variant="heading2">Catalogue</AppText>

        <AppText color="textSecondary">Add and manage your products.</AppText>

        <AppText color="primary">Manage catalogue →</AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing['2xl'],
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing['3xl'],
  },
  content: {
    width: '100%',
    gap: spacing.md,
  },
  catalogueCard: {
    width: '100%',
    padding: spacing.lg,
    borderRadius: 16,
    gap: spacing.sm,
  },
});
