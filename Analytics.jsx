import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Package,
  ShoppingCart,
  Target,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  Users
} from "lucide-react";

export default function Analytics() {
  const [timeRange, setTimeRange] = useState("30d");

  // Fake monthly revenue data
  const monthlyRevenueData = [
    { month: "Jan", revenue: 45000, sales: 8, profit: 12000 },
    { month: "Feb", revenue: 52000, sales: 10, profit: 15000 },
    { month: "Mar", revenue: 48000, sales: 9, profit: 13500 },
    { month: "Apr", revenue: 61000, sales: 12, profit: 18000 },
    { month: "May", revenue: 58000, sales: 11, profit: 16500 },
    { month: "Jun", revenue: 72000, sales: 14, profit: 21000 },
    { month: "Jul", revenue: 68000, sales: 13, profit: 19500 },
    { month: "Aug", revenue: 75000, sales: 15, profit: 22000 },
    { month: "Sep", revenue: 82000, sales: 16, profit: 24500 },
    { month: "Oct", revenue: 89000, sales: 17, profit: 26500 },
    { month: "Nov", revenue: 95000, sales: 19, profit: 28500 },
    { month: "Dec", revenue: 105000, sales: 21, profit: 31500 }
  ];

  // Fake brand distribution data
  const brandDistributionData = [
    { name: "Rolex", value: 35, count: 12, revenue: 425000 },
    { name: "Omega", value: 20, count: 15, revenue: 180000 },
    { name: "Tudor", value: 15, count: 18, revenue: 135000 },
    { name: "Grand Seiko", value: 12, count: 10, revenue: 108000 },
    { name: "IWC", value: 10, count: 8, revenue: 90000 },
    { name: "Other", value: 8, count: 22, revenue: 72000 }
  ];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#64748b'];

  // Fake inventory turnover data
  const inventoryTurnoverData = [
    { category: "Rolex Sport", avgDays: 12, sales: 8 },
    { category: "Omega", avgDays: 18, sales: 12 },
    { category: "Tudor", avgDays: 22, sales: 15 },
    { category: "Grand Seiko", avgDays: 28, sales: 8 },
    { category: "Vintage", avgDays: 45, sales: 6 },
    { category: "Dress Watches", avgDays: 35, sales: 10 }
  ];

  // Fake top performing watches
  const topWatches = [
    { model: "Rolex Submariner 126610LN", sales: 5, revenue: 72500, profit: 17500, margin: 24 },
    { model: "Omega Speedmaster Pro", sales: 8, revenue: 52000, profit: 14000, margin: 27 },
    { model: "Tudor Black Bay 58", sales: 12, revenue: 45600, profit: 12000, margin: 26 },
    { model: "Rolex GMT Master II Pepsi", sales: 3, revenue: 63000, profit: 15000, margin: 24 },
    { model: "Grand Seiko Snowflake", sales: 6, revenue: 31200, profit: 8400, margin: 27 }
  ];

  // Fake traffic sources
  const trafficData = [
    { source: "eBay", visitors: 2450, conversions: 18, conversionRate: 0.73 },
    { source: "Chrono24", visitors: 1890, conversions: 12, conversionRate: 0.63 },
    { source: "Reddit", visitors: 3200, conversions: 8, conversionRate: 0.25 },
    { source: "Instagram", visitors: 5600, conversions: 15, conversionRate: 0.27 },
    { source: "Direct", visitors: 890, conversions: 6, conversionRate: 0.67 }
  ];

  // Calculate key metrics
  const totalRevenue = monthlyRevenueData.reduce((sum, m) => sum + m.revenue, 0);
  const totalSales = monthlyRevenueData.reduce((sum, m) => sum + m.sales, 0);
  const totalProfit = monthlyRevenueData.reduce((sum, m) => sum + m.profit, 0);
  const avgMargin = ((totalProfit / totalRevenue) * 100).toFixed(1);
  const avgSalePrice = (totalRevenue / totalSales).toFixed(0);

  // Month over month growth
  const currentMonth = monthlyRevenueData[monthlyRevenueData.length - 1];
  const previousMonth = monthlyRevenueData[monthlyRevenueData.length - 2];
  const revenueGrowth = (((currentMonth.revenue - previousMonth.revenue) / previousMonth.revenue) * 100).toFixed(1);
  const salesGrowth = (((currentMonth.sales - previousMonth.sales) / previousMonth.sales) * 100).toFixed(1);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="space-y-6">
      {/* Header with Time Range Selector */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Sales Analytics</h1>
          <p className="text-slate-600">Track your business performance and growth</p>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">Last 7 Days</SelectItem>
            <SelectItem value="30d">Last 30 Days</SelectItem>
            <SelectItem value="90d">Last 90 Days</SelectItem>
            <SelectItem value="12m">Last 12 Months</SelectItem>
            <SelectItem value="ytd">Year to Date</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm font-medium opacity-90">Total Revenue</p>
                <p className="text-3xl font-bold mt-2">{formatCurrency(totalRevenue)}</p>
              </div>
              <div className="p-3 bg-white/20 rounded-lg">
                <DollarSign className="w-6 h-6" />
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <ArrowUpRight className="w-4 h-4" />
              <span className="font-semibold">+{revenueGrowth}%</span>
              <span className="opacity-80">vs last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0 shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm font-medium opacity-90">Total Sales</p>
                <p className="text-3xl font-bold mt-2">{totalSales}</p>
              </div>
              <div className="p-3 bg-white/20 rounded-lg">
                <ShoppingCart className="w-6 h-6" />
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <ArrowUpRight className="w-4 h-4" />
              <span className="font-semibold">+{salesGrowth}%</span>
              <span className="opacity-80">vs last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm font-medium opacity-90">Avg. Sale Price</p>
                <p className="text-3xl font-bold mt-2">{formatCurrency(avgSalePrice)}</p>
              </div>
              <div className="p-3 bg-white/20 rounded-lg">
                <Target className="w-6 h-6" />
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <ArrowUpRight className="w-4 h-4" />
              <span className="font-semibold">+8.2%</span>
              <span className="opacity-80">vs last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500 to-amber-600 text-white border-0 shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm font-medium opacity-90">Profit Margin</p>
                <p className="text-3xl font-bold mt-2">{avgMargin}%</p>
              </div>
              <div className="p-3 bg-white/20 rounded-lg">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <ArrowUpRight className="w-4 h-4" />
              <span className="font-semibold">+2.1%</span>
              <span className="opacity-80">vs last month</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Trend Chart */}
      <Card className="bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            Revenue & Profit Trend
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={monthlyRevenueData}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
                formatter={(value) => formatCurrency(value)}
              />
              <Legend />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="#3b82f6" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorRevenue)" 
                name="Revenue"
              />
              <Area 
                type="monotone" 
                dataKey="profit" 
                stroke="#10b981" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorProfit)" 
                name="Profit"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Brand Distribution & Inventory Turnover */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Brand Distribution */}
        <Card className="bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5 text-blue-600" />
              Revenue by Brand
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={brandDistributionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {brandDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value}%`} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {brandDistributionData.map((brand, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-slate-700">{brand.name}</span>
                  </div>
                  <span className="font-semibold text-slate-900">{formatCurrency(brand.revenue)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Inventory Turnover */}
        <Card className="bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              Average Days to Sale
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={inventoryTurnoverData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" stroke="#64748b" />
                <YAxis dataKey="category" type="category" stroke="#64748b" width={120} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px'
                  }}
                  formatter={(value) => `${value} days`}
                />
                <Bar dataKey="avgDays" fill="#3b82f6" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Performing Watches */}
      <Card className="bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-blue-600" />
            Top Performing Watches
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topWatches.map((watch, index) => (
              <div 
                key={index} 
                className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">#{index + 1}</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-slate-900">{watch.model}</h4>
                    <p className="text-sm text-slate-600">{watch.sales} sales • {watch.margin}% margin</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900">{formatCurrency(watch.revenue)}</p>
                  <p className="text-sm text-emerald-600">+{formatCurrency(watch.profit)} profit</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Traffic Sources */}
      <Card className="bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-blue-600" />
            Traffic Sources & Conversions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {trafficData.map((source, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">{source.source}</span>
                  <div className="text-right">
                    <span className="text-sm text-slate-600">{source.visitors.toLocaleString()} visitors</span>
                    <span className="mx-2">•</span>
                    <span className="text-sm font-semibold text-emerald-600">
                      {source.conversions} conversions ({source.conversionRate}%)
                    </span>
                  </div>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full transition-all"
                    style={{ width: `${(source.conversions / Math.max(...trafficData.map(t => t.conversions))) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}