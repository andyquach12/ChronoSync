import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, AlertCircle, Info } from "lucide-react";
import { format } from "date-fns";
import { base44 } from "@/api/base44Client";

export default function CreateListingDialog({ isOpen, onClose, availableWatches }) {
  const [selectedWatchId, setSelectedWatchId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSelectedWatchId('');
      setTitle('');
      setDescription('');
      setPrice('');
      setError('');
      setIsCreating(false);
    }
  }, [isOpen]);

  const handleWatchChange = (watchId) => {
    setSelectedWatchId(watchId);
    const watch = availableWatches?.find(w => w.id === watchId);
    if (watch) {
      setTitle(`${watch.brand} ${watch.model} ${watch.year ? `(${watch.year})` : ''} - Full Set`);
      setDescription(watch.description || `${watch.brand} ${watch.model} in ${watch.condition?.replace('_', ' ')} condition. Ref: ${watch.reference}`);
      setPrice(watch.asking_price?.toString() || '');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isCreating) return;
    
    setIsCreating(true);
    setError('');

    try {
      const listingData = {
        watch_id: selectedWatchId,
        title,
        description,
        price: parseFloat(price),
        platforms: [],
        listing_date: format(new Date(), 'yyyy-MM-dd'),
        status: 'active',
        views: 0,
        offers_received: 0,
      };

      await base44.entities.Listing.create(listingData);
      await base44.entities.Watch.update(selectedWatchId, { status: 'listed' });

      onClose();
      
    } catch (err) {
      console.error('❌ [CREATE] Error:', err);
      setError(err.message || 'Failed to create listing');
      setIsCreating(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !isCreating && !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Create New Listing</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <Alert className="bg-red-50 border-red-200">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800 text-sm">{error}</AlertDescription>
            </Alert>
          )}

          <Alert className="bg-blue-50 border-blue-200">
            <Info className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800 text-sm">
              After creating this listing, use the "Push to Marketplace" button to publish it to eBay or other platforms.
            </AlertDescription>
          </Alert>

          <div className="space-y-2">
            <Label>Select Watch *</Label>
            <Select value={selectedWatchId} onValueChange={handleWatchChange} disabled={isCreating}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a watch..." />
              </SelectTrigger>
              <SelectContent>
                {availableWatches?.map(watch => (
                  <SelectItem key={watch.id} value={watch.id}>
                    {watch.brand} {watch.model} ({watch.reference}) - ${watch.asking_price?.toLocaleString()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Title *</Label>
            <Input value={title} onChange={e => setTitle(e.target.value)} disabled={isCreating} />
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea value={description} onChange={e => setDescription(e.target.value)} rows={4} disabled={isCreating} />
          </div>

          <div className="space-y-2">
            <Label>Price *</Label>
            <Input type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} disabled={isCreating} />
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t">
            <Button type="button" variant="outline" onClick={onClose} disabled={isCreating}>
              Cancel
            </Button>
            <Button type="submit" disabled={!selectedWatchId || !title || !price || isCreating}>
              {isCreating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Listing'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}