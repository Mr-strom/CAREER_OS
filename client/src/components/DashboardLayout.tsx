import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { useIsMobile } from "@/hooks/useMobile";
import { BriefcaseBusiness, CalendarDays, ChevronRight, FileText, LayoutDashboard, LogOut, Milestone, PanelLeft, Sparkles, UserRoundCheck } from "lucide-react";
import { CSSProperties, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { DashboardLayoutSkeleton } from "./DashboardLayoutSkeleton";

const menuItems = [
  { icon: LayoutDashboard, label: "Command center", path: "/" },
  { icon: Milestone, label: "Roadmap", path: "/roadmap" },
  { icon: CalendarDays, label: "Calendar", path: "/calendar" },
  { icon: BriefcaseBusiness, label: "Applications", path: "/applications" },
  { icon: FileText, label: "Resume studio", path: "/resume" },
  { icon: UserRoundCheck, label: "Profile & proof", path: "/profile" },
];

const DEFAULT_WIDTH = 276;

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarWidth, setSidebarWidth] = useState(() => Number(localStorage.getItem("careeros-sidebar-width")) || DEFAULT_WIDTH);
  const { loading, user } = useAuth();
  useEffect(() => localStorage.setItem("careeros-sidebar-width", String(sidebarWidth)), [sidebarWidth]);
  if (loading) return <DashboardLayoutSkeleton />;
  if (!user) return <PrivateWelcome />;
  return <SidebarProvider style={{ "--sidebar-width": `${sidebarWidth}px` } as CSSProperties}><CareerSidebar setSidebarWidth={setSidebarWidth}>{children}</CareerSidebar></SidebarProvider>;
}

function PrivateWelcome() {
  return <main className="welcome-shell">
    <section className="welcome-panel">
      <div className="welcome-radiance" />
      <div className="brand-lockup"><div className="brand-orb"><Sparkles size={17} /></div><span>CareerOS</span></div>
      <p className="eyebrow">Private career workspace</p>
      <h1>Make your next move<br /><em>intentional.</em></h1>
      <p className="welcome-copy">A focused command center for your roadmap, applications, proof of work, and career narrative. Your information stays in your private workspace.</p>
      <Button onClick={() => startLogin()} size="lg" className="welcome-cta">Enter your workspace <ChevronRight size={17} /></Button>
      <p className="welcome-note">AI drafts are always reviewable before you export or hand them off.</p>
    </section>
    <aside className="welcome-aside" aria-hidden="true">
      <div className="mini-card card-progress"><span>Career readiness</span><strong>Building momentum</strong><div className="mini-progress"><i /></div></div>
      <div className="mini-card card-list"><span>Next focus</span><b>Strengthen DSA proof</b><b>Polish a flagship build</b><b>Curate achievements</b></div>
      <div className="mini-card card-draft"><Sparkles size={16} /><span>Tailored application drafts</span></div>
    </aside>
  </main>;
}

function CareerSidebar({ children, setSidebarWidth }: { children: React.ReactNode; setSidebarWidth: (value: number) => void }) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const [resizing, setResizing] = useState(false);
  const asideRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  useEffect(() => {
    const move = (event: MouseEvent) => { if (resizing) setSidebarWidth(Math.min(360, Math.max(220, event.clientX - (asideRef.current?.getBoundingClientRect().left ?? 0)))); };
    const up = () => setResizing(false);
    window.addEventListener("mousemove", move); window.addEventListener("mouseup", up);
    return () => { window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up); };
  }, [resizing, setSidebarWidth]);
  return <>
    <div ref={asideRef} className="sidebar-wrap">
      <Sidebar collapsible="icon" className="career-sidebar border-r-0">
        <SidebarHeader className="career-sidebar-head"><div className="sidebar-brand"><div className="brand-orb"><Sparkles size={15} /></div><span>CareerOS</span><button className="sidebar-collapse" onClick={() => document.querySelector<HTMLButtonElement>("[data-sidebar='trigger']")?.click()} aria-label="Collapse navigation"><PanelLeft size={15} /></button></div></SidebarHeader>
        <SidebarContent className="career-sidebar-content"><p className="sidebar-kicker">Workspace</p><SidebarMenu>{menuItems.map(item => <SidebarMenuItem key={item.path}><SidebarMenuButton isActive={location === item.path} tooltip={item.label} onClick={() => setLocation(item.path)} className="career-menu-item"><item.icon size={17} /><span>{item.label}</span></SidebarMenuButton></SidebarMenuItem>)}</SidebarMenu></SidebarContent>
        <SidebarFooter className="career-sidebar-footer"><div className="sidebar-promise"><Sparkles size={14} /><span>One focused week at a time.</span></div><DropdownMenu><DropdownMenuTrigger asChild><button className="profile-switcher"><Avatar><AvatarFallback>{user?.name?.slice(0, 1).toUpperCase() || "Y"}</AvatarFallback></Avatar><span><b>{user?.name || "Your CareerOS"}</b><small>Private workspace</small></span></button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem onClick={logout} className="text-destructive"><LogOut size={15} /> Sign out</DropdownMenuItem></DropdownMenuContent></DropdownMenu></SidebarFooter>
      </Sidebar>
      <span onMouseDown={() => setResizing(true)} className="sidebar-resize" />
    </div>
    <SidebarInset className="career-inset">{isMobile && <header className="mobile-topbar"><SidebarTrigger /><span>CareerOS</span></header>}<main className="career-main">{children}</main></SidebarInset>
  </>;
}
