import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Dimensions,
    ActivityIndicator,
    FlatList,
    Alert,
    RefreshControl, Image, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import Icon from 'react-native-vector-icons/Feather';
import { userService } from '../services/api';
import { selectUser, selectIsAuthenticated, logout } from '../store/slices/authSlice';
import { COLORS } from '../utils/constants';
import { formatPrice, getMediaUrl } from '../utils/helpers';
import Layout from '../components/Layout/Layout';
import Feather from "react-native-vector-icons/Feather";

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2; // 2 cards per row with padding

function MenuScreen() {
    const route = useRoute();
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const currentUser = useSelector(selectUser);
    const isAuthenticated = useSelector(selectIsAuthenticated);

    const { userId, userName } = route.params || {};
    const isOwnProfile = !userId || (currentUser?._id === userId);

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('products'); // 'products' or 'saved'
    const [products, setProducts] = useState([]);
    const [savedProducts, setSavedProducts] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadProfile();
    }, [userId]);

    useEffect(() => {
        if (activeTab === 'saved' && isOwnProfile && isAuthenticated && savedProducts.length === 0) {
            loadSavedProducts();
        }
    }, [activeTab, isOwnProfile, isAuthenticated]);

    const loadProfile = async () => {
        try {
            setLoading(true);
            if (isOwnProfile && isAuthenticated) {
                // Load own profile from dashboard
                const dashboardRes = await userService.getDashboard();
                const data = dashboardRes.data;
                setProfile({
                    name: data.name || currentUser?.name || userName || 'User',
                    email: data.email || currentUser?.email,
                    stats: {
                        totalProducts: data.stats?.totalProducts || data.totalProducts || 0,
                        activeListings: data.stats?.activeListings || data.activeListings || 0,
                        sold: data.stats?.sold || data.sold || 0,
                        totalViews: data.stats?.totalViews || data.totalViews || 0,
                    },
                });
                setProducts(data.products || []);
                if (data.savedProducts) {
                    setSavedProducts(data.savedProducts);
                }
            } else if (userId) {
                // Load other user's profile
                const profileRes = await userService.getUserProfile(userId);
                const data = profileRes.data;
                setProfile({
                    name: data.name || userName || 'Unknown User',
                    email: data.email,
                    stats: {
                        totalProducts: data.stats?.totalProducts || data.totalProducts || 0,
                        activeListings: data.stats?.activeListings || data.activeListings || 0,
                        sold: data.stats?.sold || data.sold || 0,
                        totalViews: data.stats?.totalViews || data.totalViews || 0,
                    },
                });
                setProducts(data.products || []);
            } else {
                // Default profile for non-authenticated users viewing own profile
                setProfile({
                    name: userName || 'Unknown User',
                    stats: {
                        totalProducts: 0,
                        activeListings: 0,
                        sold: 0,
                        totalViews: 0,
                    },
                });
            }
        } catch (error) {
            console.error('Error loading profile:', error);
            // Set default values on error
            setProfile({
                name: userName || currentUser?.name || 'Unknown User',
                stats: {
                    totalProducts: 0,
                    activeListings: 0,
                    sold: 0,
                    totalViews: 0,
                },
            });
        } finally {
            setLoading(false);
        }
    };

    const loadSavedProducts = async () => {
        try {
            const savedRes = await userService.getSavedProducts();
            setSavedProducts(savedRes.data || []);
        } catch (error) {
            console.error('Error loading saved products:', error);
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        await loadProfile();
        if (activeTab === 'saved' && isOwnProfile && isAuthenticated) {
            await loadSavedProducts();
        }
        setRefreshing(false);
    };

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: () => {
                        dispatch(logout());
                        navigation.reset({
                            index: 0,
                            routes: [{ name: 'Home' }],
                        });
                    },
                },
            ]
        );
    };

    const stats = profile?.stats || {
        totalProducts: 0,
        activeListings: 0,
        sold: 0,
        totalViews: 0,
    };

    const renderStatCard = (title, value, icon, color) => (
        <View style={styles.statCard}>
            <Text style={styles.statValue}>{value}</Text>
            <View style={styles.statIconRow}>
                <Text style={styles.statTitle}>{title}</Text>
                <View style={[styles.statIconContainer, { backgroundColor: color }]}>
                    <Icon name={icon} size={20} color="#fff" />
                </View>
            </View>
        </View>
    );

    const renderProductItem = ({ item }) => (
        <TouchableOpacity
            style={styles.productCard}
            onPress={() => navigation.navigate('ProductDetail', { productId: item._id })}
        >
            <Image
                source={{ uri: getMediaUrl(item.images?.[0]) || 'https://via.placeholder.com/200' }}
                style={styles.productImage}
                contentFit="cover"
            />
            <View style={styles.productInfo}>
                <Text style={styles.productTitle} numberOfLines={2}>
                    {item.title}
                </Text>
                <Text style={styles.productPrice}>
                    {item.price ? formatPrice(item.price, item.currency) : 'Price not set'}
                </Text>
            </View>
        </TouchableOpacity>
    );

    const renderEmptyState = (type) => (
        <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
                <Icon
                    name={type === 'saved' ? 'bookmark' : 'package'}
                    size={48}
                    color={COLORS.gray[400]}
                />
            </View>
            <Text style={styles.emptyTitle}>
                {type === 'saved' ? 'No saved products' : 'No products yet'}
            </Text>
            <Text style={styles.emptyDescription}>
                {type === 'saved'
                    ? 'Save products you like to view them later!'
                    : isOwnProfile
                        ? 'Start selling by posting your first ad!'
                        : 'This user hasn\'t posted any products yet.'}
            </Text>
            {type === 'products' && isOwnProfile && isAuthenticated ? (
                <TouchableOpacity
                    style={styles.postFirstAdButton}
                    onPress={() => navigation.navigate('PostAd')}
                >
                    <Icon name="plus" size={18} color="#fff" />
                    <Text style={styles.postFirstAdButtonText}>Post Your First Ad</Text>
                </TouchableOpacity>
            ) : type === 'saved' ? (
                <TouchableOpacity
                    style={styles.browseButton}
                    onPress={() => navigation.navigate('Categories')}
                >
                    <Text style={styles.browseButtonText}>Browse Products</Text>
                </TouchableOpacity>
            ) : null}
        </View>
    );

    if (loading) {
        return (
            <Layout>
                <SafeAreaView style={styles.container} edges={['top']}>
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={COLORS.primary[600]} />
                        <Text style={styles.loadingText}>Loading profile...</Text>
                    </View>
                </SafeAreaView>
            </Layout>
        );
    }

    return (
        <Layout>
            <SafeAreaView style={styles.container} edges={['top']}>
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
                    }
                >
                    {/* Header Section */}
                    {/*<View style={styles.header}>
                        <Text style={styles.welcomeText}>
                            Welcome, {profile?.name || userName || 'User'}!
                        </Text>
                        <Text style={styles.subtitle}>
                            {isOwnProfile ? 'Manage your products and account' : 'View user profile'}
                        </Text>
                    </View>*/}


                    {/* PROFILE INFO */}
                    <View style={styles.profileSection}>
                        <Image
                            source={{ uri: "https://i.pravatar.cc/150?img=12" }}
                            style={styles.avatar}
                        />
                        <Text style={styles.username}>{profile?.name || userName || 'User'}</Text>

                        <View style={styles.statsRow}>
                            <View style={styles.statBox}>
                                <Text style={styles.statNumber}>{profile?.following?.length || 0}</Text>
                                <Text style={styles.statLabel}>Following</Text>
                            </View>
                            <View style={styles.statBox}>
                                <Text style={styles.statNumber}>{profile?.followers?.length || 0}</Text>
                                <Text style={styles.statLabel}>Followers</Text>
                            </View>
                            <View style={styles.statBox}>
                                <Text style={styles.statNumber}>{profile?.likes?.length || 0}</Text>
                                <Text style={styles.statLabel}>Likes</Text>
                            </View>
                        </View>

                        <View style={styles.actionsRow}>
                            <TouchableOpacity style={styles.editButton}>
                                <Text style={styles.editText}>Edit profile</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.bookmarkButton}>
                                <Feather name="bookmark" size={18} />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.bio}>Tap to add bio</Text>
                    </View>

                    {/* Statistics Cards */}
                   {/* <View style={styles.statsContainer}>
                        {renderStatCard('Total Products', stats.totalProducts || 0, 'box', COLORS.primary[500])}
                        {renderStatCard('Active Listings', stats.activeListings || 0, 'eye', '#10b981')}
                        {renderStatCard('Sold', stats.sold || 0, 'package', '#8b5cf6')}
                        {renderStatCard('Total Views', stats.totalViews || 0, 'eye', COLORS.primary[500])}
                    </View>*/}

                    {/* Post New Ad Button (only for own profile) */}
                    {/*{isOwnProfile && isAuthenticated && (
                        <TouchableOpacity
                            style={styles.postAdButton}
                            onPress={() => navigation.navigate('PostAd')}
                        >
                            <Icon name="plus" size={20} color="#fff" />
                            <Text style={styles.postAdButtonText}>Post New Ad</Text>
                        </TouchableOpacity>
                    )}*/}

                    {/* Tabs */}
                    <View style={styles.tabsContainer}>
                        <TouchableOpacity
                            style={[styles.tab, activeTab === 'products' && styles.tabActive]}
                            onPress={() => setActiveTab('products')}
                        >
                            <Text
                                style={[
                                    styles.tabText,
                                    activeTab === 'products' && styles.tabTextActive,
                                ]}
                            >
                                My Products ({products.length})
                            </Text>
                        </TouchableOpacity>
                        {isOwnProfile && isAuthenticated && (
                            <TouchableOpacity
                                style={[styles.tab, activeTab === 'saved' && styles.tabActive]}
                                onPress={() => setActiveTab('saved')}
                            >
                                <Icon
                                    name="bookmark"
                                    size={16}
                                    color={activeTab === 'saved' ? COLORS.primary[600] : COLORS.gray[600]}
                                    style={styles.tabIcon}
                                />
                                <Text
                                    style={[
                                        styles.tabText,
                                        activeTab === 'saved' && styles.tabTextActive,
                                    ]}
                                >
                                    Saved Products ({savedProducts.length})
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Content Area */}
                    <View style={styles.contentArea}>
                        {/* Section Title */}
                        <Text style={styles.sectionTitle}>
                            {activeTab === 'products' ? 'My Products' : 'Saved Products'}
                        </Text>

                        {/* Products List or Empty State */}
                        {activeTab === 'products' ? (
                            products.length > 0 ? (
                                <FlatList
                                    data={products}
                                    renderItem={renderProductItem}
                                    keyExtractor={(item) => item._id}
                                    numColumns={2}
                                    scrollEnabled={false}
                                    columnWrapperStyle={styles.productRow}
                                    contentContainerStyle={styles.productList}
                                />
                            ) : (
                                renderEmptyState('products')
                            )
                        ) : (
                            savedProducts.length > 0 ? (
                                <FlatList
                                    data={savedProducts}
                                    renderItem={renderProductItem}
                                    keyExtractor={(item) => item._id}
                                    numColumns={2}
                                    scrollEnabled={false}
                                    columnWrapperStyle={styles.productRow}
                                    contentContainerStyle={styles.productList}
                                />
                            ) : (
                                renderEmptyState('saved')
                            )
                        )}
                    </View>

                    {/* Logout Button (only for own profile) */}
                    {isOwnProfile && isAuthenticated && (
                        <View style={styles.logoutContainer}>
                            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                                <Icon name="log-out" size={20} color={COLORS.gray[700]} />
                                <Text style={styles.logoutButtonText}>Logout</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </ScrollView>
            </SafeAreaView>
        </Layout>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.gray[50],
        paddingHorizontal: Platform.OS === 'ios' ? 20 : 0,
        paddingVertical: Platform.OS === 'ios' ? 20 : 0,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 24,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 14,
        color: COLORS.gray[600],
    },
    header: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 24,
        backgroundColor: '#fff',
    },
    welcomeText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.gray[900],
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 14,
        color: COLORS.gray[600],
    },
    statsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 16,
        paddingTop: 16,
        gap: 12,
    },
    statCard: {
        width: CARD_WIDTH,
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    statValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.gray[900],
        marginBottom: 12,
    },
    statIconRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    statTitle: {
        fontSize: 12,
        color: COLORS.gray[600],
        flex: 1,
    },
    statIconContainer: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    postAdButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.primary[600],
        marginHorizontal: 16,
        marginTop: 16,
        paddingVertical: 14,
        borderRadius: 8,
        gap: 8,
    },
    postAdButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    tabsContainer: {
        flexDirection: 'row',
        marginTop: 24,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.gray[200],
    },
    tab: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingBottom: 12,
        marginRight: 24,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    tabActive: {
        borderBottomColor: COLORS.primary[600],
    },
    tabIcon: {
        marginRight: 4,
    },
    tabText: {
        fontSize: 14,
        color: COLORS.gray[600],
        fontWeight: '500',
    },
    tabTextActive: {
        color: COLORS.primary[600],
        fontWeight: '600',
    },
    contentArea: {
        flex: 1,
        paddingHorizontal: 16,
        paddingTop: 16,
        backgroundColor: '#fff',
        marginTop: 16,
        marginHorizontal: 16,
        borderRadius: 12,
        minHeight: 300,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.gray[900],
        marginBottom: 16,
    },
    productList: {
        paddingBottom: 16,
    },
    productRow: {
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    productCard: {
        width: (width - 80) / 2,
        backgroundColor: '#fff',
        borderRadius: 8,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
        borderWidth: 1,
        borderColor: COLORS.gray[200],
    },
    productImage: {
        width: '100%',
        height: 120,
        backgroundColor: COLORS.gray[200],
    },
    productInfo: {
        padding: 12,
    },
    productTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.gray[900],
        marginBottom: 4,
    },
    productPrice: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.primary[600],
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 48,
        paddingHorizontal: 24,
    },
    emptyIconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: COLORS.gray[100],
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.gray[900],
        marginBottom: 8,
        textAlign: 'center',
    },
    emptyDescription: {
        fontSize: 14,
        color: COLORS.gray[600],
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 20,
    },
    postFirstAdButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.primary[600],
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
        gap: 8,
    },
    postFirstAdButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    browseButton: {
        backgroundColor: COLORS.primary[600],
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    browseButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    logoutContainer: {
        paddingHorizontal: 16,
        paddingTop: 24,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
        paddingVertical: 14,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.gray[300],
        gap: 8,
    },
    logoutButtonText: {
        color: COLORS.gray[700],
        fontSize: 16,
        fontWeight: '600',
    },
    profileSection: {
        alignItems: "center",
        paddingVertical: 10,
    },
    avatar: {
        width: 90,
        height: 90,
        borderRadius: 45,
        marginBottom: 10,
    },
    username: {
        fontSize: 16,
        fontWeight: "600",
        marginBottom: 10,
    },

    statsRow: {
        flexDirection: "row",
        justifyContent: "space-around",
        width: "80%",
        marginVertical: 10,
    },
    statBox: {
        alignItems: "center",
    },
    statNumber: {
        fontWeight: "700",
        fontSize: 16,
    },
    statLabel: {
        color: "#666",
        fontSize: 12,
    },

    actionsRow: {
        flexDirection: "row",
        marginTop: 10,
    },
    editButton: {
        borderWidth: 1,
        borderColor: "#ddd",
        paddingVertical: 8,
        paddingHorizontal: 40,
        borderRadius: 6,
        marginRight: 8,
    },
    editText: {
        fontWeight: "600",
    },
    bookmarkButton: {
        borderWidth: 1,
        borderColor: "#ddd",
        padding: 8,
        borderRadius: 6,
    },

    bio: {
        marginTop: 10,
        color: "#888",
    },
});

export default MenuScreen;

