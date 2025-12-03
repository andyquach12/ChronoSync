import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  TrendingUp, 
  Package, 
  List, 
  DollarSign, 
  Eye, 
  MessageSquare,
  ArrowUpRight,
  ArrowDownRight,
  Plus
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";
import { format, subDays, startOfDay, parseISO } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

import MetricCard from "../components/dashboard/MetricCard";
import RecentActivity from "../components/dashboard/RecentActivity";
import TopPerformingWatches from "../components/dashboard/TopPerformingWatches";

const COLORS = ['#1e293b', '#334155', '#475569', '#64748b', '#94a3b8'];

export default function Dashboard() {
  // Get current user
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  // Filter data by current user
  const { data: watches = [], isLoading: watchesLoading } = useQuery({
    queryKey: ['watches', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return base44.entities.Watch.filter({ created_by: user.email }, '-created_date', 50);
    },
    enabled: !!user,
  });

  const { data: listings = [], isLoading: listingsLoading } = useQuery({
    queryKey: ['listings', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return base44.entities.Listing.filter({ created_by: user.email }, '-created_date', 50);
    },
    enabled: !!user,
  });

  const { data: sales = [], isLoading: salesLoading } = useQuery({
    queryKey: ['sales', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return base44.entities.Sale.filter({ created_by: user.email }, '-created_date', 50);
    },
    enabled: !!user,
  });

  const isLoading = watchesLoading || listingsLoading || salesLoading;

  // Calculate metrics
  const activeListings = listings.filter(l => l.status === 'active').length;
  const totalViews = listings.reduce((sum, l) => sum + (l.views || 0), 0);
  const totalOffers = listings.reduce((sum, l) => sum + (l.offers_received || 0), 0);
  const monthlyRevenue = sales
    .filter(s => s.sale_date && new Date(s.sale_date) >= subDays(new Date(), 30))
    .reduce((sum, s) => sum + (s.sale_price || 0), 0);

  // Generate sales data from actual sales (last 7 days)
  const salesData = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const daySales = sales.filter(s => {
      if (!s.sale_date) return false;
      const saleDate = typeof s.sale_date === 'string' ? s.sale_date.split('T')[0] : format(new Date(s.sale_date), 'yyyy-MM-dd');
      return saleDate === dateStr;
    });
    const dayListings = listings.filter(l => {
      if (!l.listing_date) return false;
      const listDate = typeof l.listing_date === 'string' ? l.listing_date.split('T')[0] : format(new Date(l.listing_date), 'yyyy-MM-dd');
      return listDate === dateStr;
    });
    return {
      date: format(date, 'MMM dd'),
      sales: daySales.reduce((sum, s) => sum + (s.sale_price || 0), 0),
      listings: dayListings.length
    };
  });

  // Calculate brand distribution from actual watches
  const brandCounts = watches.reduce((acc, watch) => {
    const brand = watch.brand || 'Unknown';
    acc[brand] = (acc[brand] || 0) + 1;
    return acc;
  }, {});

  const brandData = Object.entries(brandCounts)
    .map(([name, count]) => ({
      name,
      value: count,
      count
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Show empty state if no data
  if (!isLoading && watches.length === 0 && listings.length === 0 && sales.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center max-w-md">
          <Package className="w-20 h-20 mx-auto mb-6 text-slate-300" />
          <h2 className="text-2xl font-bold text-slate-900 mb-3">Welcome to ChronoSync!</h2>
          <p className="text-slate-600 mb-6">
            Start building your watch inventory by adding your first watch. 
            Once you have watches in inventory, you can create listings and track sales.
          </p>
          <Link to={createPageUrl('Inventory')}>
            <Button className="bg-slate-900 hover:bg-slate-800 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Watch
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Active Listings"
          value={activeListings}
          icon={List}
          trend={activeListings > 0 ? "+12%" : null}
          trendUp={true}
          color="blue"
        />
        <MetricCard
          title="Total Views"
          value={totalViews.toLocaleString()}
          icon={Eye}
          trend={totalViews > 0 ? "+8%" : null}
          trendUp={true}
          color="green"
        />
        <MetricCard
          title="Offers Received"
          value={totalOffers}
          icon={MessageSquare}
          trend={totalOffers > 0 ? "+23%" : null}
          trendUp={true}
          color="purple"
        />
        <MetricCard
          title="Monthly Revenue"
          value={`$${monthlyRevenue.toLocaleString()}`}
          icon={DollarSign}
          trend={monthlyRevenue > 0 ? "+15%" : null}
          trendUp={true}
          color="emerald"
        />
      </div>

      {/* Charts Section */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Sales Trend */}
        <Card className="lg:col-span-2 bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              Sales Performance (Last 7 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {salesData.some(d => d.sales > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                    }} 
                  />
                  <Line type="monotone" dataKey="sales" stroke="#1e293b" strokeWidth={3} dot={{ fill: '#1e293b', strokeWidth: 2, r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-slate-500">
                <div className="text-center">
                  <TrendingUp className="w-12 h-12 mx-auto mb-2 opacity-30" />
                  <p>No sales data yet</p>
                  <p className="text-sm">Sales will appear here once you complete transactions</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Brand Distribution */}
        <Card className="bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <Package className="w-5 h-5 text-purple-600" />
              Inventory by Brand
            </CardTitle>
          </CardHeader>
          <CardContent>
            {brandData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={brandData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      dataKey="value"
                    >
                      {brandData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px'
                      }} 
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-4 space-y-2">
                  {brandData.map((item, index) => (
                    <div key={item.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: COLORS[index] }}
                        />
                        <span className="text-slate-700">{item.name}</span>
                      </div>
                      <Badge variant="outline" className="text-slate-600">
                        {item.count}
                      </Badge>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-slate-500">
                <div className="text-center">
                  <Package className="w-12 h-12 mx-auto mb-2 opacity-30" />
                  <p>No inventory yet</p>
                  <p className="text-sm">Add watches to see brand distribution</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Additional Sections */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentActivity sales={sales} listings={listings} />
        </div>
        <div>
          <TopPerformingWatches watches={watches} />
        </div>
      </div>
    </div>
  );
}