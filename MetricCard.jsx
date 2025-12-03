import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

const colorClasses = {
  blue: {
    bg: 'from-blue-500 to-blue-600',
    icon: 'bg-blue-100 text-blue-600'
  },
  green: {
    bg: 'from-emerald-500 to-emerald-600', 
    icon: 'bg-emerald-100 text-emerald-600'
  },
  purple: {
    bg: 'from-purple-500 to-purple-600',
    icon: 'bg-purple-100 text-purple-600'
  },
  emerald: {
    bg: 'from-green-500 to-green-600',
    icon: 'bg-green-100 text-green-600'
  }
};

export default function MetricCard({ title, value, icon: Icon, trend, trendUp, color }) {
  const colors = colorClasses[color] || colorClasses.blue;

  return (
    <Card className="relative overflow-hidden bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-xl hover:shadow-2xl transition-all duration-300">
      <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${colors.bg} opacity-10 rounded-full transform translate-x-8 -translate-y-8`} />
      <CardContent className="p-6">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wide">{title}</p>
            <p className="text-3xl font-bold text-slate-900">{value}</p>
          </div>
          <div className={`p-3 rounded-xl ${colors.icon}`}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
        {trend && (
          <div className="flex items-center mt-4 text-sm">
            {trendUp ? (
              <ArrowUpRight className="w-4 h-4 mr-1 text-emerald-500" />
            ) : (
              <ArrowDownRight className="w-4 h-4 mr-1 text-red-500" />
            )}
            <span className={`font-semibold ${trendUp ? 'text-emerald-600' : 'text-red-600'}`}>
              {trend}
            </span>
            <span className="text-slate-500 ml-1">vs last month</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}