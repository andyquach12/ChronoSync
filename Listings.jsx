import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, ListFilter, RefreshCw } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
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

import CreateListingDialog from "../components/listings/CreateListingDialog";
import EditListingDialog from "../components/listings/EditListingDialog";
import PushListingDialog from "../components/listings/PushListingDialog";
import ListingItem from "../components/listings/ListingItem";

const platforms = ["eBay", "Chrono24", "Reddit", "Facebook Marketplace"];

export default function ListingsPage() {
  const queryClient = useQueryClient();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showPushDialog, setShowPushDialog] = useState(false);
  const [editingListingId, setEditingListingId] = useState(null);
  const [pushingListing, setPushingListing] = useState(null);
  const [deletingListing, setDeletingListing] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState(null);

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: ebayConnections = [] } = useQuery({
    queryKey: ['ebay-connections', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return await base44.entities.EbayConnection.filter({ user_email: user.email });
    },
    enabled: !!user,
  });

  const { data: listings = [], isLoading: listingsLoading } = useQuery({
    queryKey: ['listings', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return base44.entities.Listing.filter({ created_by: user.email }, '-created_date');
    },
    enabled: !!user,
  });

  const { data: watches = [], isLoading: watchesLoading } = useQuery({
    queryKey: ['watches', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return base44.entities.Watch.filter({ created_by: user.email });
    },
    enabled: !!user,
  });

  const updateListingMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Listing.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listings'] });
      setShowEditDialog(false);
      setEditingListingId(null);
    },
  });

  const deleteListingMutation = useMutation({
    mutationFn: (id) => base44.entities.Listing.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listings'] });
      setDeletingListing(null);
    },
  });

  const updateWatchMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Watch.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watches'] });
    },
  });

  const isLoading = listingsLoading || watchesLoading;

  // Load Facebook connections
  const { data: facebookConnections = [] } = useQuery({
    queryKey: ['facebook-connections', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return await base44.entities.FacebookConnection.filter({ user_email: user.email });
    },
    enabled: !!user,
  });

  const connectedPlatforms = useMemo(() => {
    const connected = [];
    if (ebayConnections.length > 0) connected.push('eBay');
    if (facebookConnections.length > 0) connected.push('Facebook Marketplace');
    return connected;
  }, [ebayConnections, facebookConnections]);

  const filteredListings = useMemo(() => {
    return listings.filter(listing => {
      const watch = watches.find(w => w.id === listing.watch_id);
      
      const searchMatch = !searchTerm || 
        listing.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (watch && `${watch.brand} ${watch.model}`.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const platformMatch = platformFilter === 'all' || listing.platforms?.includes(platformFilter);
      const statusMatch = statusFilter === 'all' || listing.status === statusFilter;

      return searchMatch && platformMatch && statusMatch;
    });
  }, [listings, watches, searchTerm, platformFilter, statusFilter]);

  const availableWatches = useMemo(() => watches.filter(w => w.status === 'available'), [watches]);
  const hasEbayListings = useMemo(() => listings.some(l => l.platforms?.includes('eBay')), [listings]);

  const handleCloseCreateDialog = () => {
    setShowCreateDialog(false);
    setTimeout(() => {
      queryClient.invalidateQueries({ queryKey: ['listings'] });
      queryClient.invalidateQueries({ queryKey: ['watches'] });
    }, 500);
  };

  const handleEditListing = async (id, updatedData) => {
    const listing = listings.find(l => l.id === id);
    
    await updateListingMutation.mutateAsync({ id, data: updatedData });
    
    if (updatedData.status === 'sold' && listing?.watch_id) {
      await updateWatchMutation.mutateAsync({
        id: listing.watch_id,
        data: { status: 'sold' }
      });
    }
    
    if (listing?.status === 'sold' && updatedData.status !== 'sold' && listing?.watch_id) {
      await updateWatchMutation.mutateAsync({
        id: listing.watch_id,
        data: { status: 'listed' }
      });
    }
  };

  const handleDeleteListing = async (listing) => {
    await deleteListingMutation.mutateAsync(listing.id);
    
    if (listing.watch_id) {
      await updateWatchMutation.mutateAsync({
        id: listing.watch_id,
        data: { status: 'available' }
      });
    }
  };

  const handleSynceBayListings = async () => {
    if (ebayConnections.length === 0) {
      alert('Please connect your eBay account first.');
      return;
    }

    setSyncing(true);
    setSyncResult(null);

    try {
      const response = await base44.functions.invoke('ebaySyncListings', {});
      
      if (response?.data?.error) {
        throw new Error(response.data.error);
      }

      const result = response?.data;
      setSyncResult({
        type: 'success',
        message: result?.message || 'Sync completed',
        details: result
      });

      queryClient.invalidateQueries({ queryKey: ['listings'] });
      queryClient.invalidateQueries({ queryKey: ['watches'] });

    } catch (error) {
      setSyncResult({
        type: 'error',
        message: error.message || 'Sync failed'
      });
    } finally {
      setSyncing(false);
      setTimeout(() => setSyncResult(null), 5000);
    }
  };

  const handleOpenEditDialog = (listing) => {
    setEditingListingId(listing.id);
    setShowEditDialog(true);
  };

  const handleCloseEditDialog = () => {
    setShowEditDialog(false);
    setTimeout(() => setEditingListingId(null), 300);
  };

  const handleOpenPushDialog = (listing) => {
    setPushingListing(listing);
    setShowPushDialog(true);
  };

  const handleClosePushDialog = () => {
    setShowPushDialog(false);
    setTimeout(() => setPushingListing(null), 300);
  };

  const handlePushSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['listings'] });
  };

  return (
    <div className="space-y-6">
      {syncResult && (
        <Alert className={syncResult.type === 'success' ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}>
          <AlertDescription className={syncResult.type === 'success' ? 'text-emerald-800' : 'text-red-800'}>
            <strong>{syncResult.type === 'success' ? '✅ Sync Complete!' : '❌ Sync Failed'}</strong>
            <p className="mt-1">{syncResult.message}</p>
          </AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        <div className="relative flex-1 w-full max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search listings..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <div className="flex gap-3 w-full lg:w-auto">
          <Select value={platformFilter} onValueChange={setPlatformFilter}>
            <SelectTrigger className="w-full lg:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Platforms</SelectItem>
              {platforms.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full lg:w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="paused">Paused</SelectItem>
              <SelectItem value="sold">Sold</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
            </SelectContent>
          </Select>

          {ebayConnections.length > 0 && hasEbayListings && (
            <Button
              onClick={handleSynceBayListings}
              disabled={syncing}
              variant="outline"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Syncing...' : 'Sync'}
            </Button>
          )}

          <Button 
            onClick={() => setShowCreateDialog(true)}
            disabled={availableWatches.length === 0}
          >
            <Plus className="w-4 h-4 mr-2" />
            New Listing
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          Array(4).fill(0).map((_, i) => (
            <div key={i} className="animate-pulse bg-white p-4 rounded-xl border flex gap-4">
              <div className="w-24 h-24 bg-slate-200 rounded-lg" />
              <div className="flex-1 space-y-2">
                <div className="h-5 bg-slate-200 rounded w-3/4" />
                <div className="h-4 bg-slate-200 rounded w-1/2" />
              </div>
            </div>
          ))
        ) : filteredListings.length > 0 ? (
          filteredListings.map(listing => {
            const watch = watches.find(w => w.id === listing.watch_id);
            return (
              <ListingItem 
                key={listing.id} 
                listing={listing}
                watch={watch}
                onEdit={handleOpenEditDialog}
                onDelete={setDeletingListing}
                onPushToMarketplace={handleOpenPushDialog}
              />
            );
          })
        ) : (
          <div className="text-center py-20 bg-white rounded-xl border border-dashed">
            <ListFilter className="w-16 h-16 mx-auto mb-4 text-slate-300" />
            <h3 className="text-xl font-semibold text-slate-700 mb-2">No listings found</h3>
            <p className="text-slate-500">
              {searchTerm || platformFilter !== 'all' || statusFilter !== 'all' ? 
                'Try adjusting your filters.' : 
                'Create your first listing to get started.'}
            </p>
          </div>
        )}
      </div>

      <CreateListingDialog
        isOpen={showCreateDialog}
        onClose={handleCloseCreateDialog}
        availableWatches={availableWatches}
      />

      <EditListingDialog
        isOpen={showEditDialog}
        onClose={handleCloseEditDialog}
        listingId={editingListingId}
        allListings={listings}
        allWatches={watches}
        onSubmit={handleEditListing}
      />

      <PushListingDialog
        isOpen={showPushDialog}
        onClose={handleClosePushDialog}
        listing={pushingListing}
        watch={pushingListing ? watches.find(w => w.id === pushingListing.watch_id) : null}
        connectedPlatforms={connectedPlatforms}
        onSuccess={handlePushSuccess}
      />

      <AlertDialog open={!!deletingListing} onOpenChange={() => setDeletingListing(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Listing</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure? This will set the watch status back to "Available".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingListing && handleDeleteListing(deletingListing)}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}