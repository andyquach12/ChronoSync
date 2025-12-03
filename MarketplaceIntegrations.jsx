import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Settings, 
  CheckCircle, 
  AlertCircle, 
  RefreshCw,
  ExternalLink,
  Shield,
  Zap,
  TrendingUp
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import IntegrationCard from "../components/integrations/IntegrationCard";
import ConnectionDialog from "../components/integrations/ConnectionDialog";

// Import eBay OAuth function
import { base44 } from "@/api/base44Client";

const marketplaces = [
  {
    id: 'ebay',
    name: 'eBay',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/EBay_logo.svg/1200px-EBay_logo.svg.png',
    description: 'List and sync your watches to the world\'s largest marketplace',
    features: ['Automatic listing sync', 'Real-time inventory updates', 'Offer management', 'Performance analytics'],
    color: 'from-yellow-500 to-red-500',
    connected: false,
    comingSoon: false,
    stats: null
  },
  {
    id: 'chrono24',
    name: 'Chrono24',
    logo: 'https://cdn.chrono24.com/images/default/logo-chrono24-square.svg',
    description: 'Premier platform for luxury watch sales and collectors',
    features: ['Premium watch audience', 'International reach', 'Price comparison tools', 'Dealer protection'],
    color: 'from-blue-600 to-blue-800',
    connected: false,
    comingSoon: true,
    stats: null
  },
  {
    id: 'reddit',
    name: 'Reddit (r/watchexchange)',
    logo: 'https://cdn-icons-png.flaticon.com/512/2111/2111589.png',
    description: 'Engage with passionate watch collectors and enthusiasts',
    features: ['Direct community access', 'Low/no fees', 'Trust-based trading', 'Expert audience'],
    color: 'from-orange-500 to-red-600',
    connected: false,
    comingSoon: true,
    stats: null
  },
  {
    id: 'facebook',
    name: 'Facebook Marketplace',
    logo: 'https://cdn-icons-png.flaticon.com/512/5968/5968764.png',
    description: 'Local and social selling platform with massive reach',
    features: ['Local buyers', 'Social proof', 'Messenger integration', 'Free listings'],
    color: 'from-blue-500 to-blue-700',
    connected: false,
    comingSoon: false,
    stats: null
  }
];

