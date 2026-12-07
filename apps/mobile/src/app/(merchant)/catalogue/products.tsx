import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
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

type ProductImage = {
  id: string;
  mediaAssetId?: string;
  sortOrder: number;
  role?: string | null;
  mediaAsset?: {
    id: string;
    processingStatus?: string;
  } | null;
};

type Product = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  pricingType: 'FIXED' | 'STARTING_AT' | 'RANGE';
  basePrice: number | string | null;
  minimumPrice: number | string | null;
  maximumPrice: number | string | null;
  availabilityStatus: AvailabilityStatus;
  publicationStatus: PublicationStatus;
  category: {
    id: string;
    name: string;
    slug: string;
  } | null;
  images?: ProductImage[];
};

type ProductsResponse = {
  success: boolean;
  data: Product[];
};

type MediaDownloadUrlsResponse = {
  success: boolean;
  data: {
    mediaAssetId: string;
    variants: {
      variantType: string;
      url: string;
    }[];
  };
};

type ProductFilter = 'ALL' | 'PUBLISHED' | 'DRAFTS' | 'UNAVAILABLE';

const FILTERS: { label: string; value: ProductFilter }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'Published', value: 'PUBLISHED' },
  { label: 'Drafts', value: 'DRAFTS' },
  { label: 'Unavailable', value: 'UNAVAILABLE' },
];

const getPrimaryMediaAssetId = (product: Product): string | null => {
  const images = [...(product.images ?? [])].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );

  const primaryImage = images[0];

  return primaryImage?.mediaAssetId ?? primaryImage?.mediaAsset?.id ?? null;
};

const formatProductPrice = (product: Product): string => {
  if (product.pricingType === 'RANGE') {
    if (product.minimumPrice === null || product.maximumPrice === null) {
      return 'Price not set';
    }

    const minimum = Number(product.minimumPrice).toLocaleString('en-IN');
    const maximum = Number(product.maximumPrice).toLocaleString('en-IN');

    return `₹${minimum} – ₹${maximum}`;
  }

  if (product.basePrice === null) {
    return 'Price not set';
  }

  const price = `₹${Number(product.basePrice).toLocaleString('en-IN')}`;

  return product.pricingType === 'STARTING_AT' ? `From ${price}` : price;
};

const getPublicationLabel = (status: PublicationStatus): string => {
  switch (status) {
    case 'PUBLISHED':
      return 'Published';
    case 'UNPUBLISHED':
      return 'Unpublished';
    default:
      return 'Draft';
  }
};

export default function CatalogueScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [products, setProducts] = useState<Product[]>([]);
  const [imageUris, setImageUris] = useState<Record<string, string>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<ProductFilter>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadCatalogue = useCallback(
    async (isActive: () => boolean = () => true) => {
      try {
        setIsLoading(true);
        setErrorMessage(null);

        const result = await apiRequest<ProductsResponse>(
          '/catalogue/products'
        );

        if (!isActive()) return;

        setProducts(result.data);

        // Resolve the primary image for each product.
        const imageResults = await Promise.all(
          result.data.map(async (product) => {
            const mediaAssetId = getPrimaryMediaAssetId(product);

            if (!mediaAssetId) {
              return null;
            }

            try {
              const response = await apiRequest<MediaDownloadUrlsResponse>(
                `/media/${mediaAssetId}/download-urls`
              );

              const variants = response.data.variants;

              const imageVariant =
                variants.find((variant) => variant.variantType === 'MEDIUM') ??
                variants.find((variant) => variant.variantType === 'SMALL') ??
                variants[0];

              if (!imageVariant?.url) {
                return null;
              }

              return [product.id, imageVariant.url] as const;
            } catch (error) {
              console.warn(
                `Could not load image for product ${product.id}:`,
                error
              );
              return null;
            }
          })
        );

        if (!isActive()) return;

        const nextImageUris: Record<string, string> = {};

        imageResults.forEach((result) => {
          if (result) {
            nextImageUris[result[0]] = result[1];
          }
        });

        setImageUris(nextImageUris);
      } catch (error) {
        console.error('Failed to load products:', error);

        if (isActive()) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : 'Failed to load products. Please try again.'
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

  // Refresh whenever this screen becomes active again.
  useFocusEffect(
    useCallback(() => {
      let active = true;

      void loadCatalogue(() => active);

      return () => {
        active = false;
      };
    }, [loadCatalogue])
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch = product.name.toLowerCase().includes(query);

      const matchesFilter =
        activeFilter === 'ALL' ||
        (activeFilter === 'PUBLISHED' &&
          product.publicationStatus === 'PUBLISHED') ||
        (activeFilter === 'DRAFTS' && product.publicationStatus === 'DRAFT') ||
        (activeFilter === 'UNAVAILABLE' &&
          product.availabilityStatus === 'UNAVAILABLE');

      return matchesSearch && matchesFilter;
    });
  }, [products, searchQuery, activeFilter]);

  const filterCounts: Record<ProductFilter, number> = {
    ALL: products.length,
    PUBLISHED: products.filter(
      (product) => product.publicationStatus === 'PUBLISHED'
    ).length,
    DRAFTS: products.filter((product) => product.publicationStatus === 'DRAFT')
      .length,
    UNAVAILABLE: products.filter(
      (product) => product.availabilityStatus === 'UNAVAILABLE'
    ).length,
  };

  
