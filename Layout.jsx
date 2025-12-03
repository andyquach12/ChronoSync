

import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Package,
  List,
  BarChart3,
  Users,
  Settings,
  Bell,
  Search,
  Watch,
  Globe,
  Plug,
  LogOut,
  LogIn,
  Target,
  Presentation,
  Map // Added Map icon
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

const navigationItems = [
  {
    title: "Dashboard",
    url: createPageUrl("Dashboard"),
    icon: LayoutDashboard,
  },
  {
    title: "Inventory",
    url: createPageUrl("Inventory"),
    icon: Package,
  },
  {
    title: "Listings",
    url: createPageUrl("Listings"),
    icon: List,
  },
  {
    title: "Procurement",
    url: createPageUrl("Procurement"),
    icon: Target,
  },
  {
    title: "Analytics",
    url: createPageUrl("Analytics"),
    icon: BarChart3,
  },
  {
    title: "Integrations",
    url: createPageUrl("MarketplaceIntegrations"),
    icon: Plug,
  },
  {
    title: "Website",
    url: createPageUrl("Website"),
    icon: Globe,
  },
  {
    title: "CRM",
    url: createPageUrl("CRM"),
    icon: Users,
  },
  {
    title: "Settings",
    url: createPageUrl("Settings"),
    icon: Settings,
  }
];

