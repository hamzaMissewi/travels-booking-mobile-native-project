import React from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useNavigation,
  useRoute,
  RouteProp,
  CommonActions,
} from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "components/ThemedText";
import { ThemedView } from "components/ThemedView";
import { Button } from "components/Button";
import { Card } from "components/Card";
import { Spacing, BorderRadius } from "constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

export default function ConfirmationScreen() {
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, "Confirmation">>();

  const { data: booking, isLoading } = useQuery({
    queryKey: [`/api/bookings/${route.params.bookingId}`],
  });

  const handleDone = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: "Main" }],
      })
    );
  };

  if (isLoading || !booking) {
    return (
      <ThemedView style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={theme.primary} />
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
        <View style={styles.successHeader}>
          <View
            style={[styles.successIcon, { backgroundColor: theme.success }]}
          >
            <Feather name="check" size={48} color="#FFFFFF" />
          </View>
          <ThemedText type="h2" style={{ marginTop: Spacing.xl }}>
            Booking Confirmed!
          </ThemedText>
          <ThemedText
            type="body"
            style={{
              color: theme.textSecondary,
              textAlign: "center",
              marginTop: Spacing.sm,
            }}
          >
            Your spiritual journey has been booked successfully
          </ThemedText>
        </View>

        <Card elevation={2} style={styles.referenceCard}>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            Booking Reference
          </ThemedText>
          <ThemedText
            type="h1"
            style={[styles.referenceText, { color: theme.primary }]}
          >
            {booking.bookingReference}
          </ThemedText>
          <Pressable style={[styles.copyButton, { borderColor: theme.border }]}>
            <Feather name="copy" size={16} color={theme.primary} />
            <ThemedText
              type="small"
              style={{ color: theme.primary, marginLeft: Spacing.xs }}
            >
              Copy
            </ThemedText>
          </Pressable>
        </Card>

        <Card elevation={1} style={styles.qrCard}>
          <ThemedText type="h4" style={{ marginBottom: Spacing.lg }}>
            E-Voucher
          </ThemedText>
          <View
            style={[
              styles.qrPlaceholder,
              { backgroundColor: theme.backgroundSecondary },
            ]}
          >
            <View style={styles.qrCode}>
              {Array.from({ length: 8 }).map((_, row) => (
                <View key={row} style={styles.qrRow}>
                  {Array.from({ length: 8 }).map((_, col) => (
                    <View
                      key={col}
                      style={[
                        styles.qrCell,
                        {
                          backgroundColor:
                            Math.random() > 0.5 ? theme.text : "transparent",
                        },
                      ]}
                    />
                  ))}
                </View>
              ))}
            </View>
          </View>
          <ThemedText
            type="small"
            style={{
              color: theme.textSecondary,
              textAlign: "center",
              marginTop: Spacing.md,
            }}
          >
            Present this QR code at check-in
          </ThemedText>
        </Card>

        <Card elevation={1} style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Feather name="calendar" size={18} color={theme.primary} />
            <View style={styles.detailInfo}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Departure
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
          <View style={styles.detailRow}>
            <Feather name="credit-card" size={18} color={theme.primary} />
            <View style={styles.detailInfo}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Total Paid
              </ThemedText>
              <ThemedText type="body" style={{ color: theme.success }}>
                {"\u20AC"}
                {parseFloat(booking.totalPrice).toLocaleString()}
              </ThemedText>
            </View>
          </View>
        </Card>

        <Pressable
          style={[styles.downloadButton, { borderColor: theme.primary }]}
        >
          <Feather name="download" size={20} color={theme.primary} />
          <ThemedText
            type="body"
            style={{ color: theme.primary, marginLeft: Spacing.sm }}
          >
            Download Itinerary (PDF)
          </ThemedText>
        </Pressable>

        <Button
          onPress={handleDone}
          style={[styles.doneButton, { backgroundColor: theme.primary }]}
        >
          Done
        </Button>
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
  successHeader: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  successIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  referenceCard: {
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  referenceText: {
    letterSpacing: 3,
    marginVertical: Spacing.sm,
  },
  copyButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  qrCard: {
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  qrPlaceholder: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  qrCode: {
    width: 120,
    height: 120,
  },
  qrRow: {
    flexDirection: "row",
    flex: 1,
  },
  qrCell: {
    flex: 1,
    aspectRatio: 1,
  },
  detailsCard: {
    marginBottom: Spacing.lg,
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
  downloadButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  doneButton: {
    marginBottom: Spacing.lg,
  },
});
