import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Eye, Star } from "lucide-react";

export default function TopPerformingWatches({ watches }) {
  // Mock performance data since we don't have views/performance tracking yet
  const topWatches = watches.slice(0, 5).map((watch, index) => ({
    ...watch,
    views: Math.floor(Math.random() * 500) + 100,
    offers: Math.floor(Math.random() * 10) + 1
  })).sort((a, b) => b.views - a.views);

  return (
    <Card className="bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <Star className="w-5 h-5 text-yellow-600" />
          Top Performing Watches
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {topWatches.map((watch, index) => (
            <div key={watch.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg flex items-center justify-center">
                  <span className="text-slate-600 font-bold text-sm">#{index + 1}</span>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-900 text-sm truncate">
                  {watch.brand} {watch.model}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {watch.reference}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="text-xs">
                    <Eye className="w-3 h-3 mr-1" />
                    {watch.views}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {watch.offers} offers
                  </Badge>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-slate-900 text-sm">
                  ${watch.asking_price?.toLocaleString()}
                </p>
                <Badge className="bg-emerald-100 text-emerald-800 text-xs mt-1">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  Hot
                </Badge>
              </div>
            </div>
          ))}
          {topWatches.length === 0 && (
            <div className="text-center py-8 text-slate-500">
              <Star className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No watches to display</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}