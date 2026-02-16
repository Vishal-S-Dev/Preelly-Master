import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategories } from '../store/slices/categorySlice';
import CategoryCard from '../components/Categories/CategoryCard';
import CategorySkeleton from '../components/Categories/CategorySkeleton';
import Layout from '../components/Layout/Layout';
import { COLORS } from '../utils/constants';


function SavedScreen() {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const { categories, loading } = useSelector((state) => state.categories);

    useEffect(() => {
        dispatch(fetchCategories());
    }, [dispatch]);

    const handleCategoryClick = (category) => {
        if (category.subcategories && category.subcategories.length > 0) {
            navigation.navigate('Subcategories', {
                categoryId: category._id,
                categoryName: category.name,
            });
        } else {
            navigation.navigate('ReelsFeed', {
                categoryId: category._id,
                categoryName: category.name,
            });
        }
    };

    const renderItem = ({ item }) => (
        <CategoryCard category={item} onPress={() => handleCategoryClick(item)} />
    );

    const numColumns = 3;

    return (
        <Layout showHeader={true}>
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.title}>Browse Categories</Text>
                    <Text style={styles.subtitle}>Select a category to view products</Text>
                </View>

                {loading ? (
                    <FlatList
                        data={Array(12).fill(null)}
                        numColumns={numColumns}
                        renderItem={() => <CategorySkeleton />}
                        keyExtractor={(item, index) => index.toString()}
                        contentContainerStyle={styles.grid}
                        columnWrapperStyle={numColumns > 1 ? styles.row : null}
                    />
                ) : (
                    <FlatList
                        data={categories}
                        numColumns={numColumns}
                        renderItem={renderItem}
                        keyExtractor={(item) => item._id}
                        contentContainerStyle={styles.grid}
                        columnWrapperStyle={numColumns > 1 ? styles.row : null}
                        showsVerticalScrollIndicator={false}
                    />
                )}
            </View>
        </Layout>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 16,
    },
    header: {
        marginBottom: 24,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.gray[900],
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: COLORS.gray[600],
    },
    grid: {
        paddingBottom: 16,
    },
    row: {
        justifyContent: 'space-between',
        marginBottom: 12,
    },
});

export default SavedScreen;
