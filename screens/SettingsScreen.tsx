import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Pressable, Switch } from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "components/ThemedText";
import { ThemedView } from "components/ThemedView";
import { Card } from "components/Card";
import { Spacing, BorderRadius } from "constants/theme";
import { useTheme } from "@/hooks/useTheme";

export default function SettingsScreen() {
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();

  const [notifications, setNotifications] = useState(true);
  const [prayerReminders, setPrayerReminders] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState("en");
  const [selectedCurrency, setSelectedCurrency] = useState("EUR");

  const languages = [
    { code: "en", label: "English" },
    { code: "fr", label: "Français" },
    { code: "ar", label: "العربية" },
  ];

  const currencies = [
    { code: "EUR", label: "Euro (EUR)" },
    { code: "USD", label: "US Dollar (USD)" },
    { code: "TND", label: "Tunisian Dinar (TND)" },
    { code: "MAD", label: "Moroccan Dirham (MAD)" },
  ];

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
        <ThemedText
          type="small"
          style={[styles.sectionTitle, { color: theme.textSecondary }]}
        >
          LANGUAGE & REGION
        </ThemedText>
        <Card elevation={1} style={styles.card}>
          {languages.map((lang, index) => (
            <Pressable
              key={lang.code}
              onPress={() => setSelectedLanguage(lang.code)}
              style={[
                styles.optionRow,
                index !== languages.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: theme.border,
                },
              ]}
            >
              <ThemedText type="body">{lang.label}</ThemedText>
              {selectedLanguage === lang.code ? (
                <Feather name="check" size={20} color={theme.primary} />
              ) : null}
            </Pressable>
          ))}
        </Card>

        <ThemedText
          type="small"
          style={[styles.sectionTitle, { color: theme.textSecondary }]}
        >
          CURRENCY
        </ThemedText>
        <Card elevation={1} style={styles.card}>
          {currencies.map((curr, index) => (
            <Pressable
              key={curr.code}
              onPress={() => setSelectedCurrency(curr.code)}
              style={[
                styles.optionRow,
                index !== currencies.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: theme.border,
                },
              ]}
            >
              <ThemedText type="body">{curr.label}</ThemedText>
              {selectedCurrency === curr.code ? (
                <Feather name="check" size={20} color={theme.primary} />
              ) : null}
            </Pressable>
          ))}
        </Card>

        <ThemedText
          type="small"
          style={[styles.sectionTitle, { color: theme.textSecondary }]}
        >
          NOTIFICATIONS
        </ThemedText>
        <Card elevation={1} style={styles.card}>
          <View
            style={[
              styles.switchRow,
              { borderBottomWidth: 1, borderBottomColor: theme.border },
            ]}
          >
            <View style={styles.switchInfo}>
              <ThemedText type="body">Push Notifications</ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Booking updates & reminders
              </ThemedText>
            </View>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: theme.border, true: theme.primary }}
            />
          </View>
          <View style={styles.switchRow}>
            <View style={styles.switchInfo}>
              <ThemedText type="body">Prayer Time Reminders</ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Daily prayer time alerts
              </ThemedText>
            </View>
            <Switch
              value={prayerReminders}
              onValueChange={setPrayerReminders}
              trackColor={{ false: theme.border, true: theme.primary }}
            />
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
  scrollContent: {
    paddingHorizontal: Spacing.lg,
  },
  sectionTitle: {
    marginBottom: Spacing.sm,
    marginTop: Spacing.lg,
    fontWeight: "600",
  },
  card: {
    padding: 0,
    overflow: "hidden",
  },
  optionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  switchInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
});
