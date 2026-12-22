"use client";

import { loginAction } from "@/app/admin/actions";
import { Field, inputClass, Status, SubmitButton, useAdminForm } from "./ui";

export function LoginForm() {
  const { state, pending, formProps } = useAdminForm(loginAction, { reset: false });
  return (
    <form {...formProps} className="grid gap-4">
      <Field label="Password">
        <input type="password" name="password" required autoComplete="current-password" autoFocus className={inputClass} />
      </Field>
      <SubmitButton pending={pending}>Sign in</SubmitButton>
      <Status state={state} />
    </form>
  );
}
