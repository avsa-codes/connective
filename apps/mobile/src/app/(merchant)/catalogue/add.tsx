import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useEffect, useState } from 'react';
import { File } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';

import { AppScreen } from '@/components/ui/app-screen';
import { AppText } from '@/components/ui/app-text';
import { spacing } from '@/constants/theme';
import { apiRequest } from '@/lib/api';

type CatalogueCategory = {
  id: string;
  name: string;
  slug: string;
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
  requiredHeaders: {
    'Content-Type': string;
  };
};

type UploadCompletion = {
  mediaAssetId: string;
  processingStatus: 'PENDING' | 'PROCESSING' | 'READY' | 'FAILED';
};

const MAX_IMAGES = 5;

function getMimeType(
  asset: ImagePicker.ImagePickerAsset
): SelectedImage['mimeType'] {
  const mimeType = asset.mimeType?.toLowerCase();

  if (
    mimeType === 'image/jpeg' ||
    mimeType === 'image/png' ||
    mimeType === 'image/webp'
  ) {
    return mimeType;
  }

  const fileName = asset.fileName?.toLowerCase() ?? asset.uri.toLowerCase();

  if (fileName.endsWith('.png')) return 'image/png';
  if (fileName.endsWith('.webp')) return 'image/webp';

  return 'image/jpeg';
}

