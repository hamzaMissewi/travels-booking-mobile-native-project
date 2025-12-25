import React from "react";
import { StyleSheet, Platform, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";

import RootStackNavigator from "@/navigation/RootStackNavigator";
import { ErrorBoundary } from "components/ErrorBoundary";
import { AuthProvider } from "@/hooks/useAuth";

// Web-compatible wrapper components
const GestureHandlerWrapper =
  Platform.OS === "web"
    ? ({ children, style }: { children: React.ReactNode; style?: any }) => (
        <View style={style}>{children}</View>
      )
    : GestureHandlerRootView;

const KeyboardProviderWrapper =
  Platform.OS === "web"
    ? ({ children }: { children: React.ReactNode }) => <>{children}</>
    : KeyboardProvider;

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <SafeAreaProvider>
            <GestureHandlerWrapper style={styles.root}>
              <KeyboardProviderWrapper>
                <NavigationContainer>
                  <RootStackNavigator />
                </NavigationContainer>
                <StatusBar style="auto" />
              </KeyboardProviderWrapper>
            </GestureHandlerWrapper>
          </SafeAreaProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
