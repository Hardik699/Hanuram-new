import { useEffect, useState } from "react";
import { LogOut } from "lucide-react";
import { logoutUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();
  const [dbStatus, setDbStatus] = useState<{
    connected: boolean;
    message: string;
  }>({ connected: false, message: "Checking..." });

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

  return (
    <div className="flex h-screen bg-background">
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="border-b border-border bg-card">
          <div className="flex items-center justify-between h-16 px-6">
            <div>
              <h1 className="text-xl font-bold text-foreground">Dashboard</h1>
            </div>

            {/* DB Status Indicator */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div
                  className={`w-3 h-3 rounded-full ${
                    dbStatus.connected ? "bg-success" : "bg-destructive"
                  } ${dbStatus.connected ? "animate-pulse-subtle" : ""}`}
                ></div>
                <span className="text-sm text-muted-foreground">
                  {dbStatus.connected ? "DB Connected" : "DB Disconnected"}
                </span>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="gap-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto">
          <div className="h-full flex items-center justify-center p-6">
            <div className="text-center max-w-md">
              <div className="mb-6">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-primary-100 rounded-full mb-4">
                  <span className="text-4xl">🚀</span>
                </div>
              </div>

              <h2 className="text-2xl font-bold mb-2">Dashboard Coming Soon</h2>
              <p className="text-muted-foreground mb-6">
                We are working on building your admin dashboard. Please navigate
                using the sidebar to access different sections.
              </p>

              <div className="inline-block px-4 py-2 bg-primary-50 border border-primary-200 rounded-lg">
                <p className="text-sm text-primary">
                  ✅ Database connection is active
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
