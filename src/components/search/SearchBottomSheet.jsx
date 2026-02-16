import React, {
    forwardRef,
    useCallback,
    useImperativeHandle,
    useRef,
    useState,
    useEffect,
} from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    ActivityIndicator,
    Platform,
    Dimensions,
    StatusBar,
    ScrollView,
    BackHandler
} from 'react-native';
import {
    BottomSheetModal,
    BottomSheetView,
    BottomSheetTextInput,
    BottomSheetBackdrop,
    BottomSheetFlatList,
    BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/Feather';
import SearchBar from "./SearchBar";

const { height: SCREEN_HEIGHT } = Dimensions.get('window')
const RECENT_KEY = 'RECENT_SEARCHES';
const DEBOUNCE_DELAY = 400; // milliseconds

// Calculate full screen height considering status bar
const FULL_HEIGHT = SCREEN_HEIGHT - (Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 0)

// Mock data matching the image exactly
const recentSearches = [
    { id: '1', title: 'Rolex Watch' },
    { id: '2', title: 'MacBook Air M2 16GB' },
    /*{ id: '3', title: 'Nissan Patrol Super Safari' },
    { id: '4', title: '3 Bed Town House' },*/
];

// Mock data for trending searches
const trendingSearches = [
    { id: '1', title: 'iPhone 17 Pro' },
    { id: '2', title: 'BYD Leopard 5' },
    /*{ id: '3', title: 'Toyota 86' },
    { id: '4', title: '2 People Tents' },
    { id: '5', title: 'Gaming PC Console' },*/
];

// Mock data for categories
const categories = [
    { id: '1', title: 'Motor', icon: '🚗' },
    { id: '2', title: 'Electronics', icon: '📱' },
    { id: '3', title: 'Property', icon: '🏠' },
    { id: '4', title: 'Furniture', icon: '🛋️' },
];

// Temporary mock search function - REPLACE WITH YOUR ACTUAL API CALL
const searchService = async (query) => {
    // Mock data - replace with real API call
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                data: [
                    { id: 1, name: `Result 1 for "${query}"`, title: `Title 1 for "${query}"` },
                    { id: 2, name: `Result 2 for "${query}"`, title: `Title 2 for "${query}"` },
                    { id: 3, name: `Result 3 for "${query}"`, title: `Title 3 for "${query}"` },
                ]
            });
        }, 500);
    });
};

