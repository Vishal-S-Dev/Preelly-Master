// navigation/HomeStack.js
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "../screens/HomeScreen";
import SubcategoriesPage from "../screens/SubcategoriesPage";
import SearchResultsScreen from "../screens/SearchResultsScreen";
import ProductDetailPage from "../screens/ProductDetailPage";

const Stack = createNativeStackNavigator();

export default function HomeStack() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="HomeMain" component={HomeScreen} />
            <Stack.Screen name="Subcategories" component={SubcategoriesPage} />
            <Stack.Screen name="Results" component={SearchResultsScreen} />
            <Stack.Screen name="ProductDetail" component={ProductDetailPage} />
        </Stack.Navigator>
    );
}
