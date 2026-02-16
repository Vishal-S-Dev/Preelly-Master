import React, {useState} from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Modal,
    Alert,
    StatusBar,
    useColorScheme
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {useSelector, useDispatch} from 'react-redux';
import {selectIsAuthenticated, selectUser, selectIsAdmin, logout} from '../../store/slices/authSlice';
import Icon from "react-native-vector-icons/Feather";
import {COLORS} from '../../utils/constants';
import {SafeAreaProvider} from "react-native-safe-area-context";

function Layout({children, showHeader = true, showFooter = false}) {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const isAuthenticated = useSelector(selectIsAuthenticated);
    const user = useSelector(selectUser);
    const isAdmin = useSelector(selectIsAdmin);
    const [searchQuery, setSearchQuery] = useState('');
    const [menuVisible, setMenuVisible] = useState(false);

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                {text: 'Cancel', style: 'cancel'},
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: () => {
                        dispatch(logout());
                        navigation.navigate('Home');
                        setMenuVisible(false);
                    },
                },
            ]
        );
    };

    const handleSearch = () => {
        if (searchQuery.trim()) {
            navigation.navigate('SearchResults', {query: searchQuery.trim()});
            setSearchQuery('');
            setMenuVisible(false);
        }
    };

    if (!showHeader) {
        return <>{children}</>;
    }
    const isDarkMode = useColorScheme() === 'dark';
    return (
        <SafeAreaProvider>
            <View style={styles.container}>
                {/* Main Content */}
                <View style={styles.content}>{children}</View>
            </View>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.gray[50],
    },
    header: {
        backgroundColor: '#fff',
        paddingTop: 10,
        paddingBottom: 10,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.gray[200],
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    logoText: {
        fontSize: 22,
        fontWeight: 'bold',
        color: COLORS.primary[600],
        marginLeft: 8,
    },
    menuButton: {
        padding: 4,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.gray[100],
        borderRadius: 8,
        paddingHorizontal: 12,
        height: 40,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        color: COLORS.gray[900],
    },
    content: {
        flex: 1,
    },
    footer: {
        backgroundColor: COLORS.gray[800],
        paddingVertical: 12,
        paddingHorizontal: 16,
        alignItems: 'center',
    },
    footerText: {
        color: COLORS.gray[400],
        fontSize: 12,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    menuContainer: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingTop: 20,
        paddingBottom: 40,
        maxHeight: '80%',
    },
    menuHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.gray[200],
    },
    menuTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.gray[900],
    },
    menuContent: {
        paddingTop: 16,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 20,
    },
    menuItemText: {
        fontSize: 16,
        color: COLORS.gray[700],
        marginLeft: 12,
    },
});

export default Layout;





