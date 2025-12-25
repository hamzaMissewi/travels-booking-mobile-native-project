import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "components/ThemedText";
import { ThemedView } from "components/ThemedView";
import { Card } from "components/Card";
import { Spacing, BorderRadius } from "constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import { ProfileStackParamList } from "@/navigation/ProfileStackNavigator";

// import { View, Text } from "react-native";
import { ProtectedRoute } from "components/ProtectedRoute";
import { Button } from "components/Button";

type MenuItem = {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  screen?: keyof ProfileStackParamList;
  danger?: boolean;
  onPress?: () => void;
};

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { user, logout } = useAuth();
  const navigation =
    useNavigation<NativeStackNavigationProp<ProfileStackParamList>>();

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: logout },
    ]);
  };

  const menuItems: MenuItem[][] = [
    [
      { icon: "user", label: "Personal Info", screen: "PersonalInfo" },
      { icon: "file-text", label: "My Documents", screen: "Documents" },
    ],
    [
      { icon: "settings", label: "Settings", screen: "Settings" },
      { icon: "sun", label: "Prayer Times", screen: "PrayerTimes" },
      { icon: "help-circle", label: "Help & FAQ", screen: "FAQ" },
    ],
    [
      {
        icon: "log-out",
        label: "Log Out",
        danger: true,
        onPress: handleLogout,
      },
    ],
  ];

  const renderMenuItem = (item: MenuItem, index: number, isLast: boolean) => (
    <Pressable
      key={index}
      onPress={() => {
        if (item.onPress) {
          item.onPress();
        } else if (item.screen) {
          navigation.navigate(item.screen);
        }
      }}
      style={({ pressed }) => [
        styles.menuItem,
        !isLast && { borderBottomWidth: 1, borderBottomColor: theme.border },
        { opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View
        style={[
          styles.menuIcon,
          {
            backgroundColor: item.danger
              ? theme.error + "20"
              : theme.primary + "20",
          },
        ]}
      >
        <Feather
          name={item.icon}
          size={18}
          color={item.danger ? theme.error : theme.primary}
        />
      </View>
      <ThemedText
        type="body"
        style={[styles.menuLabel, item.danger && { color: theme.error }]}
      >
        {item.label}
      </ThemedText>
      {!item.danger ? (
        <Feather name="chevron-right" size={20} color={theme.textSecondary} />
      ) : null}
    </Pressable>
  );

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + Spacing.xl,
            paddingBottom: tabBarHeight + Spacing.xl,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
            <ThemedText type="h1" style={{ color: "#FFFFFF" }}>
              {user?.fullName?.charAt(0).toUpperCase() || "U"}
            </ThemedText>
          </View>
          <ThemedText type="h3" style={{ marginTop: Spacing.md }}>
            {user?.fullName || "User"}
          </ThemedText>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            {user?.email}
          </ThemedText>
        </View>

        {menuItems.map((group, groupIndex) => (
          <Card key={groupIndex} elevation={1} style={styles.menuGroup}>
            {group.map((item, index) =>
              renderMenuItem(item, index, index === group.length - 1)
            )}
          </Card>
        ))}

        <ThemedText
          type="caption"
          style={[styles.version, { color: theme.textSecondary }]}
        >
          Hajj & Umrah v1.0.0
        </ThemedText>

        <ProtectedRoute>
          <View className="flex-1 p-4">
            <Text className="text-2xl font-bold mb-4">Profile</Text>
            <Text>Welcome, {user?.fullName}!</Text>
            <Text>Email: {user?.email}</Text>

            <Button onPress={logout} className="mt-8">
              Sign Out
            </Button>
          </View>
        </ProtectedRoute>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  menuGroup: {
    marginBottom: Spacing.lg,
    padding: 0,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  version: {
    textAlign: "center",
    marginTop: Spacing.lg,
  },
});
