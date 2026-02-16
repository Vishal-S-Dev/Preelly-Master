import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductById } from '../store/slices/productSlice';
import Icon from 'react-native-vector-icons/Feather';
import Layout from '../components/Layout/Layout';
import { COLORS } from '../utils/constants';
import { getMediaUrl, formatPrice } from '../utils/helpers';

function ProductDetailPage() {
  const route = useRoute();
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { productId } = route.params || {};
  const { currentProduct, loading } = useSelector((state) => state.products);

  useEffect(() => {
    if (productId) {
      dispatch(fetchProductById(productId));
    }
  }, [dispatch, productId]);

  if (loading || !currentProduct) {
    return (
      <Layout>
        <View style={styles.loadingContainer}>
          <Text>Loading...</Text>
        </View>
      </Layout>
    );
  }

  return (
    <Layout>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Images/Video */}
        <View style={styles.mediaContainer}>
            <Image
                source={{ uri: getMediaUrl("http://117.254.196.100:5002/"+currentProduct.images?.[0]) || 'https://via.placeholder.com/400' }}
                style={styles.mainImage}
                contentFit="cover"
            />
          {/*{currentProduct.video ? (
            <Text style={styles.videoPlaceholder}>Video Player - Implement with expo-av</Text>
          ) : (
            <Image
              source={{ uri: getMediaUrl("http://117.254.196.100:5002/"+currentProduct.images?.[0]) || 'https://via.placeholder.com/400' }}
              style={styles.mainImage}
              contentFit="cover"
            />
          )}*/}
        </View>

        {/* Product Info */}
        <View style={styles.content}>
          <Text style={styles.title}>{currentProduct.title}</Text>
          <Text style={styles.price}>
            {formatPrice(currentProduct.price, currentProduct.currency)}
          </Text>

          {/* Details */}
          <View style={styles.detailsSection}>
            <Text style={styles.sectionTitle}>Details</Text>
            <Text style={styles.description}>{currentProduct.description}</Text>

            {currentProduct.condition && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Condition:</Text>
                <Text style={styles.detailValue}>{currentProduct.condition}</Text>
              </View>
            )}

            {currentProduct.brand && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Brand:</Text>
                <Text style={styles.detailValue}>{currentProduct.brand}</Text>
              </View>
            )}

            {currentProduct.location && (
              <View style={styles.detailRow}>
                <Icon name="map-pin" size={16} color={COLORS.gray[600]} />
                <Text style={styles.detailValue}>{currentProduct.location}</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaContainer: {
    width: '100%',
    height: 300,
    backgroundColor: COLORS.gray[200],
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  videoPlaceholder: {
    width: '100%',
    height: '100%',
    textAlign: 'center',
    textAlignVertical: 'center',
    color: COLORS.gray[600],
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.gray[900],
    marginBottom: 8,
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary[600],
    marginBottom: 24,
  },
  detailsSection: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray[900],
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: COLORS.gray[700],
    lineHeight: 22,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.gray[700],
  },
  detailValue: {
    fontSize: 14,
    color: COLORS.gray[900],
  },
});

export default ProductDetailPage;