/*
import React, {useState} from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Modal,
    Alert,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {useSelector, useDispatch} from 'react-redux';
import {selectIsAuthenticated, selectUser, selectIsAdmin, logout} from '../../store/slices/authSlice';
import Icon from "react-native-vector-icons/Feather";
import {COLORS} from '../../utils/constants';
import {SafeAreaProvider} from "react-native-safe-area-context";

function Layout({children, showHeader = true, showFooter = false}) {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const isAuthenticated = useSelector(selectIsAuthenticated);
    const user = useSelector(selectUser);
    const isAdmin = useSelector(selectIsAdmin);
    const [searchQuery, setSearchQuery] = useState('');
    const [menuVisible, setMenuVisible] = useState(false);

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                {text: 'Cancel', style: 'cancel'},
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: () => {
                        dispatch(logout());
                        navigation.navigate('Home');
                        setMenuVisible(false);
                    },
                },
            ]
        );
    };

    const handleSearch = () => {
        if (searchQuery.trim()) {
            navigation.navigate('SearchResults', {query: searchQuery.trim()});
            setSearchQuery('');
            setMenuVisible(false);
        }
    };

    if (!showHeader) {
        return <>{children}</>;
    }

    return (
        <SafeAreaProvider>
            <View style={styles.container}>
                {/!* Header *!/}
                <View style={styles.header}>
                    <View style={styles.headerContent}>
                        {/!* Logo *!/}
                        <TouchableOpacity
                            onPress={() => navigation.navigate('Home')}
                            style={styles.logoContainer}
                        >
                            <Icon name="shopping-bag" size={28} color={COLORS.primary[600]}/>
                            <Text style={styles.logoText}>ReelsMarket</Text>
                        </TouchableOpacity>

                        {/!* Menu Button *!/}
                        <TouchableOpacity
                            onPress={() => setMenuVisible(true)}
                            style={styles.menuButton}
                        >
                            <Icon name="menu" size={24} color="#fff"/>
                        </TouchableOpacity>
                    </View>

                    {/!* Search Bar *!/}
                    <View style={styles.searchContainer}>
                        <Icon name="search" size={20} color={COLORS.gray[400]} style={styles.searchIcon}/>
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search for products, brands, and more..."
                            placeholderTextColor={COLORS.gray[400]}
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            onSubmitEditing={handleSearch}
                            returnKeyType="search"
                        />
                    </View>
                </View>

                {/!* Main Content *!/}
                <View style={styles.content}>{children}</View>

                {/!* Footer *!/}
                {showFooter && (
                    <View style={styles.footer}>
                        <Text style={styles.footerText}>&copy; 2024 ReelsMarket. All rights reserved.</Text>
                    </View>
                )}

                {/!* Menu Modal *!/}
                <Modal
                    visible={menuVisible}
                    transparent={true}
                    animationType="slide"
                    onRequestClose={() => setMenuVisible(false)}
                >
                    <TouchableOpacity
                        style={styles.modalOverlay}
                        activeOpacity={1}
                        onPress={() => setMenuVisible(false)}
                    >
                        <View style={styles.menuContainer}>
                            <View style={styles.menuHeader}>
                                <Text style={styles.menuTitle}>Menu</Text>
                                <TouchableOpacity onPress={() => setMenuVisible(false)}>
                                    <Icon name="x" size={24} color="#000"/>
                                </TouchableOpacity>
                            </View>

                            <ScrollView style={styles.menuContent}>
                                <TouchableOpacity
                                    style={styles.menuItem}
                                    onPress={() => {
                                        navigation.navigate('Categories');
                                        setMenuVisible(false);
                                    }}
                                >
                                    <Icon name="grid" size={20} color={COLORS.gray[700]}/>
                                    <Text style={styles.menuItemText}>Categories</Text>
                                </TouchableOpacity>

                                {isAuthenticated ? (
                                    <>
                                        <TouchableOpacity
                                            style={styles.menuItem}
                                            onPress={() => {
                                                navigation.navigate('PostAd');
                                                setMenuVisible(false);
                                            }}
                                        >
                                            <Icon name="plus-circle" size={20} color={COLORS.primary[600]}/>
                                            <Text style={[styles.menuItemText, {color: COLORS.primary[600]}]}>Post
                                                Ad</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            style={styles.menuItem}
                                            onPress={() => {
                                                navigation.navigate('Dashboard');
                                                setMenuVisible(false);
                                            }}
                                        >
                                            <Icon name="user" size={20} color={COLORS.gray[700]}/>
                                            <Text style={styles.menuItemText}>{user?.name || 'Dashboard'}</Text>
                                        </TouchableOpacity>
                                        {isAdmin && (
                                            <TouchableOpacity
                                                style={styles.menuItem}
                                                onPress={() => {
                                                    navigation.navigate('Admin');
                                                    setMenuVisible(false);
                                                }}
                                            >
                                                <Icon name="shield" size={20} color="#9333ea"/>
                                                <Text style={[styles.menuItemText, {color: '#9333ea'}]}>Admin</Text>
                                            </TouchableOpacity>
                                        )}
                                        <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
                                            <Icon name="log-out" size={20} color="#dc2626"/>
                                            <Text style={[styles.menuItemText, {color: '#dc2626'}]}>Logout</Text>
                                        </TouchableOpacity>
                                    </>
                                ) : (
                                    <>
                                        <TouchableOpacity
                                            style={styles.menuItem}
                                            onPress={() => {
                                                navigation.navigate('Login');
                                                setMenuVisible(false);
                                            }}
                                        >
                                            <Icon name="log-in" size={20} color={COLORS.gray[700]}/>
                                            <Text style={styles.menuItemText}>Login</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            style={styles.menuItem}
                                            onPress={() => {
                                                navigation.navigate('Signup');
                                                setMenuVisible(false);
                                            }}
                                        >
                                            <Icon name="user-plus" size={20} color={COLORS.primary[600]}/>
                                            <Text style={[styles.menuItemText, {color: COLORS.primary[600]}]}>Sign
                                                Up</Text>
                                        </TouchableOpacity>
                                    </>
                                )}
                            </ScrollView>
                        </View>
                    </TouchableOpacity>
                </Modal>
            </View>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.gray[50],
    },
    header: {
        backgroundColor: '#fff',
        paddingTop: 10,
        paddingBottom: 10,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.gray[200],
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    logoText: {
        fontSize: 22,
        fontWeight: 'bold',
        color: COLORS.primary[600],
        marginLeft: 8,
    },
    menuButton: {
        padding: 4,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.gray[100],
        borderRadius: 8,
        paddingHorizontal: 12,
        height: 40,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        color: COLORS.gray[900],
    },
    content: {
        flex: 1,
    },
    footer: {
        backgroundColor: COLORS.gray[800],
        paddingVertical: 12,
        paddingHorizontal: 16,
        alignItems: 'center',
    },
    footerText: {
        color: COLORS.gray[400],
        fontSize: 12,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    menuContainer: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingTop: 20,
        paddingBottom: 40,
        maxHeight: '80%',
    },
    menuHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.gray[200],
    },
    menuTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.gray[900],
    },
    menuContent: {
        paddingTop: 16,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 20,
    },
    menuItemText: {
        fontSize: 16,
        color: COLORS.gray[700],
        marginLeft: 12,
    },
});

export default Layout;

*/
