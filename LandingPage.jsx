
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Link } from "react-router-dom"; // Added
import { createPageUrl } from "@/utils"; // Added
import {
  Watch,
  TrendingUp,
  Target,
  Globe,
  Zap,
  Shield,
  BarChart3,
  Package,
  Bell,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Clock,
  DollarSign,
  X,
  ChevronRight,
  ExternalLink // Added
} from "lucide-react";

export default function LandingPage() {
  const [showDemoDialog, setShowDemoDialog] = useState(false);

  const journeySteps = [
    {
      step: 1,
      title: "Add Your Inventory",
      description: "Start by adding watches to your inventory with detailed specs, photos, pricing, and condition notes. Our smart form makes it quick and easy.",
      screenshot: createPageUrl("Inventory"), // Updated
      features: ["Photo uploads", "Detailed specs", "Purchase tracking", "Condition notes"],
      demoNote: "Click 'View Live Demo' to see actual inventory with sample watches" // Added
    },
    {
      step: 2,
      title: "Connect Marketplaces",
      description: "Link your eBay, Chrono24, and other marketplace accounts. One-click OAuth authentication makes setup seamless.",
      screenshot: "/api/placeholder/1200/800", // Placeholder kept as per original structure
      features: ["eBay integration", "Multi-platform sync", "Auto-listing", "Real-time updates"]
    },
    {
      step: 3,
      title: "List Everywhere at Once",
      description: "Push watches to multiple marketplaces simultaneously. Update prices, descriptions, and availability across all platforms with one click.",
      screenshot: "/api/placeholder/1200/800", // Placeholder kept as per original structure
      features: ["Cross-platform listing", "Bulk updates", "Sync pricing", "Inventory tracking"]
    },
    {
      step: 4,
      title: "Set Buyer Signals",
      description: "Create buyer signals for watches you want to acquire. Our AI monitors WatchRecon, forums, and marketplaces 24/7 to find matches.",
      screenshot: "/api/placeholder/1200/800", // Placeholder kept as per original structure
      features: ["AI-powered search", "24/7 monitoring", "Instant alerts", "Smart matching"]
    },
    {
      step: 5,
      title: "Track Performance",
      description: "Monitor sales, revenue, and trends with beautiful analytics. Make data-driven decisions to grow your business.",
      screenshot: "/api/placeholder/1200/800", // Placeholder kept as per original structure
      features: ["Revenue tracking", "Sales analytics", "Performance charts", "Brand insights"]
    },
    {
      step: 6,
      title: "Close Deals Faster",
      description: "Get instant notifications when offers come in or watches matching your signals are found. Never miss an opportunity.",
      screenshot: "/api/placeholder/1200/800", // Placeholder kept as per original structure
      features: ["Instant alerts", "Offer tracking", "Match notifications", "Email & SMS"]
    }
  ];

  const features = [
    {
      icon: Package,
      title: "Smart Inventory Management",
      description: "Track every watch with detailed specs, photos, pricing, and condition notes. Never lose track of your stock again.",
      color: "from-blue-500 to-blue-600"
    },
    {
      icon: Globe,
      title: "Multi-Platform Sync",
      description: "List watches on eBay, Chrono24, Reddit, and Facebook Marketplace simultaneously. Update prices across all platforms instantly.",
      color: "from-emerald-500 to-emerald-600"
    },
    {
      icon: Target,
      title: "AI-Powered Procurement",
      description: "Set buyer signals and let our AI find matching watches on WatchRecon, forums, and marketplaces 24/7. Never miss a deal again.",
      color: "from-purple-500 to-purple-600"
    },
    {
      icon: BarChart3,
      title: "Sales Analytics",
      description: "Track revenue, margins, best-selling brands, and sales trends. Make data-driven decisions to grow your business.",
      color: "from-amber-500 to-amber-600"
    },
    {
      icon: Bell,
      title: "Instant Alerts",
      description: "Get notified immediately when watches matching your criteria are found, offers are received, or items sell.",
      color: "from-red-500 to-red-600"
    },
    {
      icon: Shield,
      title: "Secure & Reliable",
      description: "Bank-level encryption for your data. Automated backups. 99.9% uptime guarantee. Your business is safe with us.",
      color: "from-slate-500 to-slate-600"
    }
  ];

  const benefits = [
    {
      icon: Clock,
      stat: "10+ Hours",
      description: "Saved per week on manual listing management"
    },
    {
      icon: DollarSign,
      stat: "35% Increase",
      description: "Average revenue growth in first 3 months"
    },
    {
      icon: TrendingUp,
      stat: "3x Faster",
      description: "Time to find and acquire inventory"
    },
    {
      icon: Zap,
      stat: "100% Automated",
      description: "Cross-platform inventory synchronization"
    }
  ];

  const testimonials = [
    {
      name: "Michael Rodriguez",
      role: "Independent Watch Dealer",
      content: "ChronoSync transformed my business. The buyer signals feature alone has helped me find 12 watches in the past month that I would have missed otherwise. It's like having an assistant working 24/7.",
      avatar: "MR"
    },
    {
      name: "Sarah Chen",
      role: "Luxury Watch Boutique Owner",
      content: "Managing inventory across eBay, Instagram, and our website was a nightmare. Now everything syncs automatically. We've increased our sales by 40% while spending less time on admin work.",
      avatar: "SC"
    },
    {
      name: "James Patterson",
      role: "Watch Collector & Part-Time Dealer",
      content: "As someone who deals watches on the side, I needed something simple but powerful. ChronoSync is perfect - professional tools without the complexity. The analytics help me price watches competitively.",
      avatar: "JP"
    }
  ];

  const pricingTiers = [
    {
      name: "Starter",
      price: "$49",
      period: "/month",
      description: "Perfect for new dealers",
      features: [
        "Up to 50 watches in inventory",
        "2 marketplace integrations",
        "Basic analytics",
        "Email support",
        "5 buyer signals"
      ]
    },
    {
      name: "Professional",
      price: "$129",
      period: "/month",
      description: "For growing businesses",
      features: [
        "Unlimited watches",
        "All marketplace integrations",
        "Advanced analytics & reports",
        "Priority support",
        "Unlimited buyer signals",
        "AI procurement agent",
        "Custom website builder"
      ],
      popular: true
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "",
      description: "For established dealers",
      features: [
        "Everything in Professional",
        "Multi-user accounts",
        "API access",
        "White-label options",
        "Dedicated account manager",
        "Custom integrations"
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900">
        <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:20px_20px]" />
        <div className="max-w-7xl mx-auto px-6 py-24 relative">
          <div className="text-center">
            <Badge className="mb-4 bg-blue-500/20 text-blue-300 border-blue-400/30">
              <Sparkles className="w-3 h-3 mr-1" />
              AI-Powered Watch Dealer Platform
            </Badge>
            
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              List Once. Sell Everywhere.<br />
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Save Hours.
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-slate-300 mb-8 max-w-3xl mx-auto">
              The all-in-one platform for watch dealers. Automate listings across 4+ marketplaces, 
              manage inventory, and discover acquisition opportunities with intelligent buyer signals.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white text-lg px-8 py-6">
                Start Free Trial
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-lg px-8 py-6"
                onClick={() => setShowDemoDialog(true)}
              >
                Watch Demo
              </Button>
            </div>

            <p className="text-slate-400 mt-6 text-sm">
              No credit card required • 14-day free trial • Cancel anytime
            </p>
          </div>

          {/* Hero Image/Mockup - Updated to Rolex Pepsi GMT */}
          <div className="mt-16 relative">
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent h-32 -bottom-1 z-10" />
            <div className="relative rounded-xl overflow-hidden shadow-2xl border border-white/10">
              <img 
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68d832c79be2db66d5c1de59/f6a80620f_image.png"
                alt="Rolex Pepsi GMT Master"
                className="w-full opacity-90"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Demo Dialog with User Journey */}
      <Dialog open={showDemoDialog} onOpenChange={setShowDemoDialog}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-3xl font-bold flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                <Watch className="w-6 h-6 text-white" />
              </div>
              How ChronoSync Works
            </DialogTitle>
            <p className="text-slate-600 text-lg mt-2">
              See how dealers are automating their workflow and growing their business
            </p>
          </DialogHeader>

          <div className="space-y-12 mt-8">
            {journeySteps.map((step, index) => (
              <div key={index} className="relative">
                {/* Step Number & Title */}
                <div className="flex items-start gap-4 mb-6">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-white font-bold text-lg">{step.step}</span>
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-slate-900 mb-2">{step.title}</h3>
                    <p className="text-slate-600 text-lg">{step.description}</p>
                  </div>
                </div>

                {/* Screenshot/Demo Area */}
                <div className="bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl p-8 border-2 border-slate-300">
                  {/* Special handling for Inventory step */}
                  {step.step === 1 ? (
                    <div className="space-y-4">
                      <div className="aspect-video bg-white rounded-lg shadow-inner flex items-center justify-center">
                        <div className="text-center">
                          <Package className="w-16 h-16 mx-auto mb-4 text-slate-400" />
                          <p className="text-slate-600 mb-4">
                            Sample Inventory with 5 Luxury Watches
                          </p>
                          <Link to={step.screenshot}>
                            <Button 
                              className="bg-blue-600 hover:bg-blue-700"
                              onClick={() => setShowDemoDialog(false)}
                            >
                              <ExternalLink className="w-4 h-4 mr-2" />
                              View Live Demo
                            </Button>
                          </Link>
                          <p className="text-xs text-slate-500 mt-2">
                            Includes Rolex, Omega, Tudor, Grand Seiko & more
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="aspect-video bg-white rounded-lg shadow-inner flex items-center justify-center mb-4">
                      <div className="text-center text-slate-400">
                        <Package className="w-16 h-16 mx-auto mb-2 opacity-30" />
                        <p className="text-sm">Screenshot: {step.title}</p>
                      </div>
                    </div>
                  )}
                  
                  {/* Features Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                    {step.features.map((feature, fIndex) => (
                      <div key={fIndex} className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span className="text-slate-700">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Connector Line */}
                {index < journeySteps.length - 1 && (
                  <div className="flex justify-center my-6">
                    <ChevronRight className="w-8 h-8 text-slate-300 rotate-90" />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* CTA at bottom of dialog */}
          <div className="mt-12 p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border-2 border-blue-200">
            <h4 className="text-2xl font-bold text-slate-900 mb-2 text-center">
              Ready to Get Started?
            </h4>
            <p className="text-slate-600 text-center mb-6">
              Join hundreds of dealers using ChronoSync to automate their business
            </p>
            <div className="flex gap-4 justify-center">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                Start Free Trial
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => setShowDemoDialog(false)}>
                Close Demo
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Social Proof */}
      <div className="bg-white border-b border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-slate-600 mb-6 font-medium">
            Trusted by watch dealers across 12 countries
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center justify-items-center opacity-60">
            <div className="text-2xl font-bold text-slate-700">WatchRecon</div>
            <div className="text-2xl font-bold text-slate-700">Chrono24</div>
            <div className="text-2xl font-bold text-slate-700">eBay</div>
            <div className="text-2xl font-bold text-slate-700">Reddit</div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            Everything You Need to Scale
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Professional tools that help you manage inventory, reach more buyers, 
            and close deals faster.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="border-slate-200 hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-slate-600">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Benefits Stats */}
      <div className="bg-gradient-to-br from-blue-600 to-purple-600 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">
              Real Results from Real Dealers
            </h2>
            <p className="text-xl text-blue-100">
              Join hundreds of watch dealers who've transformed their business
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <benefit.icon className="w-8 h-8 text-white" />
                </div>
                <div className="text-4xl font-bold text-white mb-2">
                  {benefit.stat}
                </div>
                <p className="text-blue-100">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Testimonials */}
      <div className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            Loved by Watch Dealers
          </h2>
          <p className="text-xl text-slate-600">
            See what dealers are saying about ChronoSync
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="border-slate-200">
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">{testimonial.avatar}</span>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">{testimonial.name}</div>
                    <div className="text-sm text-slate-600">{testimonial.role}</div>
                  </div>
                </div>
                <p className="text-slate-700 italic">
                  "{testimonial.content}"
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Pricing */}
      <div className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-xl text-slate-600">
              Choose the plan that fits your business
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {pricingTiers.map((tier, index) => (
              <Card key={index} className={`border-2 ${tier.popular ? 'border-blue-500 shadow-xl scale-105' : 'border-slate-200'} relative`}>
                {tier.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-blue-600 text-white">Most Popular</Badge>
                  </div>
                )}
                <CardContent className="p-8">
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">{tier.name}</h3>
                  <p className="text-slate-600 mb-6">{tier.description}</p>
                  
                  <div className="mb-6">
                    <span className="text-5xl font-bold text-slate-900">{tier.price}</span>
                    <span className="text-slate-600">{tier.period}</span>
                  </div>

                  <Button className={`w-full mb-6 ${tier.popular ? 'bg-blue-600 hover:bg-blue-700' : ''}`}>
                    Get Started
                  </Button>

                  <div className="space-y-3">
                    {tier.features.map((feature, fIndex) => (
                      <div key={fIndex} className="flex items-start gap-2">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <span className="text-slate-700">{feature}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-br from-slate-900 to-blue-900 py-24">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Transform Your Watch Business?
          </h2>
          <p className="text-xl text-slate-300 mb-8">
            Join hundreds of dealers who've already automated their workflow with ChronoSync.
            Start your free trial today — no credit card required.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white text-lg px-8 py-6">
              Start Free Trial
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-lg px-8 py-6">
              Schedule a Demo
            </Button>
          </div>

          <div className="mt-12 grid grid-cols-3 gap-8 max-w-2xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-1">500+</div>
              <div className="text-slate-400">Active Dealers</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-1">50K+</div>
              <div className="text-slate-400">Watches Sold</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-1">4.9★</div>
              <div className="text-slate-400">User Rating</div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-slate-900 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <img 
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68d832c79be2db66d5c1de59/a0699d73c_CHRONOSYNCLOGOPNG.png"
              alt="ChronoSync Logo"
              className="w-10 h-10"
            />
            <span className="text-xl font-bold text-white">ChronoSync</span>
          </div>
          <p className="text-slate-400 text-sm">
            © 2025 ChronoSync. All rights reserved. Built for watch dealers, by watch enthusiasts.
          </p>
        </div>
      </div>
    </div>
  );
}
