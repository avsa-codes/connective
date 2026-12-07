import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';

import { apiRequest } from '@/lib/api';
import { AppScreen } from '@/components/ui/app-screen';
import { AppText } from '@/components/ui/app-text';
import { AppButton } from '@/components/ui/app-button';
import { AppCard } from '@/components/ui/app-card';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type PublicationStatus = 'DRAFT' | 'PUBLISHED' | 'UNPUBLISHED';
type AvailabilityStatus = 'AVAILABLE' | 'UNAVAILABLE';

type Product = {
  id: string;
  publicationStatus: PublicationStatus;
  availabilityStatus: AvailabilityStatus;
};

type SalonService = {
  id: string;
  name: string;
  publicationStatus: PublicationStatus;
  availabilityStatus: AvailabilityStatus;
};

type CatalogueCategory = {
  id: string;
  name: string;
  slug: string;
};

type ProductsResponse = {
  success: boolean;
  data: Product[];
};

type SalonServicesResponse = {
  success: boolean;
  data: SalonService[];
};

type CategoriesResponse = {
  success: boolean;
  data: CatalogueCategory[];
};

type BusinessCategory = 'CLOTHING' | 'SALON_SPA_WELLNESS';

type OnboardingStatusResponse = {
  success: boolean;
  data: {
    organization: {
      businessCategory: BusinessCategory;
    } | null;
  };
};

