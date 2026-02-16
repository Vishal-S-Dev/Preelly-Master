import React, { useEffect, useCallback, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import {clearProducts, fetchSavedProduct} from '../store/slices/productSlice';
import ReelsFeed from "../components/Reels/ReelsFeed";


function FavoritesScreen() {
    const route = useRoute();
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const { savedProducts, loading } = useSelector((state) => state.products);

    useEffect(() => {
        dispatch(fetchSavedProduct());
    }, [dispatch]);

    const handleLoadMore = () => {};

    return (
        <SafeAreaView style={styles.container} edges={[]}>
            <ReelsFeed
                products={savedProducts}
                onLoadMore={handleLoadMore}
                hasMore={false}
                loading={loading}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
        marginBottom : 0
    },
});

export default FavoritesScreen;