const SearchBottomSheet = forwardRef(({ onSearchResult, onSelectResult }, ref) => {
    const bottomSheetRef = useRef(null);
    const [query, setQuery] = useState('');
    const [recent, setRecent] = useState([]);
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const debounceTimerRef = useRef(null);
    const [isSheetOpen, setIsSheetOpen] = useState(false);

    const snapPoints = ['100%',];

    useImperativeHandle(ref, () => ({
        present: () => bottomSheetRef.current?.present(),
        dismiss: () => bottomSheetRef.current?.dismiss(),
    }));

    useEffect(() => {
        loadRecent();
    }, []);

    const loadRecent = async () => {
        try {
            const data = await AsyncStorage.getItem(RECENT_KEY);
            if (data) {
                setRecent(JSON.parse(data));
            } else {
                // Initialize with mock data if no stored data
                setRecent(recentSearches.map(item => item.title));
            }
        } catch (error) {
            console.error('Error loading recent searches:', error);
        }
    };

    const saveRecent = async (text) => {
        if (!text.trim()) return;
        try {
            const updated = [text, ...recent.filter((i) => i !== text)].slice(0, 8);
            setRecent(updated);
            await AsyncStorage.setItem(RECENT_KEY, JSON.stringify(updated));
        } catch (error) {
            console.error('Error saving recent search:', error);
        }
    };

    const clearAllRecent = async () => {
        try {
            setRecent([]);
            await AsyncStorage.removeItem(RECENT_KEY);
        } catch (error) {
            console.error('Error clearing recent searches:', error);
        }
    };

    // Debounced live search
    useEffect(() => {
        // Clear previous timer
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }

        if (!query.trim()) {
            setResults([]);
            onSearchResult([]);
            return;
        }

        debounceTimerRef.current = setTimeout(async () => {
            setLoading(true);
            try {
                const res = await searchService(query); // your search API
                const list = res?.data ?? [];
                setResults(list);
                onSearchResult(list);
            } catch (error) {
                console.error('Search error:', error);
                setResults([]);
                onSearchResult([]);
            } finally {
                setLoading(false);
            }
        }, DEBOUNCE_DELAY);

        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
        };
    }, [query, onSearchResult]);

    const handleSubmit = useCallback(
        (text) => {
            const searchText = text ?? query;
            if (!searchText.trim()) return;

            saveRecent(searchText);
            bottomSheetRef.current?.dismiss();
        },
        [query]
    );

    const handleSelectResult = useCallback(
        (item) => {
            saveRecent(query);
            onSelectResult(item);
            bottomSheetRef.current?.dismiss();
        },
        [query, onSelectResult]
    );

    const handleCategoryPress = useCallback((category) => {
        const searchText = category.title;
        setQuery(searchText);
        saveRecent(searchText);
    }, [query]);

    const renderRecentItem = useCallback(
        ({ item }) => (
            <TouchableOpacity
                style={styles.searchItem}
                onPress={() => handleSubmit(item)}
            >
                <View style={styles.searchIcon}>
                    <Icon name="clock" size={16} color="#666" />
                </View>
                <Text style={styles.searchText}>{item}</Text>
            </TouchableOpacity>
        ),
        [handleSubmit]
    );

    const renderTrendingItem = useCallback(
        ({ item }) => (
            <TouchableOpacity
                style={styles.searchItem}
                onPress={() => handleSubmit(item.title)}
            >
                <View style={styles.searchIcon}>
                    <Icon name="trending-up" size={16} color="#FF3B30" />
                </View>
                <Text style={styles.searchText}>{item.title}</Text>
            </TouchableOpacity>
        ),
        [handleSubmit]
    );

    const renderCategoryItem = useCallback(
        ({ item }) => (
            <TouchableOpacity
                style={styles.categoryItem}
                onPress={() => handleCategoryPress(item)}
            >
                <View style={styles.categoryIcon}>
                    <Text style={styles.categoryIconText}>{item.icon}</Text>
                </View>
                <Text style={styles.categoryText}>{item.title}</Text>
            </TouchableOpacity>
        ),
        [handleCategoryPress]
    );

    const renderResultItem = useCallback(
        ({ item }) => (
            <TouchableOpacity
                style={styles.resultItem}
                onPress={() => handleSelectResult(item)}
            >
                <Text style={styles.resultText}>{item.name ?? item.title ?? 'Result'}</Text>
            </TouchableOpacity>
        ),
        [handleSelectResult]
    );

    const keyExtractor = useCallback((item, index) =>
        item.id ? item.id.toString() : index.toString(), []);

    const renderBackdrop = useCallback(
        (props) => (
            <BottomSheetBackdrop
                {...props}
                disappearsOnIndex={-1}
                pressBehavior="close"
            />
        ),
        []
    );

    // Render the initial view with sections like the image
    const renderInitialViewOld = () => (
        <BottomSheetScrollView
            style={styles.content}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
        >
            {/* Time and Header */}
            <View style={styles.header}>
                <View style={styles.searchHeader}>
                    <Text style={styles.searchTitle}>search</Text>
                    <TouchableOpacity style={styles.advancedButton}>
                        <Text style={styles.advancedButtonText}>Advanced Filters</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Recent Searches */}
            {recent.length > 0 && (
                <>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Recent</Text>
                        <TouchableOpacity onPress={clearAllRecent}>
                            <Text style={styles.clearButton}>Clear all</Text>
                        </TouchableOpacity>
                    </View>
                    <BottomSheetFlatList
                        data={recent}
                        renderItem={renderRecentItem}
                        keyExtractor={(item, idx) => item + idx}
                        scrollEnabled={false}
                        ItemSeparatorComponent={() => <View style={styles.separator} />}
                    />
                </>
            )}

            {/* Trending Searches */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Trending</Text>
            </View>
            <BottomSheetFlatList
                data={trendingSearches}
                renderItem={renderTrendingItem}
                keyExtractor={keyExtractor}
                scrollEnabled={false}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
            />

            {/* Browse Categories */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Browse Categories</Text>
            </View>
            <View style={styles.categoriesContainer}>
                <FlatList
                    data={categories}
                    renderItem={renderCategoryItem}
                    keyExtractor={keyExtractor}
                    numColumns={2}
                    scrollEnabled={false}
                    columnWrapperStyle={styles.categoryRow}
                />
            </View>
        </BottomSheetScrollView>
    );
    const renderInitialView = () => (
        <View>
        <BottomSheetScrollView
            style={styles.content}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
        >
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.searchHeader}>
                    <Text style={styles.searchTitle}>search</Text>
                    <TouchableOpacity style={styles.advancedButton}>
                        <Text style={styles.advancedButtonText}>Advanced Filters</Text>
                    </TouchableOpacity>
                </View>
            </View>


            {/* Recent */}
            {recent.length > 0 && (
                <>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Recent</Text>
                        <TouchableOpacity onPress={clearAllRecent}>
                            <Text style={styles.clearButton}>Clear all</Text>
                        </TouchableOpacity>
                    </View>
                    {recent.map((item, index) => (
                        <View key={index}>
                            {renderRecentItem({ item })}
                            <View style={styles.separator} />
                        </View>
                    ))}
                </>
            )}

            {/* Trending */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Trending</Text>
            </View>
            {trendingSearches.map((item) => (
                <View key={item.id}>
                    {renderTrendingItem({ item })}
                    <View style={styles.separator} />
                </View>
            ))}

            {/* Categories */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Browse Categories</Text>
            </View>
            <View style={styles.categoriesContainer}>
                <FlatList
                    data={categories}
                    renderItem={renderCategoryItem}
                    keyExtractor={keyExtractor}
                    numColumns={2}
                    scrollEnabled={false}
                    columnWrapperStyle={styles.categoryRow}
                />
            </View>

            <View style={{ height: 100 }} />
        </BottomSheetScrollView>
        </View>
    );

    useEffect(() => {
        const onBackPress = () => {
            if (isSheetOpen) {
                bottomSheetRef.current?.dismiss();
                return true; // prevent default back action
            }
            return false; // allow normal back
        };

        const subscription = BackHandler.addEventListener(
            'hardwareBackPress',
            onBackPress
        );

        return () => subscription.remove();
    }, [isSheetOpen]);


    // Render search results view
    const renderSearchResults = () => (
        <View style={styles.resultsContainer}>
            <Text style={styles.resultsTitle}>Search Results for "{query}"</Text>
            <BottomSheetFlatList
                data={results}
                renderItem={renderResultItem}
                keyExtractor={keyExtractor}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
                contentContainerStyle={{ paddingBottom: 40 }}
            />
        </View>
    );

    return (

        /*<BottomSheetModal
            ref={bottomSheetRef}
            snapPoints={['100%']}
            index={0}
            enablePanDownToClose
            backdropComponent={renderBackdrop}
            backgroundStyle={styles.sheetBackground}
            handleIndicatorStyle={styles.handleIndicator}
            keyboardBehavior={Platform.OS === 'ios' ? 'interactive' : 'extend'}
            android_keyboardInputMode="adjustResize"
        >*/
        <BottomSheetModal
            ref={bottomSheetRef}
            snapPoints={['100%']}   // 👈 full screen
            index={0}
            enablePanDownToClose
            backdropComponent={renderBackdrop}
            backgroundStyle={styles.sheetBackground}
            handleIndicatorStyle={styles.handleIndicator}
            keyboardBehavior={Platform.OS === 'ios' ? 'interactive' : 'extend'}
            android_keyboardInputMode="adjustResize"
            onChange={(index) => {
                setIsSheetOpen(index >= 0); // open if visible
            }}
        >
            <BottomSheetView style={styles.container}>
                {/* Search Box */}
                <View style={styles.searchRow}>
                    <SearchBar onSearch={setQuery} />
                    {/* <Feather name="bell" size={22} style={{ marginRight: 16 }} />*/}
                </View>
                {/*<View style={styles.searchBox}>
                    <BottomSheetTextInput
                        placeholder="Search"
                        placeholderTextColor="#999"
                        value={query}
                        onChangeText={setQuery}
                        style={styles.input}
                        returnKeyType="search"
                        onSubmitEditing={() => handleSubmit()}
                    />
                    {query.length > 0 && (
                        <TouchableOpacity
                            onPress={() => setQuery('')}
                            style={styles.clearBtn}
                        >
                            <Icon name="x" size={18} color="#666" />
                        </TouchableOpacity>
                    )}
                </View>*/}

                {/* Loading Indicator */}
                {loading && (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="small" color="#666" />
                        <Text style={styles.loadingText}>Searching...</Text>
                    </View>
                )}

                {/* Search Results or Initial View */}
                {!loading && query.length > 0 && results.length > 0 ? (
                    renderSearchResults()
                ) : !loading && query.length === 0 ? (
                    renderInitialView()
                ) : !loading && query.length > 0 && results.length === 0 ? (
                    <View style={styles.noResultsContainer}>
                        <Text style={styles.noResultsText}>No results found for "{query}"</Text>
                    </View>
                ) : null}
            </BottomSheetView>
        </BottomSheetModal>
    );
});

