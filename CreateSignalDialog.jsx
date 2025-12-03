import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Target, DollarSign, Package, Bell, Globe } from "lucide-react";

const watchBrands = [
  "Rolex", "Omega", "Tudor", "IWC", "Breitling", "Tag Heuer",
  "Cartier", "Panerai", "Audemars Piguet", "Patek Philippe",
  "Vacheron Constantin", "Jaeger-LeCoultre", "Grand Seiko", 
  "Seiko", "Longines", "Oris", "Other"
];

const dialColors = ["White", "Black", "Blue", "Green", "Silver", "Other", "Any"];
const conditions = ["New/Unworn", "Like New", "Excellent", "Good", "Acceptable"];
const platforms = [
  "Reddit", "WatchUSeek", "Rolex Forums", "WatchRecon",
  "Chrono24", "eBay", "TRF", "Omega Forums"
];
const countries = [
  "USA", "UK", "Germany", "Japan", "France", "Italy",
  "Switzerland", "Canada", "Australia", "Other"
];

export default function CreateSignalDialog({ isOpen, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    signal_name: "",
    customer_name: "",
    brand: "",
    model: "",
    reference: "",
    dial_color: "Any",
    year_min: "",
    year_max: "",
    any_year: false,
    price_min: "",
    price_max: "",
    currency: "USD",
    conditions: [],
    box_required: "Not Required",
    papers_required: "Not Required",
    under_warranty: false,
    seller_locations: [],
    any_location: true,
    domestic_only: false,
    alert_email: true,
    alert_sms: false,
    alert_frequency: "Instant",
    platforms: platforms,
    notes: "",
    priority: "Normal",
    status: "Active"
  });

  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const handleConditionToggle = (condition) => {
    const current = formData.conditions || [];
    if (current.includes(condition)) {
      handleChange('conditions', current.filter(c => c !== condition));
    } else {
      handleChange('conditions', [...current, condition]);
    }
  };

  const handleLocationToggle = (location) => {
    const current = formData.seller_locations || [];
    if (current.includes(location)) {
      handleChange('seller_locations', current.filter(l => l !== location));
    } else {
      handleChange('seller_locations', [...current, location]);
    }
  };

  const handlePlatformToggle = (platform) => {
    const current = formData.platforms || [];
    if (current.includes(platform)) {
      handleChange('platforms', current.filter(p => p !== platform));
    } else {
      handleChange('platforms', [...current, platform]);
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.brand) newErrors.brand = "Brand is required";
    if (!formData.model) newErrors.model = "Model is required";
    
    if (!formData.price_min && !formData.price_max) {
      newErrors.price = "At least one price boundary (min or max) is required";
    }

    if (formData.year_min && formData.year_max && 
        parseInt(formData.year_min) > parseInt(formData.year_max)) {
      newErrors.year = "Minimum year cannot exceed maximum year";
    }

    if (!formData.alert_email && !formData.alert_sms) {
      newErrors.alert = "At least one alert method must be selected";
    }

    if (!formData.platforms || formData.platforms.length === 0) {
      newErrors.platforms = "At least one platform must be selected";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Target className="w-6 h-6 text-blue-600" />
            Create Buyer Signal
          </DialogTitle>
          <DialogDescription>
            Set your criteria and we'll alert you when matching watches are found
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-200px)] pr-4">
          <form onSubmit={handleSubmit}>
            <Tabs defaultValue="watch" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="watch">Watch Specs</TabsTrigger>
                <TabsTrigger value="price">Pricing</TabsTrigger>
                <TabsTrigger value="location">Location</TabsTrigger>
                <TabsTrigger value="alerts">Alerts</TabsTrigger>
              </TabsList>

              {/* Watch Specifications Tab */}
              <TabsContent value="watch" className="space-y-4 mt-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="signal_name">Signal Name (Optional)</Label>
                    <Input
                      id="signal_name"
                      placeholder="e.g., Eric's Speedmaster"
                      value={formData.signal_name}
                      onChange={(e) => handleChange('signal_name', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="customer_name">Customer Name (Optional)</Label>
                    <Input
                      id="customer_name"
                      placeholder="e.g., Eric"
                      value={formData.customer_name}
                      onChange={(e) => handleChange('customer_name', e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="brand">Brand *</Label>
                    <Select value={formData.brand} onValueChange={(value) => handleChange('brand', value)}>
                      <SelectTrigger className={errors.brand ? 'border-red-500' : ''}>
                        <SelectValue placeholder="Select brand" />
                      </SelectTrigger>
                      <SelectContent>
                        {watchBrands.map(brand => (
                          <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.brand && <p className="text-xs text-red-600 mt-1">{errors.brand}</p>}
                  </div>

                  <div>
                    <Label htmlFor="model">Model *</Label>
                    <Input
                      id="model"
                      placeholder="e.g., Submariner, Speedmaster"
                      value={formData.model}
                      onChange={(e) => handleChange('model', e.target.value)}
                      className={errors.model ? 'border-red-500' : ''}
                    />
                    {errors.model && <p className="text-xs text-red-600 mt-1">{errors.model}</p>}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="reference">Reference Number</Label>
                    <Input
                      id="reference"
                      placeholder="e.g., 310.30.42.50.01.001"
                      value={formData.reference}
                      onChange={(e) => handleChange('reference', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="dial_color">Dial Color</Label>
                    <Select value={formData.dial_color} onValueChange={(value) => handleChange('dial_color', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {dialColors.map(color => (
                          <SelectItem key={color} value={color}>{color}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label>Year Range</Label>
                  <div className="flex items-center gap-3">
                    <Input
                      type="number"
                      placeholder="Min year"
                      value={formData.year_min}
                      onChange={(e) => handleChange('year_min', e.target.value)}
                      disabled={formData.any_year}
                      className={errors.year ? 'border-red-500' : ''}
                    />
                    <span className="text-slate-500">to</span>
                    <Input
                      type="number"
                      placeholder="Max year"
                      value={formData.year_max}
                      onChange={(e) => handleChange('year_max', e.target.value)}
                      disabled={formData.any_year}
                      className={errors.year ? 'border-red-500' : ''}
                    />
                    <div className="flex items-center space-x-2 ml-2">
                      <Checkbox
                        id="any_year"
                        checked={formData.any_year}
                        onCheckedChange={(checked) => handleChange('any_year', checked)}
                      />
                      <Label htmlFor="any_year" className="text-sm">Any Year</Label>
                    </div>
                  </div>
                  {errors.year && <p className="text-xs text-red-600 mt-1">{errors.year}</p>}
                </div>

                <div>
                  <Label>Condition (Select all acceptable)</Label>
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    {conditions.map(condition => (
                      <div key={condition} className="flex items-center space-x-2">
                        <Checkbox
                          id={condition}
                          checked={formData.conditions.includes(condition)}
                          onCheckedChange={() => handleConditionToggle(condition)}
                        />
                        <Label htmlFor={condition} className="text-sm">{condition}</Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Box Included</Label>
                    <RadioGroup value={formData.box_required} onValueChange={(value) => handleChange('box_required', value)}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Required" id="box-required" />
                        <Label htmlFor="box-required" className="text-sm">Required</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Preferred" id="box-preferred" />
                        <Label htmlFor="box-preferred" className="text-sm">Preferred</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Not Required" id="box-not" />
                        <Label htmlFor="box-not" className="text-sm">Not Required</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div>
                    <Label>Papers Included</Label>
                    <RadioGroup value={formData.papers_required} onValueChange={(value) => handleChange('papers_required', value)}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Required" id="papers-required" />
                        <Label htmlFor="papers-required" className="text-sm">Required</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Preferred" id="papers-preferred" />
                        <Label htmlFor="papers-preferred" className="text-sm">Preferred</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Not Required" id="papers-not" />
                        <Label htmlFor="papers-not" className="text-sm">Not Required</Label>
                      </div>
                    </RadioGroup>
                  </div>
                </div>
              </TabsContent>

              {/* Pricing Tab */}
              <TabsContent value="price" className="space-y-4 mt-4">
                <div>
                  <Label>Price Range *</Label>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <Input
                        type="number"
                        placeholder="Minimum price"
                        value={formData.price_min}
                        onChange={(e) => handleChange('price_min', e.target.value)}
                        className={errors.price ? 'border-red-500' : ''}
                      />
                    </div>
                    <span className="text-slate-500">to</span>
                    <div className="flex-1">
                      <Input
                        type="number"
                        placeholder="Maximum price"
                        value={formData.price_max}
                        onChange={(e) => handleChange('price_max', e.target.value)}
                        className={errors.price ? 'border-red-500' : ''}
                      />
                    </div>
                    <Select value={formData.currency} onValueChange={(value) => handleChange('currency', value)}>
                      <SelectTrigger className="w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="EUR">EUR</SelectItem>
                        <SelectItem value="GBP">GBP</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {errors.price && <p className="text-xs text-red-600 mt-1">{errors.price}</p>}
                  <p className="text-xs text-slate-500 mt-1">At least one price boundary (min or max) is required</p>
                </div>

                <div>
                  <Label>Priority Level</Label>
                  <RadioGroup value={formData.priority} onValueChange={(value) => handleChange('priority', value)}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="High" id="priority-high" />
                      <Label htmlFor="priority-high" className="text-sm">
                        🔴 High Priority (check every hour)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Normal" id="priority-normal" />
                      <Label htmlFor="priority-normal" className="text-sm">
                        🟡 Normal Priority (check every 6 hours)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Low" id="priority-low" />
                      <Label htmlFor="priority-low" className="text-sm">
                        ⚪ Low Priority (check daily)
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div>
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="e.g., Customer prefers hesalite crystal, no preference on bracelet vs. strap"
                    value={formData.notes}
                    onChange={(e) => handleChange('notes', e.target.value)}
                    rows={3}
                  />
                </div>
              </TabsContent>

              {/* Location Tab */}
              <TabsContent value="location" className="space-y-4 mt-4">
                <div className="flex items-center space-x-2 mb-4">
                  <Checkbox
                    id="any_location"
                    checked={formData.any_location}
                    onCheckedChange={(checked) => handleChange('any_location', checked)}
                  />
                  <Label htmlFor="any_location">Accept any seller location</Label>
                </div>

                {!formData.any_location && (
                  <div>
                    <Label>Seller Location (Select acceptable countries)</Label>
                    <div className="grid grid-cols-2 gap-3 mt-2">
                      {countries.map(country => (
                        <div key={country} className="flex items-center space-x-2">
                          <Checkbox
                            id={country}
                            checked={formData.seller_locations.includes(country)}
                            onCheckedChange={() => handleLocationToggle(country)}
                          />
                          <Label htmlFor={country} className="text-sm">{country}</Label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="domestic_only"
                    checked={formData.domestic_only}
                    onCheckedChange={(checked) => handleChange('domestic_only', checked)}
                  />
                  <Label htmlFor="domestic_only">Domestic sellers only (within my country)</Label>
                </div>

                <div>
                  <Label>Search Platforms * (Select where to search)</Label>
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    {platforms.map(platform => (
                      <div key={platform} className="flex items-center space-x-2">
                        <Checkbox
                          id={platform}
                          checked={formData.platforms.includes(platform)}
                          onCheckedChange={() => handlePlatformToggle(platform)}
                        />
                        <Label htmlFor={platform} className="text-sm">{platform}</Label>
                      </div>
                    ))}
                  </div>
                  {errors.platforms && <p className="text-xs text-red-600 mt-1">{errors.platforms}</p>}
                </div>
              </TabsContent>

              {/* Alerts Tab */}
              <TabsContent value="alerts" className="space-y-4 mt-4">
                <div>
                  <Label>Alert Methods *</Label>
                  <div className="space-y-3 mt-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="alert_email"
                        checked={formData.alert_email}
                        onCheckedChange={(checked) => handleChange('alert_email', checked)}
                      />
                      <Label htmlFor="alert_email">Email Alerts</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="alert_sms"
                        checked={formData.alert_sms}
                        onCheckedChange={(checked) => handleChange('alert_sms', checked)}
                      />
                      <Label htmlFor="alert_sms">SMS Alerts (requires phone verification)</Label>
                    </div>
                  </div>
                  {errors.alert && <p className="text-xs text-red-600 mt-1">{errors.alert}</p>}
                </div>

                <div>
                  <Label>Alert Frequency</Label>
                  <RadioGroup value={formData.alert_frequency} onValueChange={(value) => handleChange('alert_frequency', value)}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Instant" id="freq-instant" />
                      <Label htmlFor="freq-instant" className="text-sm">
                        Instant (as soon as found)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Daily Digest" id="freq-daily" />
                      <Label htmlFor="freq-daily" className="text-sm">
                        Daily Digest (8am local time)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Twice Daily" id="freq-twice" />
                      <Label htmlFor="freq-twice" className="text-sm">
                        Twice Daily (8am, 6pm)
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-slate-900 mb-2">Preview Your Search</h4>
                  <p className="text-sm text-slate-700">
                    Searching <strong>{formData.platforms?.length || 0}</strong> platforms for:
                    {formData.brand && <> <strong>{formData.brand}</strong></>}
                    {formData.model && <> <strong>{formData.model}</strong></>}
                    {formData.dial_color !== 'Any' && <>, {formData.dial_color} dial</>}
                    {formData.price_min && formData.price_max && (
                      <>, ${formData.price_min.toLocaleString()} - ${formData.price_max.toLocaleString()}</>
                    )}
                  </p>
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex gap-3 mt-6 pt-4 border-t">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" className="flex-1 bg-slate-900 hover:bg-slate-800">
                Create Buyer Signal
              </Button>
            </div>
          </form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}