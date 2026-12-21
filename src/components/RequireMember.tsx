"use client";

import { ReactNode } from "react";
import { useMember } from "@/components/MemberProvider";
import AuthForm from "@/components/AuthForm";
import SetPasswordForm from "@/components/SetPasswordForm";

export default function RequireMember({ children }: { children: ReactNode }) {
  const { member, loading } = useMember();

  if (loading) return null;
  if (!member) return <AuthForm />;
  if (member.mustResetPassword) return <SetPasswordForm forced />;
  return <>{children}</>;
}
