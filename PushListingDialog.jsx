import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload, CheckCircle, Loader2, AlertCircle, ExternalLink } from "lucide-react";
import { base44 } from "@/api/base44Client";

const platformLogos = {
  eBay: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/EBay_logo.svg/1200px-EBay_logo.svg.png',
  Chrono24: 'https://cdn.chrono24.com/images/default/logo-chrono24-square.svg',
  Reddit: 'https://cdn-icons-png.flaticon.com/512/2111/2111589.png',
  "Facebook Marketplace": 'https://cdn-icons-png.flaticon.com/512/5968/5968764.png',
};

export default function PushListingDialog({ isOpen, onClose, listing, watch, connectedPlatforms, onSuccess }) {
  const [selectedPlatforms, setSelectedPlatforms] = useState([]);
  const [pushing, setPushing] = useState(false);
  const [pushStatus, setPushStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [successData, setSuccessData] = useState(null);

  React.useEffect(() => {
    if (isOpen) {
      const availablePlatforms = connectedPlatforms.filter(
        p => !listing?.platforms?.includes(p)
      );
      setSelectedPlatforms(availablePlatforms.slice(0, 1));
      setPushStatus(null);
      setErrorMessage('');
      setSuccessData(null);
    }
  }, [isOpen, listing, connectedPlatforms]);

  if (!listing) return null;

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
    setSuccessData(null);

    try {
      for (const platform of selectedPlatforms) {
        if (platform === 'eBay') {
          console.log('📤 [PUSH] Starting eBay listing push...');

          const user = await base44.auth.me();
          console.log('👤 [PUSH] Current user:', user.email);

          const connections = await base44.entities.EbayConnection.filter({ user_email: user.email });
          console.log('🔍 [PUSH] Found connections:', connections.length);

          if (connections.length === 0) {
            throw new Error('No eBay connection found. Please connect your eBay account first from the Integrations page.');
          }

          const connection = connections[0];
          console.log('✅ [PUSH] Using connection:', {
            username: connection.ebay_username,
            marketplace: connection.marketplace_id,
            status: connection.status
          });

          // Build item specifics
          const itemSpecifics = {};

          if (watch) {
            itemSpecifics.Brand = [watch.brand];
            itemSpecifics.Model = [watch.model];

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
          }

          const payload = {
            connection_id: connection.id,
            watch_id: listing.watch_id,
            title: listing.title,
            description: listing.description || '',
            price: listing.price,
            category_id: '31387',
            item_specifics: itemSpecifics
          };

          console.log('📦 [PUSH] Payload:', JSON.stringify(payload, null, 2));

          let response;
          try {
            response = await base44.functions.invoke('ebayCreateListing', payload);
          } catch (invokeError) {
            throw new Error(`Function call failed: ${invokeError.message || 'Unknown error'}. Check the backend logs.`);
          }

          if (!response) {
            throw new Error('No response received from backend function.');
          }

          if (response?.data?.error) {
            throw new Error(`eBay API Error: ${response.data.error}${response.data.details ? '\n\nDetails: ' + response.data.details : ''}`);
          }

          if (!response?.data?.success && !response?.data?.listing_url) {
            throw new Error('Unexpected response from eBay API. Check console for details.');
          }

          setSuccessData({
            listingUrl: response.data.listing_url,
            listingId: response.data.ebay_listing_id,
            offerId: response.data.ebay_offer_id,
            sku: response.data.sku
          });

          const updatedPlatforms = [...(listing.platforms || [])];
          if (!updatedPlatforms.includes('eBay')) {
            updatedPlatforms.push('eBay');
          }

          await base44.entities.Listing.update(listing.id, {
            platforms: updatedPlatforms
          });

        } else if (platform === 'Facebook Marketplace') {
          console.log('📤 [PUSH] Starting Facebook listing push...');

          const user = await base44.auth.me();
          const connections = await base44.entities.FacebookConnection.filter({ user_email: user.email });

          if (connections.length === 0) {
            throw new Error('No Facebook connection found. Please connect your Facebook account first from the Integrations page.');
          }

          const payload = {
            watch_id: listing.watch_id,
            title: listing.title,
            description: listing.description || '',
            price: listing.price,
            imageUrl: watch?.photos?.[0] || '',
            condition: watch?.condition || 'good'
          };

          let response;
          try {
            response = await base44.functions.invoke('facebookCreateListing', payload);
          } catch (invokeError) {
            throw new Error(`Facebook API call failed: ${invokeError.message || 'Unknown error'}`);
          }

          if (response?.data?.error) {
            throw new Error(`Facebook API Error: ${response.data.error}`);
          }

          if (response?.data?.success) {
            setSuccessData({
              listingId: response.data.listing_id,
              platform: 'Facebook'
            });

            const updatedPlatforms = [...(listing.platforms || [])];
            if (!updatedPlatforms.includes('Facebook Marketplace')) {
              updatedPlatforms.push('Facebook Marketplace');
            }

            await base44.entities.Listing.update(listing.id, {
              platforms: updatedPlatforms
            });
          } else {
            throw new Error('Failed to create Facebook listing');
          }

        } else {
          const updatedPlatforms = [...(listing.platforms || [])];
          if (!updatedPlatforms.includes(platform)) {
            updatedPlatforms.push(platform);
          }
          
          await base44.entities.Listing.update(listing.id, {
            platforms: updatedPlatforms
          });
        }
      }

      setPushing(false);
      setPushStatus('success');

      setTimeout(() => {
        onSuccess?.();
        onClose();
      }, 5000);
      
    } catch (error) {
      console.error('❌ [PUSH] Final error:', error);
      console.error('❌ [PUSH] Error name:', error.name);
      console.error('❌ [PUSH] Error message:', error.message);
      console.error('❌ [PUSH] Error stack:', error.stack);
      setPushing(false);
      setPushStatus('error');
      setErrorMessage(error.message || 'Failed to push listing. Check console for details.');
    }
  };

  const availablePlatforms = connectedPlatforms.filter(
    p => !listing.platforms?.includes(p)
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Upload className="w-6 h-6 text-blue-600" />
            Push to Additional Marketplaces
          </DialogTitle>
        </DialogHeader>

        {!pushing && !pushStatus && (
          <div className="space-y-6">
            <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg">
              <div className="w-20 h-20 bg-slate-200 rounded-lg overflow-hidden flex-shrink-0">
                {watch?.photos?.[0] ? (
                  <img src={watch.photos[0]} alt={listing.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200" />
                )}
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-lg">{listing.title}</h3>
                {watch && <p className="text-sm text-slate-600">{watch.brand} {watch.model}</p>}
                <div className="flex gap-2 mt-2">
                  <Badge variant="outline" className="capitalize">${listing.price?.toLocaleString()}</Badge>
                  <Badge variant="outline">Current: {listing.platforms?.join(', ') || 'None'}</Badge>
                </div>
              </div>
            </div>

            {availablePlatforms.length > 0 ? (
              <>
                <div>
                  <label className="text-sm font-semibold mb-3 block">Select Additional Marketplaces *</label>
                  <div className="grid grid-cols-2 gap-3">
                    {availablePlatforms.map(platform => (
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
                </div>

                <Alert className="bg-blue-50 border-blue-200">
                  <AlertCircle className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-blue-800 text-sm">
                    This will create a new eBay listing with your current title, description, and price. This may take 10-30 seconds.
                  </AlertDescription>
                </Alert>

                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button variant="outline" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handlePush}
                    disabled={selectedPlatforms.length === 0}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Push to {selectedPlatforms.length} Platform{selectedPlatforms.length !== 1 ? 's' : ''}
                  </Button>
                </div>
              </>
            ) : (
              <Alert className="bg-amber-50 border-amber-200">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-800">
                  This listing is already on all connected platforms. You can connect more platforms from the Integrations page.
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}

        {pushing && (
          <div className="text-center py-16">
            <Loader2 className="w-16 h-16 text-blue-600 animate-spin mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              Pushing to Marketplaces...
            </h3>
            <p className="text-slate-600 mb-2">
              Creating listings on {selectedPlatforms.join(', ')}
            </p>
            <p className="text-sm text-slate-500">
              This may take 10-30 seconds. Please wait...
            </p>
            <p className="text-xs text-slate-400 mt-4">
              Check the browser console (F12) for detailed progress logs
            </p>
          </div>
        )}

        {pushStatus === 'success' && (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-12 h-12 text-emerald-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              Successfully Pushed!
            </h3>
            <p className="text-slate-600 mb-4">
              Your listing is now live on {selectedPlatforms.join(', ')}
            </p>

            {successData && (
              <div className="bg-slate-50 rounded-lg p-4 text-left space-y-2 max-w-md mx-auto mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Listing ID:</span>
                  <span className="font-mono text-slate-900">{successData.listingId}</span>
                </div>
                {successData.offerId && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Offer ID:</span>
                    <span className="font-mono text-slate-900">{successData.offerId}</span>
                  </div>
                )}
                {successData.sku && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">SKU:</span>
                    <span className="font-mono text-slate-900">{successData.sku}</span>
                  </div>
                )}
              </div>
            )}

            {successData?.listingUrl && (
              <Button 
                variant="outline" 
                className="mb-2"
                onClick={() => window.open(successData.listingUrl, '_blank')}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                View Listing
              </Button>
            )}

            <p className="text-xs text-slate-500">
              Closing automatically in 5 seconds...
            </p>
          </div>
        )}

        {pushStatus === 'error' && (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-12 h-12 text-red-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              Push Failed
            </h3>
            <div className="bg-red-50 rounded-lg p-4 max-w-md mx-auto mb-4">
              <p className="text-red-700 text-sm whitespace-pre-wrap text-left">
                {errorMessage}
              </p>
            </div>
            <p className="text-sm text-slate-600 mb-4">
              💡 <strong>Troubleshooting:</strong>
            </p>
            <ul className="text-xs text-slate-600 text-left max-w-md mx-auto mb-4 space-y-1">
              <li>• Check browser console (F12) for detailed error logs</li>
              <li>• Verify your eBay connection is still active in Integrations</li>
              <li>• Make sure your watch has all required fields (title, price, photos)</li>
              <li>• Try refreshing the page and trying again</li>
            </ul>
            <div className="flex gap-3 justify-center">
              <Button onClick={() => setPushStatus(null)} variant="outline">
                Try Again
              </Button>
              <Button onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}