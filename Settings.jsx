import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import AdminSettings from "./AdminSettings";
import UserSettings from "./UserSettings";
import { Loader2 } from "lucide-react";

export default function Settings() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    } catch (error) {
      console.error("Error loading user:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-slate-400 animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Loading settings...</p>
        </div>
      </div>
    );
  }

  // Route to appropriate settings page based on role
  if (user?.role === 'admin') {
    return <AdminSettings />;
  }

  return <UserSettings />;
}