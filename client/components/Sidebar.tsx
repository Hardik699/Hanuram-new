import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Settings,
  ChefHat,
  ChevronDown,
  FolderOpen,
  Users,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SidebarProps {
  isOpen: boolean;
  isMobile: boolean;
}

interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
  children?: MenuItem[];
}

const menuItems: MenuItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: <LayoutDashboard className="w-5 h-5" />,
    href: "/dashboard",
  },
  {
    id: "master-data",
    label: "Master Data",
    icon: <Settings className="w-5 h-5" />,
    children: [
      {
        id: "category",
        label: "Category",
        icon: <FolderOpen className="w-4 h-4" />,
        href: "/master-data/category",
      },
      {
        id: "subcategory",
        label: "Sub Category",
        icon: <FolderOpen className="w-4 h-4" />,
        href: "/master-data/subcategory",
      },
      {
        id: "unit",
        label: "Unit",
        icon: <Zap className="w-4 h-4" />,
        href: "/master-data/unit",
      },
      {
        id: "vendor",
        label: "Vendor",
        icon: <Users className="w-4 h-4" />,
        href: "/master-data/vendor",
      },
    ],
  },
  {
    id: "rm-management",
    label: "RM Management",
    icon: <Package className="w-5 h-5" />,
    href: "/rm-management",
  },
  {
    id: "recipe",
    label: "Raw Material Costing",
    icon: <ChefHat className="w-5 h-5" />,
    href: "/recipe",
  },
];

export function Sidebar({ isOpen, isMobile }: SidebarProps) {
  const location = useLocation();
  const [expandedItems, setExpandedItems] = useState<Set<string>>(
    new Set(["master-data"])
  );

  const toggleExpanded = (id: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  };

  const isActive = (href?: string) => {
    if (!href) return false;
    return location.pathname === href;
  };

  const isAnyChildActive = (item: MenuItem) => {
    if (!item.children) return false;
    return item.children.some((child) => isActive(child.href));
  };

  return (
    <aside
      className={cn(
        "fixed md:relative h-screen bg-sidebar border-r border-sidebar-border transition-all duration-300 flex flex-col z-30",
        isOpen ? "w-64" : "-translate-x-full md:w-20",
        !isMobile && "translate-x-0"
      )}
    >
      {/* Logo / Branding */}
      <div className="h-16 border-b border-sidebar-border flex items-center justify-center px-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-sidebar-primary rounded-lg">
            <Package className="w-5 h-5 text-sidebar-primary-foreground" />
          </div>
          {isOpen && (
            <div className="flex-1">
              <h1 className="font-bold text-sidebar-foreground text-sm">
                Admin
              </h1>
              <p className="text-xs text-sidebar-foreground/60">Dashboard</p>
            </div>
          )}
        </div>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-1">
        {menuItems.map((item) => (
          <div key={item.id}>
            {item.href ? (
              <Link
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium group",
                  isActive(item.href)
                    ? "bg-sidebar-accent text-sidebar-primary"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                )}
              >
                <span className="flex-shrink-0">{item.icon}</span>
                {isOpen && <span>{item.label}</span>}
              </Link>
            ) : (
              <>
                <button
                  onClick={() => toggleExpanded(item.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium group",
                    isAnyChildActive(item)
                      ? "bg-sidebar-accent text-sidebar-primary"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                  )}
                >
                  <span className="flex-shrink-0">{item.icon}</span>
                  {isOpen && (
                    <>
                      <span className="flex-1">{item.label}</span>
                      <ChevronDown
                        className={cn(
                          "w-4 h-4 transition-transform",
                          expandedItems.has(item.id) ? "rotate-180" : ""
                        )}
                      />
                    </>
                  )}
                </button>

                {/* Submenu */}
                {isOpen && expandedItems.has(item.id) && item.children && (
                  <div className="mt-1 space-y-1 ml-2">
                    {item.children.map((child) => (
                      <Link
                        key={child.id}
                        to={child.href || "#"}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-xs font-medium group",
                          isActive(child.href)
                            ? "bg-sidebar-primary text-sidebar-primary-foreground"
                            : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                        )}
                      >
                        <span className="flex-shrink-0">{child.icon}</span>
                        <span>{child.label}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </nav>

      {/* Footer Info */}
      {isOpen && (
        <div className="border-t border-sidebar-border p-4 text-xs text-sidebar-foreground/60">
          <p className="text-center">Admin Dashboard v1.0</p>
        </div>
      )}
    </aside>
  );
}