export default function CatalogueDashboardScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [businessCategory, setBusinessCategory] =
    useState<BusinessCategory | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CatalogueCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [services, setServices] = useState<SalonService[]>([]);

  const loadDashboard = useCallback(
    async (isActive: () => boolean = () => true) => {
      try {
        setIsLoading(true);
        setErrorMessage(null);

        const onboardingResult = await apiRequest<OnboardingStatusResponse>(
          '/onboarding/status'
        );

        if (!isActive()) return;

        const category =
          onboardingResult.data.organization?.businessCategory ?? null;

        setBusinessCategory(category);

        if (category === 'SALON_SPA_WELLNESS') {
          const servicesResult = await apiRequest<SalonServicesResponse>(
            '/catalogue/salon-services'
          );

          if (!isActive()) return;

          setServices(servicesResult.data);
          setProducts([]);
          setCategories([]);
        } else if (category === 'CLOTHING') {
          const [productsResult, categoriesResult] = await Promise.all([
            apiRequest<ProductsResponse>('/catalogue/products'),
            apiRequest<CategoriesResponse>('/catalogue/categories'),
          ]);

          if (!isActive()) return;

          setProducts(productsResult.data);
          setCategories(categoriesResult.data);
          setServices([]);
        } else {
          setProducts([]);
          setCategories([]);
          setServices([]);
        }
      } catch (error) {
        console.error('Failed to load catalogue dashboard:', error);

        if (isActive()) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : 'Unable to load catalogue information. Please try again.'
          );
        }
      } finally {
        if (isActive()) {
          setIsLoading(false);
        }
      }
    },
    []
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;

      void loadDashboard(() => active);

      return () => {
        active = false;
      };
    }, [loadDashboard])
  );

  const publishedCount = products.filter(
    (product) => product.publicationStatus === 'PUBLISHED'
  ).length;

  const draftCount = products.filter(
    (product) => product.publicationStatus === 'DRAFT'
  ).length;

  const unavailableCount = products.filter(
    (product) => product.availabilityStatus === 'UNAVAILABLE'
  ).length;

  const openProducts = () => {
    router.push('/(merchant)/catalogue/products');
  };

  const openAddProduct = () => {
    router.push('/(merchant)/catalogue/add');
  };

  const openSalonServices = () => {
    router.push('/(merchant)/catalogue/salon');
  };

  const openAddSalonService = () => {
    router.push('/(merchant)/catalogue/salonServiceAdd');
  };

  return (
    <AppScreen scrollable>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.heading}>
          <AppText variant="heading1">Catalogue</AppText>
          <AppText color="textSecondary">
            {businessCategory === 'SALON_SPA_WELLNESS'
              ? 'Manage your services and keep your salon catalogue organised.'
              : 'Manage your products and organise your collections.'}
          </AppText>
        </View>

        {/* Catalogue banner */}
        <View style={[styles.banner, { backgroundColor: colors.primary }]}>
          <Text style={styles.bannerEyebrow}>YOUR CATALOGUE</Text>
          <Text style={styles.bannerTitle}>Your business, organised.</Text>
          <Text style={styles.bannerDescription}>
            {businessCategory === 'SALON_SPA_WELLNESS'
              ? 'Manage your services in one place.'
              : 'Manage your products and collections in one place.'}
          </Text>
        </View>

        {/* Quick actions */}
        {/* Quick actions */}
        <View style={styles.quickActions}>
          {businessCategory === 'CLOTHING' ? (
            <Pressable
              onPress={() => router.push('/(merchant)/catalogue/collections')}
              style={({ pressed }) => [
                styles.quickAction,
                { opacity: pressed ? 0.75 : 1 },
              ]}
            >
              <AppCard>
                <View style={styles.quickActionContent}>
                  <View style={styles.quickActionIcon}>
                    <Text style={styles.quickActionIconText}>▦</Text>
                  </View>
                  <Text style={styles.quickActionTitle} numberOfLines={1}>
                    Collections
                  </Text>
                  <Text style={styles.quickActionDescription}>
                    Organise your products
                  </Text>
                  <Text
                    style={[styles.quickActionLink, { color: colors.primary }]}
                  >
                    {categories.length} collections →
                  </Text>
                </View>
              </AppCard>
            </Pressable>
          ) : businessCategory === 'SALON_SPA_WELLNESS' ? (
            <Pressable
              onPress={() => router.push('/(merchant)/catalogue/packages')}
              style={({ pressed }) => [
                styles.quickAction,
                { opacity: pressed ? 0.75 : 1 },
              ]}
            >
              <AppCard>
                <View style={styles.quickActionContent}>
                  <View style={styles.quickActionIcon}>
                    <Text style={styles.quickActionIconText}>▦</Text>
                  </View>
                  <Text style={styles.quickActionTitle} numberOfLines={1}>
                    Packages
                  </Text>
                  <Text style={styles.quickActionDescription}>
                    Organise your salon services
                  </Text>
                  <Text
                    style={[styles.quickActionLink, { color: colors.primary }]}
                  >
                    Manage packages →
                  </Text>
                </View>
              </AppCard>
            </Pressable>
          ) : null}

          <Pressable
            onPress={
              businessCategory === 'SALON_SPA_WELLNESS'
                ? openAddSalonService
                : openAddProduct
            }
            style={({ pressed }) => [
              styles.quickAction,
              { opacity: pressed ? 0.75 : 1 },
            ]}
          >
            <AppCard>
              <View style={styles.quickActionContent}>
                <View style={styles.quickActionIcon}>
                  <Text style={styles.quickActionIconText}>+</Text>
                </View>
                <Text style={styles.quickActionTitle} numberOfLines={1}>
                  {businessCategory === 'SALON_SPA_WELLNESS'
                    ? 'Add Service'
                    : 'Add Product'}
                </Text>
                <Text style={styles.quickActionDescription}>
                  {businessCategory === 'SALON_SPA_WELLNESS'
                    ? 'Add a new salon service'
                    : 'Add a new catalogue item'}
                </Text>
                <Text
                  style={[styles.quickActionLink, { color: colors.primary }]}
                >
                  {businessCategory === 'SALON_SPA_WELLNESS'
                    ? 'Create service →'
                    : 'Create product →'}
                </Text>
              </View>
            </AppCard>
          </Pressable>
        </View>

        {isLoading ? (
          <AppCard>
            <View style={styles.stateContainer}>
              <ActivityIndicator color={colors.primary} />
              <AppText color="textSecondary">Loading your catalogue...</AppText>
            </View>
          </AppCard>
        ) : errorMessage ? (
          <AppCard>
            <View style={styles.stateContainer}>
              <AppText variant="heading2">Couldn't load catalogue</AppText>
              <AppText color="textSecondary">{errorMessage}</AppText>
              <AppButton
                title="Try again"
                onPress={() => void loadDashboard()}
                fullWidth
              />
            </View>
          </AppCard>
        ) : (
          <>
            {/* Overview */}
            <View style={styles.section}>
              <View style={styles.sectionHeading}>
                <View style={styles.sectionHeadingText}>
                  <AppText variant="heading2">Overview</AppText>
                  <AppText color="textSecondary">
                    Your catalogue at a glance
                  </AppText>
                </View>
              </View>

              <View style={styles.statsGrid}>
                {(businessCategory === 'SALON_SPA_WELLNESS'
                  ? [
                      { label: 'Total services', value: services.length },
                      {
                        label: 'Published',
                        value: services.filter(
                          (service) => service.publicationStatus === 'PUBLISHED'
                        ).length,
                      },
                      {
                        label: 'Drafts',
                        value: services.filter(
                          (service) => service.publicationStatus === 'DRAFT'
                        ).length,
                      },
                      {
                        label: 'Unavailable',
                        value: services.filter(
                          (service) =>
                            service.availabilityStatus === 'UNAVAILABLE'
                        ).length,
                      },
                    ]
                  : [
                      { label: 'Total products', value: products.length },
                      { label: 'Published', value: publishedCount },
                      { label: 'Drafts', value: draftCount },
                      { label: 'Unavailable', value: unavailableCount },
                    ]
                ).map((item) => (
                  <View key={item.label} style={styles.statItem}>
                    <AppCard>
                      <View style={styles.statCard}>
                        <Text style={styles.statLabel}>{item.label}</Text>
                        <Text style={styles.statValue}>{item.value}</Text>
                      </View>
                    </AppCard>
                  </View>
                ))}
              </View>
            </View>

            {/* Product management */}
            {/* Catalogue management */}
            <View style={styles.section}>
              <View style={styles.sectionHeading}>
                <AppText variant="heading2">
                  {businessCategory === 'SALON_SPA_WELLNESS'
                    ? 'Service management'
                    : 'Product management'}
                </AppText>

                <Pressable
                  onPress={
                    businessCategory === 'SALON_SPA_WELLNESS'
                      ? openSalonServices
                      : openProducts
                  }
                  hitSlop={8}
                >
                  <Text style={[styles.viewAll, { color: colors.primary }]}>
                    View all →
                  </Text>
                </Pressable>
              </View>

              <Pressable
                onPress={
                  businessCategory === 'SALON_SPA_WELLNESS'
                    ? openSalonServices
                    : openProducts
                }
                style={({ pressed }) => [{ opacity: pressed ? 0.75 : 1 }]}
              >
                <AppCard>
                  <View style={styles.productCard}>
                    <View style={styles.productIcon}>
                      <Text style={styles.productIconText}>▦</Text>
                    </View>

                    <View style={styles.productContent}>
                      <Text style={styles.productTitle}>
                        {businessCategory === 'SALON_SPA_WELLNESS'
                          ? 'All Services'
                          : 'All Products'}
                      </Text>
                      <Text style={styles.productDescription}>
                        {businessCategory === 'SALON_SPA_WELLNESS'
                          ? 'View and manage your salon services.'
                          : 'View, search and manage your catalogue.'}
                      </Text>
                      <Text
                        style={[styles.productLink, { color: colors.primary }]}
                      >
                        {businessCategory === 'SALON_SPA_WELLNESS'
                          ? 'Manage services →'
                          : 'Manage products →'}
                      </Text>
                    </View>

                    <Text style={styles.productCount}>
                      {businessCategory === 'SALON_SPA_WELLNESS'
                        ? services.length
                        : products.length}
                    </Text>
                  </View>
                </AppCard>
              </Pressable>
            </View>
          </>
        )}
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xl,
    paddingBottom: spacing['2xl'],
  },

  heading: {
    gap: spacing.xs,
    alignItems: 'flex-start',
  },

  banner: {
    borderRadius: 18,
    padding: spacing.lg,
    gap: spacing.xs,
  },

  bannerEyebrow: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.3,
  },

  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    lineHeight: 29,
    fontWeight: '700',
  },

  bannerDescription: {
    color: '#FFFFFF',
    fontSize: 13,
    lineHeight: 19,
    opacity: 0.9,
  },

  quickActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },

  quickAction: {
    flex: 1,
    minWidth: 0,
  },

  quickActionContent: {
    minHeight: 145,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },

  quickActionIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#E8F4EF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  quickActionIconText: {
    color: '#087F68',
    fontSize: 21,
    fontWeight: '600',
  },

  quickActionTitle: {
    color: '#102C24',
    fontSize: 15,
    fontWeight: '700',
  },

  quickActionDescription: {
    color: '#73827C',
    fontSize: 12,
    lineHeight: 17,
  },

  quickActionLink: {
    fontSize: 12,
    fontWeight: '600',
  },

  section: {
    gap: spacing.md,
  },

  sectionHeading: {
    minHeight: 32,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  sectionHeadingText: {
    gap: 3,
    alignItems: 'flex-start',
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },

  statItem: {
    width: '47%',
    flexGrow: 1,
    minWidth: 0,
  },

  statCard: {
    minHeight: 94,
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
  },

  statLabel: {
    color: '#73827C',
    fontSize: 12,
    fontWeight: '500',
  },

  statValue: {
    color: '#102C24',
    fontSize: 27,
    fontWeight: '700',
    lineHeight: 33,
  },

  viewAll: {
    fontSize: 13,
    fontWeight: '600',
  },

  productCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },

  productIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: '#E8F4EF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  productIconText: {
    color: '#087F68',
    fontSize: 25,
  },

  productContent: {
    flex: 1,
    minWidth: 0,
    alignItems: 'flex-start',
    gap: spacing.xs,
  },

  productTitle: {
    color: '#102C24',
    fontSize: 16,
    fontWeight: '700',
  },

  productDescription: {
    color: '#73827C',
    fontSize: 12,
    lineHeight: 18,
  },

  productLink: {
    fontSize: 12,
    fontWeight: '600',
  },

  productCount: {
    color: '#102C24',
    fontSize: 24,
    fontWeight: '700',
  },

  stateContainer: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing['2xl'],
  },
});
