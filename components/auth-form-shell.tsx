import { FormShell } from "@/components/form-shell";
import { AuthLinks } from "@/components/auth-links";
import { type ReactNode } from "react";

type AuthFormShellProps = {
  eyebrow?: string;
  title: string;
  description: string;
  children: ReactNode;
  mode: "login" | "register" | "reset" | "password" | "verify";
  topContent?: ReactNode;
  nextPath?: string;
};

export function AuthFormShell({ title, description, children, mode, topContent, nextPath }: AuthFormShellProps) {
  return (
    <FormShell title={title} description={description} topContent={topContent} footer={<AuthLinks mode={mode} nextPath={nextPath} />}>
      {children}
    </FormShell>
  );
}
