import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";
import capitalizeWords from "~/utils/capitalizeWords";
import { getTabBarHeight } from "~/utils/safeAreaUtils";
import { palette, typography } from "~/theme";
import { Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  EventStackScreens,
  HomeStackScreens,
  MoreStackScreens,
  PaymentStackScreens,
  ResourceStackScreens,
} from "./tabstacks";

const Tab = createBottomTabNavigator();

const TabNavigations = () => {
  const insets = useSafeAreaInsets();
  
  const TABSCREENS = [
    // One icon family: outline when idle, filled when active (same set as the website).
    { name: "home", icon: "home", screen: HomeStackScreens },
    { name: "events", icon: "calendar", screen: EventStackScreens },
    { name: "resources", icon: "book", screen: ResourceStackScreens },
    { name: "payment", icon: "wallet", screen: PaymentStackScreens },
    { name: "more", icon: "grid", screen: MoreStackScreens },
  ];

  const totalTabBarHeight = getTabBarHeight(insets);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false, 
        unmountOnBlur: true,
        tabBarStyle: {
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: palette.white,
          borderTopWidth: 1,
          borderTopColor: palette.greyLight,
          elevation: 8,
          shadowColor: "#000",
          shadowOpacity: 0.04,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: -2 },
          height: totalTabBarHeight,
          paddingBottom: insets.bottom,
          paddingTop: Platform.OS === "android" ? 8 : 4,
        },
        tabBarHideOnKeyboard: true,
      }}
    >
      {TABSCREENS.map((tab) => (
        <Tab.Screen
          key={tab.name}
          name={tab.name}
          component={tab.screen}
          options={{
            title: capitalizeWords(tab.name),
            tabBarIcon: ({ focused, color }) => (
              <View
                style={{
                  width: 56,
                  height: 32,
                  borderRadius: 16,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: focused ? `${palette.primary}1A` : "transparent",
                }}
              >
                <Ionicons size={22} color={color} name={(focused ? tab.icon : `${tab.icon}-outline`) as any} />
              </View>
            ),
            tabBarInactiveTintColor: palette.greyDark,
            tabBarActiveTintColor: palette.primary,
            tabBarAccessibilityLabel: `${capitalizeWords(tab.name)} tab`,
            tabBarTestID: `tab-${tab.name}`,
            tabBarLabelStyle: [
              typography.textXs,
              typography.fontSemiBold,
              { marginTop: 2 },
              Platform.OS === "android" && { paddingBottom: 8 },
            ],
          }}
        />
      ))}
    </Tab.Navigator>
  );
};

export default TabNavigations;
