import React from "react";
import { View, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRoute, RouteProp } from "@react-navigation/native";
import { useQuery } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "components/ThemedText";
import { ThemedView } from "components/ThemedView";
import { Card } from "components/Card";
import { Spacing, BorderRadius } from "constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { BookingsStackParamList } from "@/navigation/BookingsStackNavigator";

export default function BookingDetailsScreen() {
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const route = useRoute<RouteProp<BookingsStackParamList, "BookingDetails">>();

  const { data: booking, isLoading } = useQuery({
    queryKey: [`/api/bookings/${route.params.bookingId}`],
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

  if (isLoading) {
    return (
      <ThemedView style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </ThemedView>
    );
  }

  if (!booking) {
    return (
      <ThemedView style={[styles.container, styles.centered]}>
        <ThemedText type="body">Booking not found</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: insets.bottom + Spacing.xl,
          },
        ]}
      >
        <Card elevation={1} style={styles.mainCard}>
          <View style={styles.header}>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(booking.status) + "20" },
              ]}
            >
              <ThemedText
                type="small"
                style={{
                  color: getStatusColor(booking.status),
                  fontWeight: "600",
                }}
              >
                {booking.status?.toUpperCase()}
              </ThemedText>
            </View>
          </View>

          <ThemedText type="h3" style={{ marginBottom: Spacing.md }}>
            Booking Reference
          </ThemedText>
          <View
            style={[
              styles.referenceBox,
              { backgroundColor: theme.backgroundSecondary },
            ]}
          >
            <ThemedText type="h2" style={{ letterSpacing: 2 }}>
              {booking.bookingReference}
            </ThemedText>
          </View>
        </Card>

        <Card elevation={1} style={styles.card}>
          <ThemedText type="h4" style={{ marginBottom: Spacing.md }}>
            Trip Details
          </ThemedText>

          <View style={styles.detailRow}>
            <Feather name="calendar" size={18} color={theme.primary} />
            <View style={styles.detailInfo}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Departure Date
              </ThemedText>
              <ThemedText type="body">{booking.departureDate}</ThemedText>
            </View>
          </View>

          <View style={styles.detailRow}>
            <Feather name="users" size={18} color={theme.primary} />
            <View style={styles.detailInfo}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Travelers
              </ThemedText>
              <ThemedText type="body">
                {booking.travelersCount} person(s)
              </ThemedText>
            </View>
          </View>
        </Card>

        <Card elevation={1} style={styles.card}>
          <ThemedText type="h4" style={{ marginBottom: Spacing.md }}>
            Payment Summary
          </ThemedText>

          <View style={styles.priceRow}>
            <ThemedText type="body">Subtotal</ThemedText>
            <ThemedText type="body">
              {booking.currency === "EUR" ? "\u20AC" : booking.currency}
              {parseFloat(booking.totalPrice).toLocaleString()}
            </ThemedText>
          </View>

          {booking.discountAmount && parseFloat(booking.discountAmount) > 0 ? (
            <View style={styles.priceRow}>
              <ThemedText type="body" style={{ color: theme.success }}>
                Discount
              </ThemedText>
              <ThemedText type="body" style={{ color: theme.success }}>
                -{booking.currency === "EUR" ? "\u20AC" : booking.currency}
                {parseFloat(booking.discountAmount).toLocaleString()}
              </ThemedText>
            </View>
          ) : null}

          <View style={[styles.priceRow, styles.totalRow]}>
            <ThemedText type="h4">Total</ThemedText>
            <ThemedText type="h3" style={{ color: theme.primary }}>
              {booking.currency === "EUR" ? "\u20AC" : booking.currency}
              {parseFloat(booking.totalPrice).toLocaleString()}
            </ThemedText>
          </View>

          <View
            style={[
              styles.paymentStatus,
              { backgroundColor: theme.backgroundSecondary },
            ]}
          >
            <Feather
              name={
                booking.paymentStatus === "completed" ? "check-circle" : "clock"
              }
              size={18}
              color={
                booking.paymentStatus === "completed"
                  ? theme.success
                  : theme.warning
              }
            />
            <ThemedText type="small" style={{ marginLeft: Spacing.sm }}>
              Payment:{" "}
              {booking.paymentStatus?.charAt(0).toUpperCase() +
                booking.paymentStatus?.slice(1)}
            </ThemedText>
          </View>
        </Card>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
  },
  mainCard: {
    marginBottom: Spacing.lg,
  },
  card: {
    marginBottom: Spacing.lg,
  },
  header: {
    marginBottom: Spacing.md,
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  referenceBox: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
  },
  detailInfo: {
    marginLeft: Spacing.md,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: Spacing.sm,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.1)",
    marginTop: Spacing.sm,
    paddingTop: Spacing.md,
  },
  paymentStatus: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.md,
  },
});