return (
  <AppScreen scrollable>
    <View style={styles.container}>
      {/* Screen heading */}
      <View style={styles.header}>
        <View style={styles.heading}>
          <AppText variant="heading1">My Products</AppText>
          <AppText color="textSecondary">
            Manage the products in your catalogue.
          </AppText>
        </View>

        <AppButton
          title="+ Add Product"
          onPress={() => router.push('/(merchant)/catalogue/add')}
          fullWidth
        />
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <AppText color="textSecondary">⌕</AppText>
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search products"
          placeholderTextColor="#89958F"
          style={styles.searchInput}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>

      {/* Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterList}
      >
        {FILTERS.map((filter) => {
          const isSelected = activeFilter === filter.value;

          return (
            <Pressable
              key={filter.value}
              onPress={() => setActiveFilter(filter.value)}
              style={[
                styles.filterChip,
                isSelected && styles.selectedFilterChip,
                {
                  borderColor: isSelected ? colors.primary : '#E1E8E4',
                },
              ]}
            >
              <AppText
                color={isSelected ? 'primary' : 'textSecondary'}
                variant="body"
              >
                {filter.label}
              </AppText>

              <View
                style={[
                  styles.filterCount,
                  isSelected && styles.selectedFilterCount,
                ]}
              >
                <AppText color={isSelected ? 'primary' : 'textSecondary'}>
                  {filterCounts[filter.value]}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Results heading */}
      <View style={styles.listHeader}>
        <View style={styles.listHeading}>
          <AppText variant="heading2">
            {isLoading
              ? 'Products'
              : `${filteredProducts.length} ${
                  filteredProducts.length === 1 ? 'product' : 'products'
                }`}
          </AppText>

          {(searchQuery.trim() || activeFilter !== 'ALL') && (
            <AppText color="textSecondary">Filtered results</AppText>
          )}
        </View>

        <Pressable
          onPress={() => void loadCatalogue()}
          disabled={isLoading}
          hitSlop={10}
        >
          <AppText color="primary">Refresh</AppText>
        </Pressable>
      </View>

      {/* Loading state */}
      {isLoading ? (
        <AppCard>
          <View style={styles.stateContainer}>
            <ActivityIndicator color={colors.primary} />
            <AppText color="textSecondary">Loading your products...</AppText>
          </View>
        </AppCard>
      ) : errorMessage ? (
        <AppCard>
          <View style={styles.stateContainer}>
            <AppText variant="heading2">Couldn't load products</AppText>
            <AppText color="textSecondary">{errorMessage}</AppText>
            <AppButton
              title="Try again"
              onPress={() => void loadCatalogue()}
              fullWidth
            />
          </View>
        </AppCard>
      ) : filteredProducts.length === 0 ? (
        <AppCard>
          <View style={styles.stateContainer}>
            <AppText variant="heading2">
              {products.length === 0
                ? 'Your catalogue starts here'
                : 'No products found'}
            </AppText>

            <AppText color="textSecondary">
              {products.length === 0
                ? 'Add your first product to start building your catalogue.'
                : 'Try another search or change the selected filter.'}
            </AppText>

            {products.length === 0 && (
              <AppButton
                title="Add your first product"
                onPress={() => router.push('/(merchant)/catalogue/add')}
                fullWidth
              />
            )}
          </View>
        </AppCard>
      ) : (
        <View style={styles.productList}>
          {filteredProducts.map((product) => (
            <Pressable
              key={product.id}
              onPress={() => {
                router.push({
                  pathname: '/(merchant)/catalogue/edit',
                  params: { productId: product.id },
                });
              }}
              style={({ pressed }) => [
                styles.productPressable,
                { opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <AppCard>
                <View style={styles.productCard}>
                  {/* Image */}
                  <View style={styles.imageContainer}>
                    {imageUris[product.id] ? (
                      <Image
                        source={{ uri: imageUris[product.id] }}
                        style={styles.productImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.imagePlaceholder}>
                        <AppText color="textSecondary">No image</AppText>
                      </View>
                    )}
                  </View>

                  {/* Details */}
                  <View style={styles.productInfo}>
                    <AppText variant="heading2">{product.name}</AppText>

                    <AppText color="textSecondary">
                      {product.category?.name ?? 'Uncategorised'}
                    </AppText>

                    <AppText variant="heading2">
                      {formatProductPrice(product)}
                    </AppText>

                    <View style={styles.statusRow}>
                      <View
                        style={[
                          styles.statusChip,
                          product.publicationStatus === 'PUBLISHED'
                            ? styles.publishedChip
                            : product.publicationStatus === 'DRAFT'
                            ? styles.draftChip
                            : styles.unpublishedChip,
                        ]}
                      >
                        <AppText color="textSecondary">
                          {getPublicationLabel(product.publicationStatus)}
                        </AppText>
                      </View>

                      <View
                        style={[
                          styles.statusChip,
                          product.availabilityStatus === 'UNAVAILABLE'
                            ? styles.unavailableChip
                            : styles.availableChip,
                        ]}
                      >
                        <AppText color="textSecondary">
                          {product.availabilityStatus === 'AVAILABLE'
                            ? 'Available'
                            : 'Unavailable'}
                        </AppText>
                      </View>
                    </View>
                  </View>
                </View>
              </AppCard>
            </Pressable>
          ))}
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

  searchContainer: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: '#E1E8E4',
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
  },

  searchInput: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    paddingVertical: spacing.sm,
    fontSize: 14,
    color: '#102C24',
  },

  filterList: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },

  filterChip: {
    minHeight: 39,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderWidth: 1,
    borderRadius: 24,
    paddingHorizontal: spacing.md,
    backgroundColor: '#FFFFFF',
  },

  selectedFilterChip: {
    backgroundColor: '#E8F3EF',
  },

  filterCount: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F4F2',
  },

  selectedFilterCount: {
    backgroundColor: '#FFFFFF',
  },

  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  listHeading: {
    gap: 3,
    alignItems: 'flex-start',
  },

  productList: {
    gap: spacing.md,
  },

  productPressable: {
    borderRadius: 16,
  },

  productCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },

  imageContainer: {
    width: 104,
    height: 124,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F0F2EE',
  },

  productImage: {
    width: '100%',
    height: '100%',
  },

  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  productInfo: {
    flex: 1,
    minWidth: 0,
    alignItems: 'flex-start',
    gap: spacing.xs,
  },

  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.xs,
  },

  statusChip: {
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },

  publishedChip: {
    backgroundColor: '#E8F3E8',
  },

  draftChip: {
    backgroundColor: '#FFF3D9',
  },

  unpublishedChip: {
    backgroundColor: '#F0ECE7',
  },

  availableChip: {
    backgroundColor: '#E8F3E8',
  },

  unavailableChip: {
    backgroundColor: '#FCEAE8',
  },

  stateContainer: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing['2xl'],
  },
});
