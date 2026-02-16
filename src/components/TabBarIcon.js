import React from "react";
import Icon from "react-native-vector-icons/Ionicons";
import IconFeather from "react-native-vector-icons/Entypo";

export default function TabBarIcon({ name, color, size }) {
    return <Icon name={name} size={size} color={color} />;
}
