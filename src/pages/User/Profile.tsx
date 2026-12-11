import { ModeToggle } from "@/components/modules/navbar/ModeToggler";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SettingsArtwork } from "@/components/WalletSettingsScreen";
import { WalletReferenceIcon, type WalletIconName } from "@/components/WalletReferenceIcon";
import { useTheme } from "@/hooks/useTheme";
import { useLogoutMutation, useUserInfoQuery } from "@/redux/features/auth/auth.api";
import { ArrowLeft, ChevronRight, CircleHelp, KeyRound, LogOut, Shield, Wallet } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";

export default function ProfilePage() {
  const { data, isLoading, isError, refetch } = useUserInfoQuery();
  const [logout, { isLoading: signingOut }] = useLogoutMutation();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const user = data?.data;
  if (isLoading) return <Skeleton className="mx-auto h-56 w-full max-w-5xl rounded-3xl" />;
  if (!user || isError) return <div className="mx-auto w-full max-w-5xl rounded-2xl border border-border bg-card p-6"><p className="mb-3">Settings could not be loaded.</p><Button variant="outline" onClick={() => refetch()}>Retry</Button></div>;
  const area = user.role === "AGENT" ? "agent" : user.role === "ADMIN" || user.role === "SUPER_ADMIN" ? "admin" : "user";
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
  const links = [
    { icon: KeyRound, label: "Change password", description: "Update your sign-in password", path: "change-password" },
    { icon: Shield, label: "Change wallet PIN", description: "Update your payment PIN", path: "change-pin" },
    { icon: Wallet, label: "My wallet", description: "View balance and wallet limits", path: "my-wallet" },
  ];
  async function signOut() {
    try {
      await logout(undefined).unwrap();
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      navigate(import.meta.env.VITE_BASE_API_URL ? "/login" : "/demo?state=signed-out", { replace: true });
    } catch {
      toast.error("Could not sign out. Try again.");
    }
  }
  if (area === "user") {
    const demo = !import.meta.env.VITE_BASE_API_URL;
    const handle = demo && user.email === "user@example.test" ? user.name.toLowerCase().trim().replace(/\s+/g, ".") : user.email.split("@")[0];
    const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);

    const referenceRow = (label: string, path: string, icon: WalletIconName) => (
      <li><Link to={path} className="flex min-h-16 items-center gap-3 px-0.5 font-semibold hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"><WalletReferenceIcon name={icon} />{label}</Link></li>
    );

    return (
      <main className="mx-auto w-full max-w-3xl space-y-5">
        <header className="relative flex min-h-10 items-center justify-center px-10">
          <Link to="/user/overview" aria-label="Back to wallet home" className="absolute left-0 grid size-10 place-items-center rounded-full hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"><ArrowLeft className="size-5" aria-hidden="true" /></Link>
          <h1 className="text-center text-xl font-bold tracking-tight sm:text-2xl">Profile</h1>
        </header>
        <div className="grid items-start gap-5 md:grid-cols-[.8fr_1.2fr] md:gap-8">
          <div className="grid min-w-0 justify-items-center gap-2 pt-1 pb-1 text-center md:pt-6">
            <Avatar className="size-[6.5rem]"><AvatarImage src={user.picture} alt="" className="object-cover object-[50%_35%]" /><AvatarFallback className="bg-[#e4dbff] text-2xl font-bold text-[#5035bc]">{initials}</AvatarFallback></Avatar>
            <h2 className="mt-4 break-words text-lg font-bold">{user.name}</h2>
            <p className="break-all text-sm text-muted-foreground">@{handle}</p>
          </div>
          <div className="space-y-5">
            <section aria-labelledby="personal-info-title">
              <h2 id="personal-info-title" className="text-sm text-muted-foreground">Personal info</h2>
              <ul className="divide-y divide-border border-b border-border">
                {referenceRow("Your profile", "/user/profile/edit", "profileRow")}
                {referenceRow("History transaction", "/user/transaction-history", "history")}
              </ul>
            </section>
            <section aria-labelledby="profile-security-title">
              <h2 id="profile-security-title" className="text-sm text-muted-foreground">Security</h2>
              <ul className="divide-y divide-border border-b border-border">
                {demo && referenceRow("Scan & Pay", "/user/scan", "scanRow")}
                <li><button type="button" role="switch" aria-checked={dark} className="flex min-h-16 w-full items-center gap-3 px-0.5 text-left font-semibold hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring" onClick={() => setTheme(dark ? "light" : "dark")}>
                  <WalletReferenceIcon name="theme" /><span className="flex-1">Dark mode</span><span aria-hidden="true" className={"flex h-6 w-10 items-center rounded-full p-0.5 " + (dark ? "justify-end bg-primary" : "bg-muted-foreground")}><span className="size-5 rounded-full bg-white" /></span>
                </button></li>
                {referenceRow("Change password", "/user/change-password", "password")}
                {referenceRow("Forgot password", "/user/forgot-password", "recovery")}
                {referenceRow("Change wallet PIN", "/user/change-pin", "password")}
              </ul>
            </section>
            <section aria-labelledby="profile-general-title">
              <h2 id="profile-general-title" className="text-sm text-muted-foreground">General</h2>
              <ul className="divide-y divide-border">
                <li><Link to="/user/notifications" className="flex min-h-16 items-center gap-3 px-1 font-semibold hover:bg-accent"><SettingsArtwork name="bell" size={32} />Notifications</Link></li>
                <li><Link to="/user/language" className="flex min-h-16 items-center gap-3 px-1 font-semibold hover:bg-accent"><SettingsArtwork name="checked" size={32} />Language</Link></li>
                <li><Link to="/user/help" className="flex min-h-16 items-center gap-3 px-1 font-semibold hover:bg-accent"><CircleHelp className="size-6" aria-hidden="true" />Help &amp; Support</Link></li>
                <li><Link to="/user/legal" className="flex min-h-16 items-center gap-3 px-1 font-semibold hover:bg-accent"><SettingsArtwork name="security" size={32} />Legal and Policy</Link></li>
                <li><button type="button" disabled={signingOut} onClick={signOut} className="flex min-h-16 w-full items-center gap-3 px-1 text-left font-semibold text-destructive hover:bg-accent"><LogOut className="size-6" aria-hidden="true" />{signingOut ? "Signing out…" : "Sign out"}</button></li>
              </ul>
            </section>
          </div>
        </div>
      </main>
    );
  }
  return (
    <main className="mx-auto w-full max-w-5xl space-y-5">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Settings</h1>
      <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(15rem,.8fr)_minmax(0,1.4fr)]">
        <section className="min-w-0 overflow-hidden rounded-[1.7rem] border border-border bg-card" aria-label="Account summary">
          <div className="relative isolate overflow-hidden bg-card px-4 py-6 text-foreground sm:p-6">
            <div aria-hidden="true" className="absolute -top-16 -right-12 -z-10 size-56 rounded-full bg-accent/75 ring-18 ring-accent/40" />
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-primary">Profile</span>
              <Button asChild variant="ghost" size="sm" className="shrink-0 rounded-full bg-accent text-primary hover:bg-accent"><Link to={"/" + area + "/profile/edit"}>Edit profile</Link></Button>
            </div>
            <div className="mt-4 grid min-w-0 justify-items-center gap-2 text-center">
              <Avatar className="size-24 shrink-0 border-2 border-border"><AvatarImage src={user.picture} alt="" /><AvatarFallback className="bg-[#e4dbff] text-2xl font-bold text-[#5035bc]">{initials}</AvatarFallback></Avatar>
              <h2 className="break-words text-lg font-bold">{user.name}</h2>
              <p className="break-all text-sm text-muted-foreground">{user.email}</p>
            </div>
          </div>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 p-4 text-sm sm:p-5 [&_dd]:break-words [&_dd]:text-right [&_dt]:text-muted-foreground">
            <dt>Role</dt><dd className="capitalize">{user.role.toLowerCase().replaceAll("_", " ")}</dd>
            <dt>Status</dt><dd className="capitalize">{user.isActive?.toLowerCase() || "Unknown"}</dd>
            <dt>Email verified</dt><dd>{user.isVerified ? "Yes" : "No"}</dd>
            {user.phone && <><dt>Phone</dt><dd>{user.phone}</dd></>}
            {user.address && <><dt>Address</dt><dd>{user.address}</dd></>}
            {user.agent?.status && user.agent.status !== "NONE" && <><dt>Agent status</dt><dd className="capitalize">{user.agent.status.toLowerCase()}</dd></>}
          </dl>
        </section>
        <section className="overflow-hidden rounded-3xl border border-border bg-card" aria-labelledby="settings-options">
          <h2 id="settings-options" className="border-b border-border px-4 py-3 text-lg font-semibold sm:px-5">Account and security</h2>
          <ul className="divide-y divide-border">
            {links.map(({ icon: Icon, label, description, path }) => <li key={path}>
              <Link to={"/" + area + "/" + path} className="flex min-h-16 items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-ring sm:px-5">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-primary"><Icon className="size-4" aria-hidden="true" /></span>
                <span className="min-w-0 flex-1"><span className="block font-semibold">{label}</span><span className="block text-sm text-muted-foreground">{description}</span></span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </Link>
            </li>)}
            <li className="flex min-h-14 items-center justify-between gap-3 px-4 text-sm sm:px-5"><span className="font-semibold">Appearance</span><ModeToggle /></li>
            <li><button type="button" disabled={signingOut} onClick={signOut} className="flex min-h-14 w-full items-center gap-3 px-4 text-left text-sm font-semibold text-destructive hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-ring disabled:opacity-60 sm:px-5"><LogOut className="ml-2 size-5" aria-hidden="true" />{signingOut ? "Signing out…" : "Sign out"}</button></li>
          </ul>
        </section>
      </div>
    </main>
  );
}
