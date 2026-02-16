import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "RECENT_SEARCHES";

export const getRecentSearches = async () => {
    const data = await AsyncStorage.getItem(KEY);
    return data ? JSON.parse(data) : [];
};

export const saveRecentSearch = async (term) => {
    if (!term.trim()) return;

    const existing = await getRecentSearches();
    const updated = [term, ...existing.filter(t => t !== term)].slice(0, 5);

    await AsyncStorage.setItem(KEY, JSON.stringify(updated));
};
