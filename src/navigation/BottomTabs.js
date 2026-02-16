import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import HomeScreen from "../screens/HomeScreen";
import FavoritesScreen from "../screens/FavoritesScreen";
import PostAddScreen from "../screens/PostAddScreen";
import ChatsScreen from "../screens/ChatsScreen";
import MenuScreen from "../screens/MenuScreen";
import TabBarIcon from "../components/TabBarIcon";
import {COLORS} from "../utils/constants";
import ReelsFeedHomePage from "../screens/ReelsFeedHomePage";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {useSelector} from "react-redux";
import {selectIsAuthenticated, selectUser} from "../store/slices/authSlice";
import LoginPage from "../screens/LoginPage";
import subcategoriesPage from "../screens/SubcategoriesPage";
import homeScreen from "../screens/HomeScreen";


const Tab = createBottomTabNavigator();

export default function BottomTabs() {
    const isAuthenticated = useSelector(selectIsAuthenticated);
    const user = useSelector(selectUser);
    const insets = useSafeAreaInsets();
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: true,
                tabBarActiveTintColor: "#fff",
                tabBarInactiveTintColor: "rgba(255,255,255,0.68)",
                tabBarHideOnKeyboard: false,
                tabBarStyle: {
                    // eslint-disable-next-line no-undef
                    height: 60 + insets.bottom,
                    paddingBottom: insets.bottom,
                    paddingTop: 5,
                    backgroundColor: "#000",

                    borderTopWidth: 0,
                    elevation: 0,          // Android shadow
                    shadowColor: "transparent", // iOS shadow
                },
            }}
        >

            {/* Home */}
            <Tab.Screen
                name="Home"
                component={ReelsFeedHomePage}
                options={{
                    unmountOnBlur: true,
                    tabBarIcon: ({ color, size }) => (
                        <TabBarIcon name="home" color={color} size={20} />
                    ),
                }}
            />

            {/* Favorites */}
           <Tab.Screen
                name="Search"
                component={homeScreen}
                options={{
                    tabBarIcon: ({ color }) => (
                        <TabBarIcon name="search" color={color} size={20} />
                    ),
                }}
            />

            {/* Post Add */}
            <Tab.Screen
                name="PostAdd"
                component={isAuthenticated ? PostAddScreen : LoginPage}
                options={{
                    unmountOnBlur: true,
                    tabBarIcon: ({ color }) => (
                        <TabBarIcon name="add-circle-sharp" color={color} size={30} />
                    ),
                    headerShown: false
                }}
            />

            {/* Chats */}
            <Tab.Screen
                name="Chats"
                component={isAuthenticated ? ChatsScreen : LoginPage}
                options={{
                    tabBarIcon: ({ color }) => (
                        <TabBarIcon name="chatbubble-ellipses" color={color} size={20} />
                    ),
                }}
            />

            {/* Menu */}
            <Tab.Screen
                name="Menu"
                component={isAuthenticated ? MenuScreen : LoginPage}
                options={{
                    tabBarIcon: ({ color }) => (
                        <TabBarIcon name="person-sharp" color={color} size={20} />
                    ),
                }}
            />


        </Tab.Navigator>
    );
}
