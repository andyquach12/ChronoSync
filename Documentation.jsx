import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Copy, Download, Lock, FileCode, Database, Layout, Blocks, Cpu, Bot } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentationPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const downloadFile = (content, filename) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`${filename} downloaded`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-slate-300 border-t-slate-900 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="flex items-center justify-center h-96">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lock className="w-8 h-8 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Access Denied</h2>
              <p className="text-slate-600 mb-4">
                This page is only accessible to administrators.
              </p>
              <Alert className="bg-amber-50 border-amber-200">
                <AlertDescription className="text-amber-800 text-sm">
                  If you believe you should have access, please contact your system administrator.
                </AlertDescription>
              </Alert>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const entities = {
    Watch: `{
  "name": "Watch",
  "type": "object",
  "properties": {
    "brand": { "type": "string", "description": "Watch brand" },
    "model": { "type": "string", "description": "Watch model name" },
    "reference": { "type": "string", "description": "Reference number" },
    "year": { "type": "integer", "description": "Year of manufacture" },
    "condition": {
      "type": "string",
      "enum": ["excellent", "very_good", "good", "fair", "poor"]
    },
    "purchase_price": { "type": "number" },
    "asking_price": { "type": "number" },
    "description": { "type": "string" },
    "photos": { "type": "array", "items": { "type": "string" } },
    "status": {
      "type": "string",
      "enum": ["available", "listed", "pending_sale", "sold"],
      "default": "available"
    },
    "box_papers": { "type": "boolean" },
    "movement": { "type": "string" },
    "case_size": { "type": "string" }
  },
  "required": ["brand", "model", "asking_price"]
}`,
    Listing: `{
  "name": "Listing",
  "type": "object",
  "properties": {
    "watch_id": { "type": "string" },
    "title": { "type": "string" },
    "description": { "type": "string" },
    "price": { "type": "number" },
    "platforms": { "type": "array", "items": { "type": "string" } },
    "status": {
      "type": "string",
      "enum": ["active", "paused", "sold", "expired"],
      "default": "active"
    },
    "views": { "type": "integer", "default": 0 },
    "offers_received": { "type": "integer", "default": 0 },
    "listing_date": { "type": "string", "format": "date" },
    "expiry_date": { "type": "string", "format": "date" }
  },
  "required": ["title", "price"]
}`,
    Customer: `{
  "name": "Customer",
  "type": "object",
  "properties": {
    "name": { "type": "string" },
    "email": { "type": "string" },
    "phone": { "type": "string" },
    "platform": { "type": "string" },
    "status": {
      "type": "string",
      "enum": ["lead", "interested", "negotiating", "customer", "inactive"],
      "default": "lead"
    },
    "last_contact": { "type": "string", "format": "date" },
    "notes": { "type": "string" },
    "watches_interested": { "type": "array", "items": { "type": "string" } }
  },
  "required": ["name"]
}`,
    Sale: `{
  "name": "Sale",
  "type": "object",
  "properties": {
    "watch_id": { "type": "string" },
    "customer_id": { "type": "string" },
    "sale_price": { "type": "number" },
    "platform": { "type": "string" },
    "sale_date": { "type": "string", "format": "date" },
    "payment_method": {
      "type": "string",
      "enum": ["paypal", "bank_transfer", "cash", "escrow", "other"]
    },
    "shipping_cost": { "type": "number", "default": 0 },
    "fees": { "type": "number", "default": 0 },
    "net_profit": { "type": "number" },
    "status": {
      "type": "string",
      "enum": ["completed", "pending_payment", "shipped", "delivered"],
      "default": "completed"
    }
  },
  "required": ["sale_price", "sale_date"]
}`,
    EbayConnection: `{
  "name": "EbayConnection",
  "type": "object",
  "properties": {
    "user_email": { "type": "string" },
    "store_name": { "type": "string" },
    "ebay_user_id": { "type": "string" },
    "ebay_username": { "type": "string" },
    "marketplace_id": { "type": "string", "default": "EBAY_US" },
    "refresh_token": { "type": "string" },
    "access_token_expires_at": { "type": "string", "format": "date-time" },
    "scopes": { "type": "array", "items": { "type": "string" } },
    "status": {
      "type": "string",
      "enum": ["active", "expired", "revoked", "error"],
      "default": "active"
    },
    "last_sync": { "type": "string", "format": "date-time" },
    "sync_enabled": { "type": "boolean", "default": true }
  },
  "required": ["user_email", "store_name", "marketplace_id"]
}`,
    EbayListing: `{
  "name": "EbayListing",
  "type": "object",
  "properties": {
    "connection_id": { "type": "string" },
    "watch_id": { "type": "string" },
    "sku": { "type": "string" },
    "offer_id": { "type": "string" },
    "listing_id": { "type": "string" },
    "title": { "type": "string" },
    "description": { "type": "string" },
    "category_id": { "type": "string" },
    "item_specifics": { "type": "object" },
    "price": { "type": "number" },
    "quantity": { "type": "integer", "default": 1 },
    "status": {
      "type": "string",
      "enum": ["draft", "active", "paused", "sold", "ended", "error"],
      "default": "draft"
    },
    "views": { "type": "integer", "default": 0 },
    "watchers": { "type": "integer", "default": 0 },
    "listing_url": { "type": "string" },
    "last_synced": { "type": "string", "format": "date-time" },
    "error_message": { "type": "string" }
  },
  "required": ["connection_id", "watch_id", "title"]
}`,
    BuyerSignal: `{
  "name": "BuyerSignal",
  "type": "object",
  "properties": {
    "signal_name": { "type": "string" },
    "customer_name": { "type": "string" },
    "brand": { "type": "string" },
    "model": { "type": "string" },
    "reference": { "type": "string" },
    "dial_color": {
      "type": "string",
      "enum": ["White", "Black", "Blue", "Green", "Silver", "Other", "Any"],
      "default": "Any"
    },
    "price_min": { "type": "number" },
    "price_max": { "type": "number" },
    "currency": { "type": "string", "enum": ["USD", "EUR", "GBP"], "default": "USD" },
    "status": {
      "type": "string",
      "enum": ["Active", "Paused", "Completed"],
      "default": "Active"
    }
  },
  "required": ["brand", "model"]
}`
  };

  const functions = {
    ebayCreateListing: 'Creates inventory item and offer on eBay',
    ebaySyncListings: 'Syncs eBay listings status and updates local database',
    ebayOAuthStart: 'Initiates eBay OAuth flow',
    ebayOAuthCallback: 'Handles eBay OAuth callback and stores connection',
    ebayRefreshToken: 'Refreshes eBay access tokens',
    ebaySyncOrders: 'Syncs eBay orders to local database',
    scrapeWatchRecon: 'Scrapes WatchRecon for buyer signals',
    processBuyerSignals: 'Processes and matches buyer signals'
  };

  const pages = {
    Dashboard: 'Main dashboard with metrics and analytics',
    Inventory: 'Watch inventory management',
    Listings: 'Manage marketplace listings',
    Procurement: 'Buyer signals and sourcing',
    Analytics: 'Sales analytics and reporting',
    MarketplaceIntegrations: 'Connect eBay and other platforms',
    Website: 'Public website builder',
    CRM: 'Customer relationship management',
    Settings: 'User settings and preferences',
    UserManagement: 'Admin user management',
    LandingPage: 'Public landing page',
    UserJourney: 'User onboarding journey map'
  };

  const CodeBlock = ({ title, code, category }) => (
    <Card className="mb-4">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">{title}</CardTitle>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => copyToClipboard(code, title)}
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => downloadFile(code, `${category}_${title}.json`)}
            >
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
          <code>{code}</code>
        </pre>
      </CardContent>
    </Card>
  );

  const ListBlock = ({ title, items, icon: Icon }) => (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Icon className="w-5 h-5" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {Object.entries(items).map(([name, description]) => (
            <div key={name} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
              <div className="w-2 h-2 bg-slate-400 rounded-full mt-2" />
              <div className="flex-1">
                <div className="font-mono text-sm font-semibold text-slate-900">{name}</div>
                <div className="text-sm text-slate-600">{description}</div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <Alert className="bg-blue-50 border-blue-200">
        <AlertDescription className="text-blue-800">
          <strong>📚 Complete Code Documentation</strong> - This page contains all entity schemas, page descriptions, and backend functions. Use the tabs below to navigate between categories.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="entities" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="entities" className="flex items-center gap-2">
            <Database className="w-4 h-4" />
            Entities
          </TabsTrigger>
          <TabsTrigger value="pages" className="flex items-center gap-2">
            <FileCode className="w-4 h-4" />
            Pages
          </TabsTrigger>
          <TabsTrigger value="functions" className="flex items-center gap-2">
            <Cpu className="w-4 h-4" />
            Functions
          </TabsTrigger>
          <TabsTrigger value="info" className="flex items-center gap-2">
            <Blocks className="w-4 h-4" />
            App Info
          </TabsTrigger>
        </TabsList>

        <TabsContent value="entities" className="mt-6">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Entity Schemas</h2>
            {Object.entries(entities).map(([name, schema]) => (
              <CodeBlock key={name} title={name} code={schema} category="entity" />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="pages" className="mt-6">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Application Pages</h2>
            <ListBlock title="Pages" items={pages} icon={FileCode} />
          </div>
        </TabsContent>

        <TabsContent value="functions" className="mt-6">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Backend Functions</h2>
            <ListBlock title="Functions" items={functions} icon={Cpu} />
            
            <Alert className="bg-slate-50 border-slate-200 mt-6">
              <AlertDescription className="text-slate-700">
                <strong>💡 Note:</strong> Full function code is available in the Base44 dashboard under Code → Functions. Each function includes detailed logging and error handling.
              </AlertDescription>
            </Alert>
          </div>
        </TabsContent>

        <TabsContent value="info" className="mt-6">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Application Information</h2>
            
            <Card>
              <CardHeader>
                <CardTitle>ChronoSync - Watch Sales Platform</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold text-slate-900 mb-2">Overview</h3>
                  <p className="text-slate-600">
                    A comprehensive platform for watch dealers to manage inventory, create listings across multiple marketplaces, track sales, and engage with customers.
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-slate-900 mb-2">Key Features</h3>
                  <ul className="space-y-2 text-slate-600">
                    <li>• Watch inventory management with photo uploads</li>
                    <li>• Multi-platform listing (eBay, Chrono24, Reddit, Facebook)</li>
                    <li>• eBay OAuth integration with automatic token refresh</li>
                    <li>• Buyer signals for procurement automation</li>
                    <li>• Public website builder with customization</li>
                    <li>• Sales analytics and reporting</li>
                    <li>• Customer relationship management</li>
                    <li>• Admin user management and impersonation</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-slate-900 mb-2">Environment Variables</h3>
                  <div className="bg-slate-50 rounded-lg p-4">
                    <pre className="text-sm text-slate-700">
{`EBAY_ENV=sandbox
EBAY_CLIENT_ID=your_client_id
EBAY_CLIENT_SECRET=your_secret
EBAY_DEV_ID=your_dev_id
EBAY_REDIRECT_URI=your_callback_url
BASE44_APP_ID=auto_populated`}
                    </pre>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-slate-900 mb-2">Tech Stack</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-blue-50 rounded-lg p-3">
                      <div className="font-semibold text-blue-900">Frontend</div>
                      <div className="text-sm text-blue-700">React, TailwindCSS, Shadcn/ui</div>
                    </div>
                    <div className="bg-green-50 rounded-lg p-3">
                      <div className="font-semibold text-green-900">Backend</div>
                      <div className="text-sm text-green-700">Base44 BaaS, Deno Functions</div>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-3">
                      <div className="font-semibold text-purple-900">Database</div>
                      <div className="text-sm text-purple-700">Base44 Entities (PostgreSQL)</div>
                    </div>
                    <div className="bg-amber-50 rounded-lg p-3">
                      <div className="font-semibold text-amber-900">Integrations</div>
                      <div className="text-sm text-amber-700">eBay API, Core Integrations</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}