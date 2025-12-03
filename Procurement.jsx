
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Bell,
  Plus,
  Search,
  Target,
  TrendingUp,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Sparkles,
  Info
} from "lucide-react";

import CreateSignalDialog from "../components/procurement/CreateSignalDialog";
import SignalCard from "../components/procurement/SignalCard";
import EditSignalDialog from "../components/procurement/EditSignalDialog";

export default function Procurement() {
  const queryClient = useQueryClient();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingSignal, setEditingSignal] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("created_date");
  const [processing, setProcessing] = useState(false);

  // Get current user
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  // Load buyer signals
  const { data: signals = [], isLoading } = useQuery({
    queryKey: ['buyer-signals', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return base44.entities.BuyerSignal.filter({ created_by: user.email }, '-created_date');
    },
    enabled: !!user,
  });

  // Load signal matches
  const { data: allMatches = [] } = useQuery({
    queryKey: ['signal-matches', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return base44.entities.SignalMatch.filter({ created_by: user.email }, '-created_date');
    },
    enabled: !!user,
  });

  const createSignalMutation = useMutation({
    mutationFn: (signalData) => base44.entities.BuyerSignal.create(signalData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buyer-signals'] });
      setShowCreateDialog(false);
    },
  });

  const updateSignalMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.BuyerSignal.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buyer-signals'] });
      setShowEditDialog(false);
      setEditingSignal(null);
    },
  });

  const deleteSignalMutation = useMutation({
    mutationFn: (id) => base44.entities.BuyerSignal.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buyer-signals'] });
    },
  });

  // Add mutation to manually trigger processing
  const processSignalsMutation = useMutation({
    mutationFn: async () => {
      setProcessing(true);
      const response = await base44.functions.invoke('processBuyerSignals', {});
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['buyer-signals'] });
      queryClient.invalidateQueries({ queryKey: ['signal-matches'] });
      setProcessing(false);
      
      alert(`✅ Processing complete!\n\nSignals processed: ${data.signalsProcessed}\nNew matches: ${data.newMatches}\nAlerts sent: ${data.alertsSent}`);
    },
    onError: (error) => {
      setProcessing(false);
      alert(`❌ Error processing signals: ${error.message}`);
    }
  });

  // Calculate stats
  const activeSignals = signals.filter(s => s.status === 'Active').length;
  const completedSignals = signals.filter(s => s.status === 'Completed').length;
  
  // Get matches from this week
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const weekMatches = allMatches.filter(m => 
    new Date(m.created_date) >= oneWeekAgo
  ).length;

  // Filter signals
  const filteredSignals = signals.filter(signal => {
    const searchMatch = !searchTerm || 
      signal.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      signal.model?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      signal.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      signal.signal_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const statusMatch = statusFilter === 'all' || signal.status === statusFilter;
    
    return searchMatch && statusMatch;
  });

  // Sort signals
  const sortedSignals = [...filteredSignals].sort((a, b) => {
    switch (sortBy) {
      case 'priority':
        const priorityOrder = { High: 0, Normal: 1, Low: 2 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      case 'customer':
        return (a.customer_name || '').localeCompare(b.customer_name || '');
      case 'last_checked':
        return new Date(b.last_checked || 0) - new Date(a.last_checked || 0);
      case 'created_date':
      default:
        return new Date(b.created_date) - new Date(a.created_date);
    }
  });

  const handleCreateSignal = async (signalData) => {
    createSignalMutation.mutate(signalData);
  };

  const handleEditSignal = async (id, updatedData) => {
    updateSignalMutation.mutate({ id, data: updatedData });
  };

  const handleDeleteSignal = async (id) => {
    if (confirm('Are you sure you want to delete this buyer signal?')) {
      deleteSignalMutation.mutate(id);
    }
  };

  const handlePauseResume = async (signal) => {
    const newStatus = signal.status === 'Active' ? 'Paused' : 'Active';
    updateSignalMutation.mutate({
      id: signal.id,
      data: { status: newStatus }
    });
  };

  const handleMarkAcquired = async (signal) => {
    setEditingSignal(signal);
    setShowEditDialog(true);
  };

  const openEditDialog = (signal) => {
    setEditingSignal(signal);
    setShowEditDialog(true);
  };

  const getMatchesForSignal = (signalId) => {
    return allMatches.filter(m => m.signal_id === signalId);
  };

  return (
    <div className="space-y-6">
      {/* AI Agent Info Banner */}
      <Alert className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
        <Sparkles className="h-4 w-4 text-purple-600" />
        <AlertDescription className="text-slate-700">
          <strong>AI-Powered Watch Discovery:</strong> Our intelligent agent monitors WatchRecon and other marketplaces 24/7, 
          automatically alerting you when watches matching your criteria are found. 
          <Button
            variant="link"
            className="text-purple-600 p-0 h-auto ml-1"
            onClick={() => window.open('/agents', '_blank')}
          >
            Learn more about the AI agent →
          </Button>
        </AlertDescription>
      </Alert>

      {/* Header Section */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Buyer Signals</h1>
          <p className="text-slate-600">Automate watch discovery across multiple marketplaces</p>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline"
            onClick={() => processSignalsMutation.mutate()}
            disabled={processing}
            className="shadow-lg"
          >
            {processing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                Check Now
              </>
            )}
          </Button>
          <Button 
            onClick={() => setShowCreateDialog(true)}
            className="bg-slate-900 hover:bg-slate-800 text-white shadow-lg"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create New Signal
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium opacity-90">Active Signals</p>
                <p className="text-4xl font-bold mt-2">{activeSignals}</p>
                <p className="text-xs opacity-80 mt-1">Currently monitoring</p>
              </div>
              <Target className="w-12 h-12 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0 shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium opacity-90">Found This Week</p>
                <p className="text-4xl font-bold mt-2">{weekMatches}</p>
                <p className="text-xs opacity-80 mt-1">New matches</p>
              </div>
              <Bell className="w-12 h-12 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium opacity-90">Total Acquisitions</p>
                <p className="text-4xl font-bold mt-2">{completedSignals}</p>
                <p className="text-xs opacity-80 mt-1">Watches acquired</p>
              </div>
              <CheckCircle2 className="w-12 h-12 opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search by brand, model, or customer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-white/95 border-slate-200"
          />
        </div>
        
        <div className="flex gap-3 w-full lg:w-auto">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full lg:w-32 bg-white/95 border-slate-200">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Paused">Paused</SelectItem>
              <SelectItem value="Completed">Completed</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full lg:w-40 bg-white/95 border-slate-200">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="created_date">Date Created</SelectItem>
              <SelectItem value="priority">Priority</SelectItem>
              <SelectItem value="last_checked">Last Checked</SelectItem>
              <SelectItem value="customer">Customer Name</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Buyer Signals List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Loader2 className="w-12 h-12 text-slate-400 animate-spin mx-auto mb-4" />
              <p className="text-slate-600">Loading buyer signals...</p>
            </div>
          </div>
        ) : sortedSignals.length > 0 ? (
          sortedSignals.map(signal => (
            <SignalCard
              key={signal.id}
              signal={signal}
              matches={getMatchesForSignal(signal.id)}
              onEdit={openEditDialog}
              onDelete={handleDeleteSignal}
              onPauseResume={handlePauseResume}
              onMarkAcquired={handleMarkAcquired}
            />
          ))
        ) : (
          <div className="text-center py-20 bg-white/95 rounded-xl border border-dashed border-slate-200/80">
            <Target className="w-16 h-16 mx-auto mb-4 text-slate-300" />
            <h3 className="text-xl font-semibold text-slate-700 mb-2">
              {searchTerm || statusFilter !== 'all' ? 'No signals found' : 'No buyer signals yet'}
            </h3>
            <p className="text-slate-500 mb-6">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your filters to see more results.' 
                : 'Create your first buyer signal to start finding watches automatically.'}
            </p>
            {!searchTerm && statusFilter === 'all' && (
              <Button 
                onClick={() => setShowCreateDialog(true)}
                className="bg-slate-900 hover:bg-slate-800 text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Signal
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Create Signal Dialog */}
      <CreateSignalDialog
        isOpen={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        onSubmit={handleCreateSignal}
      />

      {/* Edit Signal Dialog */}
      {editingSignal && (
        <EditSignalDialog
          isOpen={showEditDialog}
          onClose={() => {
            setShowEditDialog(false);
            setEditingSignal(null);
          }}
          signal={editingSignal}
          onSubmit={handleEditSignal}
        />
      )}
    </div>
  );
}
