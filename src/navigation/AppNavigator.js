import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import BottomTabs from "./BottomTabs";
import SubcategoriesPage from "../screens/SubcategoriesPage";
import ReelsFeedPage from "../screens/ReelsFeedPage";
import ProductDetailPage from "../screens/ProductDetailPage";
import LoginPage from "../screens/LoginPage";
import {useSelector} from "react-redux";
import {selectIsAuthenticated, selectUser} from "../store/slices/authSlice";
import SignupPage from "../screens/SignupPage";
import SearchResultsScreen from "../screens/SearchResultsScreen";
import ProductDetailsScreen from "../screens/ProductDetailsScreen";


const Stack = createNativeStackNavigator();

export default function AppNavigator() {
    const isAuthenticated = useSelector(selectIsAuthenticated);
    const user = useSelector(selectUser);
    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false ,animation :'slide_from_right'}}>
                <Stack.Screen name="Tabs" component={BottomTabs} />
                <Stack.Screen
                    name="Subcategories"
                    component={SubcategoriesPage}
                    options={({ route }) => ({
                        title: route.params?.categoryName || "Subcategories",
                    })}
                />
                <Stack.Screen
                    name="ReelsFeed"
                    component={ReelsFeedPage}
                    options={{
                        title: 'Products',
                        headerShown: false, // Full screen for reels
                    }}
                />
                <Stack.Screen
                    name="ProductDetail"
                    component={ProductDetailPage}
                    options={{ title: 'Product Details' }}
                />

                <Stack.Screen
                    name="Login"
                    component={LoginPage}
                    options={{
                        title: 'Login',
                        headerShown: false, }}
                />

                <Stack.Screen
                    name="Signup"
                    component={SignupPage}
                    options={{ title: 'Sign Up' }}
                />

                <Stack.Screen
                    name="Results"
                    component={SearchResultsScreen} />


                <Stack.Screen
                    name="ProductDetailsScreen"
                    component={ProductDetailsScreen} />
            </Stack.Navigator>
        </NavigationContainer>
    );
}


/*
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useSelector } from "react-redux";
import { selectIsAuthenticated } from "../store/slices/authSlice";

import BottomTabs from "./BottomTabs";
import LoginPage from "../screens/LoginPage";
import SignupPage from "../screens/SignupPage";

const RootStack = createNativeStackNavigator();

export default function AppNavigator() {
    const isAuthenticated = useSelector(selectIsAuthenticated);

    return (
        <NavigationContainer>
            <RootStack.Navigator screenOptions={{ headerShown: false }}>
                {isAuthenticated ? (
                    <RootStack.Screen name="MainApp" component={BottomTabs} />
                ) : (
                    <>
                        <RootStack.Screen name="Login" component={LoginPage} />
                        <RootStack.Screen name="Signup" component={SignupPage} />
                    </>
                )}
            </RootStack.Navigator>
        </NavigationContainer>
    );
}*/
