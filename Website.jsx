
import React, { useState, useEffect } from "react";
import { Watch } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Globe, 
  Download, 
  Eye, 
  Palette, 
  Settings, 
  Code,
  ExternalLink,
  Smartphone,
  Monitor
} from "lucide-react";

import WebsitePreview from "../components/website/WebsitePreview";
import WebsiteCustomizer from "../components/website/WebsiteCustomizer";
import CodeExporter from "../components/website/CodeExporter";

export default function WebsitePage() {
  const [watches, setWatches] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [previewMode, setPreviewMode] = useState('desktop');
  
  const [siteConfig, setSiteConfig] = useState({
    businessName: "Premium Watch Collection",
    tagline: "Curated luxury timepieces for the discerning collector",
    description: "Discover our carefully selected collection of pre-owned luxury watches. Each timepiece is authenticated and comes with detailed provenance.",
    primaryColor: "#1e293b",
    accentColor: "#3b82f6", 
    backgroundColor: "#ffffff",
    textColor: "#1f2937",
    layout: "grid",
    showPrices: true,
    showContact: true,
    contactEmail: "contact@premiumwatches.com",
    contactPhone: "+1-555-WATCHES",
    logoUrl: "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68d832c79be2db66d5c1de59/7c6186584_ChatGPTImageOct10202510_16_14AM.png",
    heroImage: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=1200",
    showOnlyAvailable: true
  });

  useEffect(() => {
    loadWatches();
  }, []);

  const loadWatches = async () => {
    setIsLoading(true);
    const data = await Watch.list('-created_date');
    setWatches(data);
    setIsLoading(false);
  };

  const handleConfigChange = (key, value) => {
    setSiteConfig(prev => ({ ...prev, [key]: value }));
  };

  const filteredWatches = siteConfig.showOnlyAvailable 
    ? watches.filter(w => w.status === 'available' || w.status === 'listed')
    : watches;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">E-commerce Website</h1>
          <p className="text-slate-600">Generate a professional website to showcase your watch inventory</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-slate-100 rounded-lg p-1">
            <Button
              variant={previewMode === 'desktop' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setPreviewMode('desktop')}
              className="text-xs"
            >
              <Monitor className="w-4 h-4 mr-1" />
              Desktop
            </Button>
            <Button
              variant={previewMode === 'mobile' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setPreviewMode('mobile')}
              className="text-xs"
            >
              <Smartphone className="w-4 h-4 mr-1" />
              Mobile
            </Button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Configuration Panel */}
        <div className="lg:col-span-1 space-y-4">
          <Tabs defaultValue="branding" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="branding" className="text-xs">
                <Palette className="w-4 h-4 mr-1" />
                Brand
              </TabsTrigger>
              <TabsTrigger value="content" className="text-xs">
                <Settings className="w-4 h-4 mr-1" />
                Content
              </TabsTrigger>
              <TabsTrigger value="export" className="text-xs">
                <Code className="w-4 h-4 mr-1" />
                Export
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="branding" className="space-y-4 mt-4">
              <WebsiteCustomizer 
                siteConfig={siteConfig}
                onConfigChange={handleConfigChange}
              />
            </TabsContent>
            
            <TabsContent value="content" className="space-y-4 mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Content Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Business Name</Label>
                    <Input
                      value={siteConfig.businessName}
                      onChange={e => handleConfigChange('businessName', e.target.value)}
                      placeholder="Your Business Name"
                    />
                  </div>
                  
                  <div>
                    <Label>Tagline</Label>
                    <Input
                      value={siteConfig.tagline}
                      onChange={e => handleConfigChange('tagline', e.target.value)}
                      placeholder="Your business tagline"
                    />
                  </div>
                  
                  <div>
                    <Label>Description</Label>
                    <Textarea
                      value={siteConfig.description}
                      onChange={e => handleConfigChange('description', e.target.value)}
                      placeholder="Business description"
                      rows={3}
                    />
                  </div>
                  
                  <div>
                    <Label>Contact Email</Label>
                    <Input
                      value={siteConfig.contactEmail}
                      onChange={e => handleConfigChange('contactEmail', e.target.value)}
                      placeholder="contact@yourbusiness.com"
                    />
                  </div>
                  
                  <div>
                    <Label>Contact Phone</Label>
                    <Input
                      value={siteConfig.contactPhone}
                      onChange={e => handleConfigChange('contactPhone', e.target.value)}
                      placeholder="+1-555-WATCHES"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="export" className="mt-4">
              <CodeExporter 
                siteConfig={siteConfig}
                watches={filteredWatches}
              />
            </TabsContent>
          </Tabs>
        </div>

        {/* Preview Panel */}
        <div className="lg:col-span-2">
          <Card className="h-[800px] overflow-hidden">
            <CardHeader className="py-3 border-b">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-slate-600" />
                  <span className="font-semibold text-slate-900">Website Preview</span>
                  <Badge variant="outline" className="text-xs">
                    {filteredWatches.length} watches
                  </Badge>
                </div>
                
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => window.open('#', '_blank')}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Full Screen
                </Button>
              </div>
            </CardHeader>
            
            <CardContent className="p-0 h-full">
              <div className={`h-full transition-all duration-300 ${
                previewMode === 'mobile' ? 'max-w-sm mx-auto border-x border-slate-200' : ''
              }`}>
                <WebsitePreview 
                  siteConfig={siteConfig}
                  watches={filteredWatches}
                  isLoading={isLoading}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
