import React, { useState, useRef } from 'react';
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
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Save, AlertCircle } from "lucide-react";

const platforms = ["eBay", "Chrono24", "Reddit", "Facebook Marketplace"];
const platformLogos = {
  eBay: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/EBay_logo.svg/1200px-EBay_logo.svg.png',
  Chrono24: 'https://cdn.chrono24.com/images/default/logo-chrono24-square.svg',
  Reddit: 'https://cdn-icons-png.flaticon.com/512/2111/2111589.png',
  "Facebook Marketplace": 'https://cdn-icons-png.flaticon.com/512/5968/5968764.png',
};

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'sold', label: 'Sold' },
  { value: 'expired', label: 'Expired' },
];

export default function EditListingDialog({ isOpen, onClose, listingId, allListings, allWatches, onSubmit }) {
  // Find listing and watch from the arrays
  const listing = listingId ? allListings.find(l => l.id === listingId) : null;
  const watch = listing?.watch_id ? allWatches.find(w => w.id === listing.watch_id) : null;

  // Track the last initialized listing ID
  const lastInitializedId = useRef(null);
  
  // Initialize form state
  const getInitialFormData = () => {
    if (!listing) {
      return {
        title: '',
        description: '',
        price: '',
        platforms: [],
        status: 'active',
        views: 0,
        offers_received: 0
      };
    }
    
    return {
      title: listing.title || '',
      description: listing.description || '',
      price: listing.price?.toString() || '',
      platforms: Array.isArray(listing.platforms) ? [...listing.platforms] : [],
      status: listing.status || 'active',
      views: listing.views || 0,
      offers_received: listing.offers_received || 0
    };
  };

  const [formData, setFormData] = useState(getInitialFormData);

  // Reset form data when a NEW listing is opened (ID changes)
  if (isOpen && listing && lastInitializedId.current !== listing.id) {
    lastInitializedId.current = listing.id;
    setFormData({
      title: listing.title || '',
      description: listing.description || '',
      price: listing.price?.toString() || '',
      platforms: Array.isArray(listing.platforms) ? [...listing.platforms] : [],
      status: listing.status || 'active',
      views: listing.views || 0,
      offers_received: listing.offers_received || 0
    });
  }

  // Reset tracking when dialog closes
  if (!isOpen && lastInitializedId.current !== null) {
    lastInitializedId.current = null;
  }

  const handlePlatformToggle = (platform) => {
    setFormData(prev => ({
      ...prev,
      platforms: prev.platforms.includes(platform) 
        ? prev.platforms.filter(p => p !== platform) 
        : [...prev.platforms, platform]
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!listingId) return;
    
    onSubmit(listingId, {
      title: formData.title,
      description: formData.description,
      price: parseFloat(formData.price),
      platforms: formData.platforms,
      status: formData.status,
      views: parseInt(formData.views) || 0,
      offers_received: parseInt(formData.offers_received) || 0
    });
  };

  if (!listing) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Save className="w-6 h-6 text-blue-600" />
            Edit Listing
          </DialogTitle>
        </DialogHeader>

        {watch ? (
          <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg">
            <div className="w-20 h-20 bg-slate-200 rounded-lg overflow-hidden flex-shrink-0">
              {watch.photos?.[0] ? (
                <img src={watch.photos[0]} alt={watch.brand} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                  <span className="text-3xl">⌚</span>
                </div>
              )}
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg">
                {watch.brand} {watch.model}
              </h3>
              {watch.reference && <p className="text-sm text-slate-600 font-mono">{watch.reference}</p>}
              <div className="flex gap-2 mt-2">
                {watch.year && <Badge variant="outline">{watch.year}</Badge>}
                {watch.condition && (
                  <Badge variant="outline" className="capitalize">
                    {watch.condition.replace('_', ' ')}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        ) : (
          <Alert className="bg-amber-50 border-amber-200">
            <AlertCircle className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-amber-800 text-sm">
              Associated watch not found. You can still edit the listing details.
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="edit-title">Listing Title *</Label>
            <Input 
              id="edit-title" 
              value={formData.title} 
              onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Enter listing title"
              required 
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-description">Description</Label>
            <Textarea 
              id="edit-description" 
              value={formData.description} 
              onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Enter listing description"
              rows={4} 
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-price">Price *</Label>
              <Input 
                id="edit-price" 
                type="number" 
                step="0.01" 
                value={formData.price} 
                onChange={e => setFormData(prev => ({ ...prev, price: e.target.value }))}
                placeholder="0.00"
                required 
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-status">Status</Label>
              <Select 
                value={formData.status} 
                onValueChange={value => setFormData(prev => ({ ...prev, status: value }))}
              >
                <SelectTrigger id="edit-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3">
            <Label>Sales Channels *</Label>
            <div className="grid grid-cols-2 gap-3">
              {platforms.map(platform => (
                <div 
                  key={platform} 
                  className={`flex items-center space-x-3 p-3 border-2 rounded-xl cursor-pointer transition-all ${
                    formData.platforms.includes(platform)
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                  onClick={() => handlePlatformToggle(platform)}
                >
                  <Checkbox 
                    checked={formData.platforms.includes(platform)}
                    onCheckedChange={() => handlePlatformToggle(platform)}
                  />
                  <img src={platformLogos[platform]} alt={platform} className="w-6 h-6"/>
                  <span className="font-medium text-sm text-slate-800">{platform}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-views">Total Views</Label>
              <Input 
                id="edit-views" 
                type="number" 
                value={formData.views} 
                onChange={e => setFormData(prev => ({ ...prev, views: e.target.value }))}
                placeholder="0"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-offers">Offers Received</Label>
              <Input 
                id="edit-offers" 
                type="number" 
                value={formData.offers_received} 
                onChange={e => setFormData(prev => ({ ...prev, offers_received: e.target.value }))}
                placeholder="0"
              />
            </div>
          </div>

          {formData.status === 'sold' && (
            <Alert className="bg-amber-50 border-amber-200">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800 text-sm">
                Marking this listing as "Sold" will also update the watch status. Make sure to record the sale in your sales records.
              </AlertDescription>
            </Alert>
          )}

          <div className="flex justify-end gap-3 pt-6 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="bg-slate-900 hover:bg-slate-800 text-white"
              disabled={!formData.title || !formData.price || formData.platforms.length === 0}
            >
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}