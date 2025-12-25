import React, { useState } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "components/ThemedText";
import { ThemedView } from "components/ThemedView";
import { Card } from "components/Card";
import { Spacing, BorderRadius } from "constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { ExploreStackParamList } from "@/navigation/ExploreStackNavigator";

export default function SearchResultsScreen() {
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<ExploreStackParamList>>();

  const { data: packages, isLoading } = useQuery({
    queryKey: ["/api/packages"],
  });

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case "Umrah":
        return theme.primary;
      case "Hajj":
        return theme.accent;
      case "Tour":
        return theme.secondary;
      default:
        return theme.primary;
    }
  };

  const renderPackage = ({ item }: { item: any }) => (
    <Pressable
      onPress={() =>
        navigation.navigate("PackageDetails", { packageId: item.id })
      }
      style={({ pressed }) => [
        styles.packageCard,
        {
          backgroundColor: theme.backgroundDefault,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <Image
        source={{
          uri:
            item.images?.[0] ||
            "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800",
        }}
        style={styles.packageImage}
        contentFit="cover"
      />
      <View style={styles.packageInfo}>
        <View
          style={[
            styles.typeBadge,
            { backgroundColor: getTypeBadgeColor(item.packageType) },
          ]}
        >
          <ThemedText type="caption" style={styles.typeBadgeText}>
            {item.packageType}
          </ThemedText>
        </View>
        <ThemedText type="h4" numberOfLines={2}>
          {item.title}
        </ThemedText>
        <View style={styles.metaRow}>
          <Feather name="map-pin" size={14} color={theme.textSecondary} />
          <ThemedText
            type="small"
            style={{ color: theme.textSecondary, marginLeft: 4 }}
          >
            {item.departureCity}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {" "}
            to{" "}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {item.destination}
          </ThemedText>
        </View>
        <View style={styles.bottomRow}>
          <View style={styles.ratingRow}>
            <Feather name="star" size={14} color={theme.secondary} />
            <ThemedText type="small" style={{ marginLeft: 4 }}>
              {item.rating}
            </ThemedText>
          </View>
          <ThemedText type="h4" style={{ color: theme.primary }}>
            {item.currency === "EUR" ? "\u20AC" : item.currency}
            {parseFloat(item.basePrice).toLocaleString()}
          </ThemedText>
        </View>
      </View>
    </Pressable>
  );

  if (isLoading) {
    return (
      <ThemedView style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={packages || []}
        keyExtractor={(item) => item.id}
        renderItem={renderPackage}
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
            <Feather name="search" size={48} color={theme.textSecondary} />
            <ThemedText
              type="body"
              style={{ color: theme.textSecondary, marginTop: Spacing.lg }}
            >
              No packages found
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
  centered: {
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
  },
  packageCard: {
    flexDirection: "row",
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  packageImage: {
    width: 120,
    height: 140,
  },
  packageInfo: {
    flex: 1,
    padding: Spacing.md,
    justifyContent: "space-between",
  },
  typeBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.xs,
  },
  typeBadgeText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: Spacing["5xl"],
  },
});
