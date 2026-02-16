import React, { useEffect, useCallback } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductsReelsFeed, clearProducts } from '../store/slices/productSlice';
import ReelsFeed from '../components/Reels/ReelsFeed';

function ReelsFeedPage() {
  const route = useRoute();
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const { products, loading, hasMore, page } = useSelector((state) => state.products);
  const { categoryId, subcategoryId } = route.params || {};

  useEffect(() => {
    dispatch(clearProducts());
    loadProducts(1);
  }, [categoryId, subcategoryId]);

  const loadProducts = useCallback(
    (pageNum) => {
      dispatch(
        fetchProductsReelsFeed({
          categoryId,
          subcategoryId,
          page: pageNum,
          limit: 10,
        })
      );
    },
    [dispatch, categoryId, subcategoryId]
  );

  const handleLoadMore = useCallback(() => {
    if (hasMore && !loading) {
      loadProducts(page + 1);
    }
  }, [hasMore, loading, page, loadProducts]);

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: Platform.OS === 'android' ? insets.top : 0,
        },
      ]}
    >
      <ReelsFeed
        products={products}
        onLoadMore={handleLoadMore}
        hasMore={hasMore}
        loading={loading}
        topInset={insets.top}
        bottomInset={insets.bottom}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
});

export default ReelsFeedPage;

