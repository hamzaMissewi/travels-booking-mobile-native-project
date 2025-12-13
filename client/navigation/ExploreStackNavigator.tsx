import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import ExploreScreen from "@/screens/ExploreScreen";
import PackageDetailsScreen from "@/screens/PackageDetailsScreen";
import SearchResultsScreen from "@/screens/SearchResultsScreen";

export type ExploreStackParamList = {
  Explore: undefined;
  PackageDetails: { packageId: string };
  SearchResults: { filters?: any };
};

const Stack = createNativeStackNavigator<ExploreStackParamList>();

export default function ExploreStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Explore"
        component={ExploreScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PackageDetails"
        component={PackageDetailsScreen}
        options={{ headerTitle: "Package Details" }}
      />
      <Stack.Screen
        name="SearchResults"
        component={SearchResultsScreen}
        options={{ headerTitle: "Search Results" }}
      />
    </Stack.Navigator>
  );
}
