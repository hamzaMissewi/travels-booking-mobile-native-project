import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import MessagesScreen from "@/screens/MessagesScreen";
import ChatScreen from "@/screens/ChatScreen";

export type MessagesStackParamList = {
  Messages: undefined;
  Chat: undefined;
};

const Stack = createNativeStackNavigator<MessagesStackParamList>();

export default function MessagesStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Messages"
        component={MessagesScreen}
        options={{ headerTitle: "Support" }}
      />
      <Stack.Screen
        name="Chat"
        component={ChatScreen}
        options={{ headerTitle: "Chat with Support" }}
      />
    </Stack.Navigator>
  );
}
