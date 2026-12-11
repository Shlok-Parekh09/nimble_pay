import { PasswordReferenceField } from "@/components/PasswordReferenceField";
import { WalletSettingsScreen } from "@/components/WalletSettingsScreen";
import { Button } from "@/components/ui/button";
import { useState, type FormEvent } from "react";
import { Link } from "react-router";

export default function ForgotPassword() {
  const [submitted, setSubmitted] = useState(false);

  function requestReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return <WalletSettingsScreen title="Forgot password" back="/user/profile">
    <form className="wallet-password-form flex flex-col gap-5 pt-6" onSubmit={requestReset}>
      <img src="/wallet-reference-recovery.png" alt="" width={135} height={130} className="wallet-recovery-art mx-auto sm:mt-2" />
      <div className="space-y-1.5 pt-1">
        <h2 className="text-xl font-bold tracking-tight">Reset your password</h2>
        <p className="text-sm font-semibold text-muted-foreground">Enter the email associated with your wallet.</p>
      </div>
      <label className="grid gap-3 text-sm font-bold">
        Email
        <PasswordReferenceField type="email" name="email" required autoComplete="email" placeholder="Enter your email here" onChange={() => setSubmitted(false)} />
      </label>
      {submitted && <div role="status" className="space-y-2 rounded-xl border border-border bg-card p-3 text-sm text-muted-foreground">
        <p>Email recovery is unavailable on localhost.</p>
        <Link to="/user/change-password" className="inline-block font-semibold text-primary hover:underline">Change your password with your current password</Link>
      </div>}
      <Button type="submit" className="mt-auto min-h-13 w-full rounded-full bg-[#6952ef] text-base font-medium text-white hover:bg-[#5d46e1]">Send email</Button>
    </form>
  </WalletSettingsScreen>;
}
