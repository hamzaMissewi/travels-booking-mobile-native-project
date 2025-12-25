import React, { useState } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  FlatList,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "components/ThemedText";
import { ThemedView } from "components/ThemedView";
import { Card } from "components/Card";
import { Spacing, BorderRadius, Shadows } from "constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { ExploreStackParamList } from "@/navigation/ExploreStackNavigator";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";

const { width } = Dimensions.get("window");

type PackageType = "Umrah" | "Hajj" | "Tour";

const PACKAGE_TYPES: { label: string; value: PackageType | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Umrah", value: "Umrah" },
  { label: "Hajj", value: "Hajj" },
  { label: "Tour", value: "Tour" },
];

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<ExploreStackParamList>>();
  const [selectedType, setSelectedType] = useState<PackageType | "all">("all");

  const { data: packages, isLoading } = useQuery({
    queryKey: ["/api/packages"],
  });

  const filteredPackages =
    packages?.filter((pkg: any) =>
      selectedType === "all" ? true : pkg.packageType === selectedType
    ) || [];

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

  const renderPackageCard = ({ item }: { item: any }) => (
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
      <View style={styles.packageImageContainer}>
        <Image
          source={{
            uri:
              item.images?.[0] ||
              "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800",
          }}
          style={styles.packageImage}
          contentFit="cover"
        />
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
      </View>
      <View style={styles.packageInfo}>
        <ThemedText type="h4" numberOfLines={1}>
          {item.title}
        </ThemedText>
        <View style={styles.packageMeta}>
          <Feather name="map-pin" size={14} color={theme.textSecondary} />
          <ThemedText
            type="small"
            style={{ color: theme.textSecondary, marginLeft: 4 }}
          >
            {item.departureCity} to {item.destination}
          </ThemedText>
        </View>
        <View style={styles.packageMeta}>
          <Feather name="calendar" size={14} color={theme.textSecondary} />
          <ThemedText
            type="small"
            style={{ color: theme.textSecondary, marginLeft: 4 }}
          >
            {item.duration} days
          </ThemedText>
          <View style={styles.ratingContainer}>
            <Feather name="star" size={14} color={theme.secondary} />
            <ThemedText
              type="small"
              style={{ color: theme.text, marginLeft: 4 }}
            >
              {item.rating} ({item.reviewCount})
            </ThemedText>
          </View>
        </View>
        <View style={styles.priceRow}>
          <ThemedText type="h3" style={{ color: theme.primary }}>
            {item.currency === "EUR" ? "\u20AC" : item.currency}
            {parseFloat(item.basePrice).toLocaleString()}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            /person
          </ThemedText>
        </View>
      </View>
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
          <View
            style={[styles.logoContainer, { backgroundColor: theme.primary }]}
          >
            <Feather name="navigation" size={24} color="#FFFFFF" />
          </View>
          <View style={styles.headerText}>
            <ThemedText type="h2">Hajj & Umrah</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Find your perfect spiritual journey
            </ThemedText>
          </View>
        </View>

        <Card elevation={1} style={styles.searchCard}>
          <ThemedText type="h4" style={styles.searchTitle}>
            Search Packages
          </ThemedText>
          <Pressable
            onPress={() => navigation.navigate("SearchResults", {})}
            style={[
              styles.searchButton,
              { backgroundColor: theme.backgroundSecondary },
            ]}
          >
            <Feather name="search" size={20} color={theme.textSecondary} />
            <ThemedText
              type="body"
              style={{ color: theme.textSecondary, marginLeft: Spacing.sm }}
            >
              Where do you want to go?
            </ThemedText>
          </Pressable>
        </Card>

        <View style={styles.typeFilters}>
          {PACKAGE_TYPES.map((type) => (
            <Pressable
              key={type.value}
              onPress={() => setSelectedType(type.value)}
              style={[
                styles.typeChip,
                {
                  backgroundColor:
                    selectedType === type.value
                      ? theme.primary
                      : theme.backgroundDefault,
                  borderColor:
                    selectedType === type.value ? theme.primary : theme.border,
                },
              ]}
            >
              <ThemedText
                type="small"
                style={{
                  color: selectedType === type.value ? "#FFFFFF" : theme.text,
                  fontWeight: "600",
                }}
              >
                {type.label}
              </ThemedText>
            </Pressable>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <ThemedText type="h3">Featured Packages</ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {filteredPackages.length} packages available
          </ThemedText>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.primary} />
          </View>
        ) : (
          <View style={styles.packagesList}>
            {filteredPackages.map((pkg: any) => (
              <View key={pkg.id}>{renderPackageCard({ item: pkg })}</View>
            ))}
          </View>
        )}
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
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  logoContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  searchCard: {
    marginBottom: Spacing.xl,
  },
  searchTitle: {
    marginBottom: Spacing.md,
  },
  searchButton: {
    flexDirection: "row",
    alignItems: "center",
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
  },
  typeFilters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  typeChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  loadingContainer: {
    paddingVertical: Spacing["4xl"],
    alignItems: "center",
  },
  packagesList: {
    gap: Spacing.lg,
  },
  packageCard: {
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  packageImageContainer: {
    position: "relative",
  },
  packageImage: {
    width: "100%",
    height: 180,
  },
  typeBadge: {
    position: "absolute",
    top: Spacing.sm,
    right: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  typeBadgeText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  packageInfo: {
    padding: Spacing.lg,
    gap: Spacing.xs,
  },
  packageMeta: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: "auto",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: Spacing.xs,
  },
});