export default SearchBottomSheet;

const styles = StyleSheet.create({
    sheetBackground: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },
    handleIndicator: {
        backgroundColor: '#E0E0E0',
        width: 40,
        height: 4,
        borderRadius: 2,
    },
    container: {
        flex: 1,
        paddingHorizontal: 16,
        paddingTop: 8,
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(228,231,251,0.73)',
        borderRadius: 22,
        paddingHorizontal: 16,
        height: 44,
        marginBottom: 16,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#333',
        padding: 0,
        margin: 0,
    },
    clearBtn: {
        marginLeft: 8,
        padding: 4,
    },
    content: {

    },
    scrollContent: {
        paddingBottom: 120,
    },
    header: {
        marginBottom: 24,
    },
    timeText: {
        fontSize: 15,
        color: '#666',
        marginBottom: 8,
        fontWeight: '500',
    },
    searchHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    searchTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#000',
    },
    advancedButton: {
        backgroundColor: '#F0F0F0',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
    },
    advancedButtonText: {
        fontSize: 12,
        color: '#666',
        fontWeight: '500',
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
        marginTop: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#000',
    },
    clearButton: {
        fontSize: 14,
        color: '#666',
        fontWeight: '500',
    },
    searchItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
    },
    searchIcon: {
        width: 24,
        height: 24,
        marginRight: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    searchText: {
        fontSize: 16,
        color: '#333',
        flex: 1,
    },
    separator: {
        height: 1,
        backgroundColor: '#F0F0F0',
    },
    categoriesContainer: {
        marginTop: 8,
    },
    categoryRow: {
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    categoryItem: {
        width: '48%',
        backgroundColor: '#F8F8F8',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
    },
    categoryIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#FFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    categoryIconText: {
        fontSize: 24,
    },
    categoryText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#333',
    },
    resultsContainer: {
        flex: 1,
        paddingTop: 16,
    },
    resultsTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
        marginBottom: 16,
    },
    resultItem: {
        backgroundColor: '#F8F8F8',
        padding: 16,
        borderRadius: 12,
        marginBottom: 8,
    },
    resultText: {
        color: '#333',
        fontSize: 16,
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
    },
    loadingText: {
        marginTop: 12,
        fontSize: 14,
        color: '#666',
    },
    noResultsContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
    },
    noResultsText: {
        color: '#999',
        fontSize: 16,
        textAlign: 'center',
    },
});















