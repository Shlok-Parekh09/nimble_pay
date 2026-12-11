import * as React from "react";

import Logo from "@/assets/icons/Logo";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  authApi,
  useLogoutMutation,
  useUserInfoQuery,
} from "@/redux/features/auth/auth.api";
import { useAppDispatch } from "@/redux/hook.redux";
import { getSidebarItems } from "@/utils/getSidebarItems";
import { ArrowDownToLine, ArrowUpFromLine, ChartNoAxesCombined, CircleDollarSign, Clock3, LayoutDashboard, LockKeyhole, LogOut, Send, Settings, SlidersHorizontal, Users, Wallet } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";
import { toast } from "sonner";

const icons: Record<string, typeof Wallet> = {
  overview: LayoutDashboard, insights: ChartNoAxesCombined, "my-wallet": Wallet, "send-money": Send,
  "cash-in": ArrowDownToLine, "cash-out": ArrowUpFromLine, "transaction-history": Clock3,
  "commission-history": CircleDollarSign, analytics: ChartNoAxesCombined,
  users: Users, "system-limits": SlidersHorizontal, profile: Settings,
  "change-pin": LockKeyhole, "change-password": LockKeyhole,
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { data: userData, isLoading: isUserLoading } = useUserInfoQuery();
  const location = useLocation();
  const navigate = useNavigate();
  const { isMobile, setOpenMobile } = useSidebar();
  const role = userData?.data?.role || "USER";
  const groups = getSidebarItems(role);
  const personalPaths = ["/user/overview", "/user/insights", "/user/my-wallet", "/user/transaction-history", "/user/profile"];
  const navMain = role === "USER" ? [{
    title: "Wallet",
    items: groups.flatMap(group => group.items).filter(item => personalPaths.includes(item.url))
      .map(item => item.url === "/user/transaction-history" ? { ...item, title: "Activity" } : item),
  }] : groups;

  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();
  const dispatch = useAppDispatch();

  const handleLogout = async () => {
    try {
      await logout(undefined).unwrap();
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      dispatch(authApi.util.resetApiState());
      navigate("/", { replace: true });
    } catch {
      toast.error("Could not sign out. Try again.");
    }
  };

  return (
    <Sidebar {...props}>
      <SidebarHeader className="h-16 justify-center border-b border-sidebar-border px-4">
        <Link to="/" className="flex min-w-0 items-center gap-2.5">
          <Logo />
          <span className="truncate text-base font-bold text-sidebar-foreground">
            Nimble Wallet
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent className="gap-0 px-2 py-2">
        {/* We create a SidebarGroup for each parent. */}
        {navMain.map((item) => (
          <SidebarGroup key={item.title}>
            <SidebarGroupLabel className="mb-1 text-xs font-semibold tracking-wide text-muted-foreground">
              {item.title}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {item.items.map((entry) => {
                  const section = entry.url.split("/").at(-1) ?? "";
                  const Icon = icons[section] ?? Wallet;
                  const isActive = location.pathname === entry.url || location.pathname.startsWith(entry.url + "/");
                  return (
                    <SidebarMenuItem key={entry.url}>
                      <SidebarMenuButton asChild isActive={isActive} tooltip={entry.title} className="h-10 rounded-lg px-2.5 data-[active=true]:text-sidebar-primary">
                        <Link to={entry.url} aria-current={isActive ? "page" : undefined} onClick={() => { if (isMobile) setOpenMobile(false); }}>
                          <Icon aria-hidden="true" />
                          <span>{entry.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      {/* <SidebarRail /> */}
      <SidebarFooter className="flex flex-row items-center gap-2.5 border-t border-sidebar-border px-3 py-3 text-sm">
        {!isUserLoading ? (
          <>
            <Avatar className="size-10 rounded-full">
              <AvatarImage src={userData?.data?.picture} alt="" />
              <AvatarFallback>
                {userData?.data?.name?.split(" ")[0][0]?.toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1 text-start">
              <p className="truncate font-medium text-foreground">
                {userData?.data?.name || "Unnamed User"}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {userData?.data?.email || "No email provided"}
              </p>
            </div>
            <Button
              disabled={isLoggingOut}
              variant="outline"
              size="icon"
              className="size-8 p-0"
              aria-label="Sign out"
              onClick={handleLogout}
            >
              <LogOut />
            </Button>
          </>
        ) : (
          <Skeleton className="h-10 w-full" />
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
