import {
  logout as logoutService,
  login as loginService,
  register as registerService,
} from "@/lib/auth/auth.service";
import { apiRequest } from "@/lib/query-client";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  nationality?: string;
  preferredLanguage?: string;
  preferredCurrency?: string;
  isGroupLeader?: boolean;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  login2: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    fullName: string,
    phone?: string
  ) => Promise<void>;
  register2: (
    email: string,
    password: string,
    fullName: string,
    phone?: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  logout2: () => Promise<void>;
  updateUser: (data: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = "@hajj_umrah_user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStoredUser();
  }, []);

  const loadStoredUser = async () => {
    try {
      const stored = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Failed to load user:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const {
        user: authUser,
        token,
        refreshToken,
      } = await loginService(email, password);

      // Store tokens securely
      await AsyncStorage.setItem("@auth_token", token);
      await AsyncStorage.setItem("@refresh_token", refreshToken);

      // Update user state
      setUser({
        id: authUser.id,
        email: authUser.email,
        fullName: authUser.name || "",
      });

      // Store user data
      await AsyncStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({
          id: authUser.id,
          email: authUser.email,
          fullName: authUser.name || "",
        })
      );
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    }
  };
  const register = async (
    email: string,
    password: string,
    fullName: string,
    phone?: string
  ) => {
    try {
      const {
        user: authUser,
        token,
        refreshToken,
      } = await registerService(email, password, fullName);

      // Store tokens securely
      await AsyncStorage.setItem("@auth_token", token);
      await AsyncStorage.setItem("@refresh_token", refreshToken);

      // Update user state
      setUser({
        id: authUser.id,
        email: authUser.email,
        fullName: authUser.name || fullName,
        phone,
      });

      // Store user data
      await AsyncStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({
          id: authUser.id,
          email: authUser.email,
          fullName: authUser.name || fullName,
          phone,
        })
      );
    } catch (error) {
      console.error("Registration failed:", error);
      throw error;
    }
  };

  // todo
  const login2 = async (email: string, password: string) => {
    console.log("[Auth] Attempting login for:", email);
    try {
      const response = await apiRequest("POST", "/api/auth/login", {
        email,
        password,
      });
      console.log(
        "[Auth] Login response status:",
        response.status,
        response.statusText
      );

      let data;
      try {
        const text = await response.text();
        console.log("[Auth] Login response text:", text.substring(0, 200));
        data = text ? JSON.parse(text) : {};
      } catch (parseError) {
        console.error("[Auth] Failed to parse login response:", parseError);
        throw new Error(
          `Server error: ${response.status} ${response.statusText}`
        );
      }

      console.log("[Auth] Login response data:", {
        hasUser: !!data.user,
        error: data.error,
      });

      if (!response.ok) {
        const errorMessage =
          data.error || data.message || `Login failed (${response.status})`;
        console.error("[Auth] Login error:", errorMessage);
        throw new Error(errorMessage);
      }

      if (!data.user) {
        console.error("[Auth] Login succeeded but no user data received");
        throw new Error("Invalid response from server");
      }

      console.log("[Auth] Login successful, user ID:", data.user.id);
      setUser(data.user);
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data.user));
      console.log("[Auth] User saved to storage");
    } catch (error: any) {
      console.error("[Auth] Login exception:", error);
      // Re-throw with a user-friendly message if it's not already an Error
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(error.message || "Login failed. Please try again.");
    }
  };

  const register2 = async (
    email: string,
    password: string,
    fullName: string,
    phone?: string
  ) => {
    console.log(
      "[Auth] Attempting registration for:",
      email,
      "Name:",
      fullName
    );
    try {
      const response = await apiRequest("POST", "/api/auth/register", {
        email,
        password,
        fullName,
        phone,
      });
      console.log(
        "[Auth] Register response status:",
        response.status,
        response.statusText
      );

      let data;
      try {
        const text = await response.text();
        console.log("[Auth] Register response text:", text.substring(0, 200));
        data = text ? JSON.parse(text) : {};
      } catch (parseError) {
        console.error("[Auth] Failed to parse register response:", parseError);
        throw new Error(
          `Server error: ${response.status} ${response.statusText}`
        );
      }

      console.log("[Auth] Register response data:", {
        hasUser: !!data.user,
        error: data.error,
      });

      if (!response.ok) {
        const errorMessage =
          data.error ||
          data.message ||
          `Registration failed (${response.status})`;
        console.error("[Auth] Registration error:", errorMessage);
        throw new Error(errorMessage);
      }

      if (!data.user) {
        console.error(
          "[Auth] Registration succeeded but no user data received"
        );
        throw new Error("Invalid response from server");
      }

      console.log("[Auth] Registration successful, user ID:", data.user.id);
      setUser(data.user);
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data.user));
      console.log("[Auth] User saved to storage");
    } catch (error: any) {
      console.error("[Auth] Registration exception:", error);
      // Re-throw with a user-friendly message if it's not already an Error
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(
        error.message || "Registration failed. Please try again."
      );
    }
  };

  const logout = async () => {
    try {
      const refreshToken = await AsyncStorage.getItem("@refresh_token");
      if (refreshToken) {
        await logoutService(refreshToken);
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      // Clear all auth data
      await AsyncStorage.multiRemove([
        AUTH_STORAGE_KEY,
        "@auth_token",
        "@refresh_token",
      ]);
      setUser(null);
    }
  };

  const logout2 = async () => {
    // setUser(null);
    // await AsyncStorage.removeItem(AUTH_STORAGE_KEY);

    try {
      // Clear any stored tokens or user data
      await AsyncStorage.removeItem("@auth_token");
      await AsyncStorage.removeItem("@refresh_token");
      await AsyncStorage.removeItem(AUTH_STORAGE_KEY);

      // Update state
      setUser(null);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const updateUser = async (data: Partial<User>) => {
    if (!user) return;

    const response = await apiRequest("PATCH", `/api/users/${user.id}`, data);
    const updatedData = await response.json();
    if (!response.ok) {
      throw new Error(updatedData.error || "Update failed");
    }
    const updatedUser = { ...user, ...updatedData };
    setUser(updatedUser);
    await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        register,
        logout,
        updateUser,
        login2,
        register2,
        logout2,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
