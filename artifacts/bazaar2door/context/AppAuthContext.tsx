import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

const SESSION_KEY = "bazaar2door_phone_session_v2";

export type PhoneUser = {
  id: string;
  name: string;
  phone: string;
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
      <UserCtx.Provider value={{ isLoaded: true, user: null, phoneUser: null, signIn: async () => {} }}>
        {children}
      </UserCtx.Provider>
    </AuthCtx.Provider>
  );
}

export function ClerkAuthProvider({ children }: { children: React.ReactNode }) {
  return <PhoneAuthProvider>{children}</PhoneAuthProvider>;
}
