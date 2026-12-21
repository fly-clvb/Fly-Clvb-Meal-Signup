"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

type Member = {
  id: string;
  name: string;
  username: string;
  isAdmin: boolean;
  mustResetPassword: boolean;
} | null;

type MemberContextValue = {
  member: Member;
  loading: boolean;
  login: (username: string, password: string) => Promise<string | null>;
  setPassword: (currentPassword: string, newPassword: string) => Promise<string | null>;
  clear: () => Promise<void>;
  refresh: () => Promise<void>;
};

const MemberContext = createContext<MemberContextValue | null>(null);

export function MemberProvider({ children }: { children: ReactNode }) {
  const [member, setMember] = useState<Member>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/me");
    const data = await res.json();
    setMember(data.member);
  }, []);

  useEffect(() => {
    let active = true;
    async function run() {
      await refresh();
      if (active) setLoading(false);
    }
    void run();
    return () => {
      active = false;
    };
  }, [refresh]);

  const login = useCallback(async (username: string, password: string) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok) return data.error ?? "Something went wrong.";
    setMember(data.member);
    return null;
  }, []);

  const setPassword = useCallback(async (currentPassword: string, newPassword: string) => {
    const res = await fetch("/api/auth/set-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) return data.error ?? "Something went wrong.";
    setMember(data.member);
    return null;
  }, []);

  const clear = useCallback(async () => {
    await fetch("/api/me", { method: "DELETE" });
    setMember(null);
  }, []);

  return (
    <MemberContext.Provider value={{ member, loading, login, setPassword, clear, refresh }}>
      {children}
    </MemberContext.Provider>
  );
}

export function useMember() {
  const ctx = useContext(MemberContext);
  if (!ctx) throw new Error("useMember must be used within MemberProvider");
  return ctx;
}