const adminNavigationItems = [
  {
    title: "User Management",
    url: createPageUrl("UserManagement"),
    icon: Users,
  },
  {
    title: "Landing Page",
    url: createPageUrl("LandingPage"),
    icon: Presentation,
  },
  {
    title: "User Journey", // Added User Journey
    url: createPageUrl("UserJourney"),
    icon: Map,
  }
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [impersonating, setImpersonating] = useState(null);

  useEffect(() => {
    checkAuth();
    checkImpersonation();
  }, []);

  const checkAuth = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    } catch (error) {
      setUser(null);
    } finally {
      setIsLoadingAuth(false);
    }
  };

  const checkImpersonation = () => {
    const impersonatedId = localStorage.getItem('impersonated_user_id');
    if (impersonatedId) {
      setImpersonating({
        id: impersonatedId,
        email: localStorage.getItem('impersonated_user_email'),
        name: localStorage.getItem('impersonated_user_name')
      });
    }
  };

  // Fetch real stats data
  const { data: listings = [] } = useQuery({
    queryKey: ['user-listings', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return await base44.entities.Listing.filter({ created_by: user.email });
    },
    enabled: !!user
  });

  const { data: sales = [] } = useQuery({
    queryKey: ['user-sales', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return await base44.entities.Sale.filter({ created_by: user.email });
    },
    enabled: !!user
  });

  // Calculate stats
  const activeListings = listings.filter(l => l.status === 'active').length;

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthSales = sales.filter(sale => {
    const saleDate = new Date(sale.sale_date);
    return saleDate.getMonth() === currentMonth && saleDate.getFullYear() === currentYear;
  });
  const monthRevenue = monthSales.reduce((sum, sale) => sum + (sale.sale_price || 0), 0);

  const handleStopImpersonating = () => {
    localStorage.removeItem('impersonated_user_id');
    localStorage.removeItem('impersonated_user_email');
    localStorage.removeItem('impersonated_user_name');
    window.location.href = '/user-management';
  };

  const handleLogout = () => {
    base44.auth.logout();
  };

  const handleLogin = () => {
    base44.auth.redirectToLogin();
  };

  const getUserInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  // Display name logic
  const displayPageName = currentPageName === 'MarketplaceIntegrations'
    ? 'Marketplace Integrations'
    : currentPageName === 'UserJourney' // Added UserJourney mapping
    ? 'User Journey'
    : currentPageName;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <style>
        {`
          :root {
            --primary: 15 23 42;
            --primary-foreground: 248 250 252;
            --secondary: 226 232 240;
            --secondary-foreground: 30 41 59;
            --accent: 148 163 184;
            --accent-foreground: 15 23 42;
            --muted: 241 245 249;
            --muted-foreground: 100 116 139;
            --border: 226 232 240;
            --ring: 15 23 42;
          }
          
          /* Remove ALL button hover color highlights globally */
          button:hover,
          button:hover *,
          button:focus,
          button:active,
          a:hover,
          a:focus,
          [role="button"]:hover,
          [role="button"]:focus {
            color: inherit !important;
          }
          
          /* Prevent background color changes on hover */
          button:hover,
          button:focus,
          button:active {
            background-color: inherit !important;
          }
          
          /* Specifically target all button variants */
          button[class*="variant"]:hover,
          button[class*="outline"]:hover,
          button[class*="ghost"]:hover,
          button[class*="secondary"]:hover {
            background-color: inherit !important;
            border-color: inherit !important;
            color: inherit !important;
          }
          
          /* Remove any pink/accent color on hover */
          *:hover {
            accent-color: inherit !important;
          }
          
          /* Change placeholder text color to light gray */
          input::placeholder,
          textarea::placeholder,
          select::placeholder,
          input::-webkit-input-placeholder,
          textarea::-webkit-input-placeholder,
          input::-moz-placeholder,
          textarea::-moz-placeholder,
          input:-ms-input-placeholder,
          textarea:-ms-input-placeholder {
            color: #9ca3af !important;
            opacity: 1 !important;
          }
        `}
      </style>
      <SidebarProvider>
        <div className="flex w-full">
          <Sidebar className="border-r border-slate-200/60 bg-white/95 backdrop-blur-sm">
            <SidebarHeader className="border-b border-slate-200/60 p-6">
              <div className="flex items-center gap-3">
                <img
                  src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68d832c79be2db66d5c1de59/7c6186584_ChatGPTImageOct10202510_16_14AM.png"
                  alt="ChronoSync Logo"
                  className="w-12 h-12 object-contain"
                />
                <div>
                  <h2 className="text-xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
                    ChronoSync
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">Watch Sales Platform</p>
                </div>
              </div>
            </SidebarHeader>

            <SidebarContent className="p-3">
              <SidebarGroup>
                <SidebarGroupLabel className="text-xs font-semibold text-slate-600 uppercase tracking-wider px-3 py-2">
                  Navigation
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu className="space-y-1">
                    {navigationItems.map((item) => (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                          asChild
                          className={`group px-3 py-2.5 rounded-xl transition-all duration-200 hover:bg-slate-100 hover:shadow-sm ${
                            location.pathname === item.url
                              ? 'bg-slate-900 text-white shadow-lg hover:bg-slate-800'
                              : 'text-slate-700'
                          }`}
                        >
                          <Link to={item.url} className="flex items-center gap-3">
                            <item.icon className={`w-5 h-5 transition-colors ${
                              location.pathname === item.url ? 'text-white' : 'text-slate-500 group-hover:text-slate-700'
                            }`} />
                            <span className="font-medium">{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>

              {/* Admin Section */}
              {user?.role === 'admin' && (
                <SidebarGroup className="mt-6">
                  <SidebarGroupLabel className="text-xs font-semibold text-purple-600 uppercase tracking-wider px-3 py-2">
                    Admin Tools
                  </SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu className="space-y-1">
                      {adminNavigationItems.map((item) => (
                        <SidebarMenuItem key={item.title}>
                          <SidebarMenuButton
                            asChild
                            className={`group px-3 py-2.5 rounded-xl transition-all duration-200 hover:bg-purple-100 hover:shadow-sm ${
                              location.pathname === item.url
                                ? 'bg-purple-600 text-white shadow-lg hover:bg-purple-700'
                                : 'text-slate-700'
                            }`}
                          >
                            <Link to={item.url} className="flex items-center gap-3">
                              <item.icon className={`w-5 h-5 transition-colors ${
                                location.pathname === item.url ? 'text-white' : 'text-purple-500 group-hover:text-purple-700'
                              }`} />
                              <span className="font-medium">{item.title}</span>
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              )}

              <SidebarGroup className="mt-8">
                <SidebarGroupLabel className="text-xs font-semibold text-slate-600 uppercase tracking-wider px-3 py-2">
                  Quick Stats
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <div className="px-3 space-y-3">
                    <div className="p-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg border border-emerald-100">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-slate-700">Active Listings</span>
                        <Badge className="bg-emerald-100 text-emerald-800 font-semibold">
                          {activeListings}
                        </Badge>
                      </div>
                    </div>
                    <div className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-slate-700">This Month</span>
                        <Badge className="bg-blue-100 text-blue-800 font-semibold">
                          ${monthRevenue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t border-slate-200/60 p-4">
              {isLoadingAuth ? (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-200 rounded-full animate-pulse" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-200 rounded animate-pulse" />
                    <div className="h-3 bg-slate-200 rounded w-2/3 animate-pulse" />
                  </div>
                </div>
              ) : user ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-slate-700 to-slate-800 rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">
                        {getUserInitials(user.full_name)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900 text-sm truncate">
                        {user.full_name || 'User'}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    </div>
                  </div>
                  <Button
                    onClick={handleLogout}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start text-slate-600 hover:text-red-600 hover:border-red-300"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Log Out
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={handleLogin}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white"
                >
                  <LogIn className="w-4 h-4 mr-2" />
                  Log In
                </Button>
              )}
            </SidebarFooter>
          </Sidebar>

          <main className="flex-1 flex flex-col">
            {/* Impersonation Banner */}
            {impersonating && (
              <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-3 flex items-center justify-between shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  <span className="font-semibold">
                    🎭 Impersonating: {impersonating.name} ({impersonating.email})
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleStopImpersonating}
                  className="bg-white text-amber-700 hover:bg-amber-50 border-white"
                >
                  Stop Impersonating
                </Button>
              </div>
            )}

            {/* Header */}
            <header className="bg-white/95 backdrop-blur-sm border-b border-slate-200/60 px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <SidebarTrigger className="md:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors" />
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900">{displayPageName}</h1>
                    <p className="text-sm text-slate-500">Manage your watch business professionally</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="relative hidden md:block">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      placeholder="Search watches, customers..."
                      className="pl-10 w-64 bg-slate-50 border-slate-200 focus:bg-white transition-colors"
                    />
                  </div>
                  <Button variant="ghost" size="icon" className="relative hover:bg-slate-100">
                    <Bell className="w-5 h-5 text-slate-600" />
                    <Badge className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs flex items-center justify-center">
                      3
                    </Badge>
                  </Button>
                </div>
              </div>
            </header>

            {/* Main content */}
            <div className="flex-1 overflow-auto p-6">
              {children}
            </div>
          </main>
        </div>
      </SidebarProvider>
    </div>
  );
}

