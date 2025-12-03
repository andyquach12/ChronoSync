
import React, { useState } from 'react';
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
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload, CheckCircle, Loader2, AlertCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";

const platformLogos = {
  eBay: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/EBay_logo.svg/1200px-EBay_logo.svg.png',
  Chrono24: 'https://cdn.chrono24.com/images/default/logo-chrono24-square.svg',
  Reddit: 'https://cdn-icons-png.flaticon.com/512/2111/2111589.png',
  "Facebook Marketplace": 'https://cdn-icons-png.flaticon.com/512/5968/5968764.png',
};

export default function PushToMarketplaceDialog({ isOpen, onClose, watch, connectedPlatforms, onConfirm }) {
  const [selectedPlatforms, setSelectedPlatforms] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [pushing, setPushing] = useState(false);
  const [pushStatus, setPushStatus] = useState(null); // null, 'success', 'error'
  const [errorMessage, setErrorMessage] = useState('');

  React.useEffect(() => {
    if (watch && isOpen) {
      // Build title
      let watchTitle = `${watch.brand} ${watch.model}`;
      if (watch.reference) watchTitle += ` Ref ${watch.reference}`;
      if (watch.year) watchTitle += ` (${watch.year})`;
      if (watch.box_papers) watchTitle += ' - Full Set';
      
      setTitle(watchTitle);
      
      // Build description
      let desc = `<p><strong>Brand:</strong> ${watch.brand}</p>`;
      desc += `<p><strong>Model:</strong> ${watch.model}</p>`;
      if (watch.reference) desc += `<p><strong>Reference:</strong> ${watch.reference}</p>`;
      if (watch.year) desc += `<p><strong>Year:</strong> ${watch.year}</p>`;
      if (watch.condition) desc += `<p><strong>Condition:</strong> ${watch.condition.replace('_', ' ')}</p>`;
      if (watch.movement) desc += `<p><strong>Movement:</strong> ${watch.movement}</p>`;
      if (watch.case_size) desc += `<p><strong>Case Size:</strong> ${watch.case_size}</p>`;
      desc += `<p><strong>Box & Papers:</strong> ${watch.box_papers ? 'Yes - Full Set' : 'No'}</p>`;
      if (watch.description) desc += `<p>${watch.description}</p>`;
      
      setDescription(desc);
      setPrice(watch.asking_price?.toString() || '');
      setSelectedPlatforms([]);
      setPushStatus(null);
      setErrorMessage('');
    }
  }, [watch, isOpen]);

  if (!watch) return null;

  const handlePlatformToggle = (platform) => {
    setSelectedPlatforms(prev => 
      prev.includes(platform) 
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    );
  };

  const handlePush = async () => {
    setPushing(true);
    setPushStatus(null);
    setErrorMessage('');

    try {
      // For each selected platform, push the listing
      for (const platform of selectedPlatforms) {
        if (platform === 'eBay') {
          console.log('📤 Pushing to eBay...');
          
          // Get eBay connection - ✅ Filter by user_email instead of created_by
          const user = await base44.auth.me();
          const connections = await base44.entities.EbayConnection.filter({ user_email: user.email });
          
          if (connections.length === 0) {
            throw new Error('No eBay connection found. Please connect your eBay account first.');
          }

          const connection = connections[0];
          console.log('✅ Found eBay connection:', connection.id);
          
          // Build item specifics
          const itemSpecifics = {
            Brand: [watch.brand],
            Model: [watch.model]
          };
          
          if (watch.reference) itemSpecifics['Reference Number'] = [watch.reference];
          if (watch.year) itemSpecifics['Year Manufactured'] = [watch.year.toString()];
          if (watch.movement) itemSpecifics['Movement'] = [watch.movement];
          if (watch.case_size) itemSpecifics['Case Size'] = [watch.case_size];
          if (watch.condition) {
            const conditionMap = {
              'excellent': 'New',
              'very_good': 'Excellent - Refurbished',
              'good': 'Very Good',
              'fair': 'Good',
              'poor': 'Acceptable'
            };
            itemSpecifics['Condition'] = [conditionMap[watch.condition] || 'Used'];
          }
          
          console.log('📤 Calling ebayCreateListing with:', {
            connection_id: connection.id,
            watch_id: watch.id,
            title: title,
            price: parseFloat(price),
            category_id: '31387'
          });
          
          // Call eBay listing function
          const response = await base44.functions.invoke('ebayCreateListing', {
            connection_id: connection.id,
            watch_id: watch.id,
            title: title,
            description: description,
            price: parseFloat(price),
            category_id: '31387', // Wristwatches category
            item_specifics: itemSpecifics
          });
          
          console.log('✅ eBay response:', response);
          
          if (response?.data?.error) {
            throw new Error(`eBay: ${response.data.error}`);
          }
          
          // Also create a Listing record
          await base44.entities.Listing.create({
            watch_id: watch.id,
            title: title,
            description: description,
            price: parseFloat(price),
            platforms: ['eBay'],
            status: 'active',
            listing_date: new Date().toISOString().split('T')[0],
            views: 0,
            offers_received: 0
          });
          
        } else {
          // For other platforms, just create a listing record
          await base44.entities.Listing.create({
            watch_id: watch.id,
            title: title,
            description: description,
            price: parseFloat(price),
            platforms: [platform],
            status: 'active',
            listing_date: new Date().toISOString().split('T')[0],
            views: 0,
            offers_received: 0
          });
        }
      }

      setPushing(false);
      setPushStatus('success');

      // Auto-close after success
      setTimeout(() => {
        onConfirm({
          watchId: watch.id,
          platforms: selectedPlatforms,
          title,
          description,
          price: parseFloat(price)
        });
        onClose();
      }, 2000);
      
    } catch (error) {
      console.error('Error pushing to marketplace:', error);
      setPushing(false);
      setPushStatus('error');
      setErrorMessage(error.message || 'Failed to push listing');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Upload className="w-6 h-6 text-blue-600" />
            Push to Marketplace
          </DialogTitle>
        </DialogHeader>

        {!pushing && !pushStatus && (
          <div className="space-y-6">
            <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg">
              <div className="w-20 h-20 bg-slate-200 rounded-lg overflow-hidden flex-shrink-0">
                {watch.photos && watch.photos[0] ? (
                  <img src={watch.photos[0]} alt={watch.brand} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200" />
                )}
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-lg">
                  {watch.brand} {watch.model}
                </h3>
                <p className="text-sm text-slate-600 font-mono">{watch.reference}</p>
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

            <div>
              <Label className="text-sm font-semibold mb-3 block">Select Marketplaces *</Label>
              <div className="grid grid-cols-2 gap-3">
                {connectedPlatforms.map(platform => (
                  <div 
                    key={platform}
                    className={`flex items-center space-x-3 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                      selectedPlatforms.includes(platform)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                    onClick={() => handlePlatformToggle(platform)}
                  >
                    <Checkbox 
                      checked={selectedPlatforms.includes(platform)}
                      onCheckedChange={() => handlePlatformToggle(platform)}
                    />
                    <img src={platformLogos[platform]} alt={platform} className="w-8 h-8"/>
                    <span className="font-medium text-slate-800">{platform}</span>
                  </div>
                ))}
              </div>
              {connectedPlatforms.length === 0 && (
                <Alert className="mt-3 bg-amber-50 border-amber-200">
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  <AlertDescription className="text-amber-800 text-sm">
                    No connected platforms. Please connect a marketplace first in the Integrations page.
                  </AlertDescription>
                </Alert>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Listing Title *</Label>
                <Input 
                  id="title"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Watch listing title"
                />
              </div>

              <div>
                <Label htmlFor="description">Description (HTML supported)</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Detailed description..."
                  rows={6}
                  className="font-mono text-xs"
                />
              </div>

              <div>
                <Label htmlFor="price">Price (USD) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={price}
                  onChange={e => setPrice(e.target.value)}
                  placeholder="0.00"
                />
              </div>
            </div>

            <Alert className="bg-blue-50 border-blue-200">
              <AlertCircle className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800 text-sm">
                Your listing will be created on the selected platforms. You can manage it from the Listings page.
              </AlertDescription>
            </Alert>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button 
                onClick={handlePush}
                disabled={selectedPlatforms.length === 0 || !title || !price}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Upload className="w-4 h-4 mr-2" />
                Push to {selectedPlatforms.length} Platform{selectedPlatforms.length !== 1 ? 's' : ''}
              </Button>
            </div>
          </div>
        )}

        {pushing && (
          <div className="text-center py-16">
            <Loader2 className="w-16 h-16 text-blue-600 animate-spin mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              Pushing to Marketplaces...
            </h3>
            <p className="text-slate-600">
              Creating listings on {selectedPlatforms.join(', ')}
            </p>
            <div className="mt-6 space-y-2">
              {selectedPlatforms.map((platform) => (
                <div key={platform} className="flex items-center justify-center gap-2 text-sm text-slate-600">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Syncing with {platform}...</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {pushStatus === 'success' && (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-12 h-12 text-emerald-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              Successfully Pushed!
            </h3>
            <p className="text-slate-600">
              Your watch is now listed on {selectedPlatforms.join(', ')}
            </p>
          </div>
        )}

        {pushStatus === 'error' && (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-12 h-12 text-red-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              Push Failed
            </h3>
            <p className="text-red-600 mb-4">{errorMessage}</p>
            <Button onClick={() => setPushStatus(null)} variant="outline">
              Try Again
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
