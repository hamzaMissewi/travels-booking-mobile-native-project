import React, { useState } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "components/ThemedText";
import { ThemedView } from "components/ThemedView";
import { Spacing, BorderRadius } from "constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import { BookingsStackParamList } from "@/navigation/BookingsStackNavigator";

type BookingStatus = "upcoming" | "past" | "cancelled";

export default function BookingsScreen() {
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { user } = useAuth();
  const navigation =
    useNavigation<NativeStackNavigationProp<BookingsStackParamList>>();
  const [activeTab, setActiveTab] = useState<BookingStatus>("upcoming");

  const { data: bookings, isLoading } = useQuery({
    queryKey: [`/api/users/${user?.id}/bookings`],
    enabled: !!user?.id,
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return theme.success;
      case "pending":
        return theme.warning;
      case "cancelled":
        return theme.error;
      default:
        return theme.textSecondary;
    }
  };

  const renderBooking = ({ item }: { item: any }) => (
    <Pressable
      onPress={() =>
        navigation.navigate("BookingDetails", { bookingId: item.id })
      }
      style={({ pressed }) => [
        styles.bookingCard,
        {
          backgroundColor: theme.backgroundDefault,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <View style={styles.bookingHeader}>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) + "20" },
          ]}
        >
          <ThemedText
            type="caption"
            style={{ color: getStatusColor(item.status), fontWeight: "600" }}
          >
            {item.status?.toUpperCase()}
          </ThemedText>
        </View>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {item.bookingReference}
        </ThemedText>
      </View>

      <ThemedText type="h4" style={{ marginBottom: Spacing.sm }}>
        Package Booking
      </ThemedText>

      <View style={styles.bookingMeta}>
        <View style={styles.metaItem}>
          <Feather name="calendar" size={14} color={theme.textSecondary} />
          <ThemedText
            type="small"
            style={{ color: theme.textSecondary, marginLeft: 4 }}
          >
            {item.departureDate}
          </ThemedText>
        </View>
        <View style={styles.metaItem}>
          <Feather name="users" size={14} color={theme.textSecondary} />
          <ThemedText
            type="small"
            style={{ color: theme.textSecondary, marginLeft: 4 }}
          >
            {item.travelersCount} traveler(s)
          </ThemedText>
        </View>
      </View>

      <View style={styles.priceRow}>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          Total
        </ThemedText>
        <ThemedText type="h4" style={{ color: theme.primary }}>
          {item.currency === "EUR" ? "\u20AC" : item.currency}
          {parseFloat(item.totalPrice).toLocaleString()}
        </ThemedText>
      </View>
    </Pressable>
  );

  const filteredBookings =
    bookings?.filter((b: any) => {
      if (activeTab === "cancelled") return b.status === "cancelled";
      if (activeTab === "past") return b.status === "completed";
      return b.status === "confirmed" || b.status === "pending";
    }) || [];

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.tabs, { marginTop: headerHeight + Spacing.md }]}>
        {(["upcoming", "past", "cancelled"] as BookingStatus[]).map((tab) => (
          <Pressable
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[
              styles.tab,
              activeTab === tab && { backgroundColor: theme.primary },
            ]}
          >
            <ThemedText
              type="small"
              style={{
                color: activeTab === tab ? "#FFFFFF" : theme.text,
                fontWeight: "600",
              }}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </ThemedText>
          </Pressable>
        ))}
      </View>

      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredBookings}
          keyExtractor={(item) => item.id}
          renderItem={renderBooking}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: tabBarHeight + Spacing.xl },
          ]}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Feather name="calendar" size={48} color={theme.textSecondary} />
              <ThemedText type="h4" style={{ marginTop: Spacing.lg }}>
                No bookings yet
              </ThemedText>
              <ThemedText
                type="body"
                style={{
                  color: theme.textSecondary,
                  textAlign: "center",
                  marginTop: Spacing.sm,
                }}
              >
                Your {activeTab} bookings will appear here
              </ThemedText>
            </View>
          }
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  tabs: {
    flexDirection: "row",
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: "center",
    borderRadius: BorderRadius.sm,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    flexGrow: 1,
  },
  bookingCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  bookingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  bookingMeta: {
    flexDirection: "row",
    gap: Spacing.lg,
    marginBottom: Spacing.md,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.1)",
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing["5xl"],
  },
});
