import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2 } from "lucide-react";

export default function EditSignalDialog({ isOpen, onClose, signal, onSubmit }) {
  const [showAcquisitionForm, setShowAcquisitionForm] = useState(false);
  const [acquisitionData, setAcquisitionData] = useState({
    acquisition_date: new Date().toISOString().split('T')[0],
    acquisition_price: "",
    acquisition_platform: ""
  });

  useEffect(() => {
    if (signal?.status === 'Completed') {
      setShowAcquisitionForm(true);
      if (signal.acquisition_date) {
        setAcquisitionData({
          acquisition_date: signal.acquisition_date,
          acquisition_price: signal.acquisition_price || "",
          acquisition_platform: signal.acquisition_platform || ""
        });
      }
    }
  }, [signal]);

  const handleMarkAsAcquired = () => {
    if (!acquisitionData.acquisition_price) {
      alert('Please enter the acquisition price');
      return;
    }

    onSubmit(signal.id, {
      status: 'Completed',
      acquisition_date: acquisitionData.acquisition_date,
      acquisition_price: parseFloat(acquisitionData.acquisition_price),
      acquisition_platform: acquisitionData.acquisition_platform
    });
  };

  if (!signal) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            Mark as Acquired
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="p-4 bg-slate-50 rounded-lg">
            <h4 className="font-medium text-slate-900 mb-2">
              {signal.brand} {signal.model}
            </h4>
            <p className="text-sm text-slate-600">
              {signal.customer_name && `Customer: ${signal.customer_name}`}
            </p>
          </div>

          <div>
            <Label htmlFor="acquisition_date">Acquisition Date</Label>
            <Input
              id="acquisition_date"
              type="date"
              value={acquisitionData.acquisition_date}
              onChange={(e) => setAcquisitionData(prev => ({
                ...prev,
                acquisition_date: e.target.value
              }))}
            />
          </div>

          <div>
            <Label htmlFor="acquisition_price">Purchase Price *</Label>
            <Input
              id="acquisition_price"
              type="number"
              placeholder="Enter purchase price"
              value={acquisitionData.acquisition_price}
              onChange={(e) => setAcquisitionData(prev => ({
                ...prev,
                acquisition_price: e.target.value
              }))}
            />
          </div>

          <div>
            <Label htmlFor="acquisition_platform">Platform</Label>
            <Input
              id="acquisition_platform"
              placeholder="e.g., Reddit, WatchUSeek, eBay"
              value={acquisitionData.acquisition_platform}
              onChange={(e) => setAcquisitionData(prev => ({
                ...prev,
                acquisition_platform: e.target.value
              }))}
            />
          </div>

          <div className="bg-emerald-50 p-3 rounded-lg">
            <p className="text-sm text-emerald-800">
              <strong>Note:</strong> Marking this signal as acquired will archive it and stop future alerts.
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handleMarkAsAcquired}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              Mark as Acquired
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}