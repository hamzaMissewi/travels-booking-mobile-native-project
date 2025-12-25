import React, { useState, useEffect } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "components/ThemedText";
import { ThemedView } from "components/ThemedView";
import { Card } from "components/Card";
import { Spacing, BorderRadius } from "constants/theme";
import { useTheme } from "@/hooks/useTheme";

const PRAYER_TIMES = [
  { name: "Fajr", time: "05:30", icon: "sunrise" },
  { name: "Dhuhr", time: "12:45", icon: "sun" },
  { name: "Asr", time: "15:30", icon: "sun" },
  { name: "Maghrib", time: "18:15", icon: "sunset" },
  { name: "Isha", time: "19:45", icon: "moon" },
];

export default function PrayerTimesScreen() {
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const [currentPrayer, setCurrentPrayer] = useState(1);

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
        <Card
          elevation={2}
          style={[styles.currentCard, { backgroundColor: theme.primary }]}
        >
          <View style={styles.currentHeader}>
            <Feather name="sun" size={32} color="#FFFFFF" />
            <View style={styles.currentInfo}>
              <ThemedText
                type="small"
                style={{ color: "rgba(255,255,255,0.8)" }}
              >
                Current Prayer
              </ThemedText>
              <ThemedText type="h2" style={{ color: "#FFFFFF" }}>
                {PRAYER_TIMES[currentPrayer].name}
              </ThemedText>
            </View>
          </View>
          <View style={styles.countdown}>
            <ThemedText type="small" style={{ color: "rgba(255,255,255,0.8)" }}>
              Next prayer in
            </ThemedText>
            <ThemedText type="h3" style={{ color: "#FFFFFF" }}>
              2h 15m
            </ThemedText>
          </View>
        </Card>

        <ThemedText type="h4" style={styles.sectionTitle}>
          Today's Prayer Times
        </ThemedText>

        {PRAYER_TIMES.map((prayer, index) => (
          <Card
            key={prayer.name}
            elevation={1}
            style={[
              styles.prayerCard,
              index === currentPrayer && {
                borderLeftWidth: 3,
                borderLeftColor: theme.primary,
              },
            ]}
          >
            <View
              style={[
                styles.prayerIcon,
                { backgroundColor: theme.primary + "20" },
              ]}
            >
              <Feather
                name={prayer.icon as any}
                size={20}
                color={theme.primary}
              />
            </View>
            <View style={styles.prayerInfo}>
              <ThemedText
                type="body"
                style={{ fontWeight: index === currentPrayer ? "600" : "400" }}
              >
                {prayer.name}
              </ThemedText>
              {index === currentPrayer ? (
                <ThemedText type="caption" style={{ color: theme.primary }}>
                  Current
                </ThemedText>
              ) : null}
            </View>
            <ThemedText type="h4">{prayer.time}</ThemedText>
          </Card>
        ))}

        <View style={styles.locationInfo}>
          <Feather name="map-pin" size={16} color={theme.textSecondary} />
          <ThemedText
            type="small"
            style={{ color: theme.textSecondary, marginLeft: Spacing.sm }}
          >
            Prayer times for Mecca, Saudi Arabia
          </ThemedText>
        </View>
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
  currentCard: {
    marginBottom: Spacing.xl,
  },
  currentHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  currentInfo: {
    marginLeft: Spacing.md,
  },
  countdown: {
    alignItems: "center",
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.2)",
  },
  sectionTitle: {
    marginBottom: Spacing.lg,
  },
  prayerCard: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  prayerIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  prayerInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  locationInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.xl,
  },
});
