import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { File } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

import { apiRequest } from '@/lib/api';
import { AppScreen } from '@/components/ui/app-screen';
import { AppText } from '@/components/ui/app-text';
import { spacing } from '@/constants/theme';

type PricingType = 'FIXED' | 'STARTING_AT' | 'RANGE';

type SalonPackage = {
  id: string;
  name: string;
  slug?: string;
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
};

type SelectedImage = {
  id: string;
  uri: string;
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

export default function SalonServiceAddScreen() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [pricingType, setPricingType] = useState<PricingType>('FIXED');
  const [basePrice, setBasePrice] = useState('');
  const [minimumPrice, setMinimumPrice] = useState('');
  const [maximumPrice, setMaximumPrice] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('');
  const [packages, setPackages] = useState<SalonPackage[]>([]);
  const [packageId, setPackageId] = useState<string | null>(null);

  const [images, setImages] = useState<SelectedImage[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadPackages = async () => {
      try {
        const response = await apiRequest<ApiResponse<SalonPackage[]>>(
          '/catalogue/salon-packages'
        );
        if (active) setPackages(response.data);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Could not load salon packages.';
        if (active) Alert.alert('Unable to load packages', message);
      }
    };

    void loadPackages();
    return () => {
      active = false;
    };
  }, []);

  const handleSelectImages = async () => {
    const remaining = MAX_IMAGES - images.length;

    if (remaining <= 0) {
      Alert.alert('Image limit reached', 'You can add up to five images.');
      return;
    }

    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission needed',
          'Allow photo-library access to select images.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: remaining,
        quality: 0.9,
      });

      if (result.canceled) return;

      const picked: SelectedImage[] = result.assets
        .slice(0, remaining)
        .map((asset, index) => ({
          id: `${asset.assetId ?? asset.uri}-${Date.now()}-${index}`,
          uri: asset.uri,
          fileName:
            asset.fileName ?? `salon-service-${Date.now()}-${index}.jpg`,
          mimeType: getMimeType(asset),
        }));

      setImages((current) => [...current, ...picked].slice(0, MAX_IMAGES));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not select images.';

      Alert.alert('Unable to select images', message);
    }
  };

  const removeImage = (id: string) => {
    setImages((current) => current.filter((image) => image.id !== id));
  };

  const uploadImage = async (image: SelectedImage): Promise<string> => {
    // Reuse the uploaded asset if the user retries after a later failure.
    if (image.mediaAssetId) return image.mediaAssetId;

    const imageFile = new File(image.uri);

    if (!imageFile.exists || !imageFile.size || imageFile.size <= 0) {
      throw new Error(`Could not read ${image.fileName}`);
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

    // Upload directly to the signed storage URL.
    const uploadResponse = await fetch(uploadUrl, {
      method: 'PUT',
      headers: requiredHeaders,
      body: imageFile,
    });

    if (!uploadResponse.ok) {
      throw new Error(`Upload failed for ${image.fileName}.`);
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
      throw new Error(`Image processing is not ready for ${image.fileName}.`);
    }

    return mediaAssetId;
  };

  const uploadAllImages = async (): Promise<string[]> => {
    const mediaAssetIds: string[] = [];

    for (let index = 0; index < images.length; index += 1) {
      setUploadProgress(`Uploading image ${index + 1} of ${images.length}…`);

      mediaAssetIds.push(await uploadImage(images[index]));
    }

    setUploadProgress(null);
    return mediaAssetIds;
  };

  const handleSave = async () => {
    const trimmedName = name.trim();

    if (!trimmedName) {
      Alert.alert('Service name required', 'Enter a name for this service.');
      return;
    }

    if (pricingType === 'RANGE') {
      const min = Number(minimumPrice);
      const max = Number(maximumPrice);

      if (
        minimumPrice.trim() === '' ||
        maximumPrice.trim() === '' ||
        !Number.isFinite(min) ||
        !Number.isFinite(max) ||
        min < 0 ||
        max < min
      ) {
        Alert.alert(
          'Check the price',
          'Enter a valid minimum and maximum price.'
        );
        return;
      }
    } else {
      const price = Number(basePrice);

      if (basePrice.trim() === '' || !Number.isFinite(price) || price < 0) {
        Alert.alert('Check the price', 'Enter a valid service price.');
        return;
      }
    }

    const duration = durationMinutes.trim()
      ? Number(durationMinutes)
      : undefined;

    if (
      duration !== undefined &&
      (!Number.isInteger(duration) || duration <= 0)
    ) {
      Alert.alert('Check the duration', 'Enter a valid duration in minutes.');
      return;
    }

    try {
      setSaving(true);
      setUploadProgress(null);

      const mediaAssetIds = await uploadAllImages();

      const payload = {
        name: trimmedName,
        categoryId: packageId,
        ...(description.trim() ? { description: description.trim() } : {}),
        pricingType,
        ...(pricingType === 'RANGE'
          ? {
              minimumPrice: Number(minimumPrice),
              maximumPrice: Number(maximumPrice),
            }
          : { basePrice: Number(basePrice) }),
        ...(duration !== undefined ? { durationMinutes: duration } : {}),
        ...(mediaAssetIds.length > 0 ? { mediaAssetIds } : {}),
      };

      await apiRequest('/catalogue/salon-services', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      router.back();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Could not save this service. Please try again.';

      Alert.alert('Unable to save service', message);
    } finally {
      setSaving(false);
      setUploadProgress(null);
    }
  };

  return (
    <AppScreen>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <AppText style={styles.title}>Add service</AppText>
        <AppText style={styles.subtitle}>
          Add the details customers need to understand your service.
        </AppText>

        <View style={styles.field}>
          <AppText style={styles.label}>Service name *</AppText>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Haircut"
            style={styles.input}
            maxLength={100}
          />
        </View>

        <View style={styles.field}>
          <AppText style={styles.label}>Description</AppText>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Describe what this service includes"
            style={[styles.input, styles.multiline]}
            multiline
            textAlignVertical="top"
          />
        </View>

        <View style={styles.field}>
          <AppText style={styles.label}>Package</AppText>
          <AppText style={styles.helper}>
            Assign this service to a salon package, or leave it unassigned.
          </AppText>
          <View style={styles.options}>
            <Pressable
              disabled={saving}
              onPress={() => setPackageId(null)}
              style={[
                styles.option,
                packageId === null && styles.optionSelected,
              ]}
            >
              <AppText
                style={[
                  styles.optionText,
                  packageId === null && styles.optionTextSelected,
                ]}
              >
                No package
              </AppText>
            </Pressable>
            {packages.map((salonPackage) => {
              const selected = packageId === salonPackage.id;
              return (
                <Pressable
                  key={salonPackage.id}
                  disabled={saving}
                  onPress={() => setPackageId(salonPackage.id)}
                  style={[styles.option, selected && styles.optionSelected]}
                >
                  <AppText
                    style={[
                      styles.optionText,
                      selected && styles.optionTextSelected,
                    ]}
                  >
                    {salonPackage.name}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
          {packages.length === 0 ? (
            <AppText style={styles.helper}>
              No packages available yet. You can create one first or save this
              service without a package.
            </AppText>
          ) : null}
        </View>

        <View style={styles.field}>
          <AppText style={styles.label}>Service images</AppText>
          <AppText style={styles.helper}>
            Add up to {MAX_IMAGES} images. The first image can be used as the
            main service image.
          </AppText>

          <View style={styles.imageGrid}>
            {images.map((image) => (
              <View key={image.id} style={styles.imageWrapper}>
                <Image source={{ uri: image.uri }} style={styles.image} />

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Remove image"
                  disabled={saving}
                  onPress={() => removeImage(image.id)}
                  style={styles.removeImageButton}
                >
                  <AppText style={styles.removeImageText}>×</AppText>
                </Pressable>
              </View>
            ))}

            {images.length < MAX_IMAGES && (
              <Pressable
                onPress={handleSelectImages}
                disabled={saving}
                style={styles.addImageButton}
              >
                <AppText style={styles.addImageIcon}>＋</AppText>
                <AppText style={styles.addImageText}>Add image</AppText>
              </Pressable>
            )}
          </View>
        </View>

        <View style={styles.field}>
          <AppText style={styles.label}>Pricing type</AppText>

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
                onPress={() => setPricingType(value)}
                disabled={saving}
                style={[
                  styles.option,
                  pricingType === value && styles.optionSelected,
                ]}
              >
                <AppText
                  style={[
                    styles.optionText,
                    pricingType === value && styles.optionTextSelected,
                  ]}
                >
                  {label}
                </AppText>
              </Pressable>
            ))}
          </View>
        </View>

        {pricingType === 'RANGE' ? (
          <View style={styles.row}>
            <View style={[styles.field, styles.flex]}>
              <AppText style={styles.label}>Minimum price (₹) *</AppText>
              <TextInput
                value={minimumPrice}
                onChangeText={setMinimumPrice}
                placeholder="500"
                keyboardType="decimal-pad"
                style={styles.input}
              />
            </View>

            <View style={[styles.field, styles.flex]}>
              <AppText style={styles.label}>Maximum price (₹) *</AppText>
              <TextInput
                value={maximumPrice}
                onChangeText={setMaximumPrice}
                placeholder="1500"
                keyboardType="decimal-pad"
                style={styles.input}
              />
            </View>
          </View>
        ) : (
          <View style={styles.field}>
            <AppText style={styles.label}>Price (₹) *</AppText>
            <TextInput
              value={basePrice}
              onChangeText={setBasePrice}
              placeholder="500"
              keyboardType="decimal-pad"
              style={styles.input}
            />
          </View>
        )}

        <View style={styles.field}>
          <AppText style={styles.label}>Duration (minutes)</AppText>
          <TextInput
            value={durationMinutes}
            onChangeText={setDurationMinutes}
            placeholder="e.g. 30"
            keyboardType="number-pad"
            style={styles.input}
          />
        </View>

        {uploadProgress && (
          <View style={styles.uploadStatus}>
            <ActivityIndicator size="small" />
            <AppText style={styles.uploadStatusText}>{uploadProgress}</AppText>
          </View>
        )}

        <Pressable
          onPress={handleSave}
          disabled={saving}
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <AppText style={styles.saveButtonText}>Save service</AppText>
          )}
        </Pressable>
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xl * 2,
    gap: spacing.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  subtitle: {
    opacity: 0.7,
    marginTop: -spacing.md,
  },
  field: {
    gap: spacing.sm,
  },
  label: {
    fontWeight: '600',
  },
  helper: {
    opacity: 0.65,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  multiline: {
    minHeight: 100,
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  imageWrapper: {
    width: 100,
    height: 100,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
  },
  removeImageButton: {
    position: 'absolute',
    top: 5,
    right: 5,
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
  addImageButton: {
    width: 100,
    height: 100,
    borderWidth: 1,
    borderColor: '#D1D5DB',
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
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  optionSelected: {
    borderColor: '#111827',
    backgroundColor: '#111827',
  },
  optionText: {
    fontWeight: '500',
  },
  optionTextSelected: {
    color: '#FFFFFF',
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  flex: {
    flex: 1,
  },
  uploadStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  uploadStatusText: {
    opacity: 0.7,
  },
  saveButton: {
    minHeight: 50,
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
