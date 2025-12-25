import React, { useState } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "components/ThemedText";
import { ThemedView } from "components/ThemedView";
import { Button } from "components/Button";
import { Card } from "components/Card";
import { KeyboardAwareScrollViewCompat } from "components/KeyboardAwareScrollViewCompat";
import { Spacing, BorderRadius } from "constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { apiRequest } from "@/lib/query-client";

type Step = 1 | 2 | 3 | 4 | 5 | 6;

interface Traveler {
  fullName: string;
  passportNumber: string;
  dateOfBirth: string;
  nationality: string;
}

export default function BookingWizardScreen() {
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { user } = useAuth();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, "BookingWizard">>();

  const [step, setStep] = useState<Step>(1);
  const [isLoading, setIsLoading] = useState(false);

  const [departureDate, setDepartureDate] = useState("");
  const [travelers, setTravelers] = useState<Traveler[]>([
    {
      fullName: user?.fullName || "",
      passportNumber: "",
      dateOfBirth: "",
      nationality: "",
    },
  ]);
  const [extras, setExtras] = useState({
    visa: false,
    insurance: false,
    privateTransfer: false,
    guidedTours: false,
  });
  const [promoCode, setPromoCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "card" | "wallet" | "bank"
  >("card");

  const { data: pkg } = useQuery({
    queryKey: ["/api/packages", route.params.packageId],
    queryFn: async () => {
      const res = await fetch(
        `${process.env.EXPO_PUBLIC_DOMAIN ? `https://${process.env.EXPO_PUBLIC_DOMAIN}` : "http://localhost:5000"}/api/packages/${route.params.packageId}`
      );
      return res.json();
    },
  });

  const calculateTotal = () => {
    if (!pkg) return 0;
    let total = parseFloat(pkg.basePrice) * travelers.length;
    if (extras.visa) total += 150 * travelers.length;
    if (extras.insurance) total += 75 * travelers.length;
    if (extras.privateTransfer) total += 200;
    if (extras.guidedTours) total += 100 * travelers.length;
    return total;
  };

  const addTraveler = () => {
    setTravelers([
      ...travelers,
      { fullName: "", passportNumber: "", dateOfBirth: "", nationality: "" },
    ]);
  };

  const updateTraveler = (
    index: number,
    field: keyof Traveler,
    value: string
  ) => {
    const updated = [...travelers];
    updated[index][field] = value;
    setTravelers(updated);
  };

  const handleNext = () => {
    if (step < 6) setStep((step + 1) as Step);
  };

  const handleBack = () => {
    if (step > 1) setStep((step - 1) as Step);
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const response = await apiRequest("POST", "/api/bookings", {
        userId: user?.id,
        packageId: route.params.packageId,
        totalPrice: calculateTotal(),
        currency: "EUR",
        travelersCount: travelers.length,
        departureDate: departureDate || pkg?.startDate,
        extras,
        promoCode: promoCode || null,
        paymentMethod,
        status: "confirmed",
        paymentStatus: "completed",
      });
      const booking = await response.json();

      for (const traveler of travelers) {
        await apiRequest(
          "POST",
          `/api/bookings/${booking.id}/travelers`,
          traveler
        );
      }

      navigation.replace("Confirmation", { bookingId: booking.id });
    } catch (error: any) {
      Alert.alert("Error", error.message || "Booking failed");
    } finally {
      setIsLoading(false);
    }
  };

  const renderProgress = () => (
    <View style={styles.progressContainer}>
      {[1, 2, 3, 4, 5, 6].map((s) => (
        <View key={s} style={styles.progressStep}>
          <View
            style={[
              styles.progressDot,
              { backgroundColor: s <= step ? theme.primary : theme.border },
            ]}
          >
            {s < step ? (
              <Feather name="check" size={12} color="#FFFFFF" />
            ) : (
              <ThemedText
                type="caption"
                style={{ color: s === step ? "#FFFFFF" : theme.textSecondary }}
              >
                {s}
              </ThemedText>
            )}
          </View>
          {s < 6 ? (
            <View
              style={[
                styles.progressLine,
                { backgroundColor: s < step ? theme.primary : theme.border },
              ]}
            />
          ) : null}
        </View>
      ))}
    </View>
  );

  const renderStep1 = () => (
    <View>
      <ThemedText type="h3" style={styles.stepTitle}>
        Package & Dates
      </ThemedText>
      <Card elevation={1} style={styles.card}>
        <ThemedText type="h4">{pkg?.title}</ThemedText>
        <ThemedText
          type="small"
          style={{ color: theme.textSecondary, marginTop: Spacing.xs }}
        >
          {pkg?.duration} days - {pkg?.destination}
        </ThemedText>
      </Card>
      <View style={styles.inputGroup}>
        <ThemedText type="small" style={styles.label}>
          Departure Date
        </ThemedText>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.backgroundDefault,
              color: theme.text,
              borderColor: theme.border,
            },
          ]}
          placeholder={pkg?.startDate || "YYYY-MM-DD"}
          placeholderTextColor={theme.textSecondary}
          value={departureDate}
          onChangeText={setDepartureDate}
        />
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View>
      <ThemedText type="h3" style={styles.stepTitle}>
        Travelers
      </ThemedText>
      {travelers.map((traveler, index) => (
        <Card key={index} elevation={1} style={styles.card}>
          <ThemedText
            type="body"
            style={{ fontWeight: "600", marginBottom: Spacing.md }}
          >
            Traveler {index + 1}
          </ThemedText>
          <View style={styles.inputGroup}>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.backgroundSecondary,
                  color: theme.text,
                  borderColor: theme.border,
                },
              ]}
              placeholder="Full Name"
              placeholderTextColor={theme.textSecondary}
              value={traveler.fullName}
              onChangeText={(v) => updateTraveler(index, "fullName", v)}
            />
          </View>
          <View style={styles.inputGroup}>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.backgroundSecondary,
                  color: theme.text,
                  borderColor: theme.border,
                },
              ]}
              placeholder="Passport Number"
              placeholderTextColor={theme.textSecondary}
              value={traveler.passportNumber}
              onChangeText={(v) => updateTraveler(index, "passportNumber", v)}
            />
          </View>
          <View style={styles.row}>
            <TextInput
              style={[
                styles.input,
                styles.halfInput,
                {
                  backgroundColor: theme.backgroundSecondary,
                  color: theme.text,
                  borderColor: theme.border,
                },
              ]}
              placeholder="Date of Birth"
              placeholderTextColor={theme.textSecondary}
              value={traveler.dateOfBirth}
              onChangeText={(v) => updateTraveler(index, "dateOfBirth", v)}
            />
            <TextInput
              style={[
                styles.input,
                styles.halfInput,
                {
                  backgroundColor: theme.backgroundSecondary,
                  color: theme.text,
                  borderColor: theme.border,
                },
              ]}
              placeholder="Nationality"
              placeholderTextColor={theme.textSecondary}
              value={traveler.nationality}
              onChangeText={(v) => updateTraveler(index, "nationality", v)}
            />
          </View>
        </Card>
      ))}
      <Pressable
        onPress={addTraveler}
        style={[styles.addButton, { borderColor: theme.primary }]}
      >
        <Feather name="plus" size={20} color={theme.primary} />
        <ThemedText
          type="body"
          style={{ color: theme.primary, marginLeft: Spacing.sm }}
        >
          Add Traveler
        </ThemedText>
      </Pressable>
    </View>
  );

  const renderStep3 = () => (
    <View>
      <ThemedText type="h3" style={styles.stepTitle}>
        Extras
      </ThemedText>
      {[
        {
          key: "visa",
          label: "Visa Processing",
          price: 150,
          icon: "file-text",
        },
        {
          key: "insurance",
          label: "Travel Insurance",
          price: 75,
          icon: "shield",
        },
        {
          key: "privateTransfer",
          label: "Private Transfer",
          price: 200,
          icon: "truck",
        },
        { key: "guidedTours", label: "Guided Tours", price: 100, icon: "map" },
      ].map((extra) => (
        <Pressable
          key={extra.key}
          onPress={() =>
            setExtras({
              ...extras,
              [extra.key]: !extras[extra.key as keyof typeof extras],
            })
          }
          style={[
            styles.extraCard,
            {
              backgroundColor: theme.backgroundDefault,
              borderColor: extras[extra.key as keyof typeof extras]
                ? theme.primary
                : theme.border,
            },
          ]}
        >
          <View
            style={[
              styles.extraIcon,
              { backgroundColor: theme.primary + "20" },
            ]}
          >
            <Feather name={extra.icon as any} size={20} color={theme.primary} />
          </View>
          <View style={styles.extraInfo}>
            <ThemedText type="body">{extra.label}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              +{"\u20AC"}
              {extra.price}/person
            </ThemedText>
          </View>
          <View
            style={[
              styles.checkbox,
              {
                borderColor: theme.border,
                backgroundColor: extras[extra.key as keyof typeof extras]
                  ? theme.primary
                  : "transparent",
              },
            ]}
          >
            {extras[extra.key as keyof typeof extras] ? (
              <Feather name="check" size={14} color="#FFFFFF" />
            ) : null}
          </View>
        </Pressable>
      ))}
    </View>
  );

  const renderStep4 = () => (
    <View>
      <ThemedText type="h3" style={styles.stepTitle}>
        Room Assignment
      </ThemedText>
      <Card elevation={1} style={styles.card}>
        <View style={styles.roomInfo}>
          <Feather name="home" size={24} color={theme.primary} />
          <View style={{ marginLeft: Spacing.md }}>
            <ThemedText type="body" style={{ fontWeight: "600" }}>
              Standard Room
            </ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {travelers.length} guest(s) - {Math.ceil(travelers.length / 2)}{" "}
              room(s)
            </ThemedText>
          </View>
        </View>
      </Card>
      <ThemedText
        type="small"
        style={{ color: theme.textSecondary, marginTop: Spacing.md }}
      >
        Room assignments will be confirmed closer to departure date.
      </ThemedText>
    </View>
  );

  const renderStep5 = () => (
    <View>
      <ThemedText type="h3" style={styles.stepTitle}>
        Summary
      </ThemedText>
      <Card elevation={1} style={styles.card}>
        <View style={styles.summaryRow}>
          <ThemedText type="body">Package ({travelers.length}x)</ThemedText>
          <ThemedText type="body">
            {"\u20AC"}
            {(
              parseFloat(pkg?.basePrice || "0") * travelers.length
            ).toLocaleString()}
          </ThemedText>
        </View>
        {extras.visa ? (
          <View style={styles.summaryRow}>
            <ThemedText type="body">Visa Processing</ThemedText>
            <ThemedText type="body">
              {"\u20AC"}
              {(150 * travelers.length).toLocaleString()}
            </ThemedText>
          </View>
        ) : null}
        {extras.insurance ? (
          <View style={styles.summaryRow}>
            <ThemedText type="body">Travel Insurance</ThemedText>
            <ThemedText type="body">
              {"\u20AC"}
              {(75 * travelers.length).toLocaleString()}
            </ThemedText>
          </View>
        ) : null}
        {extras.privateTransfer ? (
          <View style={styles.summaryRow}>
            <ThemedText type="body">Private Transfer</ThemedText>
            <ThemedText type="body">{"\u20AC"}200</ThemedText>
          </View>
        ) : null}
        {extras.guidedTours ? (
          <View style={styles.summaryRow}>
            <ThemedText type="body">Guided Tours</ThemedText>
            <ThemedText type="body">
              {"\u20AC"}
              {(100 * travelers.length).toLocaleString()}
            </ThemedText>
          </View>
        ) : null}
        <View style={[styles.summaryRow, styles.totalRow]}>
          <ThemedText type="h4">Total</ThemedText>
          <ThemedText type="h3" style={{ color: theme.primary }}>
            {"\u20AC"}
            {calculateTotal().toLocaleString()}
          </ThemedText>
        </View>
      </Card>
      <View style={styles.inputGroup}>
        <ThemedText type="small" style={styles.label}>
          Promo Code
        </ThemedText>
        <View style={styles.promoRow}>
          <TextInput
            style={[
              styles.input,
              styles.promoInput,
              {
                backgroundColor: theme.backgroundDefault,
                color: theme.text,
                borderColor: theme.border,
              },
            ]}
            placeholder="Enter code"
            placeholderTextColor={theme.textSecondary}
            value={promoCode}
            onChangeText={setPromoCode}
          />
          <Pressable
            style={[styles.applyButton, { backgroundColor: theme.primary }]}
          >
            <ThemedText
              type="small"
              style={{ color: "#FFFFFF", fontWeight: "600" }}
            >
              Apply
            </ThemedText>
          </Pressable>
        </View>
      </View>
    </View>
  );

  const renderStep6 = () => (
    <View>
      <ThemedText type="h3" style={styles.stepTitle}>
        Payment
      </ThemedText>
      {[
        { key: "card", label: "Credit/Debit Card", icon: "credit-card" },
        { key: "wallet", label: "Digital Wallet", icon: "smartphone" },
        { key: "bank", label: "Bank Transfer", icon: "briefcase" },
      ].map((method) => (
        <Pressable
          key={method.key}
          onPress={() => setPaymentMethod(method.key as typeof paymentMethod)}
          style={[
            styles.paymentCard,
            {
              backgroundColor: theme.backgroundDefault,
              borderColor:
                paymentMethod === method.key ? theme.primary : theme.border,
            },
          ]}
        >
          <View
            style={[
              styles.paymentIcon,
              { backgroundColor: theme.primary + "20" },
            ]}
          >
            <Feather
              name={method.icon as any}
              size={20}
              color={theme.primary}
            />
          </View>
          <ThemedText type="body" style={{ flex: 1 }}>
            {method.label}
          </ThemedText>
          <View style={[styles.radio, { borderColor: theme.border }]}>
            {paymentMethod === method.key ? (
              <View
                style={[styles.radioInner, { backgroundColor: theme.primary }]}
              />
            ) : null}
          </View>
        </Pressable>
      ))}
      <View
        style={[styles.secureNote, { backgroundColor: theme.success + "10" }]}
      >
        <Feather name="lock" size={16} color={theme.success} />
        <ThemedText
          type="small"
          style={{ color: theme.success, marginLeft: Spacing.sm }}
        >
          Your payment information is secure
        </ThemedText>
      </View>
    </View>
  );

  if (!pkg) {
    return (
      <ThemedView style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: insets.bottom + 100,
          },
        ]}
      >
        {renderProgress()}
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
        {step === 4 && renderStep4()}
        {step === 5 && renderStep5()}
        {step === 6 && renderStep6()}
      </KeyboardAwareScrollViewCompat>

      <View
        style={[
          styles.bottomBar,
          {
            paddingBottom: insets.bottom + Spacing.md,
            backgroundColor: theme.backgroundRoot,
          },
        ]}
      >
        {step > 1 ? (
          <Pressable onPress={handleBack} style={styles.backButton}>
            <Feather name="arrow-left" size={20} color={theme.text} />
            <ThemedText type="body" style={{ marginLeft: Spacing.sm }}>
              Back
            </ThemedText>
          </Pressable>
        ) : (
          <View />
        )}
        <Button
          onPress={step === 6 ? handleSubmit : handleNext}
          disabled={isLoading}
          style={[styles.nextButton, { backgroundColor: theme.primary }]}
        >
          {isLoading
            ? "Processing..."
            : step === 6
              ? "Complete Booking"
              : "Continue"}
        </Button>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { justifyContent: "center", alignItems: "center" },
  scrollContent: { paddingHorizontal: Spacing.lg },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing["2xl"],
  },
  progressStep: { flexDirection: "row", alignItems: "center" },
  progressDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  progressLine: { width: 24, height: 2 },
  stepTitle: { marginBottom: Spacing.xl },
  card: { marginBottom: Spacing.lg },
  inputGroup: { marginBottom: Spacing.lg },
  label: { marginBottom: Spacing.sm, fontWeight: "500" },
  input: {
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    borderWidth: 1,
    fontSize: 16,
  },
  row: { flexDirection: "row", gap: Spacing.md },
  halfInput: { flex: 1 },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    borderStyle: "dashed",
  },
  extraCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
  extraIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  extraInfo: { flex: 1, marginLeft: Spacing.md },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  roomInfo: { flexDirection: "row", alignItems: "center" },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: Spacing.sm,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.1)",
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
  },
  promoRow: { flexDirection: "row", gap: Spacing.sm },
  promoInput: { flex: 1 },
  applyButton: {
    paddingHorizontal: Spacing.xl,
    justifyContent: "center",
    borderRadius: BorderRadius.sm,
  },
  paymentCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
  paymentIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: { width: 10, height: 10, borderRadius: 5 },
  secureNote: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.lg,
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
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
  nextButton: { paddingHorizontal: Spacing["3xl"] },
});
