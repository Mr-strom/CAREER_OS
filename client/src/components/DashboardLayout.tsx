import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { useIsMobile } from "@/hooks/useMobile";
import { localRepository } from "@/lib/repository";
import { CareerProfile } from "@/lib/types";
import { BriefcaseBusiness, CalendarDays, CheckCircle2, Compass, FileText, LayoutDashboard, Milestone, PanelLeft, RotateCcw, Settings, ShieldCheck, Sparkles, UserRoundCheck } from "lucide-react";
import { CSSProperties, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";

const menuItems = [
  { icon: LayoutDashboard, label: "Today's focus", path: "/" },
  { icon: Compass, label: "Career Plan", path: "/plan" },
  { icon: Milestone, label: "Roadmap", path: "/roadmap" },
  { icon: CalendarDays, label: "Calendar", path: "/calendar" },
  { icon: BriefcaseBusiness, label: "Applications", path: "/applications" },
  { icon: FileText, label: "Resume studio", path: "/resume" },
  { icon: UserRoundCheck, label: "Profile & proof", path: "/profile" },
  { icon: RotateCcw, label: "Weekly reset", path: "/reset" },
  { icon: Settings, label: "Settings", path: "/settings" },
];

const DEFAULT_WIDTH = 276;

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarWidth, setSidebarWidth] = useState(() => Number(localStorage.getItem("careeros-sidebar-width")) || DEFAULT_WIDTH);
  const [profile, setProfile] = useState<CareerProfile | null>(null);

  useEffect(() => {
    localStorage.setItem("careeros-sidebar-width", String(sidebarWidth));
  }, [sidebarWidth]);

  useEffect(() => {
    localRepository.getDashboardData().then((data) => {
      setProfile(data.profile);
    });
  }, []);

  return (
    <SidebarProvider style={{ "--sidebar-width": `${sidebarWidth}px` } as CSSProperties}>
      <CareerSidebar profile={profile} setSidebarWidth={setSidebarWidth}>
        {children}
      </CareerSidebar>
    </SidebarProvider>
  );
}

function CareerSidebar({
  children,
  profile,
  setSidebarWidth,
}: {
  children: React.ReactNode;
  profile: CareerProfile | null;
  setSidebarWidth: (value: number) => void;
}) {
  const [location, setLocation] = useLocation();
  const [resizing, setResizing] = useState(false);
  const asideRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    const move = (event: MouseEvent) => {
      if (resizing) {
        setSidebarWidth(Math.min(360, Math.max(220, event.clientX - (asideRef.current?.getBoundingClientRect().left ?? 0))));
      }
    };
    const up = () => setResizing(false);
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
    };
  }, [resizing, setSidebarWidth]);

  const initials = profile?.fullName
    ? profile.fullName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "RK";

  return (
    <>
      <div ref={asideRef} className="sidebar-wrap">
        <Sidebar collapsible="icon" className="career-sidebar border-r-0">
          <SidebarHeader className="career-sidebar-head">
            <div className="sidebar-brand">
              <div className="brand-orb">
                <Sparkles size={15} />
              </div>
              <span>CareerOS</span>
              <button
                className="sidebar-collapse"
                onClick={() => document.querySelector<HTMLButtonElement>("[data-sidebar='trigger']")?.click()}
                aria-label="Collapse navigation"
              >
                <PanelLeft size={15} />
              </button>
            </div>
          </SidebarHeader>

          <SidebarContent className="career-sidebar-content">
            <p className="sidebar-kicker">Workspace</p>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton
                    isActive={location === item.path}
                    tooltip={item.label}
                    onClick={() => setLocation(item.path)}
                    className="career-menu-item"
                  >
                    <item.icon size={17} />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>

          <SidebarFooter className="career-sidebar-footer">
            <div className="sidebar-promise">
              <ShieldCheck size={14} />
              <span>Private offline workspace</span>
            </div>
            <button onClick={() => setLocation("/profile")} className="profile-switcher">
              <Avatar>
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <span>
                <b>{profile?.fullName || "Rishik P Kumar"}</b>
                <small>{profile?.branch ? "B.E. AI & DS (2028)" : "CMRIT 2028"}</small>
              </span>
            </button>
          </SidebarFooter>
        </Sidebar>
        <span onMouseDown={() => setResizing(true)} className="sidebar-resize" />
      </div>

      <SidebarInset className="career-inset">
        {isMobile && (
          <header className="mobile-topbar">
            <SidebarTrigger />
            <span>CareerOS</span>
          </header>
        )}
        <main className="career-main">{children}</main>
      </SidebarInset>
    </>
  );
}
