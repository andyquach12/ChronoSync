
import React, { useState, useEffect, useRef } from 'react';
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
import { Switch } from "@/components/ui/switch";
import { Plus, X, Search, Check, Sparkles, Upload, Image as ImageIcon, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

const BRANDS = ['Rolex', 'Omega', 'Tudor', 'Seiko', 'Casio', 'TAG Heuer', 'Breitling', 'IWC', 'Cartier', 'Patek Philippe'];
const CONDITIONS = ['excellent', 'very_good', 'good', 'fair', 'poor'];
const MOVEMENTS = ['Automatic', 'Manual', 'Quartz'];

export default function AddWatchDialog({ isOpen, onClose, onSubmit }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedFromDb, setSelectedFromDb] = useState(null);
  const searchRef = useRef(null);
  const fileInputRef = useRef(null);
  
  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    reference: '',
    year: '',
    condition: '',
    purchase_price: '',
    asking_price: '',
    description: '',
    photos: [],
    status: 'available',
    box_papers: false,
    movement: '',
    case_size: ''
  });

  const [uploadingFiles, setUploadingFiles] = useState(false);

  // Search watch database
  useEffect(() => {
    const searchWatchDatabase = async () => {
      if (searchQuery.length < 2) {
        setSearchResults([]);
        return;
      }

      try {
        const results = await base44.entities.WatchDatabase.list('-popularity_score', 20);
        
        // Filter results based on search query
        const filtered = results.filter(watch => {
          const query = searchQuery.toLowerCase();
          return (
            watch.full_name.toLowerCase().includes(query) ||
            watch.brand.toLowerCase().includes(query) ||
            watch.model.toLowerCase().includes(query) ||
            watch.reference.toLowerCase().includes(query) ||
            (watch.variant && watch.variant.toLowerCase().includes(query))
          );
        });

        setSearchResults(filtered.slice(0, 8));
        setShowSuggestions(filtered.length > 0);
      } catch (error) {
        console.error('Error searching watch database:', error);
      }
    };

    const debounce = setTimeout(searchWatchDatabase, 300);
    return () => clearTimeout(debounce);
  }, [searchQuery]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectWatch = (watch) => {
    setSelectedFromDb(watch);
    setSearchQuery(watch.full_name);
    setShowSuggestions(false);
    
    // Auto-fill form with watch details
    setFormData(prev => ({
      ...prev,
      brand: watch.brand,
      model: watch.model,
      reference: watch.reference,
      movement: watch.movement || prev.movement,
      case_size: watch.case_size || prev.case_size,
      description: `${watch.full_name}\n\nCase Material: ${watch.case_material || 'N/A'}\nBracelet: ${watch.bracelet_material || 'N/A'}\nWater Resistance: ${watch.water_resistance || 'N/A'}\nProduction: ${watch.production_years || 'N/A'}\n\nTypical Market Range: ${watch.typical_price_range || 'N/A'}`,
    }));
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setShowSuggestions(false);
    setSelectedFromDb(null);
    setFormData({
      brand: '',
      model: '',
      reference: '',
      year: '',
      condition: '',
      purchase_price: '',
      asking_price: '',
      description: '',
      photos: [],
      status: 'available',
      box_papers: false,
      movement: '',
      case_size: ''
    });
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploadingFiles(true);

    try {
      const uploadPromises = files.map(async (file) => {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        return file_url;
      });

      const uploadedUrls = await Promise.all(uploadPromises);
      
      setFormData(prev => ({
        ...prev,
        photos: [...prev.photos, ...uploadedUrls]
      }));
    } catch (error) {
      console.error('Error uploading files:', error);
      alert('Failed to upload some images. Please try again.');
    } finally {
      setUploadingFiles(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removePhoto = (index) => {
    setFormData(prev => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const processedData = {
      ...formData,
      year: formData.year ? parseInt(formData.year) : undefined,
      purchase_price: formData.purchase_price ? parseFloat(formData.purchase_price) : undefined,
      asking_price: parseFloat(formData.asking_price)
    };

    onSubmit(processedData);
    handleClearSearch();
  };

  const handleClose = () => {
    handleClearSearch();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-blue-600" />
            Add New Watch
          </DialogTitle>
          <p className="text-sm text-slate-600">Search our database or enter details manually</p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Smart Search */}
          <div className="space-y-2" ref={searchRef}>
            <Label htmlFor="search">Search Watch Database</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                id="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => searchResults.length > 0 && setShowSuggestions(true)}
                placeholder="Try 'Rolex Submariner' or 'Omega Speedmaster'..."
                className="pl-10 pr-10"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Search Results Dropdown */}
            {showSuggestions && searchResults.length > 0 && (
              <Card className="absolute z-50 w-full mt-1 max-h-96 overflow-y-auto shadow-xl border-2 border-blue-200">
                <div className="p-2">
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wide px-2 py-1">
                    {searchResults.length} watches found
                  </p>
                  {searchResults.map((watch) => (
                    <button
                      key={watch.id}
                      type="button"
                      onClick={() => handleSelectWatch(watch)}
                      className="w-full text-left p-3 hover:bg-blue-50 rounded-lg transition-colors group"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-900 truncate group-hover:text-blue-600">
                            {watch.brand} {watch.model}
                          </p>
                          <p className="text-sm text-slate-600 font-mono">{watch.reference}</p>
                          {watch.variant && (
                            <p className="text-xs text-slate-500 mt-1">{watch.variant}</p>
                          )}
                          <div className="flex gap-2 mt-2 flex-wrap">
                            {watch.case_size && (
                              <Badge variant="outline" className="text-xs">{watch.case_size}</Badge>
                            )}
                            {watch.movement && (
                              <Badge variant="outline" className="text-xs">{watch.movement}</Badge>
                            )}
                            {watch.typical_price_range && (
                              <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-700 border-emerald-200">
                                {watch.typical_price_range}
                              </Badge>
                            )}
                          </div>
                        </div>
                        <Check className="w-5 h-5 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                      </div>
                    </button>
                  ))}
                </div>
              </Card>
            )}

            {selectedFromDb && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-blue-900">
                      Selected: {selectedFromDb.full_name}
                    </p>
                    <p className="text-xs text-blue-700 mt-1">
                      Fields have been auto-filled. You can still edit any details below.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Manual Entry Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="brand">Brand *</Label>
              <Select 
                value={formData.brand} 
                onValueChange={(value) => handleInputChange('brand', value)} 
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select brand" />
                </SelectTrigger>
                <SelectContent>
                  {BRANDS.map(brand => (
                    <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="model">Model *</Label>
              <Input
                id="model"
                value={formData.model}
                onChange={(e) => handleInputChange('model', e.target.value)}
                placeholder="e.g., Submariner, Speedmaster"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reference">Reference Number</Label>
              <Input
                id="reference"
                value={formData.reference}
                onChange={(e) => handleInputChange('reference', e.target.value)}
                placeholder="e.g., 126610LN"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="year">Year</Label>
              <Input
                id="year"
                type="number"
                value={formData.year}
                onChange={(e) => handleInputChange('year', e.target.value)}
                placeholder="e.g., 2023"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="condition">Condition</Label>
              <Select value={formData.condition} onValueChange={(value) => handleInputChange('condition', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select condition" />
                </SelectTrigger>
                <SelectContent>
                  {CONDITIONS.map(condition => (
                    <SelectItem key={condition} value={condition}>
                      {condition.replace('_', ' ').toUpperCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="movement">Movement</Label>
              <Select value={formData.movement} onValueChange={(value) => handleInputChange('movement', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select movement" />
                </SelectTrigger>
                <SelectContent>
                  {MOVEMENTS.map(movement => (
                    <SelectItem key={movement} value={movement}>{movement}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="case_size">Case Size</Label>
              <Input
                id="case_size"
                value={formData.case_size}
                onChange={(e) => handleInputChange('case_size', e.target.value)}
                placeholder="e.g., 40mm"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="purchase_price">Purchase Price</Label>
              <Input
                id="purchase_price"
                type="number"
                step="0.01"
                value={formData.purchase_price}
                onChange={(e) => handleInputChange('purchase_price', e.target.value)}
                placeholder="0.00"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="asking_price">Asking Price *</Label>
              <Input
                id="asking_price"
                type="number"
                step="0.01"
                value={formData.asking_price}
                onChange={(e) => handleInputChange('asking_price', e.target.value)}
                placeholder="0.00"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Detailed description of the watch condition, history, etc."
              rows={5}
            />
          </div>

          {/* Box & Papers Toggle */}
          <div className="flex items-center space-x-2">
            <Switch
              id="box_papers"
              checked={formData.box_papers}
              onCheckedChange={(checked) => handleInputChange('box_papers', checked)}
            />
            <Label htmlFor="box_papers">Has original box and papers</Label>
          </div>

          {/* Photos Section - NEW FILE UPLOAD */}
          <div className="space-y-3">
            <Label>Photos</Label>
            
            <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:border-slate-400 transition-colors">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileSelect}
                className="hidden"
                id="photo-upload"
              />
              <label htmlFor="photo-upload" className="cursor-pointer">
                <div className="flex flex-col items-center gap-2">
                  {uploadingFiles ? (
                    <>
                      <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
                      <p className="text-sm text-slate-600">Uploading images...</p>
                    </>
                  ) : (
                    <>
                      <Upload className="w-10 h-10 text-slate-400" />
                      <p className="text-sm font-medium text-slate-700">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-slate-500">
                        PNG, JPG, WEBP up to 10MB each
                      </p>
                    </>
                  )}
                </div>
              </label>
            </div>
            
            {formData.photos.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {formData.photos.map((photo, index) => (
                  <div key={index} className="relative group">
                    <img 
                      src={photo} 
                      alt={`Photo ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg border-2 border-slate-200"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute -top-2 -right-2 w-7 h-7 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                      onClick={() => removePhoto(index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                    {index === 0 && (
                      <Badge className="absolute bottom-2 left-2 bg-blue-600 text-white text-xs">
                        Main Photo
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" className="bg-slate-900 hover:bg-slate-800 text-white" disabled={uploadingFiles}>
              {uploadingFiles ? 'Uploading...' : 'Add Watch'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
