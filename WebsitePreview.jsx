
import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mail, Phone, MessageCircle, ImageIcon } from "lucide-react";

export default function WebsitePreview({ siteConfig, watches, isLoading }) {
  const {
    businessName,
    tagline,
    description,
    primaryColor,
    accentColor,
    backgroundColor,
    textColor,
    showPrices,
    showContact,
    contactEmail,
    contactPhone,
    logoUrl,
    heroImage,
    layout
  } = siteConfig;

  if (isLoading) {
    return (
      <div className="h-full w-full bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  const getLayoutClasses = () => {
    switch (layout) {
      case 'list': return 'flex flex-col space-y-4';
      case 'masonry': return 'columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4';
      default: return 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6';
    }
  };

  const defaultLogo = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68d832c79be2db66d5c1de59/7c6186584_ChatGPTImageOct10202510_16_14AM.png";

  return (
    <div 
      className="h-full w-full overflow-y-auto"
      style={{ backgroundColor, color: textColor }}
    >
      {/* Header */}
      <header className="sticky top-0 z-10 shadow-sm" style={{ backgroundColor, borderBottom: `1px solid ${primaryColor}20` }}>
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img 
                src={logoUrl || defaultLogo} 
                alt="Logo" 
                className="h-10 w-10 object-contain"
              />
              <div>
                <h1 className="text-xl font-bold" style={{ color: primaryColor }}>
                  {businessName}
                </h1>
                <p className="text-sm opacity-80">{tagline}</p>
              </div>
            </div>
            {showContact && (
              <div className="hidden md:flex items-center gap-4 text-sm">
                <a href={`mailto:${contactEmail}`} className="flex items-center gap-1 hover:opacity-70">
                  <Mail className="w-4 h-4" />
                  {contactEmail}
                </a>
                <a href={`tel:${contactPhone}`} className="flex items-center gap-1 hover:opacity-70">
                  <Phone className="w-4 h-4" />
                  {contactPhone}
                </a>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section 
        className="relative h-64 md:h-80 bg-cover bg-center flex items-center justify-center"
        style={{ 
          backgroundImage: heroImage ? `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(${heroImage})` : `linear-gradient(135deg, ${primaryColor}, ${accentColor})`
        }}
      >
        <div className="text-center text-white px-4">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">{businessName}</h2>
          <p className="text-lg md:text-xl mb-6 max-w-2xl mx-auto">{description}</p>
          <Button 
            className="text-white border-white hover:bg-white hover:text-black transition-colors"
            style={{ borderColor: 'white' }}
            variant="outline"
          >
            View Collection
          </Button>
        </div>
      </section>

      {/* Watch Collection */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold mb-4" style={{ color: primaryColor }}>
            Our Collection
          </h3>
          <p className="text-lg opacity-80 max-w-2xl mx-auto">
            Discover carefully curated luxury timepieces from renowned manufacturers
          </p>
        </div>

        <div className={getLayoutClasses()}>
          {watches.map((watch, index) => (
            <div 
              key={watch.id} 
              className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 border border-gray-100"
              style={{ 
                backgroundColor: backgroundColor === '#0f172a' ? '#1e293b' : 'white',
                color: backgroundColor === '#0f172a' ? '#f1f5f9' : textColor
              }}
            >
              {/* Watch Image */}
              <div className="aspect-square bg-gradient-to-br from-gray-100 to-gray-200 relative overflow-hidden">
                {watch.photos && watch.photos[0] ? (
                  <img 
                    src={watch.photos[0]} 
                    alt={`${watch.brand} ${watch.model}`}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon className="w-16 h-16 text-gray-400" />
                  </div>
                )}
                
                {/* Status Badge */}
                <div className="absolute top-3 left-3">
                  <Badge 
                    className="shadow-sm font-medium"
                    style={{ 
                      backgroundColor: watch.status === 'available' ? '#10b981' : '#f59e0b',
                      color: 'white'
                    }}
                  >
                    {watch.status === 'available' ? 'Available' : 'Listed'}
                  </Badge>
                </div>
              </div>

              {/* Watch Details */}
              <div className="p-6">
                <div className="mb-4">
                  <h4 className="text-xl font-bold mb-1">
                    {watch.brand} {watch.model}
                  </h4>
                  {watch.reference && (
                    <p className="text-sm opacity-70 font-mono">{watch.reference}</p>
                  )}
                </div>

                {watch.description && (
                  <p className="text-sm opacity-80 mb-4 line-clamp-2">
                    {watch.description.substring(0, 100)}...
                  </p>
                )}

                <div className="flex items-center justify-between mb-4">
                  <div className="flex gap-2 flex-wrap">
                    {watch.year && (
                      <Badge variant="outline" className="text-xs">
                        {watch.year}
                      </Badge>
                    )}
                    {watch.condition && (
                      <Badge variant="outline" className="text-xs capitalize">
                        {watch.condition.replace('_', ' ')}
                      </Badge>
                    )}
                    {watch.box_papers && (
                      <Badge variant="outline" className="text-xs">
                        Box & Papers
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  {showPrices && (
                    <p className="text-2xl font-bold" style={{ color: accentColor }}>
                      ${watch.asking_price?.toLocaleString()}
                    </p>
                  )}
                  <Button 
                    size="sm"
                    className="text-white hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Inquire
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {watches.length === 0 && (
          <div className="text-center py-12">
            <p className="text-xl opacity-70">No watches available at the moment</p>
          </div>
        )}
      </section>

      {/* Contact Section */}
      {showContact && (
        <footer className="border-t py-12" style={{ borderColor: `${primaryColor}20` }}>
          <div className="max-w-7xl mx-auto px-4 text-center">
            <h4 className="text-2xl font-bold mb-6" style={{ color: primaryColor }}>
              Get In Touch
            </h4>
            <div className="flex flex-col md:flex-row items-center justify-center gap-6">
              <a 
                href={`mailto:${contactEmail}`} 
                className="flex items-center gap-2 hover:opacity-70 transition-opacity"
              >
                <Mail className="w-5 h-5" />
                {contactEmail}
              </a>
              <a 
                href={`tel:${contactPhone}`} 
                className="flex items-center gap-2 hover:opacity-70 transition-opacity"
              >
                <Phone className="w-5 h-5" />
                {contactPhone}
              </a>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
