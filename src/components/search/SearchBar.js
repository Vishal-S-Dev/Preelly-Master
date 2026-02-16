import React, { useState } from "react";
import { View, TextInput, StyleSheet, TouchableOpacity } from "react-native";
import Feather from "react-native-vector-icons/Feather";

export default function SearchBar({ onSearch }) {
    const [text, setText] = useState("");

    const handleSubmit = () => {
        onSearch(text);
        setText("");
    };

    return (
        <View style={styles.container}>
            <Feather name="search" size={18} color="#888" />
            <TextInput
                placeholder="Search for motors"
                value={text}
                onChangeText={setText}
                onSubmitEditing={handleSubmit}
                style={styles.input}
                returnKeyType="search"
            />
            <TouchableOpacity onPress={handleSubmit}>
                <Feather name="arrow-right" size={18} color="#888" />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#ffffff",
        borderRadius: 33,
        paddingHorizontal: 15,
        paddingVertical: 2,
        borderColor: "#bababa",
        borderWidth: 1,
        marginBottom : 20
    },
    input: {
        flex: 1,
        marginHorizontal: 10,
    },
});
