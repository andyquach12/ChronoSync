import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  ArrowDown,
  ArrowRight,
  Home,
  Package,
  Globe,
  List,
  Target,
  BarChart3,
  Users,
  Settings,
  ChevronRight,
  CheckCircle2,
  ExternalLink
} from "lucide-react";

export default function UserJourney() {
  const journeySteps = [
    {
      phase: "Discovery",
      color: "from-blue-500 to-blue-600",
      steps: [
        {
          title: "Landing Page",
          description: "Dealer discovers ChronoSync and learns about automation features",
          icon: Home,
          actions: ["View features", "See pricing", "Watch demo", "Start free trial"],
          page: "LandingPage"
        }
      ]
    },
    {
      phase: "Onboarding",
      color: "from-purple-500 to-purple-600",
      steps: [
        {
          title: "Dashboard",
          description: "Central hub showing key metrics, recent activity, and quick actions",
          icon: BarChart3,
          actions: ["View active listings", "Check monthly revenue", "See recent sales"],
          page: "Dashboard"
        },
        {
          title: "Inventory Setup",
          description: "Add watches to inventory with photos, specs, and pricing",
          icon: Package,
          actions: ["Add first watch", "Upload photos", "Set pricing", "Track condition"],
          page: "Inventory"
        }
      ]
    },
    {
      phase: "Integration",
      color: "from-emerald-500 to-emerald-600",
      steps: [
        {
          title: "Connect Marketplaces",
          description: "Link eBay, Chrono24, and other platforms via OAuth",
          icon: Globe,
          actions: ["Connect eBay", "Link Chrono24", "Setup Reddit", "Enable auto-sync"],
          page: "MarketplaceIntegrations"
        }
      ]
    },
    {
      phase: "Daily Operations",
      color: "from-amber-500 to-amber-600",
      steps: [
        {
          title: "Create Listings",
          description: "Push watches to multiple marketplaces simultaneously",
          icon: List,
          actions: ["Select watch", "Choose platforms", "Set price", "Publish everywhere"],
          page: "Listings"
        },
        {
          title: "Set Buyer Signals",
          description: "Create automated searches for watches to acquire",
          icon: Target,
          actions: ["Define criteria", "Set price range", "Choose platforms", "Enable alerts"],
          page: "Procurement"
        },
        {
          title: "Manage Customers",
          description: "Track leads, pipeline, and customer relationships",
          icon: Users,
          actions: ["Add customer", "Update stage", "Track spent", "Send emails"],
          page: "CRM"
        }
      ]
    },
    {
      phase: "Growth & Analysis",
      color: "from-red-500 to-red-600",
      steps: [
        {
          title: "Analytics Dashboard",
          description: "Monitor sales, revenue, trends, and performance",
          icon: BarChart3,
          actions: ["View revenue trend", "Check brand performance", "Track conversions"],
          page: "Analytics"
        },
        {
          title: "Website Builder",
          description: "Generate custom e-commerce site for direct sales",
          icon: Globe,
          actions: ["Customize branding", "Configure layout", "Export code"],
          page: "Website"
        }
      ]
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-slate-900 mb-3">
          ChronoSync User Journey
        </h1>
        <p className="text-lg text-slate-600 max-w-3xl mx-auto">
          A complete workflow from discovery to daily operations for watch dealers
        </p>
      </div>

      {/* Journey Flow */}
      <div className="space-y-12">
        {journeySteps.map((phase, phaseIndex) => (
          <div key={phaseIndex} className="relative">
            {/* Phase Header */}
            <div className="mb-6">
              <Badge className={`bg-gradient-to-r ${phase.color} text-white text-lg px-4 py-2`}>
                Phase {phaseIndex + 1}: {phase.phase}
              </Badge>
            </div>

            {/* Steps in Phase */}
            <div className="grid gap-6">
              {phase.steps.map((step, stepIndex) => (
                <Card 
                  key={stepIndex}
                  className="bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-lg hover:shadow-xl transition-shadow"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className={`p-4 rounded-xl bg-gradient-to-br ${phase.color} shadow-lg`}>
                          <step.icon className="w-8 h-8 text-white" />
                        </div>
                        <div className="flex-1">
                          <CardTitle className="text-2xl mb-2">{step.title}</CardTitle>
                          <p className="text-slate-600">{step.description}</p>
                        </div>
                      </div>
                      <Link to={createPageUrl(step.page)}>
                        <Button variant="outline" size="sm" className="gap-2">
                          View Page
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div>
                      <h4 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Key Actions:
                      </h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {step.actions.map((action, actionIndex) => (
                          <div 
                            key={actionIndex}
                            className="flex items-center gap-2 text-sm bg-slate-50 rounded-lg p-3"
                          >
                            <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
                            <span className="text-slate-700">{action}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Arrow to Next Phase */}
            {phaseIndex < journeySteps.length - 1 && (
              <div className="flex justify-center my-8">
                <div className="flex flex-col items-center">
                  <ArrowDown className="w-8 h-8 text-slate-400 animate-bounce" />
                  <span className="text-sm text-slate-500 mt-2">Continue to next phase</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Simplified Flow Diagram */}
      <Card className="bg-gradient-to-br from-slate-50 to-blue-50 border-slate-200/60 shadow-lg mt-12">
        <CardHeader>
          <CardTitle className="text-2xl text-center">Simplified User Flow</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap justify-center items-center gap-4 p-6">
            {[
              { name: "Landing", icon: Home, color: "blue" },
              { name: "Dashboard", icon: BarChart3, color: "purple" },
              { name: "Inventory", icon: Package, color: "emerald" },
              { name: "Connect", icon: Globe, color: "blue" },
              { name: "List", icon: List, color: "amber" },
              { name: "Procure", icon: Target, color: "red" },
              { name: "Analyze", icon: BarChart3, color: "purple" },
              { name: "Grow", icon: Users, color: "emerald" }
            ].map((item, index) => (
              <React.Fragment key={index}>
                <div className="flex flex-col items-center">
                  <div className={`p-4 rounded-xl bg-gradient-to-br from-${item.color}-500 to-${item.color}-600 shadow-lg`}>
                    <item.icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-sm font-semibold text-slate-700 mt-2">{item.name}</span>
                </div>
                {index < 7 && (
                  <ArrowRight className="w-6 h-6 text-slate-400 hidden md:block" />
                )}
              </React.Fragment>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Key Insights */}
      <Card className="bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            Key Platform Benefits
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-bold text-slate-900 mb-2">🚀 Quick Onboarding</h4>
              <p className="text-sm text-slate-600">
                Get started in minutes with guided setup and intuitive interface
              </p>
            </div>
            <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-200">
              <h4 className="font-bold text-slate-900 mb-2">⚡ Automated Workflow</h4>
              <p className="text-sm text-slate-600">
                List once, sell everywhere. AI-powered procurement saves 10+ hours/week
              </p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
              <h4 className="font-bold text-slate-900 mb-2">📈 Data-Driven Growth</h4>
              <p className="text-sm text-slate-600">
                Analytics and CRM help optimize pricing and track customer relationships
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation Helper */}
      <Card className="bg-gradient-to-br from-slate-900 to-blue-900 text-white border-0 shadow-xl">
        <CardContent className="p-8 text-center">
          <h3 className="text-2xl font-bold mb-4">Ready to Explore?</h3>
          <p className="text-slate-300 mb-6">
            Click on any "View Page" button above to navigate directly to that feature
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to={createPageUrl("Dashboard")}>
              <Button variant="outline" className="bg-white/10 hover:bg-white/20 text-white border-white/20">
                Go to Dashboard
              </Button>
            </Link>
            <Link to={createPageUrl("Inventory")}>
              <Button variant="outline" className="bg-white/10 hover:bg-white/20 text-white border-white/20">
                View Inventory
              </Button>
            </Link>
            <Link to={createPageUrl("LandingPage")}>
              <Button variant="outline" className="bg-white/10 hover:bg-white/20 text-white border-white/20">
                Back to Landing
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}