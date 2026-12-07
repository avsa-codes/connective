import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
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

type ServiceImage = {
  mediaAssetId?: string | null;
  mediaAsset?: {
    id?: string | null;
  } | null;
  role?: string | null;
  sortOrder?: number | null;
};

type SalonService = {
  id: string;
  name: string;
  description: string | null;
  pricingType: 'FIXED' | 'STARTING_AT' | 'RANGE';
  basePrice: number | string | null;
  minimumPrice: number | string | null;
  maximumPrice: number | string | null;
  durationMinutes: number | null;
  images?: ServiceImage[] | null;
};

type SalonServicesResponse = {
  success: boolean;
  data: SalonService[];
};

type MediaDownloadUrlsResponse = {
  success: boolean;
  data: {
    variants?: {
      variantType?: string | null;
      url?: string | null;
    }[];
  };
};

function formatPrice(service: SalonService): string {
  if (service.pricingType === 'RANGE') {
    if (service.minimumPrice == null || service.maximumPrice == null) {
      return 'Price not set';
    }

    const minimum = Number(service.minimumPrice).toLocaleString('en-IN');
    const maximum = Number(service.maximumPrice).toLocaleString('en-IN');

    return `₹${minimum} – ₹${maximum}`;
  }

  if (service.basePrice == null) return 'Price not set';

  const price = `₹${Number(service.basePrice).toLocaleString('en-IN')}`;

  return service.pricingType === 'STARTING_AT' ? `From ${price}` : price;
}

function getPrimaryImageId(service: SalonService): string | null {
  const images = [...(service.images ?? [])].sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
  );

  const primaryImage =
    images.find((image) => image.role === 'PRIMARY') ?? images[0];

  return primaryImage?.mediaAssetId ?? primaryImage?.mediaAsset?.id ?? null;
}

export default function SalonServicesScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [services, setServices] = useState<SalonService[]>([]);
  const [imageUris, setImageUris] = useState<Record<string, string>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadServices = useCallback(
    async (isActive: () => boolean = () => true) => {
      try {
        setIsLoading(true);
        setErrorMessage(null);

        const result = await apiRequest<SalonServicesResponse>(
          '/catalogue/salon-services'
        );

        if (!isActive()) return;

        const loadedServices = result.data ?? [];
        setServices(loadedServices);

        const imageResults = await Promise.all(
          loadedServices.map(async (service) => {
            const mediaAssetId = getPrimaryImageId(service);

            if (!mediaAssetId) return null;

            try {
              const response = await apiRequest<MediaDownloadUrlsResponse>(
                `/media/${mediaAssetId}/download-urls`
              );

              const variants = response.data.variants ?? [];
              const preferredVariant =
                variants.find((variant) => variant.variantType === 'MEDIUM') ??
                variants.find((variant) => variant.variantType === 'SMALL') ??
                variants[0];

              if (!preferredVariant?.url) return null;

              return [service.id, preferredVariant.url] as const;
            } catch (error) {
              console.warn(
                `Could not load image for salon service ${service.id}:`,
                error
              );
              return null;
            }
          })
        );

        if (!isActive()) return;

        const nextImageUris: Record<string, string> = {};
        imageResults.forEach((result) => {
          if (result) nextImageUris[result[0]] = result[1];
        });

        setImageUris(nextImageUris);
        setFailedImages({});
      } catch (error) {
        console.error('Failed to load salon services:', error);

        if (isActive()) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : 'Unable to load salon services. Please try again.'
          );
        }
      } finally {
        if (isActive()) setIsLoading(false);
      }
    },
    []
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;

      void loadServices(() => active);

      return () => {
        active = false;
      };
    }, [loadServices])
  );

  const openAddService = () => {
    router.push('/(merchant)/catalogue/salonServiceAdd');
  };

  return (
    <AppScreen scrollable>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.heading}>
            <AppText variant="heading1">Salon Services</AppText>
            <AppText color="textSecondary">
              Manage the services your customers can browse.
            </AppText>
          </View>

          <AppButton title="+ Add Service" onPress={openAddService} fullWidth />
        </View>

        <View style={styles.listHeader}>
          <AppText variant="heading2">
            {isLoading
              ? 'Your services'
              : `${services.length} ${
                  services.length === 1 ? 'service' : 'services'
                }`}
          </AppText>

          <Pressable
            onPress={() => void loadServices()}
            disabled={isLoading}
            hitSlop={10}
          >
            <AppText color="primary">Refresh</AppText>
          </Pressable>
        </View>

        {isLoading ? (
          <AppCard>
            <View style={styles.stateContainer}>
              <ActivityIndicator color={colors.primary} />
              <AppText color="textSecondary">Loading your services...</AppText>
            </View>
          </AppCard>
        ) : errorMessage ? (
          <AppCard>
            <View style={styles.stateContainer}>
              <AppText variant="heading2">Couldn't load services</AppText>
              <AppText color="textSecondary">{errorMessage}</AppText>
              <AppButton
                title="Try again"
                onPress={() => void loadServices()}
                fullWidth
              />
            </View>
          </AppCard>
        ) : services.length === 0 ? (
          <AppCard>
            <View style={styles.stateContainer}>
              <AppText variant="heading2">Add your first service</AppText>
              <AppText color="textSecondary">
                Create services such as haircuts, facials, or spa treatments to
                start building your salon catalogue.
              </AppText>
              <AppButton
                title="Add your first service"
                onPress={openAddService}
                fullWidth
              />
            </View>
          </AppCard>
        ) : (
          <View style={styles.serviceList}>
            {services.map((service) => {
              const imageUri = imageUris[service.id];
              const showImage = Boolean(imageUri && !failedImages[service.id]);

              return (
                <Pressable
                  key={service.id}
                  onPress={() =>
                    router.push({
                      pathname: '/(merchant)/catalogue/edit-service',
                      params: { serviceId: service.id },
                    })
                  }
                >
                  <AppCard>
                    <View style={styles.serviceCard}>
                      {showImage ? (
                        <Image
                          source={{ uri: imageUri }}
                          style={styles.serviceImage}
                          resizeMode="cover"
                          onError={() =>
                            setFailedImages((current) => ({
                              ...current,
                              [service.id]: true,
                            }))
                          }
                        />
                      ) : (
                        <View style={styles.imagePlaceholder}>
                          <AppText color="textSecondary" variant="bodyMedium">
                            No image
                          </AppText>
                        </View>
                      )}

                      <View style={styles.serviceInfo}>
                        <AppText variant="heading2">{service.name}</AppText>

                        {service.description ? (
                          <AppText color="textSecondary" numberOfLines={2}>
                            {service.description}
                          </AppText>
                        ) : null}

                        <AppText variant="bodyMedium">
                          {formatPrice(service)}
                        </AppText>

                        {service.durationMinutes != null ? (
                          <AppText color="textSecondary">
                            {service.durationMinutes} min
                          </AppText>
                        ) : null}
                      </View>
                    </View>
                  </AppCard>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
    paddingBottom: spacing['2xl'],
  },
  header: {
    gap: spacing.md,
  },
  heading: {
    gap: spacing.xs,
    alignItems: 'flex-start',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  serviceList: {
    gap: spacing.md,
  },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  serviceImage: {
    width: 92,
    height: 92,
    borderRadius: 12,
    backgroundColor: '#F1F1F1',
  },
  imagePlaceholder: {
    width: 92,
    height: 92,
    borderRadius: 12,
    backgroundColor: '#F1F1F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceInfo: {
    flex: 1,
    minWidth: 0,
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  stateContainer: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing['2xl'],
  },
});