export default function MarketplaceIntegrations() {
  const queryClient = useQueryClient();
  const [integrations, setIntegrations] = useState(marketplaces);
  const [selectedIntegration, setSelectedIntegration] = useState(null);
  const [showConnectionDialog, setShowConnectionDialog] = useState(false);
  const [autoSync, setAutoSync] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check authentication on mount and poll for new connections
  useEffect(() => {
    checkAuth();
    
    // Poll for connections every 3 seconds when in preview mode
    const isInIframe = window.self !== window.top;
    if (isInIframe) {
      const interval = setInterval(() => {
        console.log('🔄 Polling for new connections...');
        queryClient.invalidateQueries(['ebay-connections']);
      }, 3000);
      
      return () => clearInterval(interval);
    }
  }, [queryClient]); // ✅ Added queryClient to dependency array

  const checkAuth = async () => {
    try {
      const authenticated = await base44.auth.isAuthenticated();
      console.log('🔐 Authentication check result:', authenticated);
      setIsAuthenticated(authenticated);
      if (!authenticated) {
        console.log('❌ User not authenticated');
      } else {
        const user = await base44.auth.me();
        console.log('✅ User authenticated:', user?.email);
      }
    } catch (error) {
      console.error('❌ Auth check error:', error);
      setIsAuthenticated(false);
    }
  };

  // Load eBay connections from database - UPDATED to use user_email
  const { data: ebayConnections = [], isLoading: loadingConnections, refetch: refetchConnections } = useQuery({
    queryKey: ['ebay-connections'],
    queryFn: async () => {
      try {
        console.log('🔍 Fetching eBay connections...');
        const user = await base44.auth.me();
        console.log('👤 Current user:', user.email);
        
        // ✅ Filter by user_email instead of created_by
        const userConnections = await base44.entities.EbayConnection.filter({ user_email: user.email });
        console.log('✅ User eBay connections:', userConnections);
        
        return userConnections;
      } catch (error) {
        console.error('❌ Error loading eBay connections:', error);
        return [];
      }
    },
    enabled: isAuthenticated,
    refetchInterval: 5000, // Auto-refetch every 5 seconds
    refetchOnMount: 'always',
    refetchOnWindowFocus: true
  });

  // Load Facebook connections
  const { data: facebookConnections = [], refetch: refetchFacebookConnections } = useQuery({
    queryKey: ['facebook-connections'],
    queryFn: async () => {
      try {
        const user = await base44.auth.me();
        const connections = await base44.entities.FacebookConnection.filter({ user_email: user.email });
        return connections;
      } catch (error) {
        console.error('❌ Error loading Facebook connections:', error);
        return [];
      }
    },
    enabled: isAuthenticated,
    refetchInterval: 5000,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true
  });

  // Load eBay listings to get stats
  const { data: ebayListings = [] } = useQuery({
    queryKey: ['ebay-listings'],
    queryFn: async () => {
      try {
        const user = await base44.auth.me();
        const listings = await base44.entities.EbayListing.filter({ created_by: user.email });
        return listings;
      } catch (error) {
        console.error('Error loading eBay listings:', error);
        return [];
      }
    },
    enabled: isAuthenticated && ebayConnections.length > 0
  });

  // Update integrations when connections load
  useEffect(() => {
    console.log('🔄 ebayConnections changed:', ebayConnections);
    console.log('🔄 facebookConnections changed:', facebookConnections);
    
    setIntegrations(prev => prev.map(int => {
      if (int.id === 'ebay') {
        if (ebayConnections.length > 0) {
          const activeListings = ebayListings.filter(l => l.status === 'active').length;
          const totalViews = ebayListings.reduce((sum, l) => sum + (l.views || 0), 0);
          return {
            ...int,
            connected: true,
            connectionId: ebayConnections[0].id,
            stats: { listings: activeListings, views: totalViews, offers: 0 }
          };
        }
        return { ...int, connected: false, stats: null, connectionId: null };
      }
      if (int.id === 'facebook') {
        if (facebookConnections.length > 0) {
          return {
            ...int,
            connected: true,
            connectionId: facebookConnections[0].id,
            facebookName: facebookConnections[0].facebook_name,
            stats: { listings: 0, views: 0, offers: 0 }
          };
        }
        return { ...int, connected: false, stats: null, connectionId: null };
      }
      return int;
    }));
  }, [ebayConnections, ebayListings, facebookConnections]);

  const handleConnect = async (integration) => {
    if (integration.comingSoon) {
      return; // Don't allow connection for coming soon integrations
    }

    console.log('🔄 handleConnect called for:', integration.id);
    console.log('🔐 isAuthenticated:', isAuthenticated);

    // Check if user is authenticated first
    if (!isAuthenticated) {
      const shouldLogin = confirm('You need to be logged in to connect to marketplaces. Would you like to log in now?');
      if (shouldLogin) {
        base44.auth.redirectToLogin(window.location.href);
      }
      return;
    }

    // For eBay, use real OAuth flow
    if (integration.id === 'ebay') {
      setConnecting(true);
      try {
        console.log('🚀 Starting eBay OAuth flow...');
        const response = await base44.functions.invoke('ebayOAuthStart', {});
        
        console.log('📦 Response received:', response);
        
        if (response?.data?.error) {
          console.error('❌ Backend returned error:', response.data.error);
          alert('Error: ' + response.data.error + '\n\n' + (response.data.message || ''));
          setConnecting(false);
          return;
        }
        
        const authUrl = response?.data?.authUrl || response?.authUrl || response?.data?.data?.authUrl;
        
        console.log('🔗 Extracted authUrl:', authUrl);
        
        if (authUrl) {
          console.log('✅ Opening eBay OAuth in new window:', authUrl);
          
          // Open in new window/tab instead of redirecting
          const width = 600;
          const height = 700;
          const left = (window.screen.width / 2) - (width / 2);
          const top = (window.screen.height / 2) - (height / 2);
          
          const popup = window.open(
            authUrl,
            'eBay OAuth',
            `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`
          );
          
          if (!popup) {
            alert('Pop-up blocked! Please allow pop-ups for this site and try again.');
            setConnecting(false);
            return;
          }
          
          // Show a message to user
          alert('✅ A new window has opened for eBay authentication.\n\nAfter you authorize the app, the connection will appear here automatically.\n\nNote: You can close this alert and the connection will still work!');
          setConnecting(false);
          
        } else {
          console.error('❌ No authUrl found in response');
          alert('Failed to get eBay authorization URL. Check the browser console for details.');
          setConnecting(false);
        }
      } catch (error) {
        console.error('❌ Error calling ebayOAuthStart:', error);
        alert('Failed to start eBay OAuth: ' + error.message);
        setConnecting(false);
      }
    } else if (integration.id === 'facebook') {
      // Facebook OAuth flow - direct redirect (no backend function needed)
      const appId = '4377861969092892'; // META_APP_ID
      const redirectUri = encodeURIComponent('https://chronosyncapp.base44.app/api/apps/68d832c79be2db66d5c1de59/functions/facebookOAuthCallback');
      const scope = 'catalog_management,public_profile';
      const authUrl = `https://www.facebook.com/v20.0/dialog/oauth?client_id=${appId}&redirect_uri=${redirectUri}&scope=${scope}&response_type=code`;
      
      const width = 600;
      const height = 700;
      const left = (window.screen.width / 2) - (width / 2);
      const top = (window.screen.height / 2) - (height / 2);
      
      const popup = window.open(
        authUrl,
        'Facebook OAuth',
        `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`
      );
      
      if (!popup) {
        alert('Pop-up blocked! Please allow pop-ups for this site and try again.');
        return;
      }
      
      alert('✅ A new window has opened for Facebook authentication.\n\nAfter you authorize the app, the connection will appear here automatically.');
    } else {
      setSelectedIntegration(integration);
      setShowConnectionDialog(true);
    }
  };

  const handleDisconnect = async (integrationId) => {
    if (integrationId === 'ebay' && ebayConnections.length > 0) {
      const shouldDisconnect = confirm('Are you sure you want to disconnect your eBay account? This will not delete your listings.');
      if (!shouldDisconnect) return;
      
      try {
        await base44.entities.EbayConnection.delete(ebayConnections[0].id);
        queryClient.invalidateQueries(['ebay-connections']);
      } catch (error) {
        console.error('Error disconnecting eBay:', error);
        alert('Failed to disconnect eBay: ' + error.message);
      }
    } else if (integrationId === 'facebook' && facebookConnections.length > 0) {
      const shouldDisconnect = confirm('Are you sure you want to disconnect your Facebook account?');
      if (!shouldDisconnect) return;
      
      try {
        await base44.entities.FacebookConnection.delete(facebookConnections[0].id);
        queryClient.invalidateQueries(['facebook-connections']);
      } catch (error) {
        console.error('Error disconnecting Facebook:', error);
        alert('Failed to disconnect Facebook: ' + error.message);
      }
    } else {
      setIntegrations(prev => 
        prev.map(int => 
          int.id === integrationId 
            ? { ...int, connected: false, stats: null }
            : int
        )
      );
    }
  };

  const handleManage = (integrationId) => {
    // Navigate to the appropriate management page
    if (integrationId === 'ebay') {
      // Navigate to Listings page
      window.location.href = '/Listings';
    }
  };

  const handleConfirmConnection = () => {
    if (selectedIntegration) {
      setIntegrations(prev => 
        prev.map(int => 
          int.id === selectedIntegration.id 
            ? { ...int, connected: true, stats: { listings: 0, views: 0, offers: 0 } }
            : int
        )
      );
    }
    setShowConnectionDialog(false);
    setSelectedIntegration(null);
  };

  const connectedCount = integrations.filter(i => i.connected).length;

  return (
    <div className="space-y-6">
      {/* Connection Status Alert */}
      {isAuthenticated && (
        <Alert className="bg-blue-50 border-blue-200">
          <CheckCircle className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            <strong>Connection Status:</strong> Found {ebayConnections.length} eBay connection(s).
            {loadingConnections && ' Checking...'}
            {ebayConnections.length > 0 && (
              <span className="ml-2">
                ✅ Connected as: <strong>{ebayConnections[0].ebay_username}</strong>
              </span>
            )}
            <Button 
              variant="link" 
              size="sm" 
              onClick={() => {
                console.log('🔄 Manual refetch triggered');
                refetchConnections();
              }}
              className="ml-2 h-auto p-0 text-blue-600"
            >
              Refresh
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Authentication Warning */}
      {!isAuthenticated && (
        <Alert className="bg-red-50 border-red-200">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">
            <strong>Authentication Required</strong> - You must be logged in to connect marketplaces. 
            <Button 
              variant="link" 
              className="text-red-800 underline p-0 h-auto ml-1"
              onClick={() => base44.auth.redirectToLogin(window.location.href)}
            >
              Click here to log in
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium opacity-90">Connected Platforms</p>
                <p className="text-4xl font-bold mt-2">{connectedCount}</p>
                <p className="text-xs opacity-80 mt-1">of {integrations.filter(i => !i.comingSoon).length} available</p>
              </div>
              <CheckCircle className="w-12 h-12 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0 shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium opacity-90">Total Active Listings</p>
                <p className="text-4xl font-bold mt-2">
                  {integrations.reduce((sum, int) => sum + (int.stats?.listings || 0), 0)}
                </p>
                <p className="text-xs opacity-80 mt-1">across all platforms</p>
              </div>
              <TrendingUp className="w-12 h-12 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium opacity-90">Auto-Sync Status</p>
                <div className="flex items-center gap-3 mt-2">
                  <Switch
                    checked={autoSync}
                    onCheckedChange={setAutoSync}
                    className="data-[state=checked]:bg-white"
                  />
                  <span className="text-2xl font-bold">
                    {autoSync ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
                <p className="text-xs opacity-80 mt-1">Real-time inventory sync</p>
              </div>
              <RefreshCw className={`w-12 h-12 opacity-80 ${autoSync ? 'animate-spin' : ''}`} style={{ animationDuration: '3s' }} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Marketplace Integration Cards */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-6">Available Marketplaces</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {integrations.map(integration => (
            <IntegrationCard
              key={integration.id}
              integration={integration}
              onConnect={() => handleConnect(integration)}
              onDisconnect={() => handleDisconnect(integration.id)}
              onManage={() => handleManage(integration.id)}
            />
          ))}
        </div>
      </div>

      {/* Security & Settings */}
      <Card className="bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-600" />
            Security & Sync Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="font-semibold text-slate-900">Sync Preferences</h4>
              
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div>
                  <p className="font-medium text-sm">Auto-sync inventory</p>
                  <p className="text-xs text-slate-600">Update listings automatically</p>
                </div>
                <Switch checked={autoSync} onCheckedChange={setAutoSync} />
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div>
                  <p className="font-medium text-sm">Price synchronization</p>
                  <p className="text-xs text-slate-600">Keep prices consistent across platforms</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div>
                  <p className="font-medium text-sm">Notification alerts</p>
                  <p className="text-xs text-slate-600">Get notified of new offers</p>
                </div>
                <Switch defaultChecked />
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-slate-900">Security</h4>
              
              <Alert>
                <Shield className="h-4 w-4" />
                <AlertDescription className="text-sm">
                  All API credentials are encrypted and stored securely. We never share your data with third parties.
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Label>API Request Limit</Label>
                <Input type="number" defaultValue="100" disabled className="bg-slate-100" />
                <p className="text-xs text-slate-600">Requests per hour per platform</p>
              </div>

              <Button variant="outline" className="w-full">
                <Settings className="w-4 h-4 mr-2" />
                Advanced Settings
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Connection Dialog */}
      {selectedIntegration && (
        <ConnectionDialog
          isOpen={showConnectionDialog}
          onClose={() => {
            setShowConnectionDialog(false);
            setSelectedIntegration(null);
          }}
          integration={selectedIntegration}
          onConfirm={handleConfirmConnection}
        />
      )}
    </div>
  );
}