export default function AddProductScreen() {
  const router = useRouter();

  const [formError, setFormError] = useState<string | null>(null);

  const [categories, setCategories] = useState<CatalogueCategory[]>([]);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const [pricingType, setPricingType] = useState<
    'FIXED' | 'STARTING_AT' | 'RANGE'
  >('FIXED');

  const [basePrice, setBasePrice] = useState('');
  const [minimumPrice, setMinimumPrice] = useState('');
  const [maximumPrice, setMaximumPrice] = useState('');

  const [images, setImages] = useState<SelectedImage[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const result = await apiRequest<ApiResponse<CatalogueCategory[]>>(
          '/catalogue/categories'
        );

        setCategories(result.data);
      } catch (error) {
        console.error('Failed to load categories:', error);
      } finally {
        setIsLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  // ---------------------------------------------------------------------------
  // Image selection
  // ---------------------------------------------------------------------------

  const handleSelectImages = async () => {
    setFormError(null);

    const remainingSlots = MAX_IMAGES - images.length;

    if (remainingSlots <= 0) {
      setFormError('You can add a maximum of five images.');
      return;
    }

    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        setFormError('Please allow photo library access to select images.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: remainingSlots,
        quality: 0.9,
      });

      if (result.canceled) return;

      const selectedImages: SelectedImage[] = result.assets.map(
        (asset, index) => ({
          id: `${asset.assetId ?? asset.uri}-${Date.now()}-${index}`,
          uri: asset.uri,
          fileName:
            asset.fileName ?? `product-image-${Date.now()}-${index}.jpg`,
          mimeType: getMimeType(asset),
        })
      );

      setImages((current) =>
        [...current, ...selectedImages].slice(0, MAX_IMAGES)
      );
    } catch (error) {
      console.error('Image selection failed:', error);
      setFormError('Unable to select images. Please try again.');
    }
  };

  const removeImage = (imageId: string) => {
    const image = images.find((item) => item.id === imageId);

    // An uploaded asset cannot be removed until a media cleanup
    // endpoint is implemented. This prevents orphaning it silently.
    if (image?.mediaAssetId) {
      setFormError(
        'This image has already been uploaded. Please finish saving the product before removing it.'
      );
      return;
    }

    setImages((current) => current.filter((item) => item.id !== imageId));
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

  // ---------------------------------------------------------------------------
  // Upload image directly to R2
  // ---------------------------------------------------------------------------

  const uploadImage = async (image: SelectedImage): Promise<string> => {
    // Reuse an asset if a previous save attempt already uploaded it.
    if (image.mediaAssetId) {
      return image.mediaAssetId;
    }

    // Read the local image to obtain its actual file size.
    const imageFile = new File(image.uri);

    if (!imageFile.exists || imageFile.size <= 0) {
      throw new Error(`Could not read ${image.fileName}`);
    }

    const fileSizeBytes = imageFile.size;

    // Step 1: Ask our API to initialize the upload.
    const initialization = await apiRequest<ApiResponse<UploadInitialization>>(
      '/media/uploads',
      {
        method: 'POST',
        body: JSON.stringify({
          fileName: image.fileName,
          mimeType: image.mimeType,
          fileSizeBytes: fileSizeBytes,
        }),
      }
    );

    const { mediaAssetId, uploadUrl, requiredHeaders } = initialization.data;

    // Step 2: Upload directly to Cloudflare R2.
    // Do not send the authentication cookie to this URL.
    const uploadResponse = await fetch(uploadUrl, {
      method: 'PUT',
      headers: requiredHeaders,
      body: imageFile,
    });

    if (!uploadResponse.ok) {
      throw new Error(
        `Image upload failed for ${image.fileName}. Please try again.`
      );
    }

    // Remember the uploaded asset so a retry doesn't upload it again.
    setImages((current) =>
      current.map((item) =>
        item.id === image.id ? { ...item, mediaAssetId } : item
      )
    );

    // Step 3: Tell our API to process the uploaded image.
    const completion = await apiRequest<ApiResponse<UploadCompletion>>(
      `/media/${mediaAssetId}/complete`,
      {
        method: 'POST',
      }
    );

    if (completion.data.processingStatus !== 'READY') {
      throw new Error(
        `Image processing did not finish for ${image.fileName}. Please try again.`
      );
    }

    return mediaAssetId;
  };

  const uploadAllImages = async (): Promise<string[]> => {
    const mediaAssetIds: string[] = [];

    // Sequential uploads avoid overwhelming the API and image processor.
    for (const image of images) {
      const mediaAssetId = await uploadImage(image);
      mediaAssetIds.push(mediaAssetId);
    }

    return mediaAssetIds;
  };

  // ---------------------------------------------------------------------------
  // Product validation and creation
  // ---------------------------------------------------------------------------

  const validateForm = (): boolean => {
    if (!name.trim()) {
      setFormError('Please enter a product name.');
      return false;
    }

    if (name.trim().length > 100) {
      setFormError('Product name cannot exceed 100 characters.');
      return false;
    }

    if (description.trim().length > 500) {
      setFormError('Description cannot exceed 500 characters.');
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
        min <= 0 ||
        max <= 0
      ) {
        setFormError('Please enter valid minimum and maximum prices.');
        return false;
      }

      if (max < min) {
        setFormError('Maximum price cannot be less than minimum price.');
        return false;
      }
    } else {
      const price = Number(basePrice);

      if (!basePrice.trim() || !Number.isFinite(price) || price <= 0) {
        setFormError('Please enter a valid product price.');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    setFormError(null);

    if (!validateForm()) return;

    try {
      setIsSaving(true);

      // Upload and process images before attaching them to the product.
      const mediaAssetIds = await uploadAllImages();

      const payload = {
        name: name.trim(),
        description: description.trim() || null,
        categoryId,

        pricingType,

        basePrice: pricingType === 'RANGE' ? null : Number(basePrice),

        minimumPrice: pricingType === 'RANGE' ? Number(minimumPrice) : null,

        maximumPrice: pricingType === 'RANGE' ? Number(maximumPrice) : null,

        mediaAssetIds,
      };

      await apiRequest('/catalogue/products', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      router.back();
    } catch (error) {
      console.error('Failed to create product:', error);

      setFormError(
        error instanceof Error
          ? error.message
          : 'Unable to save product. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  // ---------------------------------------------------------------------------
  // UI
  // ---------------------------------------------------------------------------

  return (
    <AppScreen scrollable>
      <View style={styles.container}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
            hitSlop={10}
          >
            <AppText color="primary" variant="bodyMedium">
              ‹
            </AppText>
          </Pressable>
          <View style={styles.headerCopy}>
            <AppText variant="heading1">Add Product</AppText>
            <AppText color="textSecondary">
              Add the details of a product to your catalogue.
            </AppText>
          </View>
        </View>

        <View style={styles.section}>
          <AppText variant="heading2">Basic information</AppText>

          <View style={styles.field}>
            <AppText variant="bodyMedium">Product name *</AppText>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Men's Cotton Shirt"
              maxLength={100}
              editable={!isSaving}
              placeholderTextColor="#8A918D"
              style={styles.input}
            />
          </View>

          <View style={styles.field}>
            <View style={styles.labelRow}>
              <AppText variant="bodyMedium">Description</AppText>
              <AppText color="textSecondary">{description.length}/500</AppText>
            </View>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Describe your product..."
              multiline
              numberOfLines={4}
              maxLength={500}
              textAlignVertical="top"
              editable={!isSaving}
              placeholderTextColor="#8A918D"
              style={[styles.input, styles.textArea]}
            />
          </View>
        </View>

        <View style={styles.section}>
          <AppText variant="heading2">Collection</AppText>
          <AppText color="textSecondary">
            Organise this product in a collection.
          </AppText>
          {isLoadingCategories ? (
            <AppText color="textSecondary">Loading collections...</AppText>
          ) : categories.length === 0 ? (
            <AppText color="textSecondary">
              No collections available. You can add collections later.
            </AppText>
          ) : (
            <View style={styles.categoryOptions}>
              <Pressable
                disabled={isSaving}
                onPress={() => setCategoryId(null)}
                style={[
                  styles.categoryOption,
                  categoryId === null && styles.selectedCategoryOption,
                ]}
              >
                <AppText
                  color={categoryId === null ? 'primary' : 'textSecondary'}
                >
                  No collection
                </AppText>
              </Pressable>
              {categories.map((category) => {
                const isSelected = categoryId === category.id;
                return (
                  <Pressable
                    key={category.id}
                    disabled={isSaving}
                    onPress={() => setCategoryId(category.id)}
                    style={[
                      styles.categoryOption,
                      isSelected && styles.selectedCategoryOption,
                    ]}
                  >
                    <AppText color={isSelected ? 'primary' : 'textSecondary'}>
                      {category.name}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <AppText variant="heading2">Pricing</AppText>
          <View style={styles.pricingOptions}>
            {(
              [
                { label: 'Fixed price', value: 'FIXED' },
                { label: 'Starting at', value: 'STARTING_AT' },
                { label: 'Price range', value: 'RANGE' },
              ] as const
            ).map((option) => {
              const isSelected = pricingType === option.value;
              return (
                <Pressable
                  key={option.value}
                  disabled={isSaving}
                  onPress={() => setPricingType(option.value)}
                  style={[
                    styles.pricingOption,
                    isSelected && styles.selectedPricingOption,
                  ]}
                >
                  <AppText
                    color={isSelected ? 'onPrimary' : 'textSecondary'}
                    variant="bodyMedium"
                  >
                    {option.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>

          {pricingType === 'RANGE' ? (
            <View style={styles.priceFieldsRow}>
              <View style={[styles.field, styles.priceField]}>
                <AppText variant="bodyMedium">Minimum price (₹) *</AppText>
                <TextInput
                  value={minimumPrice}
                  onChangeText={setMinimumPrice}
                  placeholder="e.g. 999"
                  keyboardType="decimal-pad"
                  editable={!isSaving}
                  placeholderTextColor="#8A918D"
                  style={styles.input}
                />
              </View>
              <View style={[styles.field, styles.priceField]}>
                <AppText variant="bodyMedium">Maximum price (₹) *</AppText>
                <TextInput
                  value={maximumPrice}
                  onChangeText={setMaximumPrice}
                  placeholder="e.g. 1499"
                  keyboardType="decimal-pad"
                  editable={!isSaving}
                  placeholderTextColor="#8A918D"
                  style={styles.input}
                />
              </View>
            </View>
          ) : (
            <View style={styles.field}>
              <AppText variant="bodyMedium">
                {pricingType === 'STARTING_AT'
                  ? 'Starting price (₹) *'
                  : 'Price (₹) *'}
              </AppText>
              <TextInput
                value={basePrice}
                onChangeText={setBasePrice}
                placeholder="e.g. 999"
                keyboardType="decimal-pad"
                editable={!isSaving}
                placeholderTextColor="#8A918D"
                style={styles.input}
              />
            </View>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.labelRow}>
            <AppText variant="heading2">Product images</AppText>
            <View style={styles.imageCount}>
              <AppText color="primary" variant="bodyMedium">
                {images.length}/{MAX_IMAGES}
              </AppText>
            </View>
          </View>
          <AppText color="textSecondary">
            Add up to five images. The first image will be the primary image.
          </AppText>

          <View style={styles.imagesGrid}>
            {images.map((image, index) => (
              <View key={image.id} style={styles.imageCard}>
                <Image
                  source={{ uri: image.uri }}
                  style={styles.previewImage}
                />
                <AppText variant="bodyMedium" numberOfLines={1}>
                  {index === 0 ? 'Primary image' : `Image ${index + 1}`}
                </AppText>
                <AppText color="textSecondary" numberOfLines={1}>
                  {image.fileName}
                </AppText>
                <View style={styles.imageActions}>
                  <Pressable
                    disabled={isSaving || index === 0}
                    onPress={() => moveImage(index, -1)}
                    style={styles.smallAction}
                  >
                    <AppText color="primary">←</AppText>
                  </Pressable>
                  <Pressable
                    disabled={isSaving || index === images.length - 1}
                    onPress={() => moveImage(index, 1)}
                    style={styles.smallAction}
                  >
                    <AppText color="primary">→</AppText>
                  </Pressable>
                  <Pressable
                    disabled={isSaving || !!image.mediaAssetId}
                    onPress={() => removeImage(image.id)}
                    style={styles.smallAction}
                  >
                    <AppText color="danger">Remove</AppText>
                  </Pressable>
                </View>
              </View>
            ))}
            {images.length < MAX_IMAGES && (
              <Pressable
                disabled={isSaving}
                onPress={handleSelectImages}
                style={styles.addImageButton}
              >
                <AppText color="primary" variant="heading1">
                  +
                </AppText>
                <AppText color="primary" variant="bodyMedium">
                  Add images
                </AppText>
              </Pressable>
            )}
          </View>
        </View>

        {formError && (
          <View style={styles.errorBox}>
            <AppText color="danger">{formError}</AppText>
          </View>
        )}

        <Pressable
          style={[styles.submitButton, isSaving && styles.disabledButton]}
          onPress={handleSubmit}
          disabled={isSaving}
        >
          {isSaving ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#FFFFFF" />
              <AppText variant="bodyMedium" color="onPrimary">
                Uploading and saving...
              </AppText>
            </View>
          ) : (
            <AppText variant="bodyMedium" color="onPrimary">
              Save as draft
            </AppText>
          )}
        </Pressable>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl * 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  backButton: {
    width: 36,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerCopy: { flex: 1, gap: spacing.xs },
  section: {
    gap: spacing.md,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E8E4',
  },
  field: { gap: spacing.xs },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D5DAD5',
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 16,
    color: '#18231D',
    backgroundColor: '#FFFEFC',
  },
  textArea: { minHeight: 112, textAlignVertical: 'top' },
  categoryOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  categoryOption: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: '#D5DAD5',
    borderRadius: 24,
    backgroundColor: '#FFFEFC',
  },
  selectedCategoryOption: {
    borderColor: '#145C3B',
    backgroundColor: '#EDF4EF',
  },
  pricingOptions: {
    flexDirection: 'row',
    gap: 0,
    borderWidth: 1,
    borderColor: '#D5DAD5',
    borderRadius: 12,
    padding: 3,
    backgroundColor: '#FFFEFC',
  },
  pricingOption: {
    flex: 1,
    minHeight: 46,
    paddingHorizontal: 4,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedPricingOption: { backgroundColor: '#145C3B' },
  priceFieldsRow: { flexDirection: 'row', gap: spacing.sm },
  priceField: { flex: 1 },
  imageCount: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: '#EAF2EB',
  },
  imagesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  imageCard: {
    width: '47%',
    gap: 4,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: '#E1E5E0',
    borderRadius: 12,
    backgroundColor: '#FFFEFC',
  },
  previewImage: {
    width: '100%',
    height: 112,
    borderRadius: 8,
    backgroundColor: '#F0F2EF',
  },
  imageActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  smallAction: { paddingVertical: 4, paddingHorizontal: 2 },
  addImageButton: {
    width: '47%',
    minHeight: 150,
    borderWidth: 1,
    borderColor: '#AAB9AE',
    borderStyle: 'dashed',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: '#FAFCF9',
  },
  errorBox: {
    padding: spacing.md,
    borderRadius: 10,
    backgroundColor: '#FCEEEE',
  },
  submitButton: {
    backgroundColor: '#075333',
    paddingVertical: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 54,
    marginTop: spacing.xs,
  },
  disabledButton: { opacity: 0.65 },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
