import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { User, Bell, Lock, Mail, Phone, Save, Check } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useQueryClient, useMutation } from "@tanstack/react-query";

export default function UserSettings() {
  const [user, setUser] = useState(null);
  const [saved, setSaved] = useState(false);
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    bio: "",
    notifications_enabled: true,
    email_notifications: true,
    push_notifications: false
  });

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      setFormData({
        full_name: currentUser.full_name || "",
        email: currentUser.email || "",
        phone: currentUser.phone || "",
        bio: currentUser.bio || "",
        notifications_enabled: currentUser.notifications_enabled ?? true,
        email_notifications: currentUser.email_notifications ?? true,
        push_notifications: currentUser.push_notifications ?? false
      });
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      await base44.auth.updateMe(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['user']);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const { email, ...updateData } = formData; // Can't update email via updateMe
    updateMutation.mutate(updateData);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Settings</h1>
        <p className="text-slate-600">Manage your profile and notification preferences</p>
      </div>

      {/* Profile Information */}
      <Card className="bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5 text-blue-600" />
            Profile Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name</Label>
                <Input
                  id="full_name"
                  value={formData.full_name}
                  onChange={(e) => handleInputChange('full_name', e.target.value)}
                  placeholder="Your full name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  disabled
                  className="bg-slate-100 cursor-not-allowed"
                />
                <p className="text-xs text-slate-500">Email cannot be changed</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="+1 (555) 000-0000"
                />
              </div>

              <div className="space-y-2">
                <Label>Account Type</Label>
                <div className="flex items-center gap-2 h-10">
                  <Badge variant="outline" className="text-sm">
                    {user?.role === 'admin' ? 'Administrator' : 'User'}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={formData.bio}
                onChange={(e) => handleInputChange('bio', e.target.value)}
                placeholder="Tell us a bit about yourself..."
                rows={4}
              />
            </div>

            <div className="flex justify-end">
              <Button 
                type="submit" 
                className="bg-slate-900 hover:bg-slate-800"
                disabled={updateMutation.isPending}
              >
                {saved ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Saved!
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card className="bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-purple-600" />
            Notification Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-slate-600" />
              <div>
                <p className="font-medium text-slate-900">Email Notifications</p>
                <p className="text-sm text-slate-600">Receive updates about your listings and sales</p>
              </div>
            </div>
            <Switch
              checked={formData.email_notifications}
              onCheckedChange={(checked) => {
                handleInputChange('email_notifications', checked);
                updateMutation.mutate({ email_notifications: checked });
              }}
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-slate-600" />
              <div>
                <p className="font-medium text-slate-900">Push Notifications</p>
                <p className="text-sm text-slate-600">Get instant alerts for important events</p>
              </div>
            </div>
            <Switch
              checked={formData.push_notifications}
              onCheckedChange={(checked) => {
                handleInputChange('push_notifications', checked);
                updateMutation.mutate({ push_notifications: checked });
              }}
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-slate-600" />
              <div>
                <p className="font-medium text-slate-900">All Notifications</p>
                <p className="text-sm text-slate-600">Enable or disable all notifications</p>
              </div>
            </div>
            <Switch
              checked={formData.notifications_enabled}
              onCheckedChange={(checked) => {
                handleInputChange('notifications_enabled', checked);
                updateMutation.mutate({ notifications_enabled: checked });
              }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Security */}
      <Card className="bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-red-600" />
            Security
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert className="bg-blue-50 border-blue-200">
            <AlertDescription className="text-sm text-slate-700">
              Password management and two-factor authentication are handled through your Base44 account. 
              Visit the <a href="https://app.base44.com/dashboard" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-medium">Base44 Dashboard</a> to update your security settings.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}