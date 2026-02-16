import React from "react";
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Image,
    TouchableOpacity,
} from "react-native";
import {useNavigation, useRoute} from "@react-navigation/native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const mockData = Array.from({ length: 10 }).map((_, i) => ({
    id: i.toString(),
    price: "AED 5,000",
    title: "Baby girl starter kit (7kg of clothes, 1 crib...)",
    location: "Umm Suqeim 3, Dubai",
    image: `https://picsum.photos/500?random=${i}`,
}));

export default function SearchResultsScreen() {
    const route = useRoute();
    const { query } = route.params || {};
    console.log("Search keyword:", query);

    const navigation = useNavigation();
    const insets = useSafeAreaInsets();


    const navigateToDtail = async (term) => {
        //navigation.navigate("Results", { query: term });
        navigation.navigate('ProductDetailsScreen', { productId:'' })
    };


    const renderItem = ({ item }) => (
        <TouchableOpacity onPress={()=> navigateToDtail('term')}>
        <View style={styles.card}>
            <View>
                <Image source={{ uri: item.image }} style={styles.image} />
                <View style={styles.badges}>
                    <Text style={styles.premium}>PREMIUM</Text>
                    <Text style={styles.verified}>VERIFIED USER</Text>
                </View>
            </View>

            <Text style={styles.price}>{item.price}</Text>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.meta}>Strollers & Car Seats / Infant Car Seats</Text>

            <View style={styles.tagsRow}>
                <Text style={styles.tag}>Age: 1–6 months</Text>
                <Text style={styles.tag}>Usage: Light Usage</Text>
            </View>

            <Text style={styles.location}>📍 {item.location}</Text>

            <TouchableOpacity style={styles.chatBtn}>
                <Text style={styles.chatText}>Chat</Text>
            </TouchableOpacity>
        </View>
        </TouchableOpacity>
    );

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* HEADER */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="chevron-back" size={26} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>27,718 Results</Text>
                <View style={{ width: 26 }} />
            </View>

            {/* FILTER BAR */}
            <View style={styles.filterRow}>
                <Text style={styles.filterItem}>Save</Text>
                <Text style={styles.filterItem}>Filter (1)</Text>
                <Text style={styles.filterItem}>Sort</Text>
            </View>

            <FlatList
                data={mockData}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 40 }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#fff" },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingBottom: 10,
    },
    headerTitle: { fontSize: 18, fontWeight: "700" },

    filterRow: {
        flexDirection: "row",
        justifyContent: "space-around",
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: "#eee",
        paddingVertical: 10,
    },
    filterItem: { fontWeight: "600" },

    card: {
        padding: 16,
        borderBottomWidth: 1,
        borderColor: "#eee",
    },
    image: {
        width: "100%",
        height: 200,
        borderRadius: 12,
    },
    badges: {
        position: "absolute",
        top: 10,
        left: 10,
        flexDirection: "row",
    },
    premium: {
        backgroundColor: "#ffcc00",
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        marginRight: 6,
        fontWeight: "700",
    },
    verified: {
        backgroundColor: "#e6f0ff",
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        fontWeight: "700",
    },
    price: { fontSize: 20, fontWeight: "700", marginTop: 10 },
    title: { fontSize: 16, marginTop: 4 },
    meta: { color: "#666", marginTop: 4 },
    tagsRow: { flexDirection: "row", marginTop: 6 },
    tag: {
        backgroundColor: "#f2f2f2",
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        marginRight: 6,
    },
    location: { color: "#666", marginTop: 6 },
    chatBtn: {
        marginTop: 10,
        backgroundColor: "#e6f0ff",
        paddingVertical: 10,
        borderRadius: 8,
        alignItems: "center",
    },
    chatText: { fontWeight: "700", color: "#0066cc" },
});
