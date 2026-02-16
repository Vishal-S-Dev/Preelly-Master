import React, {useEffect, useState} from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategories } from '../store/slices/categorySlice';
import CategoryCard from '../components/Categories/CategoryCard';
import CategorySkeleton from '../components/Categories/CategorySkeleton';
import Layout from '../components/Layout/Layout';
import { COLORS } from '../utils/constants';
import Feather from "react-native-vector-icons/Feather";
import {getRecentSearches, saveRecentSearch} from "../store/recentSearches";
import SearchBar from "../components/search/SearchBar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {getFontFamily} from "../../assets/fonts/helper";

function HomeScreen() {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const { categories, loading } = useSelector((state) => state.categories);
    const [recent, setRecent] = useState([]);
    const insets = useSafeAreaInsets();

    useEffect(() => {
        loadRecent();
    }, []);

    const loadRecent = async () => {
        const data = await getRecentSearches();
        setRecent(data);
    };

    const handleSearch = async (term) => {
        if (!term.trim()) return;
        navigation.navigate("Results", { query: term });
        /*await saveRecentSearch(term);
        loadRecent();*/
    };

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
            <View style={[styles.container, { paddingTop: insets.top }]}>

                {/* Search Row */}
                <View style={styles.searchRow}>
                    <SearchBar onSearch={handleSearch} />
                   {/* <Feather name="bell" size={22} style={{ marginRight: 16 }} />*/}
                </View>

                {/* Recent Searches */}
                {/*{recent.length > 0 && (
                    <View style={styles.recentBox}>
                        <Text style={styles.recentTitle}>Recent Searches</Text>
                        {recent.map((item, index) => (
                            <Text key={index} style={styles.recentItem}>• {item}</Text>
                        ))}
                    </View>
                )}*/}
                <View style={styles.header}>
                    <Text style={styles.title}>Browse Categories</Text>
                    <Text style={styles.subtitle}>Select a category to view products</Text>
                </View>

                {loading ? (
                    <FlatList
                        data={Array(8).fill(null)}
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
        paddingTop:40
    },
    header: {
        marginBottom: 24,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.gray[900],
        marginBottom: 4,
        fontFamily : getFontFamily('Inter-Regular'),
    },
    subtitle: {
        fontSize: 14,
        color: COLORS.gray[600],
    },
    grid: {
        paddingBottom: 16,
    },
    row: {
        justifyContent: 'space-around',
        marginBottom: 12,
    },
    searchRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 20,
    },

    recentBox: {
        paddingHorizontal: 20,
        marginTop: 10,
    },
    recentTitle: {
        fontWeight: "700",
        marginBottom: 5,
    },
    recentItem: {
        color: "#666",
        marginBottom: 2,
    },
});

export default HomeScreen;
