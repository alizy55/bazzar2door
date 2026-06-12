import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

const SESSION_KEY = "bazaar2door_phone_session_v3";

const API_BASE = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`
  : "/api";

export type PhoneUser = {
  id: string;
  name: string;
  phone: string;
  profileImage?: string;
  isAdmin?: boolean;
};

export type AppUser = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  emailAddresses: Array<{ emailAddress: string }>;
  imageUrl?: string;
} | null;

type AuthContextValue = {
  isLoaded: boolean;
  isSignedIn: boolean;
  signOut: () => Promise<void>;
};

type UserContextValue = {
  isLoaded: boolean;
  user: AppUser;
  phoneUser: PhoneUser | null;
  signIn: (u: PhoneUser) => Promise<void>;
  updateProfileImage: (userId: string, imageUrl: string) => Promise<void>;
};

const AuthCtx = createContext<AuthContextValue>({
  isLoaded: false,
  isSignedIn: false,
  signOut: async () => {},
});

const UserCtx = createContext<UserContextValue>({
  isLoaded: false,
  user: null,
  phoneUser: null,
  signIn: async () => {},
  updateProfileImage: async () => {},
});

export function useAuth() {
  return useContext(AuthCtx);
}

export function useUser() {
  return useContext(UserCtx);
}

function phoneToAppUser(u: PhoneUser): AppUser {
  return {
    id: u.id,
    firstName: u.name,
    lastName: null,
    emailAddresses: [{ emailAddress: u.phone }],
    imageUrl: u.profileImage,
  };
}

export function PhoneAuthProvider({ children }: { children: React.ReactNode }) {
  const [phoneUser, setPhoneUser] = useState<PhoneUser | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(SESSION_KEY)
      .then((raw) => {
        if (raw) {
          try {
            const parsed = JSON.parse(raw) as PhoneUser;
            if (parsed?.id && parsed?.phone) setPhoneUser(parsed);
          } catch {}
        }
      })
      .finally(() => setIsLoaded(true));
  }, []);

  const signIn = useCallback(async (u: PhoneUser) => {
    setPhoneUser(u);
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(u));
  }, []);

  const signOut = useCallback(async () => {
    setPhoneUser(null);
    await AsyncStorage.removeItem(SESSION_KEY);
  }, []);

  const updateProfileImage = useCallback(async (userId: string, imageUrl: string) => {
    try {
      const res = await fetch(`${API_BASE}/auth/user/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileImage: imageUrl }),
      });
      if (!res.ok) throw new Error("Failed to update profile image");
      const updated: PhoneUser = await res.json();
      setPhoneUser(updated);
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error("updateProfileImage error", e);
      throw e;
    }
  }, []);

  const authValue: AuthContextValue = {
    isLoaded,
    isSignedIn: !!phoneUser,
    signOut,
  };

  const userValue: UserContextValue = {
    isLoaded,
    user: phoneUser ? phoneToAppUser(phoneUser) : null,
    phoneUser,
    signIn,
    updateProfileImage,
  };

  return (
    <AuthCtx.Provider value={authValue}>
      <UserCtx.Provider value={userValue}>{children}</UserCtx.Provider>
    </AuthCtx.Provider>
  );
}

export function GuestAuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <AuthCtx.Provider value={{ isLoaded: true, isSignedIn: true, signOut: async () => {} }}>
      <UserCtx.Provider value={{ isLoaded: true, user: null, phoneUser: null, signIn: async () => {}, updateProfileImage: async () => {} }}>
        {children}
      </UserCtx.Provider>
    </AuthCtx.Provider>
  );
}

export function ClerkAuthProvider({ children }: { children: React.ReactNode }) {
  return <PhoneAuthProvider>{children}</PhoneAuthProvider>;
}
