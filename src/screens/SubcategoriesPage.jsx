import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategories } from '../store/slices/categorySlice';
import Icon from 'react-native-vector-icons/Feather';
import SubcategoryCard from '../components/Categories/SubcategoryCard';
import CategorySkeleton from '../components/Categories/CategorySkeleton';
import Layout from '../components/Layout/Layout';
import { COLORS } from '../utils/constants';
import {useSafeAreaInsets} from "react-native-safe-area-context";
import SubcategorySkeleton from "../components/Categories/SubcategorySkeleton";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import Feather from "react-native-vector-icons/Feather";
import Ionicons from "react-native-vector-icons/Ionicons";

function SubcategoriesPage() {
  const insets = useSafeAreaInsets();
  const route = useRoute();
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { categories, loading } = useSelector((state) => state.categories);
  const { categoryId } = route.params || {};
  const [selectedCategory, setSelectedCategory] = useState(null);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    if (categories.length > 0 && categoryId) {
      const category = categories.find((cat) => cat._id === categoryId);
      setSelectedCategory(category);
    }
  }, [categories, categoryId]);

  const handleSubcategoryClick = (subcategoryId) => {
    navigation.navigate('ReelsFeed', {
      categoryId,
      subcategoryId,
      categoryName: selectedCategory?.name,
    });
  };

  const handleSearch = async (term) => {
    if (!term.trim()) return;
    navigation.navigate("Results", { query: term });
  };

  const handleViewAllClick = () => {
    navigation.navigate('ReelsFeed', {
      categoryId,
      categoryName: selectedCategory?.name,
    });
  };

  if (loading) {
    return (
      <Layout>
        <View style={styles.container}>
          <FlatList
            data={Array(8).fill(null)}
            numColumns={2}
            renderItem={() => <SubcategorySkeleton />}
            keyExtractor={(item, index) => index.toString()}
            contentContainerStyle={styles.grid}
            columnWrapperStyle={styles.row}
          />
        </View>
      </Layout>
    );
  }

  if (!selectedCategory) {
    return (
      <Layout>
        <View style={styles.container}>
          <View style={styles.errorContainer}>
            <Text style={styles.errorTitle}>Category not found</Text>
            <TouchableOpacity
              style={styles.button}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.buttonText}>Back to Categories</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Layout>
    );
  }

  const numColumns = 2;

  return (
    <Layout>
      <ScrollView style={[styles.container,{paddingTop : insets.top +16}]} showsVerticalScrollIndicator={false}>
        {/* Breadcrumb */}
        <View style={styles.breadcrumb}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={28} color={COLORS.gray[600]} />
            {/*<Text style={styles.backText}>Back to Categories</Text>*/}
            <Text style={[styles.sectionTitle, {marginLeft : 16}]}>{selectedCategory.name}</Text>
          </TouchableOpacity>
          {/*<View style={styles.breadcrumbPath}>
            <Text style={styles.breadcrumbText}>Categories</Text>
            <Icon name="chevron-right" size={14} color={COLORS.gray[500]} />
            <Text style={[styles.breadcrumbText, styles.breadcrumbActive]}>
              {selectedCategory.name}
            </Text>
          </View>*/}
        </View>

        {/* Category Header */}
        {/*<View style={styles.header}>
          <View style={styles.categoryHeader}>
            <View style={styles.categoryIconContainer}>
              <Text style={styles.categoryEmoji}>{selectedCategory.emoji || '📦'}</Text>
            </View>
            <View style={styles.categoryInfo}>
              <Text style={styles.categoryName}>{selectedCategory.name}</Text>
              {selectedCategory.count && (
                <Text style={styles.categoryCount}>{selectedCategory.count} ads available</Text>
              )}
            </View>
          </View>
        </View>*/}

        {/* Subcategories */}
        {selectedCategory.subcategories && selectedCategory.subcategories.length > 0 ? (
          <>
            {/*<View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Subcategories</Text>
              <TouchableOpacity onPress={handleViewAllClick}>
                <Text style={styles.viewAllText}>View All Products →</Text>
              </TouchableOpacity>
            </View>*/}
            {/*<FlatList
              data={selectedCategory.subcategories}
              numColumns={numColumns}
              renderItem={({ item }) => (
                <SubcategoryCard
                  subcategory={item}
                  categoryName={selectedCategory.name}
                  onPress={() => handleSubcategoryClick(item._id)}
                />
              )}
              keyExtractor={(item) => item._id}
              contentContainerStyle={styles.grid}
              columnWrapperStyle={styles.row}
              scrollEnabled={false}
            />*/}
              <FlatList
                  data={selectedCategory.subcategories}
                  key={'vertical'}      // important if you previously used numColumns
                  renderItem={({ item }) => (
                      <View style={{ marginBottom: 12 }}>
                          <SubcategoryCard
                              subcategory={item}
                              categoryName={selectedCategory.name}
                              //onPress={() => handleSubcategoryClick(item._id)}
                              onPress={() => handleSearch('term')}
                          />
                      </View>
                  )}
                  keyExtractor={(item) => item._id}
                  contrentContainerStyle={{ paddingBottom: 16 }}
                  scrollEnabled={false}
              />
          </>
        ) : (
          <View style={styles.noSubcategories}>
            <Text style={styles.noSubcategoriesText}>No subcategories available</Text>
            <TouchableOpacity style={styles.button} onPress={handleViewAllClick}>
              <Text style={styles.buttonText}>View All Products</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  breadcrumb: {
    marginBottom: 16,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  backText: {
    fontSize: 16,
    color: COLORS.gray[600],
    marginLeft: 6,
    fontWeight: 'bold',
  },
  breadcrumbPath: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  breadcrumbText: {
    fontSize: 12,
    color: COLORS.gray[500],
  },
  breadcrumbActive: {
    color: COLORS.gray[900],
    fontWeight: '500',
  },
  header: {
    marginBottom: 24,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  categoryIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  categoryEmoji: {
    fontSize: 40,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.gray[900],
    marginBottom: 4,
  },
  categoryCount: {
    fontSize: 14,
    color: COLORS.gray[600],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray[900],
  },
  viewAllText: {
    fontSize: 14,
    color: COLORS.primary[600],
    fontWeight: '500',
  },
  grid: {
    paddingBottom: 16,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  col: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  noSubcategories: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  noSubcategoriesText: {
    fontSize: 14,
    color: COLORS.gray[600],
    marginBottom: 16,
  },
  button: {
    backgroundColor: COLORS.primary[600],
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  errorContainer: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.gray[900],
    marginBottom: 16,
  },
});

export default SubcategoriesPage;

