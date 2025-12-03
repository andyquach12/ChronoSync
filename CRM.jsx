import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Users,
  Search,
  Filter,
  Plus,
  MoreVertical,
  Mail,
  Phone,
  MapPin,
  DollarSign,
  TrendingUp,
  UserPlus,
  Target,
  Clock
} from "lucide-react";

export default function CRM() {
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState("all");

  // Dummy customer data
  const customers = [
    {
      id: 1,
      name: "David Martinez",
      watch: "Rolex Submariner 126610LN",
      email: "david.martinez@email.com",
      phone: "+1 (555) 123-4567",
      address: "New York, NY",
      salesStage: "Closed Won",
      totalSpent: 14500,
      lastContact: "2024-01-15"
    },
    {
      id: 2,
      name: "Emma Thompson",
      watch: "Omega Speedmaster Professional",
      email: "emma.thompson@email.com",
      phone: "+1 (555) 234-5678",
      address: "Los Angeles, CA",
      salesStage: "Negotiation",
      totalSpent: 0,
      lastContact: "2024-01-18"
    },
    {
      id: 3,
      name: "Michael Chen",
      watch: "Tudor Black Bay 58",
      email: "m.chen@email.com",
      phone: "+1 (555) 345-6789",
      address: "San Francisco, CA",
      salesStage: "Proposal Sent",
      totalSpent: 0,
      lastContact: "2024-01-17"
    },
    {
      id: 4,
      name: "Sarah Johnson",
      watch: "Grand Seiko Snowflake",
      email: "sarah.j@email.com",
      phone: "+1 (555) 456-7890",
      address: "Chicago, IL",
      salesStage: "Closed Won",
      totalSpent: 5200,
      lastContact: "2024-01-10"
    },
    {
      id: 5,
      name: "James Wilson",
      watch: "Rolex GMT-Master II Pepsi",
      email: "james.wilson@email.com",
      phone: "+1 (555) 567-8901",
      address: "Miami, FL",
      salesStage: "Qualified Lead",
      totalSpent: 0,
      lastContact: "2024-01-19"
    },
    {
      id: 6,
      name: "Lisa Anderson",
      watch: "Cartier Santos",
      email: "lisa.anderson@email.com",
      phone: "+1 (555) 678-9012",
      address: "Boston, MA",
      salesStage: "Initial Contact",
      totalSpent: 0,
      lastContact: "2024-01-20"
    },
    {
      id: 7,
      name: "Robert Taylor",
      watch: "IWC Pilot's Watch",
      email: "r.taylor@email.com",
      phone: "+1 (555) 789-0123",
      address: "Seattle, WA",
      salesStage: "Closed Won",
      totalSpent: 8500,
      lastContact: "2024-01-08"
    },
    {
      id: 8,
      name: "Jennifer Lee",
      watch: "Panerai Luminor",
      email: "jennifer.lee@email.com",
      phone: "+1 (555) 890-1234",
      address: "Austin, TX",
      salesStage: "Negotiation",
      totalSpent: 0,
      lastContact: "2024-01-18"
    },
    {
      id: 9,
      name: "William Brown",
      watch: "Breitling Navitimer",
      email: "w.brown@email.com",
      phone: "+1 (555) 901-2345",
      address: "Denver, CO",
      salesStage: "Closed Won",
      totalSpent: 12000,
      lastContact: "2024-01-05"
    },
    {
      id: 10,
      name: "Amanda Garcia",
      watch: "Tag Heuer Monaco",
      email: "amanda.garcia@email.com",
      phone: "+1 (555) 012-3456",
      address: "Portland, OR",
      salesStage: "Proposal Sent",
      totalSpent: 0,
      lastContact: "2024-01-19"
    },
    {
      id: 11,
      name: "Christopher Moore",
      watch: "Rolex Daytona",
      email: "chris.moore@email.com",
      phone: "+1 (555) 123-4568",
      address: "Dallas, TX",
      salesStage: "Qualified Lead",
      totalSpent: 0,
      lastContact: "2024-01-20"
    },
    {
      id: 12,
      name: "Patricia White",
      watch: "Omega Seamaster",
      email: "patricia.white@email.com",
      phone: "+1 (555) 234-5679",
      address: "Atlanta, GA",
      salesStage: "Closed Won",
      totalSpent: 7800,
      lastContact: "2024-01-12"
    }
  ];

  // Sales stage configuration
  const stageConfig = {
    "Initial Contact": { color: "bg-slate-100 text-slate-800", priority: 1 },
    "Qualified Lead": { color: "bg-blue-100 text-blue-800", priority: 2 },
    "Proposal Sent": { color: "bg-purple-100 text-purple-800", priority: 3 },
    "Negotiation": { color: "bg-amber-100 text-amber-800", priority: 4 },
    "Closed Won": { color: "bg-emerald-100 text-emerald-800", priority: 5 },
    "Closed Lost": { color: "bg-red-100 text-red-800", priority: 6 }
  };

  // Calculate metrics
  const totalCustomers = customers.length;
  const activeLeads = customers.filter(c => 
    !["Closed Won", "Closed Lost"].includes(c.salesStage)
  ).length;
  const totalRevenue = customers.reduce((sum, c) => sum + c.totalSpent, 0);
  const avgDealSize = totalRevenue / customers.filter(c => c.totalSpent > 0).length;
  const conversionRate = ((customers.filter(c => c.salesStage === "Closed Won").length / totalCustomers) * 100).toFixed(1);

  // Filter customers
  const filteredCustomers = customers.filter(customer => {
    const searchMatch = !searchQuery || 
      customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.watch.toLowerCase().includes(searchQuery.toLowerCase());
    
    const stageMatch = stageFilter === "all" || customer.salesStage === stageFilter;

    return searchMatch && stageMatch;
  });

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Customer Relationship Management</h1>
          <p className="text-slate-600">Manage your customer pipeline and relationships</p>
        </div>
        <Button className="bg-slate-900 hover:bg-slate-800 text-white shadow-lg">
          <Plus className="w-4 h-4 mr-2" />
          Add Customer
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium opacity-90">Total Customers</p>
                <p className="text-4xl font-bold mt-2">{totalCustomers}</p>
              </div>
              <div className="p-3 bg-white/20 rounded-lg">
                <Users className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0 shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium opacity-90">Active Leads</p>
                <p className="text-4xl font-bold mt-2">{activeLeads}</p>
              </div>
              <div className="p-3 bg-white/20 rounded-lg">
                <Target className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium opacity-90">Total Revenue</p>
                <p className="text-4xl font-bold mt-2">{formatCurrency(totalRevenue)}</p>
              </div>
              <div className="p-3 bg-white/20 rounded-lg">
                <DollarSign className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500 to-amber-600 text-white border-0 shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium opacity-90">Conversion Rate</p>
                <p className="text-4xl font-bold mt-2">{conversionRate}%</p>
              </div>
              <div className="p-3 bg-white/20 rounded-lg">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search by name, email, or watch..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-white/95 border-slate-200"
          />
        </div>
        
        <div className="flex gap-3 w-full lg:w-auto">
          <Select value={stageFilter} onValueChange={setStageFilter}>
            <SelectTrigger className="w-full lg:w-48 bg-white/95 border-slate-200">
              <SelectValue placeholder="Sales Stage" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stages</SelectItem>
              <SelectItem value="Initial Contact">Initial Contact</SelectItem>
              <SelectItem value="Qualified Lead">Qualified Lead</SelectItem>
              <SelectItem value="Proposal Sent">Proposal Sent</SelectItem>
              <SelectItem value="Negotiation">Negotiation</SelectItem>
              <SelectItem value="Closed Won">Closed Won</SelectItem>
              <SelectItem value="Closed Lost">Closed Lost</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" className="gap-2">
            <Filter className="w-4 h-4" />
            More Filters
          </Button>
        </div>
      </div>

      {/* Customer Table */}
      <Card className="bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            Customer Pipeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Watch Interest</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Sales Stage</TableHead>
                  <TableHead>Last Contact</TableHead>
                  <TableHead className="text-right">Total Spent</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.map((customer) => (
                  <TableRow key={customer.id} className="hover:bg-slate-50">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                          <span className="text-white font-semibold text-sm">
                            {customer.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{customer.name}</p>
                          <p className="text-xs text-slate-500">ID: {customer.id}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="max-w-[200px]">
                        <p className="font-medium text-slate-900 truncate">{customer.watch}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-700">{customer.email}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-700">{customer.phone}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-700">{customer.address}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${stageConfig[customer.salesStage].color} border`}>
                        {customer.salesStage}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-700">{formatDate(customer.lastContact)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={`font-semibold ${customer.totalSpent > 0 ? 'text-emerald-600' : 'text-slate-400'}`}>
                        {customer.totalSpent > 0 ? formatCurrency(customer.totalSpent) : '—'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Mail className="w-4 h-4 mr-2" />
                            Send Email
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Phone className="w-4 h-4 mr-2" />
                            Call Customer
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            Edit Details
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">
                            Delete Customer
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredCustomers.length === 0 && (
            <div className="text-center py-12">
              <Users className="w-16 h-16 mx-auto mb-4 text-slate-300" />
              <h3 className="text-lg font-semibold text-slate-600 mb-2">No customers found</h3>
              <p className="text-slate-500">
                {searchQuery || stageFilter !== "all" 
                  ? "Try adjusting your filters"
                  : "Add your first customer to get started"
                }
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pipeline Summary */}
      <Card className="bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            Sales Pipeline Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {Object.entries(stageConfig).map(([stage, config]) => {
              const count = customers.filter(c => c.salesStage === stage).length;
              const stageRevenue = customers
                .filter(c => c.salesStage === stage)
                .reduce((sum, c) => sum + c.totalSpent, 0);
              
              return (
                <div key={stage} className="p-4 bg-slate-50 rounded-lg">
                  <Badge className={`${config.color} border mb-2`}>
                    {stage}
                  </Badge>
                  <p className="text-2xl font-bold text-slate-900">{count}</p>
                  <p className="text-sm text-slate-600">
                    {stageRevenue > 0 ? formatCurrency(stageRevenue) : 'No revenue'}
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}