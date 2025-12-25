import React, { useState } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "components/ThemedText";
import { ThemedView } from "components/ThemedView";
import { Button } from "components/Button";
import { Card } from "components/Card";
import { Spacing, BorderRadius, Shadows } from "constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { ExploreStackParamList } from "@/navigation/ExploreStackNavigator";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width } = Dimensions.get("window");

type TabType = "overview" | "itinerary" | "reviews";

export default function PackageDetailsScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<ExploreStackParamList, "PackageDetails">>();
  const [activeTab, setActiveTab] = useState<TabType>("overview");

  const { data: pkg, isLoading } = useQuery({
    queryKey: ["/api/packages", route.params.packageId],
    queryFn: async () => {
      const res = await fetch(
        `${process.env.EXPO_PUBLIC_DOMAIN ? `https://${process.env.EXPO_PUBLIC_DOMAIN}` : "http://localhost:5000"}/api/packages/${route.params.packageId}`
      );
      return res.json();
    },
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

  if (isLoading) {
    return (
      <ThemedView style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </ThemedView>
    );
  }

  if (!pkg) {
    return (
      <ThemedView style={[styles.container, styles.loadingContainer]}>
        <ThemedText type="body">Package not found</ThemedText>
      </ThemedView>
    );
  }

  const included = pkg.included || [];
  const excluded = pkg.excluded || [];
  const itinerary = pkg.itinerary || [];

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.imageContainer}>
          <Image
            source={{
              uri:
                pkg.images?.[0] ||
                "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800",
            }}
            style={styles.heroImage}
            contentFit="cover"
          />
          <View
            style={[
              styles.typeBadge,
              { backgroundColor: getTypeBadgeColor(pkg.packageType) },
            ]}
          >
            <ThemedText type="small" style={styles.typeBadgeText}>
              {pkg.packageType}
            </ThemedText>
          </View>
        </View>

        <View style={styles.content}>
          <ThemedText type="h2">{pkg.title}</ThemedText>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Feather name="map-pin" size={16} color={theme.textSecondary} />
              <ThemedText
                type="small"
                style={{ color: theme.textSecondary, marginLeft: 4 }}
              >
                {pkg.departureCity} to {pkg.destination}
              </ThemedText>
            </View>
            <View style={styles.metaItem}>
              <Feather name="calendar" size={16} color={theme.textSecondary} />
              <ThemedText
                type="small"
                style={{ color: theme.textSecondary, marginLeft: 4 }}
              >
                {pkg.duration} days
              </ThemedText>
            </View>
            <View style={styles.metaItem}>
              <Feather name="star" size={16} color={theme.secondary} />
              <ThemedText type="small" style={{ marginLeft: 4 }}>
                {pkg.rating} ({pkg.reviewCount} reviews)
              </ThemedText>
            </View>
          </View>

          <View style={styles.priceSection}>
            <ThemedText type="h2" style={{ color: theme.primary }}>
              {pkg.currency === "EUR" ? "\u20AC" : pkg.currency}
              {parseFloat(pkg.basePrice).toLocaleString()}
            </ThemedText>
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              {" "}
              /person
            </ThemedText>
          </View>

          <View style={styles.tabs}>
            {(["overview", "itinerary", "reviews"] as TabType[]).map((tab) => (
              <Pressable
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={[
                  styles.tab,
                  activeTab === tab && {
                    borderBottomColor: theme.primary,
                    borderBottomWidth: 2,
                  },
                ]}
              >
                <ThemedText
                  type="body"
                  style={{
                    color:
                      activeTab === tab ? theme.primary : theme.textSecondary,
                    fontWeight: activeTab === tab ? "600" : "400",
                  }}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </ThemedText>
              </Pressable>
            ))}
          </View>

          {activeTab === "overview" && (
            <View style={styles.tabContent}>
              <ThemedText type="body" style={{ marginBottom: Spacing.xl }}>
                {pkg.description}
              </ThemedText>

              <Card elevation={1} style={styles.detailCard}>
                <View style={styles.cardRow}>
                  <Feather name="home" size={20} color={theme.primary} />
                  <View style={styles.cardInfo}>
                    <ThemedText
                      type="small"
                      style={{ color: theme.textSecondary }}
                    >
                      Hotel
                    </ThemedText>
                    <ThemedText type="body">
                      {pkg.hotelName || "Premium Hotel"}
                    </ThemedText>
                    <View style={styles.starRow}>
                      {Array.from({ length: pkg.hotelRating || 5 }).map(
                        (_, i) => (
                          <Feather
                            key={i}
                            name="star"
                            size={14}
                            color={theme.secondary}
                          />
                        )
                      )}
                    </View>
                  </View>
                </View>
              </Card>

              <Card elevation={1} style={styles.detailCard}>
                <View style={styles.cardRow}>
                  <Feather name="navigation" size={20} color={theme.primary} />
                  <View style={styles.cardInfo}>
                    <ThemedText
                      type="small"
                      style={{ color: theme.textSecondary }}
                    >
                      Airline
                    </ThemedText>
                    <ThemedText type="body">
                      {pkg.airlineName || "Multiple Airlines"}
                    </ThemedText>
                  </View>
                </View>
              </Card>

              <ThemedText type="h4" style={styles.sectionTitle}>
                Included
              </ThemedText>
              {included.map((item: string, index: number) => (
                <View key={index} style={styles.listItem}>
                  <Feather
                    name="check-circle"
                    size={18}
                    color={theme.success}
                  />
                  <ThemedText
                    type="body"
                    style={{ marginLeft: Spacing.sm, flex: 1 }}
                  >
                    {item}
                  </ThemedText>
                </View>
              ))}

              <ThemedText type="h4" style={styles.sectionTitle}>
                Not Included
              </ThemedText>
              {excluded.map((item: string, index: number) => (
                <View key={index} style={styles.listItem}>
                  <Feather name="x-circle" size={18} color={theme.error} />
                  <ThemedText
                    type="body"
                    style={{ marginLeft: Spacing.sm, flex: 1 }}
                  >
                    {item}
                  </ThemedText>
                </View>
              ))}
            </View>
          )}

          {activeTab === "itinerary" && (
            <View style={styles.tabContent}>
              {itinerary.length > 0 ? (
                itinerary.map((day: any, index: number) => (
                  <Card key={index} elevation={1} style={styles.itineraryCard}>
                    <View
                      style={[
                        styles.dayBadge,
                        { backgroundColor: theme.primary },
                      ]}
                    >
                      <ThemedText
                        type="caption"
                        style={{ color: "#FFFFFF", fontWeight: "600" }}
                      >
                        Day {day.day}
                      </ThemedText>
                    </View>
                    <ThemedText type="h4" style={{ marginBottom: Spacing.xs }}>
                      {day.title}
                    </ThemedText>
                    <ThemedText
                      type="body"
                      style={{ color: theme.textSecondary }}
                    >
                      {day.description}
                    </ThemedText>
                  </Card>
                ))
              ) : (
                <ThemedText type="body" style={{ color: theme.textSecondary }}>
                  Detailed itinerary will be provided upon booking.
                </ThemedText>
              )}
            </View>
          )}

          {activeTab === "reviews" && (
            <View style={styles.tabContent}>
              <View style={styles.reviewsSummary}>
                <ThemedText type="h1">{pkg.rating}</ThemedText>
                <View style={styles.starsRow}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Feather
                      key={i}
                      name="star"
                      size={20}
                      color={
                        i < Math.round(parseFloat(pkg.rating))
                          ? theme.secondary
                          : theme.border
                      }
                    />
                  ))}
                </View>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Based on {pkg.reviewCount} reviews
                </ThemedText>
              </View>

              <Card elevation={1} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <View
                    style={[styles.avatar, { backgroundColor: theme.primary }]}
                  >
                    <ThemedText type="body" style={{ color: "#FFFFFF" }}>
                      A
                    </ThemedText>
                  </View>
                  <View style={{ flex: 1 }}>
                    <ThemedText type="body" style={{ fontWeight: "600" }}>
                      Ahmed M.
                    </ThemedText>
                    <View style={styles.starsRow}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Feather
                          key={i}
                          name="star"
                          size={14}
                          color={theme.secondary}
                        />
                      ))}
                    </View>
                  </View>
                </View>
                <ThemedText type="body" style={{ color: theme.textSecondary }}>
                  An absolutely wonderful experience. The organization was
                  flawless and the spiritual journey was deeply fulfilling.
                </ThemedText>
              </Card>
            </View>
          )}
        </View>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          {
            paddingBottom: insets.bottom + Spacing.md,
            backgroundColor: theme.backgroundRoot,
          },
        ]}
      >
        <View style={styles.priceColumn}>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            From
          </ThemedText>
          <ThemedText type="h3" style={{ color: theme.primary }}>
            {pkg.currency === "EUR" ? "\u20AC" : pkg.currency}
            {parseFloat(pkg.basePrice).toLocaleString()}
          </ThemedText>
        </View>
        <Button
          onPress={() =>
            navigation.navigate("BookingWizard", { packageId: pkg.id })
          }
          style={[styles.bookButton, { backgroundColor: theme.primary }]}
        >
          Book Now
        </Button>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    flexGrow: 1,
  },
  imageContainer: {
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: 280,
  },
  typeBadge: {
    position: "absolute",
    bottom: Spacing.lg,
    left: Spacing.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  typeBadgeText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  content: {
    padding: Spacing.lg,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.lg,
    marginTop: Spacing.md,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  priceSection: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  tabs: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
    marginBottom: Spacing.xl,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: "center",
  },
  tabContent: {
    minHeight: 200,
  },
  detailCard: {
    marginBottom: Spacing.md,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  cardInfo: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  starRow: {
    flexDirection: "row",
    marginTop: Spacing.xs,
  },
  sectionTitle: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  itineraryCard: {
    marginBottom: Spacing.md,
  },
  dayBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.sm,
  },
  reviewsSummary: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  starsRow: {
    flexDirection: "row",
    marginVertical: Spacing.xs,
  },
  reviewCard: {
    marginBottom: Spacing.md,
  },
  reviewHeader: {
    flexDirection: "row",
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.1)",
    ...Shadows.floating,
  },
  priceColumn: {},
  bookButton: {
    paddingHorizontal: Spacing["3xl"],
  },
});
