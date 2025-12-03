
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Copy, Download, ExternalLink } from "lucide-react";

export default function CodeExporter({ siteConfig, watches }) {
  const [copiedSection, setCopiedSection] = useState('');

  const generateHTML = () => {
    const defaultLogo = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68d832c79be2db66d5c1de59/7c6186584_ChatGPTImageOct10202510_16_14AM.png";
    const logoToUse = siteConfig.logoUrl || defaultLogo;
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${siteConfig.businessName}</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Inter', sans-serif; }
        .custom-primary { color: ${siteConfig.primaryColor}; }
        .custom-accent { color: ${siteConfig.accentColor}; }
        .bg-custom-primary { background-color: ${siteConfig.primaryColor}; }
        .bg-custom-accent { background-color: ${siteConfig.accentColor}; }
    </style>
</head>
<body style="background-color: ${siteConfig.backgroundColor}; color: ${siteConfig.textColor};">
    <!-- Header -->
    <header class="sticky top-0 z-10 shadow-sm bg-white border-b">
        <div class="max-w-7xl mx-auto px-4 py-4">
            <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                    <img src="${logoToUse}" alt="Logo" class="h-10 w-10 object-contain">
                    <div>
                        <h1 class="text-xl font-bold custom-primary">${siteConfig.businessName}</h1>
                        <p class="text-sm opacity-80">${siteConfig.tagline}</p>
                    </div>
                </div>
                ${siteConfig.showContact ? `
                <div class="hidden md:flex items-center gap-4 text-sm">
                    <a href="mailto:${siteConfig.contactEmail}" class="flex items-center gap-1 hover:opacity-70">
                        📧 ${siteConfig.contactEmail}
                    </a>
                    <a href="tel:${siteConfig.contactPhone}" class="flex items-center gap-1 hover:opacity-70">
                        📞 ${siteConfig.contactPhone}
                    </a>
                </div>` : ''}
            </div>
        </div>
    </header>

    <!-- Hero Section -->
    <section class="relative h-64 md:h-80 bg-cover bg-center flex items-center justify-center" style="background-image: linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url('${siteConfig.heroImage}');">
        <div class="text-center text-white px-4">
            <h2 class="text-3xl md:text-5xl font-bold mb-4">${siteConfig.businessName}</h2>
            <p class="text-lg md:text-xl mb-6 max-w-2xl mx-auto">${siteConfig.description}</p>
            <button class="px-6 py-3 border border-white text-white hover:bg-white hover:text-black transition-colors">
                View Collection
            </button>
        </div>
    </section>

    <!-- Watch Collection -->
    <section class="max-w-7xl mx-auto px-4 py-12">
        <div class="text-center mb-12">
            <h3 class="text-3xl font-bold mb-4 custom-primary">Our Collection</h3>
            <p class="text-lg opacity-80 max-w-2xl mx-auto">Discover carefully curated luxury timepieces</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            ${watches.map(watch => `
            <div class="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow border border-gray-100">
                <div class="aspect-square bg-gradient-to-br from-gray-100 to-gray-200 relative">
                    ${watch.photos && watch.photos[0] ? 
                        `<img src="${watch.photos[0]}" alt="${watch.brand} ${watch.model}" class="w-full h-full object-cover">` : 
                        '<div class="w-full h-full flex items-center justify-center text-6xl">⌚</div>'
                    }
                    <div class="absolute top-3 left-3">
                        <span class="px-2 py-1 text-xs font-medium text-white rounded ${watch.status === 'available' ? 'bg-green-500' : 'bg-yellow-500'}">
                            ${watch.status === 'available' ? 'Available' : 'Listed'}
                        </span>
                    </div>
                </div>
                <div class="p-6">
                    <h4 class="text-xl font-bold mb-1">${watch.brand} ${watch.model}</h4>
                    ${watch.reference ? `<p class="text-sm opacity-70 font-mono">${watch.reference}</p>` : ''}
                    ${watch.description ? `<p class="text-sm opacity-80 mb-4">${watch.description.substring(0, 100)}...</p>` : ''}
                    <div class="flex items-center justify-between">
                        ${siteConfig.showPrices ? `<p class="text-2xl font-bold custom-accent">$${watch.asking_price?.toLocaleString()}</p>` : ''}
                        <button class="px-4 py-2 bg-custom-primary text-white rounded hover:opacity-90">
                            💬 Inquire
                        </button>
                    </div>
                </div>
            </div>
            `).join('')}
        </div>
    </section>

    ${siteConfig.showContact ? `
    <!-- Contact Section -->
    <footer class="border-t py-12">
        <div class="max-w-7xl mx-auto px-4 text-center">
            <h4 class="text-2xl font-bold mb-6 custom-primary">Get In Touch</h4>
            <div class="flex flex-col md:flex-row items-center justify-center gap-6">
                <a href="mailto:${siteConfig.contactEmail}" class="flex items-center gap-2 hover:opacity-70">
                    📧 ${siteConfig.contactEmail}
                </a>
                <a href="tel:${siteConfig.contactPhone}" class="flex items-center gap-2 hover:opacity-70">
                    📞 ${siteConfig.contactPhone}
                </a>
            </div>
        </div>
    </footer>` : ''}
</body>
</html>`;
  };

  const generateCSS = () => {
    return `:root {
  --primary-color: ${siteConfig.primaryColor};
  --accent-color: ${siteConfig.accentColor};
  --background-color: ${siteConfig.backgroundColor};
  --text-color: ${siteConfig.textColor};
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  background-color: var(--background-color);
  color: var(--text-color);
  line-height: 1.6;
}

.primary-color { color: var(--primary-color); }
.accent-color { color: var(--accent-color); }
.bg-primary { background-color: var(--primary-color); }
.bg-accent { background-color: var(--accent-color); }

.watch-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  overflow: hidden;
}

.watch-card:hover {
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.watch-image {
  aspect-ratio: 1;
  background: linear-gradient(135deg, #f3f4f6, #e5e7eb);
  position: relative;
  overflow: hidden;
}

.watch-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.watch-card:hover .watch-image img {
  transform: scale(1.05);
}

.hero-section {
  background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
  min-height: 60vh;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: white;
}

.collection-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-top: 3rem;
}

@media (max-width: 768px) {
  .collection-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
}`;
  };

  const generateJSON = () => {
    const watchData = watches.map(watch => ({
      id: watch.id,
      brand: watch.brand,
      model: watch.model,
      reference: watch.reference,
      year: watch.year,
      condition: watch.condition,
      price: watch.asking_price,
      description: watch.description,
      photos: watch.photos,
      status: watch.status,
      boxPapers: watch.box_papers,
      movement: watch.movement,
      caseSize: watch.case_size
    }));

    return JSON.stringify({
      siteConfig,
      watches: watchData,
      generatedAt: new Date().toISOString(),
      totalWatches: watches.length
    }, null, 2);
  };

  const copyToClipboard = (text, section) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(section);
    setTimeout(() => setCopiedSection(''), 2000);
  };

  const downloadFile = (content, filename, mimeType) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Export Website Code</CardTitle>
        <p className="text-sm text-slate-600">
          Copy the code to deploy on any platform
        </p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="html" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="html">HTML</TabsTrigger>
            <TabsTrigger value="css">CSS</TabsTrigger>
            <TabsTrigger value="json">JSON</TabsTrigger>
          </TabsList>
          
          <TabsContent value="html" className="space-y-3">
            <div className="flex items-center justify-between">
              <Badge variant="outline">Complete HTML File</Badge>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyToClipboard(generateHTML(), 'html')}
                >
                  <Copy className="w-4 h-4 mr-1" />
                  {copiedSection === 'html' ? 'Copied!' : 'Copy'}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => downloadFile(generateHTML(), 'index.html', 'text/html')}
                >
                  <Download className="w-4 h-4 mr-1" />
                  Download
                </Button>
              </div>
            </div>
            <Textarea
              value={generateHTML()}
              readOnly
              className="min-h-32 font-mono text-xs"
            />
          </TabsContent>
          
          <TabsContent value="css" className="space-y-3">
            <div className="flex items-center justify-between">
              <Badge variant="outline">Custom Styles</Badge>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyToClipboard(generateCSS(), 'css')}
                >
                  <Copy className="w-4 h-4 mr-1" />
                  {copiedSection === 'css' ? 'Copied!' : 'Copy'}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => downloadFile(generateCSS(), 'styles.css', 'text/css')}
                >
                  <Download className="w-4 h-4 mr-1" />
                  Download
                </Button>
              </div>
            </div>
            <Textarea
              value={generateCSS()}
              readOnly
              className="min-h-32 font-mono text-xs"
            />
          </TabsContent>
          
          <TabsContent value="json" className="space-y-3">
            <div className="flex items-center justify-between">
              <Badge variant="outline">Watch Data</Badge>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyToClipboard(generateJSON(), 'json')}
                >
                  <Copy className="w-4 h-4 mr-1" />
                  {copiedSection === 'json' ? 'Copied!' : 'Copy'}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => downloadFile(generateJSON(), 'watch-data.json', 'application/json')}
                >
                  <Download className="w-4 h-4 mr-1" />
                  Download
                </Button>
              </div>
            </div>
            <Textarea
              value={generateJSON()}
              readOnly
              className="min-h-32 font-mono text-xs"
            />
          </TabsContent>
        </Tabs>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h4 className="font-semibold text-blue-900 mb-2">Deployment Instructions</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• <strong>Webflow:</strong> Create a new project and paste HTML in the custom code section</li>
            <li>• <strong>WordPress:</strong> Use a custom HTML block or page builder</li>
            <li>• <strong>Shopify:</strong> Create a custom page template with the HTML code</li>
            <li>• <strong>Netlify/Vercel:</strong> Upload the HTML file directly for instant deployment</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
