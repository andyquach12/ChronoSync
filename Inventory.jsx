
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Search, 
  Filter, 
  Plus, 
  Package,
  Edit,
  Eye,
  CheckCircle2,
  Clock,
  AlertCircle,
  Tag
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import WatchCard from "../components/inventory/WatchCard";
import AddWatchDialog from "../components/inventory/AddWatchDialog";
import WatchDetailsDialog from "../components/inventory/WatchDetailsDialog";
import PushToMarketplaceDialog from "../components/inventory/PushToMarketplaceDialog";

const statusColors = {
  available: "bg-emerald-100 text-emerald-800 border-emerald-200",
  listed: "bg-blue-100 text-blue-800 border-blue-200", 
  pending_sale: "bg-orange-100 text-orange-800 border-orange-200",
  sold: "bg-gray-100 text-gray-800 border-gray-200"
};

const statusIcons = {
  available: CheckCircle2,
  listed: Eye,
  pending_sale: Clock,
  sold: Tag
};

export default function Inventory() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [brandFilter, setBrandFilter] = useState("all");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedWatch, setSelectedWatch] = useState(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showPushDialog, setShowPushDialog] = useState(false);
  const [watchToPush, setWatchToPush] = useState(null);
  const [watchToDelete, setWatchToDelete] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // Get current user
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  // Filter watches by current user
  const { data: watches = [], isLoading } = useQuery({
    queryKey: ['watches', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return base44.entities.Watch.filter({ created_by: user.email }, '-created_date');
    },
    enabled: !!user,
  });

  // Load connected platforms from database
  const { data: ebayConnections = [] } = useQuery({
    queryKey: ['ebay-connections'],
    queryFn: async () => {
      if (!user) return [];
      console.log('🔍 [Inventory] Fetching eBay connections for:', user.email);
      // ✅ Filter by user_email instead of created_by
      const connections = await base44.entities.EbayConnection.filter({ user_email: user.email });
      console.log('📦 [Inventory] Found connections:', connections);
      return connections;
    },
    enabled: !!user,
  });

  // Build connected platforms list
  const connectedPlatforms = React.useMemo(() => {
    const platforms = [];
    if (ebayConnections.length > 0) {
      platforms.push('eBay');
    }
    console.log('✅ [Inventory] Connected platforms:', platforms);
    return platforms;
  }, [ebayConnections]);

  const createWatchMutation = useMutation({
    mutationFn: (watchData) => base44.entities.Watch.create(watchData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watches'] });
      setShowAddDialog(false);
    },
  });

  const createListingMutation = useMutation({
    mutationFn: (listingData) => base44.entities.Listing.create(listingData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listings'] });
    },
  });

  const updateWatchMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Watch.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watches'] });
    },
  });

  const deleteWatchMutation = useMutation({
    mutationFn: (id) => base44.entities.Watch.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watches'] });
      setShowDeleteDialog(false);
      setWatchToDelete(null);
    },
  });

  // Filter watches
  const filteredWatches = watches.filter(watch => {
    const searchMatch = !searchTerm || 
      watch.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      watch.model?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      watch.reference?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const statusMatch = statusFilter === "all" || watch.status === statusFilter;
    const brandMatch = brandFilter === "all" || watch.brand === brandFilter;

    return searchMatch && statusMatch && brandMatch;
  });

  const handleAddWatch = async (watchData) => {
    createWatchMutation.mutate(watchData);
  };

  const handleWatchClick = (watch) => {
    setSelectedWatch(watch);
    setShowDetailsDialog(true);
  };

  const handlePushToMarketplace = (watch) => {
    console.log('🚀 [Inventory] Push to marketplace clicked');
    console.log('📋 [Inventory] Connected platforms:', connectedPlatforms);
    
    if (connectedPlatforms.length === 0) {
      alert('Please connect to at least one marketplace first from the Integrations page');
      return;
    }
    setWatchToPush(watch);
    setShowPushDialog(true);
  };

  const handleDeleteWatch = (watch) => {
    setWatchToDelete(watch);
    setShowDeleteDialog(true);
  };

  const confirmDeleteWatch = () => {
    if (watchToDelete) {
      deleteWatchMutation.mutate(watchToDelete.id);
    }
  };

  const handleConfirmPush = async (listingData) => {
    // Create listing
    await createListingMutation.mutateAsync({
      watch_id: listingData.watchId,
      title: listingData.title,
      description: listingData.description,
      price: listingData.price,
      platforms: listingData.platforms,
      listing_date: new Date().toISOString().split('T')[0],
      status: 'active',
      views: 0,
      offers_received: 0
    });

    // Update watch status
    await updateWatchMutation.mutateAsync({
      id: listingData.watchId,
      data: { status: 'listed' }
    });
    
    setShowPushDialog(false);
    setWatchToPush(null);
  };

  // Get unique brands for filter
  const brands = [...new Set(watches.map(w => w.brand).filter(Boolean))];

  const getStatusIcon = (status) => {
    const Icon = statusIcons[status] || Package;
    return <Icon className="w-4 h-4" />;
  };

  return (
    <div className="space-y-6">
      {/* Debug Info */}
      {user && (
        <div className="text-xs text-slate-500 p-2 bg-slate-50 rounded">
          Debug: {ebayConnections.length} eBay connection(s) | Connected platforms: {connectedPlatforms.join(', ') || 'none'}
        </div>
      )}

      {/* Header with Search and Filters */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search by brand, model, or reference..."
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
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="listed">Listed</SelectItem>
              <SelectItem value="pending_sale">Pending Sale</SelectItem>
              <SelectItem value="sold">Sold</SelectItem>
            </SelectContent>
          </Select>

          {brands.length > 0 && (
            <Select value={brandFilter} onValueChange={setBrandFilter}>
              <SelectTrigger className="w-full lg:w-32 bg-white/95 border-slate-200">
                <SelectValue placeholder="Brand" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Brands</SelectItem>
                {brands.map(brand => (
                  <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <Button 
            onClick={() => setShowAddDialog(true)}
            className="bg-slate-900 hover:bg-slate-800 text-white shadow-lg"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Watch
          </Button>
        </div>
      </div>

      {/* Summary Stats */}
      {watches.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(statusColors).map(([status, colorClass]) => {
            const count = watches.filter(w => w.status === status).length;
            const Icon = statusIcons[status];
            
            return (
              <Card key={status} className="bg-white/95 backdrop-blur-sm border-slate-200/60">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${colorClass.replace('text-', 'text-').replace('bg-', 'bg-').replace('border-', '')}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-slate-900">{count}</p>
                      <p className="text-sm text-slate-500 capitalize">
                        {status.replace('_', ' ')}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Watch Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {isLoading ? (
          Array(8).fill(0).map((_, i) => (
            <Card key={i} className="animate-pulse bg-white/95">
              <CardContent className="p-4 space-y-3">
                <div className="h-48 bg-slate-200 rounded-lg" />
                <div className="h-4 bg-slate-200 rounded w-3/4" />
                <div className="h-3 bg-slate-200 rounded w-1/2" />
                <div className="h-6 bg-slate-200 rounded w-1/4" />
              </CardContent>
            </Card>
          ))
        ) : (
          filteredWatches.map((watch) => (
            <WatchCard
              key={watch.id}
              watch={watch}
              onClick={() => handleWatchClick(watch)}
              statusColors={statusColors}
              getStatusIcon={getStatusIcon}
              onPushToMarketplace={handlePushToMarketplace}
              onDelete={handleDeleteWatch}
              connectedPlatforms={connectedPlatforms}
            />
          ))
        )}
      </div>

      {!isLoading && filteredWatches.length === 0 && (
        <div className="text-center py-16">
          <Package className="w-16 h-16 mx-auto mb-4 text-slate-300" />
          <h3 className="text-lg font-semibold text-slate-600 mb-2">No watches found</h3>
          <p className="text-slate-500 mb-6">
            {searchTerm || statusFilter !== "all" || brandFilter !== "all" 
              ? "Try adjusting your filters"
              : "Add your first watch to get started"
            }
          </p>
          {!searchTerm && statusFilter === "all" && brandFilter === "all" && (
            <Button 
              onClick={() => setShowAddDialog(true)}
              className="bg-slate-900 hover:bg-slate-800 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Watch
            </Button>
          )}
        </div>
      )}

      {/* Add Watch Dialog */}
      <AddWatchDialog
        isOpen={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        onSubmit={handleAddWatch}
      />

      {/* Watch Details Dialog */}
      {selectedWatch && (
        <WatchDetailsDialog
          watch={selectedWatch}
          isOpen={showDetailsDialog}
          onClose={() => {
            setShowDetailsDialog(false);
            setSelectedWatch(null);
          }}
          onUpdate={() => queryClient.invalidateQueries({ queryKey: ['watches'] })}
        />
      )}

      {/* Push to Marketplace Dialog */}
      <PushToMarketplaceDialog
        isOpen={showPushDialog}
        onClose={() => {
          setShowPushDialog(false);
          setWatchToPush(null);
        }}
        watch={watchToPush}
        connectedPlatforms={connectedPlatforms}
        onConfirm={handleConfirmPush}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Watch</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{watchToDelete?.brand} {watchToDelete?.model}</strong>?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setWatchToDelete(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteWatch}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
