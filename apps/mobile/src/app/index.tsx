import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppLogo } from '@/components/ui/app-logo';
import { AppText } from '@/components/ui/app-text';
import { useTheme } from '@/hooks/use-theme';
import { spacing } from '@/constants/theme';
import { authClient } from '@/lib/auth-client';
import { apiRequest } from '@/lib/api';


const STORAGE_KEY = 'connective_cookie';

type OnboardingStatusResponse = {
  success: boolean;
  data: {
    hasOrganization: boolean;
    onboardingStatus: string;
    organization: {
      id: string;
      businessName: string;
      businessCategory: 'CLOTHING' | 'SALON_SPA_WELLNESS';
      onboardingStatus: string;
    } | null;
  };
};

export default function HomeScreen() {
  const router = useRouter();

  const [isReady, setIsReady] = useState(false);

  const { colors } = useTheme();

  useEffect(() => {
    let active = true;

const initializeApp = async () => {
  try {
    const cookie = await SecureStore.getItemAsync(STORAGE_KEY);

    if (!active) return;

    // No stored session: send the user to login.
    if (!cookie) {
      router.replace('/(auth)/login');
      return;
    }

    // Verify the user's authentication session.
    const { data, error } = await authClient.getSession();

    if (!active) return;

    // The session is definitely invalid.
    if (!error && !data?.session) {
      await SecureStore.deleteItemAsync(STORAGE_KEY);

      if (active) {
        router.replace('/(auth)/login');
      }

      return;
    }

    // Authenticated users enter the merchant dashboard.
    // Onboarding decisions are handled by the signup flow.
    const response = await apiRequest<OnboardingStatusResponse>(
      '/onboarding/status'
    );

    if (!response.success || !response.data.hasOrganization) {
      router.replace('/(onboarding)/onboarding');
    } else {
      router.replace('/(merchant)/dashboard');
    }
  } catch (error) {
    console.error('App initialization failed:', error);

    if (active) {
      setIsReady(true);
    }
  }
};

    void initializeApp();

    return () => {
      active = false;
    };
  }, [router]);

  if (!isReady) {
    return null;
  }

return (
  <View style={[styles.catalogueCard, { backgroundColor: colors.surface }]}>
    <View style={styles.content}>
      <AppLogo size="lg" tagline />

      <AppText variant="heading1">Welcome to Connective!</AppText>

      <AppText color="textSecondary">Your merchant workspace is ready.</AppText>
    </View>

    <Pressable
      style={[styles.catalogueCard, { backgroundColor: colors.background }]}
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
