import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { AppScreen } from '@/components/ui/app-screen';
import { AppText } from '@/components/ui/app-text';
import { AppButton } from '@/components/ui/app-button';
import { AppCard } from '@/components/ui/app-card';
import { apiRequest } from '@/lib/api';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Collection = {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  itemCount: number;
};

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
};

export default function CollectionsScreen() {
  const { colors } = useTheme();

  const [collections, setCollections] = useState<Collection[]>([]);
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const totalProducts = useMemo(
    () =>
      collections.reduce(
        (total, collection) => total + collection.itemCount,
        0
      ),
    [collections]
  );

  const loadCollections = useCallback(async () => {
    try {
      setErrorMessage(null);

      const result = await apiRequest<ApiResponse<Collection[]>>(
        '/catalogue/collections'
      );

      setCollections(result.data);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Failed to load collections.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCollections();
  }, [loadCollections]);

  const resetForm = () => {
    setName('');
    setEditingId(null);
  };

  const handleSave = async () => {
    const trimmedName = name.trim();

    if (!trimmedName) {
      setErrorMessage('Please enter a collection name.');
      return;
    }

    if (trimmedName.length > 50) {
      setErrorMessage('Collection names cannot exceed 50 characters.');
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage(null);

      if (editingId) {
        await apiRequest<ApiResponse<Collection>>(
          `/catalogue/collections/${editingId}`,
          {
            method: 'PATCH',
            body: JSON.stringify({ name: trimmedName }),
          }
        );
      } else {
        await apiRequest<ApiResponse<Collection>>('/catalogue/collections', {
          method: 'POST',
          body: JSON.stringify({ name: trimmedName }),
        });
      }

      resetForm();
      await loadCollections();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not save collection.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (collection: Collection) => {
    setEditingId(collection.id);
    setName(collection.name);
    setErrorMessage(null);
  };

  const handleDelete = (collection: Collection) => {
    Alert.alert(
      'Delete collection?',
      collection.itemCount > 0
        ? `${collection.itemCount} products will become uncategorised. Your products and their publication status will remain unchanged.`
        : 'This collection will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setErrorMessage(null);

              await apiRequest<ApiResponse<{ id: string }>>(
                `/catalogue/collections/${collection.id}`,
                { method: 'DELETE' }
              );

              if (editingId === collection.id) {
                resetForm();
              }

              await loadCollections();
            } catch (error) {
              setErrorMessage(
                error instanceof Error
                  ? error.message
                  : 'Could not delete collection.'
              );
            }
          },
        },
      ]
    );
  };

  const handleMove = async (index: number, direction: 'UP' | 'DOWN') => {
    const targetIndex = direction === 'UP' ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= collections.length) return;

    const updated = [...collections];

    [updated[index], updated[targetIndex]] = [
      updated[targetIndex],
      updated[index],
    ];

    setCollections(updated);
    setErrorMessage(null);

    try {
      await apiRequest<ApiResponse<{ success: boolean }>>(
        '/catalogue/collections/reorder',
        {
          method: 'PATCH',
          body: JSON.stringify({
            categoryIds: updated.map((collection) => collection.id),
          }),
        }
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Could not update collection order.'
      );

      await loadCollections();
    }
  };

  return (
    <AppScreen scrollable>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headingCopy}>
            <AppText variant="heading1">Collections</AppText>
            <AppText color="textSecondary">
              Group your products so customers can explore your catalogue with
              ease.
            </AppText>
          </View>
          <View style={styles.headerTag}>
            <AppText style={styles.headerTagText}>ORGANISE</AppText>
          </View>
        </View>

        <View style={styles.summaryRow}>
          <View
            style={[styles.summaryCard, { backgroundColor: colors.primary }]}
          >
            <AppText style={styles.summaryLabel}>COLLECTIONS</AppText>
            <AppText style={styles.summaryValue}>{collections.length}</AppText>
          </View>
          <View
            style={[
              styles.summaryCard,
              styles.summaryCardSecondary,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
              },
            ]}
          >
            <AppText color="textSecondary" style={styles.summaryLabel}>
              PRODUCTS ORGANISED
            </AppText>
            <AppText style={[styles.summaryValue, { color: colors.text }]}>
              {totalProducts}
            </AppText>
          </View>
        </View>

        <AppCard>
          <View style={styles.form}>
            <View style={styles.formHeading}>
              <View style={styles.formHeadingCopy}>
                <AppText variant="heading2">
                  {editingId ? 'Rename collection' : 'Create a collection'}
                </AppText>
                <AppText color="textSecondary" style={styles.helperText}>
                  {editingId
                    ? 'Choose a clear name your customers will recognise.'
                    : 'Give a group of products a simple, memorable name.'}
                </AppText>
              </View>
              {editingId ? (
                <View
                  style={[
                    styles.editingPill,
                    { backgroundColor: colors.background },
                  ]}
                >
                  <AppText color="primary" style={styles.editingPillText}>
                    EDITING
                  </AppText>
                </View>
              ) : null}
            </View>

            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. New Arrivals"
              placeholderTextColor={colors.textSecondary}
              maxLength={50}
              autoCapitalize="words"
              returnKeyType="done"
              onSubmitEditing={() => void handleSave()}
              style={[
                styles.input,
                {
                  color: colors.text,
                  borderColor: colors.border,
                  backgroundColor: colors.background,
                },
              ]}
            />

            <View style={styles.formActions}>
              <View style={styles.primaryAction}>
                <AppButton
                  title={
                    isSaving
                      ? 'Saving...'
                      : editingId
                      ? 'Save changes'
                      : 'Create collection'
                  }
                  onPress={() => void handleSave()}
                  disabled={isSaving}
                  loading={isSaving}
                  fullWidth
                />
              </View>
              {editingId ? (
                <Pressable onPress={resetForm} style={styles.cancelButton}>
                  <AppText color="textSecondary">Cancel</AppText>
                </Pressable>
              ) : (
                <AppText color="textSecondary" style={styles.characterCount}>
                  {name.length}/50
                </AppText>
              )}
            </View>
          </View>
        </AppCard>

        {errorMessage ? (
          <View
            style={[
              styles.errorBox,
              { borderColor: colors.danger, backgroundColor: colors.background},
            ]}
          >
            <View style={styles.errorCopy}>
              <AppText color="danger">{errorMessage}</AppText>
            </View>
            <Pressable onPress={() => void loadCollections()}>
              <AppText color="primary">Try again</AppText>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.listHeader}>
          <View style={styles.listHeadingCopy}>
            <AppText variant="heading2">Your collections</AppText>
            <AppText color="textSecondary" style={styles.listSubheading}>
              Arrange the order customers see on your website.
            </AppText>
          </View>
          <View
            style={[styles.countPill, { backgroundColor: colors.background }]}
          >
            <AppText color="primary" style={styles.countPillText}>
              {collections.length}
            </AppText>
          </View>
        </View>

        {isLoading ? (
          <AppCard>
            <View style={styles.stateContainer}>
              <ActivityIndicator color={colors.primary} />
              <AppText color="textSecondary">Loading collections...</AppText>
            </View>
          </AppCard>
        ) : collections.length === 0 ? (
          <AppCard>
            <View style={styles.emptyState}>
              <View
                style={[
                  styles.emptyMark,
                  { backgroundColor: colors.background },
                ]}
              >
                <AppText color="primary" style={styles.emptyMarkText}>
                  ＋
                </AppText>
              </View>
              <AppText variant="heading2">
                Start with your first collection
              </AppText>
              <AppText color="textSecondary" style={styles.emptyDescription}>
                Collections like New Arrivals or Bestsellers help customers find
                the products they are looking for.
              </AppText>
            </View>
          </AppCard>
        ) : (
          <View style={styles.collectionList}>
            {collections.map((collection, index) => (
              <AppCard key={collection.id}>
                <View style={styles.collectionCard}>
                  <View style={styles.collectionTopRow}>
                    <View
                      style={[
                        styles.collectionIndex,
                        { backgroundColor: colors.background },
                      ]}
                    >
                      <AppText
                        color="primary"
                        style={styles.collectionIndexText}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </AppText>
                    </View>

                    <View style={styles.collectionInfo}>
                      <AppText variant="bodyMedium">{collection.name}</AppText>
                      <AppText
                        color="textSecondary"
                        style={styles.productCount}
                      >
                        {collection.itemCount}{' '}
                        {collection.itemCount === 1 ? 'product' : 'products'}
                      </AppText>
                    </View>

                    <View style={styles.orderActions}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Move ${collection.name} up`}
                        disabled={index === 0}
                        onPress={() => void handleMove(index, 'UP')}
                        style={[
                          styles.orderButton,
                          { borderColor: colors.border },
                          index === 0 && styles.disabledAction,
                        ]}
                      >
                        <AppText
                          color={index === 0 ? 'textSecondary' : 'primary'}
                          style={styles.orderGlyph}
                        >
                          ↑
                        </AppText>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Move ${collection.name} down`}
                        disabled={index === collections.length - 1}
                        onPress={() => void handleMove(index, 'DOWN')}
                        style={[
                          styles.orderButton,
                          { borderColor: colors.border },
                          index === collections.length - 1 &&
                            styles.disabledAction,
                        ]}
                      >
                        <AppText
                          color={
                            index === collections.length - 1
                              ? 'textSecondary'
                              : 'primary'
                          }
                          style={styles.orderGlyph}
                        >
                          ↓
                        </AppText>
                      </Pressable>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.cardDivider,
                      { backgroundColor: colors.border },
                    ]}
                  />

                  <View style={styles.cardActions}>
                    <Pressable
                      onPress={() => handleEdit(collection)}
                      style={styles.textAction}
                    >
                      <AppText color="primary" style={styles.actionLabel}>
                        Rename
                      </AppText>
                    </Pressable>
                    <View
                      style={[
                        styles.actionSeparator,
                        { backgroundColor: colors.border },
                      ]}
                    />
                    <Pressable
                      onPress={() => handleDelete(collection)}
                      style={styles.textAction}
                    >
                      <AppText color="danger" style={styles.actionLabel}>
                        Delete
                      </AppText>
                    </Pressable>
                  </View>
                </View>
              </AppCard>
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
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headingCopy: {
    flex: 1,
    gap: spacing.sm,
  },
  headerTag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 6,
    backgroundColor: '#E8EEE8',
  },
  headerTagText: {
    color: '#315C45',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  summaryCard: {
    flex: 1,
    minHeight: 100,
    borderRadius: 14,
    padding: spacing.md,
    justifyContent: 'space-between',
  },
  summaryCardSecondary: {
    borderWidth: 1,
  },
  summaryLabel: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  summaryValue: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '700',
  },
  form: {
    gap: spacing.md,
  },
  formHeading: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  formHeadingCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  helperText: {
    lineHeight: 19,
  },
  editingPill: {
    borderRadius: 20,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  editingPillText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    fontSize: 15,
  },
  formActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  primaryAction: {
    flex: 1,
  },
  cancelButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    minHeight: 44,
  },
  characterCount: {
    fontSize: 11,
  },
  errorBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  errorCopy: {
    flex: 1,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  listHeadingCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  listSubheading: {
    lineHeight: 18,
  },
  countPill: {
    minWidth: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countPillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  collectionList: {
    gap: spacing.md,
  },
  collectionCard: {
    gap: spacing.md,
  },
  collectionTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  collectionIndex: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  collectionIndexText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  collectionInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  productCount: {
    fontSize: 12,
  },
  orderActions: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  orderButton: {
    width: 34,
    height: 34,
    borderWidth: 1,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledAction: {
    opacity: 0.35,
  },
  orderGlyph: {
    fontSize: 18,
    fontWeight: '600',
  },
  cardDivider: {
    height: StyleSheet.hairlineWidth,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  textAction: {
    paddingVertical: spacing.xs,
    paddingRight: spacing.md,
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  actionSeparator: {
    width: 1,
    height: 14,
  },
  stateContainer: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xl,
  },
  emptyState: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
  },
  emptyMark: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyMarkText: {
    fontSize: 28,
    lineHeight: 32,
  },
  emptyDescription: {
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
  },
});