import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, CheckCircle, Clock, DollarSign } from "lucide-react";
import { format } from "date-fns";

export default function RecentActivity({ sales, listings }) {
  // Combine and sort recent activities
  const activities = [
    ...sales.slice(0, 3).map(sale => ({
      type: 'sale',
      title: `Sale completed`,
      description: `Watch sold for $${sale.sale_price?.toLocaleString()}`,
      time: sale.sale_date,
      icon: DollarSign,
      color: 'emerald'
    })),
    ...listings.slice(0, 4).map(listing => ({
      type: 'listing',
      title: `New listing created`,
      description: listing.title,
      time: listing.created_date,
      icon: Clock,
      color: 'blue'
    }))
  ].sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 6);

  const iconColors = {
    emerald: 'bg-emerald-100 text-emerald-600',
    blue: 'bg-blue-100 text-blue-600',
    orange: 'bg-orange-100 text-orange-600'
  };

  return (
    <Card className="bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <Activity className="w-5 h-5 text-orange-600" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity, index) => (
            <div key={index} className="flex items-start gap-4 p-3 rounded-lg hover:bg-slate-50 transition-colors">
              <div className={`p-2 rounded-lg ${iconColors[activity.color]}`}>
                <activity.icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-900 text-sm">{activity.title}</p>
                <p className="text-sm text-slate-600 truncate">{activity.description}</p>
                <p className="text-xs text-slate-400 mt-1">
                  {format(new Date(activity.time), 'MMM d, h:mm a')}
                </p>
              </div>
              <Badge variant="outline" className="text-xs">
                {activity.type}
              </Badge>
            </div>
          ))}
          {activities.length === 0 && (
            <div className="text-center py-8 text-slate-500">
              <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No recent activity</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}