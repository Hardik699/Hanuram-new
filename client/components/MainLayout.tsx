import { ReactNode, useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Menu, X, LogOut, Database } from "lucide-react";
import { logoutUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Sidebar } from "./Sidebar";

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [dbStatus, setDbStatus] = useState<{
    connected: boolean;
    message: string;
  }>({ connected: false, message: "Checking..." });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth < 768) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    checkDBStatus();
    const interval = setInterval(checkDBStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const checkDBStatus = async () => {
    try {
      const response = await fetch("/api/db-status");
      const data = await response.json();
      setDbStatus(data);
    } catch (error) {
      setDbStatus({
        connected: false,
        message: "Unable to connect to database",
      });
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    navigate("/login");
  };

  const getPageTitle = () => {
    const pathSegments = location.pathname.split("/").filter(Boolean);
    if (pathSegments.length === 0) return "Dashboard";
    return pathSegments[pathSegments.length - 1]
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} isMobile={isMobile} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="border-b border-border bg-card sticky top-0 z-40">
          <div className="flex items-center justify-between h-16 px-4 md:px-6">
            {/* Left: Menu Toggle */}
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() =>
                  isMobile ? setSidebarOpen(!sidebarOpen) : null
                }
                className={isMobile ? "" : "hidden"}
              >
                {sidebarOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </Button>
              <h1 className="text-lg md:text-xl font-bold text-foreground">
                {getPageTitle()}
              </h1>
            </div>

            {/* Right: Status & Logout */}
            <div className="flex items-center gap-3 md:gap-4">
              {/* DB Status Indicator */}
              <div className="flex items-center gap-2">
                <div
                  className={`w-2 h-2 md:w-3 md:h-3 rounded-full ${
                    dbStatus.connected ? "bg-success" : "bg-destructive"
                  } ${dbStatus.connected ? "animate-pulse-subtle" : ""}`}
                ></div>
                <span className="text-xs md:text-sm text-muted-foreground hidden sm:inline">
                  {dbStatus.connected ? "DB Connected" : "DB Disconnected"}
                </span>
              </div>

              {/* Logout Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}
    </div>
  );
}
