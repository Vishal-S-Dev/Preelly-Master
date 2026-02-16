import React, { useRef, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Image,
    Dimensions,
    TouchableOpacity,
    ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";

const { width } = Dimensions.get("window");

const IMAGES = [
    "https://picsum.photos/800/600?1",
    "https://picsum.photos/800/600?2",
    "https://picsum.photos/800/600?3",
];

export default function ProductDetailsScreen({ navigation }) {
    const insets = useSafeAreaInsets();
    const [activeIndex, setActiveIndex] = useState(0);
    const flatRef = useRef();

    const onViewableItemsChanged = useRef(({ viewableItems }) => {
        if (viewableItems.length > 0) {
            setActiveIndex(viewableItems[0].index);
        }
    }).current;

    const viewConfigRef = useRef({ viewAreaCoveragePercentThreshold: 50 });

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* HEADER */}
                <View style={[styles.header, { paddingTop: insets.top }]}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Ionicons name="chevron-back" size={26} />
                    </TouchableOpacity>

                    <View style={styles.headerRight}>
                        <Ionicons name="share-social-outline" size={22} style={styles.icon} />
                        <Ionicons name="heart-outline" size={22} />
                    </View>
                </View>

                {/* IMAGE CAROUSEL */}
                <View>
                    <FlatList
                        ref={flatRef}
                        data={IMAGES}
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        keyExtractor={(_, i) => i.toString()}
                        renderItem={({ item }) => (
                            <Image source={{ uri: item }} style={styles.image} />
                        )}
                        onViewableItemsChanged={onViewableItemsChanged}
                        viewabilityConfig={viewConfigRef.current}
                    />

                    {/* Pagination Dots */}
                    <View style={styles.dots}>
                        {IMAGES.map((_, i) => (
                            <View
                                key={i}
                                style={[styles.dot, activeIndex === i && styles.activeDot]}
                            />
                        ))}
                    </View>

                    {/* Badges */}
                    <View style={styles.badges}>
                        <Text style={styles.premium}>PREMIUM</Text>
                        <Text style={styles.verified}>VERIFIED USER</Text>
                    </View>
                </View>

                {/* DETAILS SECTION */}
                <View style={styles.details}>
                    <Text style={styles.price}>AED 5,000</Text>
                    <Text style={styles.title}>
                        Baby girl starter kit (7kg of clothes, 1 crib...)
                    </Text>

                    <Text style={styles.category}>
                        Strollers & Car Seats / Infant Car Seats
                    </Text>

                    <View style={styles.tagsRow}>
                        <Text style={styles.tag}>Age: 1–6 months</Text>
                        <Text style={styles.tag}>Usage: Light Usage</Text>
                    </View>

                    <View style={styles.locationRow}>
                        <Ionicons name="location-outline" size={16} color="#666" />
                        <Text style={styles.locationText}> Umm Suqeim 3, Dubai</Text>
                    </View>

                    <Text style={styles.posted}>Posted Yesterday</Text>
                </View>

                {/* DESCRIPTION */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Description</Text>
                    <Text style={styles.description}>
                        Gently used baby starter kit including clothes, crib, and essential
                        items. All items are in excellent condition from a smoke-free home.
                    </Text>
                </View>

                {/* SELLER INFO */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Seller Information</Text>

                    <View style={styles.sellerRow}>
                        <View style={styles.avatar} />
                        <View style={{ flex: 1 }}>
                            <Text style={styles.sellerName}>Sarah M.</Text>
                            <Text style={styles.memberSince}>Member since 2022</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#999" />
                    </View>
                </View>
            </ScrollView>

            {/* BOTTOM ACTION BAR */}
            <View style={[styles.bottomBar, { paddingBottom: insets.bottom || 10 }]}>
                <TouchableOpacity style={styles.callBtn}>
                    <Ionicons name="call-outline" size={20} color="#0066cc" />
                    <Text style={styles.callText}>Call</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.chatBtn}>
                    <Ionicons name="chatbubble-outline" size={20} color="#fff" />
                    <Text style={styles.chatText}>Chat</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#fff" },

    header: {
        position: "absolute",
        top: 0,
        width: "100%",
        zIndex: 10,
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: 16,
    },
    headerRight: { flexDirection: "row" },
    icon: { marginRight: 16 },

    image: { width, height: 280 },

    dots: {
        position: "absolute",
        bottom: 10,
        alignSelf: "center",
        flexDirection: "row",
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: "#ccc",
        marginHorizontal: 4,
    },
    activeDot: { backgroundColor: "#fff", width: 16 },

    badges: {
        position: "absolute",
        top: 20,
        left: 10,
        flexDirection: "row",
    },
    premium: {
        backgroundColor: "#ffcc00",
        padding: 6,
        borderRadius: 6,
        marginRight: 6,
        fontWeight: "700",
    },
    verified: {
        backgroundColor: "#e6f0ff",
        padding: 6,
        borderRadius: 6,
        fontWeight: "700",
    },

    details: { padding: 16 },
    price: { fontSize: 24, fontWeight: "700" },
    title: { fontSize: 16, marginTop: 6 },
    category: { color: "#666", marginTop: 4 },

    tagsRow: { flexDirection: "row", marginTop: 8 },
    tag: {
        backgroundColor: "#f2f2f2",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 6,
        marginRight: 8,
    },

    locationRow: { flexDirection: "row", marginTop: 10, alignItems: "center" },
    locationText: { color: "#666" },
    posted: { color: "#999", marginTop: 4 },

    section: { padding: 16, borderTopWidth: 1, borderColor: "#eee" },
    sectionTitle: { fontWeight: "700", fontSize: 16, marginBottom: 6 },
    description: { color: "#444", lineHeight: 20 },

    sellerRow: { flexDirection: "row", alignItems: "center", marginTop: 10 },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: "#ddd",
        marginRight: 12,
    },
    sellerName: { fontWeight: "700" },
    memberSince: { color: "#666", fontSize: 12 },

    bottomBar: {
        flexDirection: "row",
        paddingHorizontal: 16,
        paddingTop: 10,
        borderTopWidth: 1,
        borderColor: "#eee",
        backgroundColor: "#fff",
    },
    callBtn: {
        flex: 1,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#0066cc",
        padding: 12,
        borderRadius: 10,
        marginRight: 8,
    },
    callText: { color: "#0066cc", marginLeft: 6, fontWeight: "600" },

    chatBtn: {
        flex: 2,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#0066cc",
        padding: 12,
        borderRadius: 10,
    },
    chatText: { color: "#fff", marginLeft: 6, fontWeight: "700" },
});
