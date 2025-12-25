import React from "react";
import { View, StyleSheet, FlatList, Pressable } from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "components/ThemedText";
import { ThemedView } from "components/ThemedView";
import { Card } from "components/Card";
import { Spacing, BorderRadius } from "constants/theme";
import { useTheme } from "@/hooks/useTheme";

const documents = [
  {
    id: "1",
    type: "Passport",
    number: "****1234",
    expiry: "2028-05-15",
    status: "valid",
  },
  {
    id: "2",
    type: "Visa",
    number: "****5678",
    expiry: "2025-06-20",
    status: "valid",
  },
];

export default function DocumentsScreen() {
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "valid":
        return theme.success;
      case "expired":
        return theme.error;
      case "pending":
        return theme.warning;
      default:
        return theme.textSecondary;
    }
  };

  const renderDocument = ({ item }: { item: (typeof documents)[0] }) => (
    <Card elevation={1} style={styles.docCard}>
      <View style={styles.docHeader}>
        <View
          style={[styles.docIcon, { backgroundColor: theme.primary + "20" }]}
        >
          <Feather name="file-text" size={24} color={theme.primary} />
        </View>
        <View style={styles.docInfo}>
          <ThemedText type="h4">{item.type}</ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {item.number}
          </ThemedText>
        </View>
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
            {item.status.toUpperCase()}
          </ThemedText>
        </View>
      </View>
      <View style={styles.docFooter}>
        <Feather name="calendar" size={14} color={theme.textSecondary} />
        <ThemedText
          type="small"
          style={{ color: theme.textSecondary, marginLeft: Spacing.xs }}
        >
          Expires: {item.expiry}
        </ThemedText>
      </View>
    </Card>
  );

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={documents}
        keyExtractor={(item) => item.id}
        renderItem={renderDocument}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: insets.bottom + Spacing.xl,
          },
        ]}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Feather name="file-text" size={48} color={theme.textSecondary} />
            <ThemedText type="h4" style={{ marginTop: Spacing.lg }}>
              No Documents
            </ThemedText>
            <ThemedText
              type="body"
              style={{
                color: theme.textSecondary,
                textAlign: "center",
                marginTop: Spacing.sm,
              }}
            >
              Your passport and visa information will appear here after booking
            </ThemedText>
          </View>
        }
        ListFooterComponent={
          <View style={styles.infoBox}>
            <Feather name="info" size={16} color={theme.primary} />
            <ThemedText
              type="small"
              style={{
                color: theme.textSecondary,
                marginLeft: Spacing.sm,
                flex: 1,
              }}
            >
              Document details are securely stored and only used for booking
              purposes
            </ThemedText>
          </View>
        }
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    flexGrow: 1,
  },
  docCard: {
    marginBottom: 0,
  },
  docHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  docIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  docInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  docFooter: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.05)",
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing["5xl"],
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: Spacing.lg,
    marginTop: Spacing.lg,
  },
});
