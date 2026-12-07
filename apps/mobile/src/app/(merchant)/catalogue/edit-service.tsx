import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { File } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { AppScreen } from '@/components/ui/app-screen';
import { AppText } from '@/components/ui/app-text';
import { apiRequest } from '@/lib/api';
import { spacing } from '@/constants/theme';

type PricingType = 'FIXED' | 'STARTING_AT' | 'RANGE';

type ApiResponse<T> = {
  success: boolean;
  data: T;
};

type SalonPackage = {
  id: string;
  name: string;
  slug?: string;
};

type ServiceImage = {
  mediaAssetId?: string;
  mediaAsset?: {
    id: string;
    originalFileName?: string | null;
    mimeType?: string | null;
  };
};

type SalonService = {
  id: string;
  name: string;
  description: string | null;
  pricingType: PricingType;
  basePrice: number | string | null;
  minimumPrice: number | string | null;
  maximumPrice: number | string | null;
  durationMinutes: number | null;
  categoryId?: string | null;
  category?: SalonPackage | null;
  images?: ServiceImage[];
};

type SelectedImage = {
  id: string;
  uri?: string;
  fileName: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  mediaAssetId?: string;
};

type UploadInitialization = {
  mediaAssetId: string;
  uploadUrl: string;
  requiredHeaders: { 'Content-Type': string };
};

type UploadCompletion = {
  mediaAssetId: string;
  processingStatus: 'PENDING' | 'PROCESSING' | 'READY' | 'FAILED';
};

type MediaDownloadUrlsResponse = {
  variants: {
    variantType: string;
    url: string;
  }[];
};

const MAX_IMAGES = 5;

function getMimeType(
  asset: ImagePicker.ImagePickerAsset
): SelectedImage['mimeType'] {
  const mime = asset.mimeType?.toLowerCase();

  if (mime === 'image/jpeg' || mime === 'image/png' || mime === 'image/webp') {
    return mime;
  }

  const fileName = asset.fileName?.toLowerCase() ?? asset.uri.toLowerCase();

  if (fileName.endsWith('.png')) return 'image/png';
  if (fileName.endsWith('.webp')) return 'image/webp';

  return 'image/jpeg';
}

function getStoredMimeType(
  mimeType?: string | null
): SelectedImage['mimeType'] {
  if (
    mimeType === 'image/png' ||
    mimeType === 'image/webp' ||
    mimeType === 'image/jpeg'
  ) {
    return mimeType;
  }

  return 'image/jpeg';
}

