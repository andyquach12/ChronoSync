import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Copy, Check, ExternalLink, Code, Webhook, Settings as SettingsIcon, Shield } from "lucide-react";

const APP_URL = "https://chronosyncapp.base44.app";

const functions = [
  {
    name: "ebayOAuthStart",
    description: "Initiates eBay OAuth flow - redirects users to eBay authorization",
    endpoint: `${APP_URL}/api/functions/ebayOAuthStart`,
    usage: "Call from frontend when user clicks 'Connect eBay'",
    method: "POST"
  },
  {
    name: "ebayOAuthCallback",
    description: "Handles eBay OAuth callback and exchanges code for tokens",
    endpoint: `${APP_URL}/api/functions/ebayOAuthCallback`,
    usage: "Set this as your eBay OAuth Redirect URI in eBay Developer Center",
    method: "GET",
    important: true
  },
  {
    name: "ebayWebhook",
    description: "Receives eBay webhook notifications (orders, account deletion, etc.)",
    endpoint: `${APP_URL}/api/functions/ebayWebhook`,
    usage: "Set this as your Marketplace Account Deletion endpoint in eBay Developer Center",
    method: "GET/POST",
    important: true
  },
  {
    name: "ebayRefreshToken",
    description: "Refreshes expired eBay access tokens",
    endpoint: `${APP_URL}/api/functions/ebayRefreshToken`,
    usage: "Called automatically before eBay API requests",
    method: "POST"
  },
  {
    name: "ebayCreateListing",
    description: "Creates and publishes a watch listing on eBay",
    endpoint: `${APP_URL}/api/functions/ebayCreateListing`,
    usage: "Call when pushing a watch to eBay marketplace",
    method: "POST"
  },
  {
    name: "ebaySyncOrders",
    description: "Syncs recent orders from eBay to your database",
    endpoint: `${APP_URL}/api/functions/ebaySyncOrders`,
    usage: "Call periodically or after receiving order webhooks",
    method: "POST"
  }
];

const environmentVariables = [
  { name: "EBAY_CLIENT_ID", status: "set", description: "Your eBay App ID (Client ID)" },
  { name: "EBAY_CLIENT_SECRET", status: "set", description: "Your eBay Cert ID (Client Secret)" },
  { name: "EBAY_DEV_ID", status: "set", description: "Your eBay Dev ID" },
  { name: "EBAY_REDIRECT_URI", status: "set", description: "OAuth callback URL (use ebayOAuthCallback endpoint)" },
  { name: "EBAY_ENV", status: "set", description: "Environment: 'sandbox' or 'production'" },
  { name: "EBAY_WEBHOOK_TOKEN", status: "optional", description: "Token to validate webhook requests" }
];

