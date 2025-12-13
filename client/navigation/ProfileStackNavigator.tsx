import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import ProfileScreen from "@/screens/ProfileScreen";
import PersonalInfoScreen from "@/screens/PersonalInfoScreen";
import DocumentsScreen from "@/screens/DocumentsScreen";
import SettingsScreen from "@/screens/SettingsScreen";
import PrayerTimesScreen from "@/screens/PrayerTimesScreen";
import FAQScreen from "@/screens/FAQScreen";

export type ProfileStackParamList = {
  Profile: undefined;
  PersonalInfo: undefined;
  Documents: undefined;
  Settings: undefined;
  PrayerTimes: undefined;
  FAQ: undefined;
};

const Stack = createNativeStackNavigator<ProfileStackParamList>();

export default function ProfileStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PersonalInfo"
        component={PersonalInfoScreen}
        options={{ headerTitle: "Personal Info" }}
      />
      <Stack.Screen
        name="Documents"
        component={DocumentsScreen}
        options={{ headerTitle: "My Documents" }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ headerTitle: "Settings" }}
      />
      <Stack.Screen
        name="PrayerTimes"
        component={PrayerTimesScreen}
        options={{ headerTitle: "Prayer Times" }}
      />
      <Stack.Screen
        name="FAQ"
        component={FAQScreen}
        options={{ headerTitle: "Help & FAQ" }}
      />
    </Stack.Navigator>
  );
}
