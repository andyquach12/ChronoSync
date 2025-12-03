import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertCircle, ExternalLink, TrendingUp, Eye, MessageSquare, Clock } from "lucide-react";

export default function IntegrationCard({ integration, onConnect, onDisconnect, onManage }) {
  return (
    <Card className="bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-lg hover:shadow-xl transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-start gap-4 mb-4">
          <div className="w-16 h-16 flex-shrink-0">
            <img 
              src={integration.logo} 
              alt={integration.name} 
              className={`w-full h-full object-contain ${integration.comingSoon ? 'opacity-40 grayscale' : ''}`}
            />
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-xl font-bold text-slate-900">{integration.name}</h3>
              {integration.comingSoon ? (
                <Badge className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white border-0">
                  <Clock className="w-3 h-3 mr-1" />
                  Coming Soon
                </Badge>
              ) : integration.connected ? (
                <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Connected
                </Badge>
              ) : (
                <Badge variant="outline" className="border-slate-300 text-slate-600">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  Not Connected
                </Badge>
              )}
            </div>
            <p className={`text-sm ${integration.comingSoon ? 'text-slate-400' : 'text-slate-600'}`}>
              {integration.description}
            </p>
          </div>
        </div>

        {/* Stats - only show if connected */}
        {integration.connected && integration.stats && !integration.comingSoon && (
          <div className="grid grid-cols-3 gap-3 mb-4 p-4 bg-slate-50 rounded-lg">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-slate-600 mb-1">
                <TrendingUp className="w-3 h-3" />
                <span className="text-xs font-medium">Listings</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">{integration.stats.listings}</p>
            </div>
            <div className="text-center border-x border-slate-200">
              <div className="flex items-center justify-center gap-1 text-slate-600 mb-1">
                <Eye className="w-3 h-3" />
                <span className="text-xs font-medium">Views</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">{integration.stats.views}</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-slate-600 mb-1">
                <MessageSquare className="w-3 h-3" />
                <span className="text-xs font-medium">Offers</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">{integration.stats.offers}</p>
            </div>
          </div>
        )}

        {/* Features */}
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-slate-700 mb-2">Key Features:</h4>
          <ul className="space-y-1">
            {integration.features.map((feature, index) => (
              <li key={index} className={`text-sm flex items-center gap-2 ${integration.comingSoon ? 'text-slate-400' : 'text-slate-600'}`}>
                <div className={`w-1 h-1 rounded-full ${integration.comingSoon ? 'bg-slate-300' : 'bg-slate-400'}`} />
                {feature}
              </li>
            ))}
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          {integration.comingSoon ? (
            <Button 
              disabled
              className="w-full bg-slate-200 text-slate-500 cursor-not-allowed hover:bg-slate-200"
            >
              Coming Soon - Stay Tuned!
            </Button>
          ) : integration.connected ? (
            <>
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={onDisconnect}
              >
                Disconnect
              </Button>
              <Button 
                className="flex-1 bg-slate-900 hover:bg-slate-800 text-white"
                onClick={onManage}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Manage
              </Button>
            </>
          ) : (
            <Button 
              className={`w-full bg-gradient-to-r ${integration.color} text-white hover:opacity-90 transition-opacity shadow-lg`}
              onClick={onConnect}
            >
              Connect {integration.name}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}