import React, {useEffect, useCallback, useState, useRef} from 'react';
import {View, StyleSheet, TouchableOpacity, Text} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useRoute, useNavigation} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import {fetchProductsReelsFeed, clearProducts} from '../store/slices/productSlice';
import ReelsFeed from "../components/Reels/ReelsFeed";
import TopTabs from "../components/Reels/TopTabs";
import SearchBottomSheet from "../components/search/SearchBottomSheet";
import Icons from "react-native-vector-icons/Feather";


function ReelsFeedPage() {
    const route = useRoute();
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const {products, loading, hasMore, page} = useSelector((state) => state.products);
    const {categoryId, subcategoryId} = route.params || {};
    const searchSheetRef = useRef(null);
    const [searchResults, setSearchResults] = useState([]);
    const [selectedItem, setSelectedItem] = useState(null);

    useEffect(() => {
        // Clear products when navigating to new feed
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

    useEffect(() => {
        //console.log("Product :: ", JSON.stringify(products, null, 2));
    }, [products]);

    const handleTabChange = useCallback((tab) => {
        console.log("Selected tab:", tab);
    }, []);
    return (
        <SafeAreaView style={styles.container} edges={[]}>
                <ReelsFeed
                    products={products}
                    onLoadMore={handleLoadMore}
                    hasMore={hasMore}
                    loading={loading}
                />
            {/* Search Button - Floating */}
            <TouchableOpacity
                style={styles.searchButton}
                onPress={() => searchSheetRef.current?.present()}
            >
                <View style={styles.searchButtonInner}>
                    {/*<Text style={styles.searchButtonText}>🔍 Search</Text>*/}
                    <Icons name="search" size={24} color={'#fff'}/>
                </View>
            </TouchableOpacity>
            {/* Selected Item Display (for testing) */}
            {selectedItem && (
                <View style={styles.selectedItemContainer}>
                    <Text style={styles.selectedItemText}>
                        Selected: {selectedItem.name || selectedItem.title}
                    </Text>
                </View>
            )}

            {/* Search Bottom Sheet */}
            <SearchBottomSheet
                ref={searchSheetRef}
                onSearchResult={(results) => setSearchResults(results)}
                onSelectResult={(item) => setSelectedItem(item)}
            />
                <View style={{
                    paddingTop: 50,
                    backgroundColor: "transparent",
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                }}>
                    <TopTabs tabs={["Following", "Trending"]} onTabChange={handleTabChange}/>
                </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
        marginBottom: 0
    },
    fakeSearch: {
        backgroundColor: '#fff',
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        paddingHorizontal: 12,
    },
    searchButton: {
        position: 'absolute',
        top: 50,
        right: 16,
        zIndex: 10,
    },
    searchButtonInner: {
        backgroundColor: 'rgba(255,255,255,0)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    searchButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    selectedItemContainer: {
        position: 'absolute',
        bottom: 20,
        left: 16,
        right: 16,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        padding: 12,
        borderRadius: 8,
        zIndex: 5,
    },
    selectedItemText: {
        color: '#fff',
        fontSize: 14,
        textAlign: 'center',
    },
});

export default ReelsFeedPage;