/*
import React, {
    forwardRef,
    useCallback,
    useImperativeHandle,
    useRef,
    useState,
    useEffect,
} from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    ActivityIndicator,
    Platform, Dimensions, StatusBar,
} from 'react-native';
import {
    BottomSheetModal,
    BottomSheetView,
    BottomSheetTextInput,
    BottomSheetBackdrop,
} from '@gorhom/bottom-sheet';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/Feather';

const { height: SCREEN_HEIGHT } = Dimensions.get('window')
const RECENT_KEY = 'RECENT_SEARCHES';
const DEBOUNCE_DELAY = 400; // milliseconds

// Calculate full screen height considering status bar
const FULL_HEIGHT = SCREEN_HEIGHT - (Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 0)

// Mock data for recent searches
const recentSearches = [
    { id: '1', title: 'Rolex Watch' },
    { id: '2', title: 'MacBook Air M2 16GB' },
    { id: '3', title: 'Nissan Patrol Super Safari' },
    { id: '4', title: '3 Bed Town House' },
];

// Mock data for trending searches
const trendingSearches = [
    { id: '1', title: 'iPhone 17 Pro' },
    { id: '2', title: 'BYD Leopard 5' },
    { id: '3', title: 'Toyota 86' },
    { id: '4', title: '2 People Tents' },
    { id: '5', title: 'Gaming PC Console' },
];

// Mock data for categories
const categories = [
    { id: '1', title: 'Motor', icon: '🚗' },
    { id: '2', title: 'Electronics', icon: '📱' },
    { id: '3', title: 'Property', icon: '🏠' },
    { id: '4', title: 'Furniture', icon: '🛋️' },
];

// Temporary mock search function - REPLACE WITH YOUR ACTUAL API CALL
const searchService = async (query) => {
    // Mock data - replace with real API call
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                data: [
                    { id: 1, name: `Result 1 for "${query}"`, title: `Title 1 for "${query}"` },
                    { id: 2, name: `Result 2 for "${query}"`, title: `Title 2 for "${query}"` },
                    { id: 3, name: `Result 3 for "${query}"`, title: `Title 3 for "${query}"` },
                ]
            });
        }, 500);
    });
};

const SearchBottomSheet = forwardRef(({ onSearchResult, onSelectResult }, ref) => {
    const bottomSheetRef = useRef(null);
    const [query, setQuery] = useState('');
    const [recent, setRecent] = useState([]);
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const debounceTimerRef = useRef(null);

    const snapPoints = ['90%', FULL_HEIGHT];

    useImperativeHandle(ref, () => ({
        present: () => bottomSheetRef.current?.present(),
        dismiss: () => bottomSheetRef.current?.dismiss(),
    }));

    useEffect(() => {
        loadRecent();
    }, []);

    const loadRecent = async () => {
        try {
            const data = await AsyncStorage.getItem(RECENT_KEY);
            if (data) setRecent(JSON.parse(data));
        } catch (error) {
            console.error('Error loading recent searches:', error);
        }
    };

    const saveRecent = async (text) => {
        if (!text.trim()) return;
        try {
            const updated = [text, ...recent.filter((i) => i !== text)].slice(0, 8);
            setRecent(updated);
            await AsyncStorage.setItem(RECENT_KEY, JSON.stringify(updated));
        } catch (error) {
            console.error('Error saving recent search:', error);
        }
    };

    // Debounced live search
    useEffect(() => {
        // Clear previous timer
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }

        if (!query.trim()) {
            setResults([]);
            onSearchResult([]);
            return;
        }

        debounceTimerRef.current = setTimeout(async () => {
            setLoading(true);
            try {
                const res = await searchService(query); // your search API
                const list = res?.data ?? [];
                setResults(list);
                onSearchResult(list);
            } catch (error) {
                console.error('Search error:', error);
                setResults([]);
                onSearchResult([]);
            } finally {
                setLoading(false);
            }
        }, DEBOUNCE_DELAY);

        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
        };
    }, [query, onSearchResult]);

    const handleSubmit = useCallback(
        (text) => {
            const searchText = text ?? query;
            if (!searchText.trim()) return;

            saveRecent(searchText);
            bottomSheetRef.current?.dismiss();
        },
        [query]
    );

    const handleSelectResult = useCallback(
        (item) => {
            saveRecent(query);
            onSelectResult(item);
            bottomSheetRef.current?.dismiss();
        },
        [query, onSelectResult]
    );

    const renderRecentItem = useCallback(
        ({ item }) => (
            <TouchableOpacity
                style={styles.recentItem}
                onPress={() => handleSubmit(item)}
            >
                <Text style={styles.recentText}>{item}</Text>
            </TouchableOpacity>
        ),
        [handleSubmit]
    );

    const renderResultItem = useCallback(
        ({ item }) => (
            <TouchableOpacity
                style={styles.resultItem}
                onPress={() => handleSelectResult(item)}
            >
                <Text style={styles.resultText}>{item.name ?? item.title ?? 'Result'}</Text>
            </TouchableOpacity>
        ),
        [handleSelectResult]
    );

    const keyExtractor = useCallback((item, index) =>
        item.id ? item.id.toString() : index.toString(), []);

    const renderBackdrop = useCallback(
        (props) => (
            <BottomSheetBackdrop
                {...props}
                disappearsOnIndex={-1}
                pressBehavior="close"
            />
        ),
        []
    );

    return (
        <BottomSheetModal
            ref={bottomSheetRef}
            snapPoints={snapPoints}
            index={0}
            enablePanDownToClose
            backdropComponent={renderBackdrop}
            backgroundStyle={styles.sheetBackground}
            handleIndicatorStyle={styles.handleIndicator}
            keyboardBehavior={Platform.OS === 'ios' ? 'interactive' : 'extend'}
            android_keyboardInputMode="adjustResize"
        >
            <BottomSheetView style={styles.container}>
                {/!* Search Box *!/}
                <View style={styles.searchBox}>
                    <BottomSheetTextInput
                        placeholder="Search"
                        placeholderTextColor="#999"
                        value={query}
                        onChangeText={setQuery}
                        style={styles.input}
                        returnKeyType="search"
                        onSubmitEditing={() => handleSubmit()}
                    />
                    {query.length > 0 && (
                        <TouchableOpacity
                            onPress={() => setQuery('')}
                            style={styles.clearBtn}
                        >
                            <Icon name="x" size={18} color="#666" />
                        </TouchableOpacity>
                    )}
                </View>

                {/!* Loading Indicator *!/}
                {loading && (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="small" color="#fff" />
                    </View>
                )}

                {/!* Search Results *!/}
                {!loading && results.length > 0 && (
                    <FlatList
                        data={results}
                        renderItem={renderResultItem}
                        keyExtractor={keyExtractor}
                        ItemSeparatorComponent={() => <View style={styles.separator} />}
                        contentContainerStyle={styles.resultsContainer}
                    />
                )}

                {/!* Recent Searches *!/}
                {!loading && recent.length > 0 && results.length === 0 && query.length === 0 && (
                    <>
                        <Text style={styles.sectionTitle}>Recent Searches</Text>
                        <FlatList
                            data={recent}
                            renderItem={renderRecentItem}
                            keyExtractor={(item, idx) => item + idx}
                            ItemSeparatorComponent={() => <View style={styles.separator} />}
                            contentContainerStyle={styles.resultsContainer}
                        />
                    </>
                )}

                {/!* No Results *!/}
                {!loading && query.length > 0 && results.length === 0 && (
                    <View style={styles.noResultsContainer}>
                        <Text style={styles.noResultsText}>No results found for "{query}"</Text>
                    </View>
                )}
            </BottomSheetView>
        </BottomSheetModal>
    );
});

export default SearchBottomSheet;

const styles = StyleSheet.create({
    sheetBackground: { backgroundColor: '#434343' },
    handleIndicator: { backgroundColor: '#666' },
    container: {
        flex: 1,
        paddingHorizontal: 16,
        paddingTop: 16,
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1c1c1e',
        borderRadius: 22,
        paddingHorizontal: 16,
        height: 44,
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: '#fff',
        padding: 0,
        margin: 0,
    },
    clearBtn: {
        marginLeft: 8,
        padding: 4,
    },
    sectionTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
        marginTop: 20,
        marginBottom: 8,
    },
    recentItem: {
        backgroundColor: '#222',
        padding: 12,
        borderRadius: 12,
    },
    recentText: {
        color: '#fff',
        fontSize: 15,
    },
    resultItem: {
        backgroundColor: '#222',
        padding: 12,
        borderRadius: 12,
    },
    resultText: {
        color: '#fff',
        fontSize: 15,
    },
    separator: {
        height: 8,
    },
    resultsContainer: {
        paddingBottom: 16,
    },
    loadingContainer: {
        paddingVertical: 16,
        alignItems: 'center',
    },
    noResultsContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
    },
    noResultsText: {
        color: '#999',
        fontSize: 16,
        textAlign: 'center',
    },
});*/