export default function AdminSettings() {
  const [copiedEndpoint, setCopiedEndpoint] = useState("");

  const copyToClipboard = (text, name) => {
    navigator.clipboard.writeText(text);
    setCopiedEndpoint(name);
    setTimeout(() => setCopiedEndpoint(""), 2000);
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Admin Settings</h1>
          <p className="text-slate-600">Function endpoints and environment variables for your integrations</p>
        </div>
        <Badge className="bg-purple-600 text-white">
          <Shield className="w-3 h-3 mr-1" />
          Admin Access
        </Badge>
      </div>

      {/* App Info */}
      <Card className="bg-gradient-to-br from-slate-50 to-slate-100 border-slate-200/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-slate-700" />
            App Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-white rounded-lg">
            <div>
              <p className="text-sm font-semibold text-slate-700">App URL</p>
              <p className="text-sm text-slate-600 font-mono">{APP_URL}</p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => copyToClipboard(APP_URL, "app-url")}
            >
              {copiedEndpoint === "app-url" ? (
                <Check className="w-4 h-4 text-green-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Function Endpoints */}
      <Card className="bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="w-5 h-5 text-blue-600" />
            Backend Function Endpoints
          </CardTitle>
          <p className="text-sm text-slate-600 mt-2">
            These are your deployed backend function URLs. Use them for eBay configuration and API calls.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {functions.map((func) => (
            <div
              key={func.name}
              className={`p-4 border-2 rounded-xl transition-all ${
                func.important
                  ? "border-amber-300 bg-amber-50"
                  : "border-slate-200 bg-slate-50 hover:bg-slate-100"
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-slate-900">{func.name}</h3>
                    <Badge variant="outline" className="text-xs">
                      {func.method}
                    </Badge>
                    {func.important && (
                      <Badge className="bg-amber-500 text-white text-xs">
                        Required for eBay
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 mb-2">{func.description}</p>
                  <p className="text-xs text-slate-500 italic">💡 {func.usage}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-3">
                <Input
                  value={func.endpoint}
                  readOnly
                  className="font-mono text-xs bg-white"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyToClipboard(func.endpoint, func.name)}
                  className="flex-shrink-0"
                >
                  {copiedEndpoint === func.name ? (
                    <>
                      <Check className="w-4 h-4 mr-1 text-green-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-1" />
                      Copy
                    </>
                  )}
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* eBay Configuration Instructions */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-900">
            <Webhook className="w-5 h-5" />
            eBay Developer Center Setup
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert className="bg-white border-blue-200">
            <AlertDescription className="text-sm text-slate-700 space-y-3">
              <p className="font-semibold text-blue-900">Step 1: Configure OAuth Redirect URI</p>
              <ol className="list-decimal ml-5 space-y-2">
                <li>Go to <a href="https://developer.ebay.com/my/auth" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">eBay Developer → Auth & Auth</a></li>
                <li>Find your app (ChronoSync)</li>
                <li>Under "OAuth Redirect URIs", add:</li>
              </ol>
              <div className="flex items-center gap-2 ml-5">
                <code className="px-3 py-2 bg-slate-100 rounded flex-1 text-xs">
                  {`${APP_URL}/api/functions/ebayOAuthCallback`}
                </code>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyToClipboard(`${APP_URL}/api/functions/ebayOAuthCallback`, "oauth-uri")}
                >
                  {copiedEndpoint === "oauth-uri" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>

              <p className="font-semibold text-blue-900 mt-6">Step 2: Configure Webhook Endpoint</p>
              <ol className="list-decimal ml-5 space-y-2">
                <li>Go to <a href="https://developer.ebay.com/my/notifications" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">eBay Developer → Notifications</a></li>
                <li>Under "Marketplace Account Deletion", add:</li>
              </ol>
              <div className="flex items-center gap-2 ml-5">
                <code className="px-3 py-2 bg-slate-100 rounded flex-1 text-xs">
                  {`${APP_URL}/api/functions/ebayWebhook`}
                </code>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyToClipboard(`${APP_URL}/api/functions/ebayWebhook`, "webhook-uri")}
                >
                  {copiedEndpoint === "webhook-uri" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
              <p className="text-xs ml-5">Create a verification token (any random string) and add it to your environment variables as <code>EBAY_WEBHOOK_TOKEN</code></p>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Environment Variables */}
      <Card className="bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-purple-600" />
            Environment Variables Status
          </CardTitle>
          <p className="text-sm text-slate-600 mt-2">
            All environment variables are configured ✅
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {environmentVariables.map((variable) => (
              <div
                key={variable.name}
                className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <code className="font-mono text-sm font-semibold text-slate-900">
                      {variable.name}
                    </code>
                    {variable.status === "set" && (
                      <Badge className="bg-emerald-100 text-emerald-800 text-xs">
                        <Check className="w-3 h-3 mr-1" />
                        Set
                      </Badge>
                    )}
                    {variable.status === "optional" && (
                      <Badge variant="outline" className="text-xs">
                        Optional
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-slate-600">{variable.description}</p>
                  {variable.name === "EBAY_REDIRECT_URI" && (
                    <code className="text-xs text-slate-500 mt-1 block">
                      Value: {`${APP_URL}/api/functions/ebayOAuthCallback`}
                    </code>
                  )}
                  {variable.name === "EBAY_ENV" && (
                    <code className="text-xs text-slate-500 mt-1 block">
                      Value: sandbox
                    </code>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Links */}
      <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200">
        <CardHeader>
          <CardTitle className="text-indigo-900">Quick Links</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => window.open('https://developer.ebay.com/my/keys', '_blank')}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              eBay Developer Center - Keys
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => window.open('https://developer.ebay.com/my/auth', '_blank')}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              eBay Developer Center - OAuth
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => window.open('https://developer.ebay.com/my/notifications', '_blank')}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              eBay Developer Center - Webhooks
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => window.open('https://app.base44.com/dashboard', '_blank')}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Base44 Dashboard - Environment Variables
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}