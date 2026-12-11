import PersonalWalletLayout from "@/components/layout/PersonalWalletLayout";
import { AppSidebar } from "@/components/app-sidebar";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { useBreadcrumbs } from "@/hooks/useBreadcrumbs";
import { ChevronRight } from "lucide-react";
import { Link, Outlet, useLocation } from "react-router";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../ui/breadcrumb";

export default function DashboardLayout() {
  const breadcrumbs = useBreadcrumbs();
  const { pathname } = useLocation();
  if (/^\/user(?:\/|$)/.test(pathname)) return <PersonalWalletLayout />;

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="min-w-0 bg-background">
        <header className="sticky top-0 z-50 flex h-16 w-full min-w-0 shrink-0 items-center gap-2 border-b border-border bg-card px-3 sm:px-5">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb className="min-w-0">
            <BreadcrumbList className="flex-wrap gap-1.5 text-xs sm:text-sm">
              {breadcrumbs.map((item, index) => (
                <div key={index} className="flex min-w-0 items-center">
                  {index > 0 && (
                    <BreadcrumbSeparator className="mr-1">
                      <ChevronRight />
                    </BreadcrumbSeparator>
                  )}
                  <BreadcrumbItem>
                    {item.href ? (
                      <BreadcrumbLink asChild>
                        <Link to={item.href}>{item.title}</Link>
                      </BreadcrumbLink>
                    ) : (
                      <BreadcrumbPage className="truncate font-semibold">{item.title}</BreadcrumbPage>
                    )}
                  </BreadcrumbItem>
                </div>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <div className="flex min-w-0 flex-1 flex-col gap-4 p-3 sm:p-5 lg:p-7">
          <div className="mx-auto w-full min-w-0 max-w-[90rem]"><Outlet /></div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
