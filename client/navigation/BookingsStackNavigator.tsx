import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import BookingsScreen from "@/screens/BookingsScreen";
import BookingDetailsScreen from "@/screens/BookingDetailsScreen";

export type BookingsStackParamList = {
  Bookings: undefined;
  BookingDetails: { bookingId: string };
};

const Stack = createNativeStackNavigator<BookingsStackParamList>();

export default function BookingsStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Bookings"
        component={BookingsScreen}
        options={{ headerTitle: "My Bookings" }}
      />
      <Stack.Screen
        name="BookingDetails"
        component={BookingDetailsScreen}
        options={{ headerTitle: "Booking Details" }}
      />
    </Stack.Navigator>
  );
}
