
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

const colorPresets = {
  slate: { primary: '#1e293b', accent: '#3b82f6', background: '#ffffff', text: '#1f2937' },
  emerald: { primary: '#065f46', accent: '#10b981', background: '#ffffff', text: '#1f2937' },
  purple: { primary: '#581c87', accent: '#8b5cf6', background: '#ffffff', text: '#1f2937' },
  rose: { primary: '#881337', accent: '#f43f5e', background: '#ffffff', text: '#1f2937' },
  dark: { primary: '#000000', accent: '#ffffff', background: '#0f172a', text: '#f1f5f9' }
};

export default function WebsiteCustomizer({ siteConfig, onConfigChange }) {
  const applyColorPreset = (preset) => {
    const colors = colorPresets[preset];
    onConfigChange('primaryColor', colors.primary);
    onConfigChange('accentColor', colors.accent);
    onConfigChange('backgroundColor', colors.background);
    onConfigChange('textColor', colors.text);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Branding & Design</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label className="text-sm font-medium mb-3 block">Color Presets</Label>
          <div className="grid grid-cols-3 gap-2">
            {Object.entries(colorPresets).map(([name, colors]) => (
              <button
                key={name}
                onClick={() => applyColorPreset(name)}
                className="flex flex-col items-center p-2 rounded-lg border hover:border-slate-400 transition-colors"
              >
                <div className="flex gap-1 mb-1">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colors.primary }} />
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colors.accent }} />
                </div>
                <span className="text-xs capitalize font-medium">{name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Primary Color</Label>
            <div className="flex gap-2">
              <Input
                type="color"
                value={siteConfig.primaryColor}
                onChange={e => onConfigChange('primaryColor', e.target.value)}
                className="w-16 h-10 p-1"
              />
              <Input
                value={siteConfig.primaryColor}
                onChange={e => onConfigChange('primaryColor', e.target.value)}
                className="flex-1 text-xs font-mono"
              />
            </div>
          </div>
          
          <div>
            <Label>Accent Color</Label>
            <div className="flex gap-2">
              <Input
                type="color"
                value={siteConfig.accentColor}
                onChange={e => onConfigChange('accentColor', e.target.value)}
                className="w-16 h-10 p-1"
              />
              <Input
                value={siteConfig.accentColor}
                onChange={e => onConfigChange('accentColor', e.target.value)}
                className="flex-1 text-xs font-mono"
              />
            </div>
          </div>
        </div>

        <div>
          <Label>Logo URL</Label>
          <Input
            value={siteConfig.logoUrl}
            onChange={e => onConfigChange('logoUrl', e.target.value)}
            placeholder="https://yourlogo.com/logo.png"
          />
          <p className="text-xs text-slate-500 mt-1">
            Leave blank to use default ChronoSync logo
          </p>
        </div>

        <div>
          <Label>Hero Background Image</Label>
          <Input
            value={siteConfig.heroImage}
            onChange={e => onConfigChange('heroImage', e.target.value)}
            placeholder="https://example.com/hero.jpg"
          />
        </div>

        <div>
          <Label>Layout Style</Label>
          <Select value={siteConfig.layout} onValueChange={value => onConfigChange('layout', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="grid">Grid Layout</SelectItem>
              <SelectItem value="list">List Layout</SelectItem>
              <SelectItem value="masonry">Masonry Layout</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Show Prices</Label>
            <Switch 
              checked={siteConfig.showPrices}
              onCheckedChange={checked => onConfigChange('showPrices', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <Label>Show Contact Info</Label>
            <Switch 
              checked={siteConfig.showContact}
              onCheckedChange={checked => onConfigChange('showContact', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <Label>Available Watches Only</Label>
            <Switch 
              checked={siteConfig.showOnlyAvailable}
              onCheckedChange={checked => onConfigChange('showOnlyAvailable', checked)}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
