import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppInput } from '@/components/ui/app-input';
import { AppButton } from '@/components/ui/app-button';
import { AppText } from '@/components/ui/app-text';
import { AppLogo } from '@/components/ui/app-logo';
import { useTheme } from '@/hooks/use-theme';
import { authClient } from '@/lib/auth-client';
import { borderRadius, spacing } from '@/constants/theme';
import { apiRequest } from '@/lib/api';

type BusinessCategory = 'CLOTHING' | 'SALON_SPA_WELLNESS';
type ContactType = 'email' | 'phone';

type FormErrors = {
  businessName?: string;
  businessCategory?: string;
  ownerName?: string;
  contact?: string;
};

export default function OnboardingScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [businessName, setBusinessName] = useState('');
  const [businessCategory, setBusinessCategory] =
    useState<BusinessCategory | null>(null);
  const [ownerName, setOwnerName] = useState('');
  const [contactType, setContactType] = useState<ContactType>('email');
  const [contact, setContact] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let active = true;

    const loadUser = async () => {
      const { data } = await authClient.getSession();

      if (!active || !data?.user) return;

      const user = data.user;
      const email = user.email ?? '';

      const isPhoneAccount = email.endsWith('@phone.connective.invalid');

      setContactType(isPhoneAccount ? 'email' : 'phone');

      if (user.name && user.name !== user.phoneNumber) {
        setOwnerName(user.name);
      }
    };

    void loadUser();

    return () => {
      active = false;
    };
  }, []);

  const validateForm = () => {
    const nextErrors: FormErrors = {};

    if (businessName.trim().length < 2) {
      nextErrors.businessName =
        'Business name must contain at least 2 characters.';
    }

    if (!businessCategory) {
      nextErrors.businessCategory = 'Please select your business category.';
    }

    if (ownerName.trim().length < 2) {
      nextErrors.ownerName = 'Please enter your full name.';
    }

    if (contactType === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.trim())) {
        nextErrors.contact = 'Enter a valid business email.';
      }
    } else {
      const digits = contact.replace(/\D/g, '');

      if (digits.length < 8 || digits.length > 15) {
        nextErrors.contact = 'Enter a valid business phone number.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

const handleContinue = async () => {
  if (!validateForm()) return;

  setLoading(true);
  setSubmitError('');

  try {
    const payload = {
      businessName: businessName.trim(),
      businessCategory,
      ownerName: ownerName.trim(),

      contactEmail: contactType === 'email' ? contact.trim() : null,

      contactPhone: contactType === 'phone' ? contact.trim() : null,
    };

    const response = await apiRequest<{
      success: boolean;
      message: string;
      data: unknown;
    }>('/onboarding', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (!response.success) {
      throw new Error(response.message || 'Onboarding could not be completed.');
    }

    
   router.replace('/(merchant)/catalogue');
  } catch (error) {
    console.error('Onboarding submission failed:', error);

    setSubmitError(
      error instanceof Error
        ? error.message
        : 'Something went wrong. Please try again.'
    );
  } finally {
    setLoading(false);
  }
};

  const renderCategory = (
    category: BusinessCategory,
    title: string,
    description: string
  ) => {
    const selected = businessCategory === category;

    return (
      <Pressable
        key={category}
        onPress={() => {
          setBusinessCategory(category);
          setErrors((previous) => ({
            ...previous,
            businessCategory: undefined,
          }));
        }}
        accessibilityRole="radio"
        accessibilityState={{ checked: selected }}
        style={[
          styles.category,
          {
            backgroundColor: colors.surface,
            borderColor: selected ? colors.primary : colors.border,
            borderWidth: selected ? 2 : 1,
          },
        ]}
      >
        <View style={styles.categoryText}>
          <AppText variant="bodyMedium">{title}</AppText>
          <AppText variant="small" color="textSecondary">
            {description}
          </AppText>
        </View>

        <View
          style={[
            styles.radio,
            {
              borderColor: selected ? colors.primary : colors.border,
            },
          ]}
        >
          {selected ? (
            <View
              style={[styles.radioInner, { backgroundColor: colors.primary }]}
            />
          ) : null}
        </View>
      </Pressable>
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <AppLogo size="lg" />

      <View style={styles.heading}>
        <AppText variant="heading1">Let's set up your business.</AppText>

        <AppText variant="body" color="textSecondary">
          Tell us a little about your business to get started.
        </AppText>
      </View>

      <View style={styles.form}>
        <AppInput
          label="Business name"
          placeholder="Enter your business name"
          value={businessName}
          onChangeText={setBusinessName}
          autoCapitalize="words"
          maxLength={100}
          error={errors.businessName}
        />

        <View style={styles.categorySection}>
          <AppText variant="label">Business category</AppText>

          {renderCategory(
            'CLOTHING',
            'Clothing Brand',
            'Fashion, apparel and clothing'
          )}

          {renderCategory(
            'SALON_SPA_WELLNESS',
            'Salon / Spa / Wellness',
            'Personal care and wellness services'
          )}

          {errors.businessCategory ? (
            <AppText variant="small" color="danger">
              {errors.businessCategory}
            </AppText>
          ) : null}
        </View>

        <AppInput
          label="Owner's full name"
          placeholder="Enter your full name"
          value={ownerName}
          onChangeText={setOwnerName}
          autoCapitalize="words"
          maxLength={100}
          error={errors.ownerName}
        />

        <AppInput
          label={
            contactType === 'email' ? 'Business email' : 'Business phone number'
          }
          placeholder={
            contactType === 'email'
              ? 'business@example.com'
              : 'Enter your business phone number'
          }
          value={contact}
          onChangeText={setContact}
          keyboardType={contactType === 'email' ? 'email-address' : 'phone-pad'}
          autoCapitalize="none"
          autoCorrect={false}
          error={errors.contact}
        />

        <AppButton
          title="Continue"
          loading={loading}
          onPress={() => void handleContinue()}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    padding: spacing['2xl'],
    paddingTop: spacing['3xl'],
    paddingBottom: spacing['3xl'],
    gap: spacing['2xl'],
  },
  heading: {
    gap: spacing.sm,
  },
  form: {
    gap: spacing.xl,
  },
  categorySection: {
    gap: spacing.sm,
  },
  category: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    gap: spacing.md,
  },
  categoryText: {
    flex: 1,
    gap: spacing.xs,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});
