import React, { useState, useRef, useEffect, useMemo } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Animated,
    Dimensions,
} from "react-native";

const { width } = Dimensions.get("window");

export default function TopTabs({ tabs = [], onTabChange }) {
    const [activeIndex, setActiveIndex] = useState(0);
    const translateX = useRef(new Animated.Value(0)).current;

    // Memoize tab width
    const tabWidth = useMemo(() => width / tabs.length, [tabs.length]);

    useEffect(() => {
        Animated.spring(translateX, {
            toValue: activeIndex * tabWidth,
            useNativeDriver: true,
        }).start();

        onTabChange?.(tabs[activeIndex]);
    }, [activeIndex, tabWidth, tabs, onTabChange, translateX]);

    return (
        <View style={styles.container}>
            {tabs.map((tab, index) => {
                const isActive = index === activeIndex;

                return (
                    <TouchableOpacity
                        key={index}
                        style={styles.tab}
                        activeOpacity={0.7}
                        onPress={() => setActiveIndex(index)}
                    >
                        <Text style={[styles.label, isActive && styles.activeLabel]}>
                            {tab}
                        </Text>
                    </TouchableOpacity>
                );
            })}

            {/* Underline */}
            {/*<Animated.View
                style={[
                    styles.indicator,
                    {
                        width: tabWidth * 0.4,
                        transform: [{ translateX }],
                        left: tabWidth * 0.3,
                    },
                ]}
            />*/}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        borderBottomWidth: 0.5,
        borderColor: "transparent",
        position: "relative",
        marginHorizontal: 80,
    },
    tab: {
        flex: 1,
        alignItems: "center",
        paddingVertical: 6,
    },
    label: {
        fontSize: 16,
        fontWeight: "400",
        color: "#ececec",
    },
    activeLabel: {
        fontWeight: "700",
        color: "#fff",
    },
    indicator: {
        position: "absolute",
        bottom: 0,
        height: 3,
        backgroundColor: "#000",
        borderRadius: 2,
    },
});
