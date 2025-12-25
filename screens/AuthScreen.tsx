import React, { useState } from "react";
import { View, StyleSheet, Alert, TextInput, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ThemedText } from "components/ThemedText";
import { ThemedView } from "components/ThemedView";
import { Button } from "components/Button";
import { KeyboardAwareScrollViewCompat } from "components/KeyboardAwareScrollViewCompat";
import { Spacing, BorderRadius } from "constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import { Feather } from "@expo/vector-icons";

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { login, register } = useAuth();
  // const { user, login, register } = useAuth();

  // // Login example
  // await login("user@example.com", "password");

  // // Register example
  // await register("user@example.com", "password", "John Doe");

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // todo
  const handleSubmit = async () => {
    console.log("[AuthScreen] Submit clicked, isLogin:", isLogin);

    if (!email || !password) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    if (!isLogin && !fullName) {
      Alert.alert("Error", "Please enter your full name");
      return;
    }

    setIsLoading(true);
    try {
      console.log("[AuthScreen] Starting authentication...");
      if (isLogin) {
        await login(email, password);
        console.log("[AuthScreen] Login successful!");
        Alert.alert(
          "Success",
          "Welcome back! You have been logged in successfully."
        );
      } else {
        await register(email, password, fullName, phone);
        console.log("[AuthScreen] Registration successful!");
        Alert.alert(
          "Success",
          "Account created successfully! You are now logged in."
        );
      }
    } catch (error: any) {
      console.error("[AuthScreen] Authentication error:", error);
      const errorMessage =
        error.message || "Authentication failed. Please try again.";
      Alert.alert("Error", errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + Spacing["3xl"],
            paddingBottom: insets.bottom + Spacing["2xl"],
          },
        ]}
      >
        <View style={styles.header}>
          <View
            style={[styles.logoContainer, { backgroundColor: theme.primary }]}
          >
            <Feather name="navigation" size={40} color="#FFFFFF" />
          </View>
          <ThemedText type="h1" style={styles.title}>
            Hajj & Umrah
          </ThemedText>
          <ThemedText
            type="body"
            style={[styles.subtitle, { color: theme.textSecondary }]}
          >
            Your spiritual journey begins here
          </ThemedText>
        </View>

        <View style={styles.form}>
          <ThemedText type="h3" style={styles.formTitle}>
            {isLogin ? "Welcome Back" : "Create Account"}
          </ThemedText>

          {!isLogin ? (
            <View style={styles.inputGroup}>
              <ThemedText type="small" style={styles.label}>
                Full Name
              </ThemedText>
              <View
                style={[
                  styles.inputContainer,
                  {
                    backgroundColor: theme.backgroundDefault,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Feather name="user" size={20} color={theme.textSecondary} />
                <TextInput
                  style={[styles.input, { color: theme.text }]}
                  placeholder="Enter your full name"
                  placeholderTextColor={theme.textSecondary}
                  value={fullName}
                  onChangeText={setFullName}
                />
              </View>
            </View>
          ) : null}

          <View style={styles.inputGroup}>
            <ThemedText type="small" style={styles.label}>
              Email
            </ThemedText>
            <View
              style={[
                styles.inputContainer,
                {
                  backgroundColor: theme.backgroundDefault,
                  borderColor: theme.border,
                },
              ]}
            >
              <Feather name="mail" size={20} color={theme.textSecondary} />
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="Enter your email"
                placeholderTextColor={theme.textSecondary}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          {!isLogin ? (
            <View style={styles.inputGroup}>
              <ThemedText type="small" style={styles.label}>
                Phone (Optional)
              </ThemedText>
              <View
                style={[
                  styles.inputContainer,
                  {
                    backgroundColor: theme.backgroundDefault,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Feather name="phone" size={20} color={theme.textSecondary} />
                <TextInput
                  style={[styles.input, { color: theme.text }]}
                  placeholder="Enter your phone number"
                  placeholderTextColor={theme.textSecondary}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                />
              </View>
            </View>
          ) : null}

          <View style={styles.inputGroup}>
            <ThemedText type="small" style={styles.label}>
              Password
            </ThemedText>
            <View
              style={[
                styles.inputContainer,
                {
                  backgroundColor: theme.backgroundDefault,
                  borderColor: theme.border,
                },
              ]}
            >
              <Feather name="lock" size={20} color={theme.textSecondary} />
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="Enter your password"
                placeholderTextColor={theme.textSecondary}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Feather
                  name={showPassword ? "eye-off" : "eye"}
                  size={20}
                  color={theme.textSecondary}
                />
              </Pressable>
            </View>
          </View>

          <Button
            onPress={handleSubmit}
            disabled={isLoading}
            style={[styles.submitButton, { backgroundColor: theme.primary }]}
          >
            {isLoading
              ? "Please wait..."
              : isLogin
                ? "Sign In"
                : "Create Account"}
          </Button>

          <Pressable
            onPress={() => setIsLogin(!isLogin)}
            style={styles.switchButton}
          >
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              {isLogin
                ? "Don't have an account? "
                : "Already have an account? "}
              <ThemedText
                type="body"
                style={{ color: theme.primary, fontWeight: "600" }}
              >
                {isLogin ? "Sign Up" : "Sign In"}
              </ThemedText>
            </ThemedText>
          </Pressable>
        </View>
      </KeyboardAwareScrollViewCompat>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing["4xl"],
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.xl,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.lg,
  },
  title: {
    marginBottom: Spacing.xs,
  },
  subtitle: {
    textAlign: "center",
  },
  form: {
    flex: 1,
  },
  formTitle: {
    marginBottom: Spacing["2xl"],
    textAlign: "center",
  },
  inputGroup: {
    marginBottom: Spacing.lg,
  },
  label: {
    marginBottom: Spacing.sm,
    fontWeight: "500",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    borderWidth: 1,
    gap: Spacing.md,
  },
  input: {
    flex: 1,
    height: "100%",
    fontSize: 16,
  },
  submitButton: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  switchButton: {
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
});
