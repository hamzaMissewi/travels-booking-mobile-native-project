import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "components/ThemedText";
import { ThemedView } from "components/ThemedView";
import { Card } from "components/Card";
import { Spacing, BorderRadius } from "constants/theme";
import { useTheme } from "@/hooks/useTheme";

const FAQ_ITEMS = [
  {
    question: "How do I book an Umrah or Hajj package?",
    answer:
      "Browse our packages in the Explore tab, select your preferred package, and follow the booking wizard to complete your reservation. You can add multiple travelers and select extras like visa processing and insurance.",
  },
  {
    question: "What documents do I need for Umrah?",
    answer:
      "You'll need a valid passport with at least 6 months validity, passport-size photos, and proof of vaccination. For women under 45 traveling without a mahram, additional documentation may be required.",
  },
  {
    question: "Can I cancel or modify my booking?",
    answer:
      "Yes, you can modify or cancel your booking based on our cancellation policy. Full refunds are available up to 30 days before departure. Contact our support team for assistance.",
  },
  {
    question: "What's included in the package price?",
    answer:
      "Each package details its inclusions on the package page. Typically, this includes flights, accommodation, transportation, and some meals. Check the 'Included' section for specifics.",
  },
  {
    question: "How do I contact support?",
    answer:
      "You can reach our support team through the Messages tab in the app. We're available 24/7 to assist with your spiritual journey.",
  },
  {
    question: "Is travel insurance included?",
    answer:
      "Travel insurance is optional and can be added during the booking process. We highly recommend it for peace of mind during your journey.",
  },
];

export default function FAQScreen() {
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const toggleExpand = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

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
        <View style={styles.header}>
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: theme.primary + "20" },
            ]}
          >
            <Feather name="help-circle" size={32} color={theme.primary} />
          </View>
          <ThemedText type="h3" style={{ marginTop: Spacing.md }}>
            How can we help?
          </ThemedText>
          <ThemedText
            type="body"
            style={{ color: theme.textSecondary, textAlign: "center" }}
          >
            Find answers to frequently asked questions
          </ThemedText>
        </View>

        {FAQ_ITEMS.map((item, index) => (
          <Card key={index} elevation={1} style={styles.faqCard}>
            <Pressable
              onPress={() => toggleExpand(index)}
              style={styles.questionRow}
            >
              <ThemedText type="body" style={styles.question}>
                {item.question}
              </ThemedText>
              <Feather
                name={expandedIndex === index ? "chevron-up" : "chevron-down"}
                size={20}
                color={theme.textSecondary}
              />
            </Pressable>
            {expandedIndex === index ? (
              <View
                style={[
                  styles.answerContainer,
                  { borderTopColor: theme.border },
                ]}
              >
                <ThemedText type="body" style={{ color: theme.textSecondary }}>
                  {item.answer}
                </ThemedText>
              </View>
            ) : null}
          </Card>
        ))}

        <View
          style={[
            styles.contactCard,
            { backgroundColor: theme.primary + "10" },
          ]}
        >
          <Feather name="message-circle" size={24} color={theme.primary} />
          <View style={styles.contactInfo}>
            <ThemedText type="body" style={{ fontWeight: "600" }}>
              Still have questions?
            </ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Our support team is here to help
            </ThemedText>
          </View>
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
  header: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  faqCard: {
    marginBottom: Spacing.md,
    padding: 0,
    overflow: "hidden",
  },
  questionRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
  },
  question: {
    flex: 1,
    fontWeight: "500",
    marginRight: Spacing.md,
  },
  answerContainer: {
    padding: Spacing.lg,
    paddingTop: 0,
    borderTopWidth: 1,
  },
  contactCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.lg,
  },
  contactInfo: {
    marginLeft: Spacing.md,
  },
});
