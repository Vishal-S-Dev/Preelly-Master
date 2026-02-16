import React, { useRef, useState, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Text,
  useWindowDimensions,
} from 'react-native';
import ProductReelCard from './ProductReelCard';
import { COLORS } from '../../utils/constants';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';

function ReelsFeed({
  products,
  onLoadMore,
  hasMore,
  loading,
  hasCategoryHeader = false,
  topInset = 0,
  bottomInset = 0,
}) {


  let tabBarHeight = 0;

  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    tabBarHeight = useBottomTabBarHeight();
  } catch (e) {
    tabBarHeight = 0;
  }

  const { width, height: windowHeight } = useWindowDimensions();
  const bottomSpacing = tabBarHeight > 0 ? tabBarHeight : 16;
  const reelHeight = windowHeight-bottomSpacing + 30;

  /*const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const {width, height: windowHeight } = useWindowDimensions();

// If tab bar exists → use it
// If not → fallback to safe area bottom
  const bottomSpacing = tabBarHeight > 0 ? tabBarHeight : insets.bottom;

  const reelHeight = windowHeight - bottomSpacing;*/

  const flatListRef = useRef(null);
  const [visibleIndex, setVisibleIndex] = useState(0);
  const [viewabilityConfig] = useState({
    itemVisiblePercentThreshold: 50,
    minimumViewTime: 300,
  });

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      const index = viewableItems[0].index;
      if (index !== null && index !== undefined) {
        setVisibleIndex(index);
      }
    }
  });

  const handleLoadMore = useCallback(() => {
    if (hasMore && !loading) {
      onLoadMore();
    }
  }, [hasMore, loading, onLoadMore]);

  const renderItem = useCallback(
    ({ item, index }) => (
      <View style={[styles.reelContainer, { width, height: reelHeight }]}>
        <ProductReelCard
          product={item}
          isVisible={index === visibleIndex}
          simultaneousHandlers={flatListRef}
          reelHeight={reelHeight}
        />
      </View>
    ),
    [visibleIndex, width, reelHeight]
  );

  const renderFooter = useCallback(() => {
    if (!hasMore) {
      return (
        <View style={[styles.endContainer, { height: reelHeight }]}>
          <Text style={styles.endText}>You're all caught up!</Text>
          <Text style={styles.endSubtext}>No more products to show</Text>
        </View>
      );
    }
    if (loading) {
      return (
        <View style={[styles.loadingContainer, { height: reelHeight }]}>
          <ActivityIndicator size="large" color="#fff" />
        </View>
      );
    }
    return null;
  }, [hasMore, loading, reelHeight]);

  const getItemLayout = useCallback(
    (data, index) => ({
      length: reelHeight,
      offset: reelHeight * index,
      index,
    }),
    [reelHeight]
  );

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={products}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={reelHeight}
        snapToAlignment="start"
        decelerationRate="fast"
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged.current}
        getItemLayout={getItemLayout}
        ListFooterComponent={renderFooter}
        removeClippedSubviews={true}
        maxToRenderPerBatch={3}
        windowSize={5}
        initialNumToRender={3}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  reelContainer: {
    backgroundColor: '#000',
    paddingBottom: 2,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000',
  },
  endContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000',
    padding: 20,
  },
  endText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  endSubtext: {
    fontSize: 14,
    color: COLORS.gray[400],
    textAlign: 'center',
  },
});

export default ReelsFeed;

