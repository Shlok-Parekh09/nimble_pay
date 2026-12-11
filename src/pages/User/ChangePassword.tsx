import { DynamicFormField } from "@/components/DynamicFormField";
import { PasswordArtwork, PasswordReferenceField } from "@/components/PasswordReferenceField";
import { WalletSettingsScreen } from "@/components/WalletSettingsScreen";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { useChangePasswordMutation } from "@/redux/features/user/user.api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState, type FormEvent } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useLocation } from "react-router";
import { z } from "zod";

const changePasswordSchema = z.object({
  newPassword: z.string()
    .min(6, "New password must be at least 6 characters")
    .regex(/[A-Z]/, "Include an uppercase letter")
    .regex(/[a-z]/, "Include a lowercase letter")
    .regex(/[0-9]/, "Include a number")
    .regex(/[^A-Za-z0-9]/, "Include a special character"),
  confirmPassword: z.string().min(1, "Confirm your new password"),
}).refine(values => values.newPassword === values.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type PasswordValues = z.infer<typeof changePasswordSchema>;

export default function ChangePasswordPage() {
  const { pathname } = useLocation();
  const personal = pathname.startsWith("/user/");
  const back = pathname.replace(/\/change-password\/?$/, "/profile");
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState(false);
  const pending = useRef(false);
  const submit = useRef<HTMLButtonElement>(null);
  const [changePassword, { isLoading }] = useChangePasswordMutation();
  const form = useForm<PasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    mode: "onChange",
    defaultValues: { newPassword: "", confirmPassword: "" },
  });
  const [next, confirmation] = useWatch({ control: form.control, name: ["newPassword", "confirmPassword"] });
  const matched = next.length > 0 && next === confirmation;

  function closeVerification() {
    if (pending.current) return;
    setVerifyOpen(false);
    setCurrentPassword("");
    setError("");
  }

  async function update(nextPassword: string) {
    if (pending.current) return;
    pending.current = true;
    setError("");
    setUpdated(false);
    try {
      const result = await changePassword({ oldPassword: currentPassword, newPassword: nextPassword }).unwrap();
      if (!result.success) {
        setError(result.message || "Could not update the password.");
        return;
      }
      setVerifyOpen(false);
      setCurrentPassword("");
      form.reset();
      setUpdated(true);
    } catch (failure) {
      const response = failure as { data?: { message?: string }; message?: string };
      setError(response.data?.message || response.message || "Could not update the password. Try again.");
    } finally {
      pending.current = false;
    }
  }

  function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void update(form.getValues("newPassword"));
  }

  return <WalletSettingsScreen title="Create New Password" back={back}>
    <Form {...form}>
      <form className={(personal ? "wallet-password-form " : "") + "flex flex-col gap-5 pt-2"} onSubmit={form.handleSubmit(values => {
        setError("");
        setUpdated(false);
        if (personal) setVerifyOpen(true);
        else void update(values.newPassword);
      })}>
        <p className="text-center text-sm font-semibold text-muted-foreground">Enter your new password to update your account.</p>
        {!personal && <div className="grid gap-3 text-sm font-bold">
          <label htmlFor="wallet-current-password">Current Password</label>
          <PasswordReferenceField id="wallet-current-password" name="currentPassword" value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} placeholder="Password" autoComplete="current-password" required minLength={6} />
        </div>}
        <DynamicFormField name="newPassword" label="New Password" children={field => (
          <PasswordReferenceField {...field} placeholder="Password" autoComplete="new-password" />
        )} />
        <DynamicFormField name="confirmPassword" label="Confirm New Password" children={field => (
          <PasswordReferenceField {...field} placeholder="Password" autoComplete="new-password" />
        )} />
        {matched && <p role="status" className="-ml-2 flex items-center gap-0.5 text-sm font-medium text-[#087c51] dark:text-emerald-300"><PasswordArtwork name="match" />Your passwords match!</p>}
        {updated && <p role="status" className="text-sm font-semibold text-[#087c51] dark:text-emerald-300">Password updated successfully.</p>}
        {!personal && error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button ref={submit} type="submit" disabled={isLoading} className="mt-auto min-h-13 w-full rounded-full bg-[#6952ef] text-base font-medium text-white hover:bg-[#5d46e1]">{isLoading ? "Updating..." : "Create Password"}</Button>
      </form>
    </Form>

    {personal && <Dialog open={verifyOpen} onOpenChange={open => { if (!open) closeVerification(); }}>
      <DialogContent className="max-w-[calc(100%-2rem)] rounded-2xl sm:max-w-sm" showCloseButton={!isLoading}
        onCloseAutoFocus={event => { event.preventDefault(); submit.current?.focus(); }}>
        <DialogHeader><DialogTitle>Confirm your current password</DialogTitle><DialogDescription>Enter your current password to save the change.</DialogDescription></DialogHeader>
        <form className="grid gap-4" onSubmit={verify}>
          <div className="grid gap-2 text-sm font-bold">
            <label htmlFor="wallet-verify-password">Current Password</label>
            <PasswordReferenceField id="wallet-verify-password" name="currentPassword" value={currentPassword} onChange={event => { setCurrentPassword(event.target.value); setError(""); }}
              autoComplete="current-password" placeholder="Password" required minLength={6} autoFocus />
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={isLoading} className="min-h-12 rounded-full">{isLoading ? "Updating..." : "Update Password"}</Button>
        </form>
      </DialogContent>
    </Dialog>}
  </WalletSettingsScreen>;
}
