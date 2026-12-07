import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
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

type Category = {
  id: string;
  name: string;
  slug: string;
};

type SelectedImage = {
  id: string;
  uri?: string;
  fileName: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  mediaAssetId?: string;
};

type ProductImage = {
  mediaAssetId?: string;
  mediaAsset?: {
    id: string;
    originalFileName?: string | null;
    mimeType?: string | null;
  };
};

type Product = {
  id: string;
  name: string;
  description: string | null;
  categoryId?: string | null;
  category: Category | null;
  pricingType: PricingType;
  basePrice: number | string | null;
  minimumPrice: number | string | null;
  maximumPrice: number | string | null;
  images?: ProductImage[];
  draftData?: {
    imageMediaAssetIds?: string[];
  } | null;
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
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

function getImageMimeType(mimeType?: string | null): SelectedImage['mimeType'] {
  if (
    mimeType === 'image/png' ||
    mimeType === 'image/webp' ||
    mimeType === 'image/jpeg'
  ) {
    return mimeType;
  }

  return 'image/jpeg';
}

export default function EditProductScreen() {
  const router = useRouter();
  const { productId } = useLocalSearchParams<{ productId: string }>();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);

  const [pricingType, setPricingType] = useState<PricingType>('FIXED');
  const [basePrice, setBasePrice] = useState('');
  const [minimumPrice, setMinimumPrice] = useState('');
  const [maximumPrice, setMaximumPrice] = useState('');

  const [images, setImages] = useState<SelectedImage[]>([]);

  useEffect(() => {
    let active = true;

    const loadProduct = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const [productsResponse, categoriesResponse] = await Promise.all([
          apiRequest<ApiResponse<Product[]>>('/catalogue/products'),
          apiRequest<ApiResponse<Category[]>>('/catalogue/categories'),
        ]);

        if (!active) return;

        const product = productsResponse.data.find(
          (item) => item.id === productId
        );

        if (!product) {
          throw new Error('Product not found.');
        }

        setCategories(categoriesResponse.data);

        setName(product.name);
        setDescription(product.description ?? '');
        setCategoryId(product.categoryId ?? product.category?.id ?? null);

        setPricingType(product.pricingType);

        setBasePrice(
          product.basePrice === null ? '' : String(product.basePrice)
        );

        setMinimumPrice(
          product.minimumPrice === null ? '' : String(product.minimumPrice)
        );

        setMaximumPrice(
          product.maximumPrice === null ? '' : String(product.maximumPrice)
        );

        // If this published product already has pending image edits,
        // load those IDs instead of the currently published image list.
        const draftImageIds = product.draftData?.imageMediaAssetIds ?? [];

        const liveImages = product.images ?? [];

        const liveImageIds = liveImages
          .map((image) => image.mediaAssetId ?? image.mediaAsset?.id)
          .filter((id): id is string => Boolean(id));

        // Show all published and draft images, without duplicates.
        const imageIds = [...new Set([...liveImageIds, ...draftImageIds])];

        const imageResults = await Promise.all(
          imageIds.map(async (mediaAssetId) => {
            const existingImage = liveImages.find(
              (image) =>
                (image.mediaAssetId ?? image.mediaAsset?.id) === mediaAssetId
            );

            try {
              const response = await apiRequest<
                ApiResponse<MediaDownloadUrlsResponse>
              >(`/media/${mediaAssetId}/download-urls`);

              const variants = response.data.variants ?? [];

              const imageVariant =
                variants.find((variant) => variant.variantType === 'MEDIUM') ??
                variants.find((variant) => variant.variantType === 'SMALL') ??
                variants[0];

              return {
                id: mediaAssetId,
                mediaAssetId,
                uri: imageVariant?.url,
                fileName:
                  existingImage?.mediaAsset?.originalFileName ??
                  `Product image`,
                mimeType: getImageMimeType(existingImage?.mediaAsset?.mimeType),
              } satisfies SelectedImage;
            } catch (imageError) {
              console.warn(
                `Could not load product image ${mediaAssetId}:`,
                imageError
              );

              return {
                id: mediaAssetId,
                mediaAssetId,
                fileName:
                  existingImage?.mediaAsset?.originalFileName ??
                  'Product image',
                mimeType: getImageMimeType(existingImage?.mediaAsset?.mimeType),
              } satisfies SelectedImage;
            }
          })
        );

        if (!active) return;

        setImages(imageResults);
      } catch (err) {
        console.error('Failed to load product:', err);

        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load this product.'
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    if (productId) {
      void loadProduct();
    } else {
      setError('Product ID is missing.');
      setIsLoading(false);
    }

    return () => {
      active = false;
    };
  }, [productId]);

  // ---------------------------------------------------------------------------
  // Image selection
  // ---------------------------------------------------------------------------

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
    } catch (imageError) {
      console.error('Image selection failed:', imageError);
      setError('Unable to select images. Please try again.');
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

  // ---------------------------------------------------------------------------
  // Upload new images directly to R2
  // ---------------------------------------------------------------------------

  const uploadImage = async (image: SelectedImage): Promise<string> => {
    // Existing images are already uploaded and processed.
    if (image.mediaAssetId) {
      return image.mediaAssetId;
    }

    if (!image.uri) {
      throw new Error(`Could not read ${image.fileName}`);
    }

    const imageFile = new File(image.uri);

    if (!imageFile.exists || imageFile.size <= 0) {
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

    // Retain the uploaded ID in state so a failed save can be retried
    // without uploading the same image again.
    setImages((current) =>
      current.map((item) =>
        item.id === image.id ? { ...item, mediaAssetId } : item
      )
    );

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

    // Upload sequentially to avoid overwhelming the API and processor.
    for (const image of images) {
      const mediaAssetId = await uploadImage(image);
      mediaAssetIds.push(mediaAssetId);
    }

    return mediaAssetIds;
  };

  // ---------------------------------------------------------------------------
  // Form validation and saving
  // ---------------------------------------------------------------------------

  const validateForm = (): boolean => {
    if (!name.trim()) {
      setError('Please enter a product name.');
      return false;
    }

    if (name.trim().length > 100) {
      setError('Product name cannot exceed 100 characters.');
      return false;
    }

    if (description.trim().length > 500) {
      setError('Description cannot exceed 500 characters.');
      return false;
    }

    if (images.length > MAX_IMAGES) {
      setError('A product can have a maximum of five images.');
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
        setError('Please enter valid minimum and maximum prices.');
        return false;
      }

      if (max < min) {
        setError('Maximum price cannot be less than minimum price.');
        return false;
      }
    } else {
      const price = Number(basePrice);

      if (!basePrice.trim() || !Number.isFinite(price) || price <= 0) {
        setError('Please enter a valid product price.');
        return false;
      }
    }

    return true;
  };

  const handleSave = async () => {
    setError(null);

    if (!validateForm()) return;

    try {
      setIsSaving(true);

      // Upload only newly selected images. Existing media IDs are reused.
      const imageMediaAssetIds = await uploadAllImages();

      const payload = {
        name: name.trim(),
        description: description.trim() || null,
        categoryId,
        pricingType,
        basePrice: pricingType === 'RANGE' ? null : Number(basePrice),
        minimumPrice: pricingType === 'RANGE' ? Number(minimumPrice) : null,
        maximumPrice: pricingType === 'RANGE' ? Number(maximumPrice) : null,
        imageMediaAssetIds,
      };

      await apiRequest<ApiResponse<Product>>(
        `/catalogue/products/${productId}`,
        {
          method: 'PATCH',
          body: JSON.stringify(payload),
        }
      );

      router.back();
    } catch (err) {
      console.error('Failed to update product:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update product. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Loading and error states
  // ---------------------------------------------------------------------------

  if (isLoading) {
    return (
      <AppScreen>
        <View style={styles.stateContainer}>
          <ActivityIndicator />
          <AppText color="textSecondary">Loading product...</AppText>
        </View>
      </AppScreen>
    );
  }

  if (error && !name) {
    return (
      <AppScreen>
        <View style={styles.container}>
          <AppText variant="heading1">Edit Product</AppText>
          <AppText color="danger">{error}</AppText>

          <Pressable onPress={() => router.back()}>
            <AppText color="primary">Go back</AppText>
          </Pressable>
        </View>
      </AppScreen>
    );
  }

  // ---------------------------------------------------------------------------
  // UI
  // ---------------------------------------------------------------------------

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
            <AppText variant="heading1">Edit Product</AppText>
            <AppText color="textSecondary">
              Update your catalogue listing.
            </AppText>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeading}>
            <View>
              <AppText variant="bodyMedium">Basic details</AppText>
              <AppText color="textSecondary">
                The essentials customers see first
              </AppText>
            </View>
            <AppText color="textSecondary">01</AppText>
          </View>

          <View style={styles.field}>
            <AppText variant="bodyMedium">
              Product name <AppText color="danger">*</AppText>
            </AppText>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Men's Cotton Shirt"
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
              placeholder="Describe the product, its material, fit or key details..."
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
          <View style={styles.sectionHeading}>
            <View>
              <AppText variant="bodyMedium">Collection</AppText>
              <AppText color="textSecondary">
                Organise this product in your catalogue
              </AppText>
            </View>
            <AppText color="textSecondary">02</AppText>
          </View>
          <View style={styles.options}>
            <Pressable
              disabled={isSaving}
              onPress={() => setCategoryId(null)}
              style={[
                styles.option,
                categoryId === null && styles.selectedOption,
              ]}
            >
              <AppText
                color={categoryId === null ? 'primary' : 'textSecondary'}
              >
                Uncategorised
              </AppText>
            </Pressable>
            {categories.map((category) => {
              const selected = categoryId === category.id;
              return (
                <Pressable
                  key={category.id}
                  disabled={isSaving}
                  onPress={() => setCategoryId(category.id)}
                  style={[styles.option, selected && styles.selectedOption]}
                >
                  <AppText color={selected ? 'primary' : 'textSecondary'}>
                    {category.name}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeading}>
            <View>
              <AppText variant="bodyMedium">Pricing</AppText>
              <AppText color="textSecondary">
                Choose how the price is displayed
              </AppText>
            </View>
            <AppText color="textSecondary">03</AppText>
          </View>
          <View style={styles.pricingOptions}>
            {(
              [
                { label: 'Fixed price', value: 'FIXED' },
                { label: 'Starting at', value: 'STARTING_AT' },
                { label: 'Price range', value: 'RANGE' },
              ] as const
            ).map((option) => {
              const selected = pricingType === option.value;
              return (
                <Pressable
                  key={option.value}
                  disabled={isSaving}
                  onPress={() => setPricingType(option.value)}
                  style={[
                    styles.pricingOption,
                    selected && styles.selectedPricingOption,
                  ]}
                >
                  <AppText
                    color={selected ? 'primary' : 'textSecondary'}
                    variant="bodyMedium"
                  >
                    {option.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
          {pricingType === 'RANGE' ? (
            <View style={styles.priceRow}>
              <View style={[styles.field, styles.priceField]}>
                <AppText variant="bodyMedium">Minimum (₹) *</AppText>
                <TextInput
                  value={minimumPrice}
                  onChangeText={setMinimumPrice}
                  placeholder="999"
                  placeholderTextColor="#9A9A91"
                  keyboardType="decimal-pad"
                  editable={!isSaving}
                  style={styles.input}
                />
              </View>
              <View style={[styles.field, styles.priceField]}>
                <AppText variant="bodyMedium">Maximum (₹) *</AppText>
                <TextInput
                  value={maximumPrice}
                  onChangeText={setMaximumPrice}
                  placeholder="1,499"
                  placeholderTextColor="#9A9A91"
                  keyboardType="decimal-pad"
                  editable={!isSaving}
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
                placeholderTextColor="#9A9A91"
                keyboardType="decimal-pad"
                editable={!isSaving}
                style={styles.input}
              />
            </View>
          )}
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeading}>
            <View>
              <AppText variant="bodyMedium">Product images</AppText>
              <AppText color="textSecondary">
                Add up to five clear product photos
              </AppText>
            </View>
            <View style={styles.imageCount}>
              <AppText color="primary" variant="bodyMedium">
                {images.length}/{MAX_IMAGES}
              </AppText>
            </View>
          </View>
          <AppText color="textSecondary">
            The first image is used as the primary image.
          </AppText>

          {images.map((image, index) => (
            <View key={image.id} style={styles.imageCard}>
              {image.uri ? (
                <Image
                  source={{ uri: image.uri }}
                  style={styles.previewImage}
                />
              ) : (
                <View style={[styles.previewImage, styles.imagePlaceholder]}>
                  <AppText color="textSecondary">No preview</AppText>
                </View>
              )}
              <View style={styles.imageDetails}>
                <View style={styles.imageTitleRow}>
                  <AppText variant="bodyMedium">
                    {index === 0 ? 'Primary image' : `Image ${index + 1}`}
                  </AppText>
                  {index === 0 ? (
                    <View style={styles.primaryTag}>
                      <AppText color="primary">PRIMARY</AppText>
                    </View>
                  ) : null}
                </View>
                <AppText color="textSecondary" numberOfLines={1}>
                  {image.fileName}
                </AppText>
                <View style={styles.imageActions}>
                  <Pressable
                    disabled={isSaving || index === 0}
                    onPress={() => moveImage(index, -1)}
                    style={styles.smallAction}
                  >
                    <AppText color={index === 0 ? 'textSecondary' : 'primary'}>
                      Move left
                    </AppText>
                  </Pressable>
                  <Pressable
                    disabled={isSaving || index === images.length - 1}
                    onPress={() => moveImage(index, 1)}
                    style={styles.smallAction}
                  >
                    <AppText
                      color={
                        index === images.length - 1
                          ? 'textSecondary'
                          : 'primary'
                      }
                    >
                      Move right
                    </AppText>
                  </Pressable>
                  <Pressable
                    disabled={isSaving}
                    onPress={() => removeImage(image.id)}
                    style={styles.smallAction}
                  >
                    <AppText color="danger">Remove</AppText>
                  </Pressable>
                </View>
              </View>
            </View>
          ))}

          {images.length < MAX_IMAGES ? (
            <Pressable
              disabled={isSaving}
              onPress={handleSelectImages}
              style={styles.addImageButton}
            >
              <AppText color="primary" variant="bodyMedium">
                + Add images
              </AppText>
              <AppText color="textSecondary">JPEG, PNG or WebP</AppText>
            </Pressable>
          ) : null}
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <AppText color="danger">{error}</AppText>
          </View>
        ) : null}

        <Pressable
          style={[styles.submitButton, isSaving && styles.disabledButton]}
          onPress={handleSave}
          disabled={isSaving}
        >
          {isSaving ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#FFFFFF" />
              <AppText color="onPrimary" variant="bodyMedium">
                Uploading and saving...
              </AppText>
            </View>
          ) : (
            <AppText color="onPrimary" variant="bodyMedium">
              Save Changes
            </AppText>
          )}
        </Pressable>
        <Pressable
          disabled={isSaving}
          onPress={() => router.back()}
          style={styles.cancelButton}
        >
          <AppText color="textSecondary">Cancel</AppText>
        </Pressable>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md, paddingBottom: spacing.xl },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.xs,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F0E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: { flex: 1, gap: 2 },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E8DF',
    borderRadius: 16,
    padding: spacing.md,
    gap: spacing.md,
  },
  sectionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  field: { gap: spacing.xs },
  input: {
    borderWidth: 1,
    borderColor: '#DADAD1',
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: 13,
    fontSize: 15,
    color: '#242820',
    backgroundColor: '#FFF',
  },
  textArea: { minHeight: 108, paddingTop: spacing.md },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  option: {
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: '#DADAD1',
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  selectedOption: { borderColor: '#245B43', backgroundColor: '#EEF4EF' },
  pricingOptions: {
    flexDirection: 'row',
    gap: 6,
    padding: 4,
    backgroundColor: '#F3F3ED',
    borderRadius: 12,
  },
  pricingOption: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: 4,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedPricingOption: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDE5DC',
  },
  priceRow: { flexDirection: 'row', gap: spacing.sm },
  priceField: { flex: 1 },
  imageCount: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#EEF4EF',
  },
  imageCard: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: '#E8E8DF',
    borderRadius: 12,
    backgroundColor: '#FCFCF9',
  },
  previewImage: {
    width: 92,
    height: 92,
    borderRadius: 9,
    backgroundColor: '#F0F0E9',
  },
  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
  },
  imageDetails: { flex: 1, justifyContent: 'center', gap: 6, minWidth: 0 },
  imageTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 5,
  },
  primaryTag: {
    backgroundColor: '#EEF4EF',
    borderRadius: 5,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  imageActions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  smallAction: { paddingVertical: 3 },
  addImageButton: {
    minHeight: 76,
    borderWidth: 1,
    borderColor: '#8DA997',
    borderStyle: 'dashed',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#FAFCF9',
  },
  errorBox: {
    padding: spacing.md,
    borderRadius: 10,
    backgroundColor: '#FFF3F1',
    borderWidth: 1,
    borderColor: '#F1D2CC',
  },
  submitButton: {
    backgroundColor: '#245B43',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  disabledButton: { opacity: 0.65 },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  cancelButton: { alignItems: 'center', paddingVertical: spacing.sm },
  stateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
});