export default function EditSalonServiceScreen() {
  const router = useRouter();
  const { serviceId } = useLocalSearchParams<{ serviceId: string }>();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [pricingType, setPricingType] = useState<PricingType>('FIXED');
  const [basePrice, setBasePrice] = useState('');
  const [minimumPrice, setMinimumPrice] = useState('');
  const [maximumPrice, setMaximumPrice] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('');
  const [images, setImages] = useState<SelectedImage[]>([]);
  const [packages, setPackages] = useState<SalonPackage[]>([]);
  const [packageId, setPackageId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadService = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const [servicesResponse, packagesResponse] = await Promise.all([
          apiRequest<ApiResponse<SalonService[]>>('/catalogue/salon-services'),
          apiRequest<ApiResponse<SalonPackage[]>>('/catalogue/salon-packages'),
        ]);

        if (!active) return;

        const service = servicesResponse.data.find(
          (item) => item.id === serviceId
        );

        if (!service) {
          throw new Error('Salon service not found.');
        }

        setPackages(packagesResponse.data);
        setPackageId(service.categoryId ?? service.category?.id ?? null);
        setName(service.name);
        setDescription(service.description ?? '');
        setPricingType(service.pricingType);
        setBasePrice(
          service.basePrice == null ? '' : String(service.basePrice)
        );
        setMinimumPrice(
          service.minimumPrice == null ? '' : String(service.minimumPrice)
        );
        setMaximumPrice(
          service.maximumPrice == null ? '' : String(service.maximumPrice)
        );
        setDurationMinutes(
          service.durationMinutes == null ? '' : String(service.durationMinutes)
        );

        const serviceImages = service.images ?? [];

        const loadedImages: (SelectedImage | null)[] = await Promise.all(
          serviceImages.map(async (image, index) => {
            const mediaAssetId = image.mediaAssetId ?? image.mediaAsset?.id;

            if (!mediaAssetId) return null;

            try {
              const urls = await apiRequest<
                ApiResponse<MediaDownloadUrlsResponse>
              >(`/media/${mediaAssetId}/download-urls`);

              const variants = urls.data.variants ?? [];
              const imageVariant =
                variants.find((variant) => variant.variantType === 'MEDIUM') ??
                variants.find((variant) => variant.variantType === 'SMALL') ??
                variants[0];

              return {
                id: mediaAssetId,
                mediaAssetId,
                uri: imageVariant?.url,
                fileName:
                  image.mediaAsset?.originalFileName ??
                  `Service image ${index + 1}`,
                mimeType: getStoredMimeType(image.mediaAsset?.mimeType),
              } satisfies SelectedImage;
            } catch (imageError) {
              console.warn(
                `Could not load service image ${mediaAssetId}:`,
                imageError
              );

              return {
                id: mediaAssetId,
                mediaAssetId,
                fileName:
                  image.mediaAsset?.originalFileName ??
                  `Service image ${index + 1}`,
                mimeType: getStoredMimeType(image.mediaAsset?.mimeType),
              } satisfies SelectedImage;
            }
          })
        );

        if (active) {
          setImages(
            loadedImages.filter(
              (image): image is SelectedImage => image !== null
            )
          );
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Unable to load this service.'
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    if (serviceId) {
      void loadService();
    } else {
      setError('Service ID is missing.');
      setIsLoading(false);
    }

    return () => {
      active = false;
    };
  }, [serviceId]);

  const handleSelectImages = async () => {
    setError(null);

    const remainingSlots = MAX_IMAGES - images.length;

    if (remainingSlots <= 0) {
      setError('You can add a maximum of five images.');
      return;
    }

    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        setError('Please allow photo library access to select images.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: remainingSlots,
        quality: 0.9,
      });

      if (result.canceled) return;

      const selectedImages: SelectedImage[] = result.assets
        .slice(0, remainingSlots)
        .map((asset, index) => ({
          id: `${asset.assetId ?? asset.uri}-${Date.now()}-${index}`,
          uri: asset.uri,
          fileName:
            asset.fileName ?? `salon-service-${Date.now()}-${index}.jpg`,
          mimeType: getMimeType(asset),
        }));

      setImages((current) =>
        [...current, ...selectedImages].slice(0, MAX_IMAGES)
      );
    } catch (selectionError) {
      setError(
        selectionError instanceof Error
          ? selectionError.message
          : 'Unable to select images. Please try again.'
      );
    }
  };

  const removeImage = (imageId: string) => {
    setImages((current) => current.filter((image) => image.id !== imageId));
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= images.length) return;

    setImages((current) => {
      const updated = [...current];
      [updated[index], updated[targetIndex]] = [
        updated[targetIndex],
        updated[index],
      ];
      return updated;
    });
  };

  const uploadImage = async (image: SelectedImage): Promise<string> => {
    if (image.mediaAssetId) return image.mediaAssetId;

    if (!image.uri) {
      throw new Error(`Could not read ${image.fileName}.`);
    }

    const imageFile = new File(image.uri);

    if (!imageFile.exists || !imageFile.size || imageFile.size <= 0) {
      throw new Error(`Could not read ${image.fileName}.`);
    }

    const initialization = await apiRequest<ApiResponse<UploadInitialization>>(
      '/media/uploads',
      {
        method: 'POST',
        body: JSON.stringify({
          fileName: image.fileName,
          mimeType: image.mimeType,
          fileSizeBytes: imageFile.size,
        }),
      }
    );

    const { mediaAssetId, uploadUrl, requiredHeaders } = initialization.data;

    const uploadResponse = await fetch(uploadUrl, {
      method: 'PUT',
      headers: requiredHeaders,
      body: imageFile,
    });

    if (!uploadResponse.ok) {
      throw new Error(`Image upload failed for ${image.fileName}.`);
    }

    setImages((current) =>
      current.map((item) =>
        item.id === image.id ? { ...item, mediaAssetId } : item
      )
    );

    const completion = await apiRequest<ApiResponse<UploadCompletion>>(
      `/media/${mediaAssetId}/complete`,
      { method: 'POST' }
    );

    if (completion.data.processingStatus !== 'READY') {
      throw new Error(`Image processing did not finish for ${image.fileName}.`);
    }

    return mediaAssetId;
  };

  const uploadAllImages = async (): Promise<string[]> => {
    const mediaAssetIds: string[] = [];

    for (const image of images) {
      mediaAssetIds.push(await uploadImage(image));
    }

    return mediaAssetIds;
  };

  const validateForm = (): boolean => {
    if (!name.trim()) {
      setError('Please enter a service name.');
      return false;
    }

    if (name.trim().length > 100) {
      setError('Service name cannot exceed 100 characters.');
      return false;
    }

    if (description.trim().length > 500) {
      setError('Description cannot exceed 500 characters.');
      return false;
    }

    if (images.length > MAX_IMAGES) {
      setError('A service can have a maximum of five images.');
      return false;
    }

    if (pricingType === 'RANGE') {
      const min = Number(minimumPrice);
      const max = Number(maximumPrice);

      if (
        !minimumPrice.trim() ||
        !maximumPrice.trim() ||
        !Number.isFinite(min) ||
        !Number.isFinite(max) ||
        min < 0 ||
        max < min
      ) {
        setError('Enter valid minimum and maximum prices.');
        return false;
      }
    } else {
      const price = Number(basePrice);

      if (!basePrice.trim() || !Number.isFinite(price) || price < 0) {
        setError('Enter a valid service price.');
        return false;
      }
    }

    if (durationMinutes.trim()) {
      const duration = Number(durationMinutes);

      if (!Number.isInteger(duration) || duration <= 0) {
        setError('Duration must be a positive whole number of minutes.');
        return false;
      }
    }

    return true;
  };

  const handleSave = async () => {
    setError(null);

    if (!validateForm() || !serviceId) return;

    try {
      setIsSaving(true);

      const mediaAssetIds = await uploadAllImages();

      const payload = {
        name: name.trim(),
        description: description.trim() || null,
        categoryId: packageId,
        pricingType,
        basePrice: pricingType === 'RANGE' ? null : Number(basePrice),
        minimumPrice: pricingType === 'RANGE' ? Number(minimumPrice) : null,
        maximumPrice: pricingType === 'RANGE' ? Number(maximumPrice) : null,
        durationMinutes: durationMinutes.trim()
          ? Number(durationMinutes)
          : null,
        mediaAssetIds,
      };

      await apiRequest<ApiResponse<SalonService>>(
        `/catalogue/salon-services/${serviceId}`,
        {
          method: 'PATCH',
          body: JSON.stringify(payload),
        }
      );

      router.back();
    } catch (saveError) {
      console.error('Failed to update salon service:', saveError);

      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Unable to update service. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <AppScreen>
        <View style={styles.stateContainer}>
          <ActivityIndicator />
          <AppText color="textSecondary">Loading service...</AppText>
        </View>
      </AppScreen>
    );
  }

  if (error && !name) {
    return (
      <AppScreen>
        <View style={styles.container}>
          <AppText variant="heading1">Edit Service</AppText>
          <AppText color="danger">{error}</AppText>
          <Pressable onPress={() => router.back()}>
            <AppText color="primary">Go back</AppText>
          </Pressable>
        </View>
      </AppScreen>
    );
  }

  return (
    <AppScreen scrollable>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            disabled={isSaving}
            style={styles.backButton}
          >
            <AppText color="primary" variant="bodyMedium">
              ‹
            </AppText>
          </Pressable>
          <View style={styles.heading}>
            <AppText variant="heading1">Edit Service</AppText>
            <AppText color="textSecondary">
              Update your salon service details.
            </AppText>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <AppText variant="bodyMedium">Basic details</AppText>

          <View style={styles.field}>
            <AppText variant="bodyMedium">Service name *</AppText>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Haircut"
              placeholderTextColor="#9A9A91"
              maxLength={100}
              editable={!isSaving}
              style={styles.input}
            />
            <AppText color="textSecondary">
              {name.length}/100 characters
            </AppText>
          </View>

          <View style={styles.field}>
            <AppText variant="bodyMedium">Description</AppText>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Describe what this service includes..."
              placeholderTextColor="#9A9A91"
              multiline
              numberOfLines={4}
              maxLength={500}
              textAlignVertical="top"
              editable={!isSaving}
              style={[styles.input, styles.textArea]}
            />
            <AppText color="textSecondary">
              {description.length}/500 characters
            </AppText>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <AppText variant="bodyMedium">Package</AppText>
          <AppText color="textSecondary">
            Assign this service to a salon package.
          </AppText>
          <View style={styles.options}>
            <Pressable
              disabled={isSaving}
              onPress={() => setPackageId(null)}
              style={[
                styles.option,
                packageId === null && styles.selectedOption,
              ]}
            >
              <AppText color={packageId === null ? 'primary' : 'textSecondary'}>
                No package
              </AppText>
            </Pressable>
            {packages.map((salonPackage) => {
              const selected = packageId === salonPackage.id;
              return (
                <Pressable
                  key={salonPackage.id}
                  disabled={isSaving}
                  onPress={() => setPackageId(salonPackage.id)}
                  style={[styles.option, selected && styles.selectedOption]}
                >
                  <AppText color={selected ? 'primary' : 'textSecondary'}>
                    {salonPackage.name}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
          {packages.length === 0 ? (
            <AppText color="textSecondary">
              No packages available yet. Create a package first.
            </AppText>
          ) : null}
        </View>

        <View style={styles.sectionCard}>
          <AppText variant="bodyMedium">Service images</AppText>
          <AppText color="textSecondary">
            Add up to five images. Use the arrows to change their order.
          </AppText>

          <View style={styles.imageGrid}>
            {images.map((image, index) => (
              <View key={image.id} style={styles.imageWrapper}>
                {image.uri ? (
                  <Image source={{ uri: image.uri }} style={styles.image} />
                ) : (
                  <View style={[styles.image, styles.imagePlaceholder]}>
                    <AppText color="textSecondary">Image</AppText>
                  </View>
                )}

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Remove image"
                  disabled={isSaving}
                  onPress={() => removeImage(image.id)}
                  style={styles.removeImageButton}
                >
                  <AppText style={styles.removeImageText}>×</AppText>
                </Pressable>

                <View style={styles.imageOrder}>
                  <Pressable
                    disabled={isSaving || index === 0}
                    onPress={() => moveImage(index, -1)}
                    style={styles.orderButton}
                  >
                    <AppText style={styles.orderText}>‹</AppText>
                  </Pressable>
                  <Pressable
                    disabled={isSaving || index === images.length - 1}
                    onPress={() => moveImage(index, 1)}
                    style={styles.orderButton}
                  >
                    <AppText style={styles.orderText}>›</AppText>
                  </Pressable>
                </View>
              </View>
            ))}

            {images.length < MAX_IMAGES && (
              <Pressable
                onPress={handleSelectImages}
                disabled={isSaving}
                style={styles.addImageButton}
              >
                <AppText style={styles.addImageIcon}>＋</AppText>
                <AppText style={styles.addImageText}>Add image</AppText>
              </Pressable>
            )}
          </View>
        </View>

        <View style={styles.sectionCard}>
          <AppText variant="bodyMedium">Pricing</AppText>

          <View style={styles.options}>
            {(
              [
                ['FIXED', 'Fixed price'],
                ['STARTING_AT', 'Starting at'],
                ['RANGE', 'Price range'],
              ] as const
            ).map(([value, label]) => (
              <Pressable
                key={value}
                disabled={isSaving}
                onPress={() => setPricingType(value)}
                style={[
                  styles.option,
                  pricingType === value && styles.selectedOption,
                ]}
              >
                <AppText
                  color={pricingType === value ? 'primary' : 'textSecondary'}
                >
                  {label}
                </AppText>
              </Pressable>
            ))}
          </View>

          {pricingType === 'RANGE' ? (
            <View style={styles.row}>
              <View style={[styles.field, styles.flex]}>
                <AppText variant="bodyMedium">Minimum price (₹) *</AppText>
                <TextInput
                  value={minimumPrice}
                  onChangeText={setMinimumPrice}
                  placeholder="500"
                  placeholderTextColor="#9A9A91"
                  keyboardType="decimal-pad"
                  editable={!isSaving}
                  style={styles.input}
                />
              </View>
              <View style={[styles.field, styles.flex]}>
                <AppText variant="bodyMedium">Maximum price (₹) *</AppText>
                <TextInput
                  value={maximumPrice}
                  onChangeText={setMaximumPrice}
                  placeholder="1500"
                  placeholderTextColor="#9A9A91"
                  keyboardType="decimal-pad"
                  editable={!isSaving}
                  style={styles.input}
                />
              </View>
            </View>
          ) : (
            <View style={styles.field}>
              <AppText variant="bodyMedium">Price (₹) *</AppText>
              <TextInput
                value={basePrice}
                onChangeText={setBasePrice}
                placeholder="500"
                placeholderTextColor="#9A9A91"
                keyboardType="decimal-pad"
                editable={!isSaving}
                style={styles.input}
              />
            </View>
          )}

          <View style={styles.field}>
            <AppText variant="bodyMedium">Duration (minutes)</AppText>
            <TextInput
              value={durationMinutes}
              onChangeText={setDurationMinutes}
              placeholder="e.g. 30"
              placeholderTextColor="#9A9A91"
              keyboardType="number-pad"
              editable={!isSaving}
              style={styles.input}
            />
          </View>
        </View>

        {error ? <AppText color="danger">{error}</AppText> : null}

        <Pressable
          onPress={handleSave}
          disabled={isSaving}
          style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
        >
          {isSaving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <AppText style={styles.saveButtonText}>Save changes</AppText>
          )}
        </Pressable>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
    paddingBottom: spacing['2xl'],
  },
  stateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  backButton: {
    padding: spacing.sm,
  },
  heading: {
    flex: 1,
    gap: spacing.xs,
  },
  sectionCard: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E5DE',
  },
  field: {
    gap: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D1C8',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#202020',
  },
  textArea: {
    minHeight: 110,
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  imageWrapper: {
    width: 104,
    height: 104,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
  },
  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeImageButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeImageText: {
    color: '#FFFFFF',
    fontSize: 20,
    lineHeight: 22,
  },
  imageOrder: {
    position: 'absolute',
    left: 4,
    bottom: 4,
    flexDirection: 'row',
    gap: 4,
  },
  orderButton: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderText: {
    color: '#FFFFFF',
    fontSize: 18,
    lineHeight: 20,
  },
  addImageButton: {
    width: 104,
    height: 104,
    borderWidth: 1,
    borderColor: '#D1D1C8',
    borderStyle: 'dashed',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  addImageIcon: {
    fontSize: 24,
  },
  addImageText: {
    fontSize: 12,
    fontWeight: '500',
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  option: {
    borderWidth: 1,
    borderColor: '#D1D1C8',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  selectedOption: {
    borderColor: '#111827',
    backgroundColor: '#F3F4F6',
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  flex: {
    flex: 1,
  },
  saveButton: {
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
