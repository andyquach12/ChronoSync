import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Edit, 
  ExternalLink, 
  Calendar,
  DollarSign,
  Package,
  CheckCircle2,
  ImageIcon
} from "lucide-react";
import { format } from "date-fns";

export default function WatchDetailsDialog({ watch, isOpen, onClose, onUpdate }) {
  if (!watch) return null;

  const statusColors = {
    available: "bg-emerald-100 text-emerald-800 border-emerald-200",
    listed: "bg-blue-100 text-blue-800 border-blue-200", 
    pending_sale: "bg-orange-100 text-orange-800 border-orange-200",
    sold: "bg-gray-100 text-gray-800 border-gray-200"
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex justify-between items-start">
            <div>
              <DialogTitle className="text-3xl font-bold text-slate-900">
                {watch.brand} {watch.model}
              </DialogTitle>
              {watch.reference && (
                <p className="text-lg text-slate-500 font-mono mt-1">{watch.reference}</p>
              )}
            </div>
            <Badge className={`${statusColors[watch.status]} border font-medium`}>
              {watch.status?.replace('_', ' ').toUpperCase()}
            </Badge>
          </div>
        </DialogHeader>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - Images */}
          <div className="space-y-4">
            <div className="aspect-square bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl overflow-hidden">
              {watch.photos && watch.photos[0] ? (
                <img 
                  src={watch.photos[0]} 
                  alt={`${watch.brand} ${watch.model}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ImageIcon className="w-20 h-20 text-slate-400" />
                </div>
              )}
            </div>
            
            {watch.photos && watch.photos.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {watch.photos.slice(1, 5).map((photo, index) => (
                  <div key={index} className="aspect-square bg-slate-100 rounded-lg overflow-hidden">
                    <img 
                      src={photo} 
                      alt={`View ${index + 2}`}
                      className="w-full h-full object-cover cursor-pointer hover:opacity-80 transition-opacity"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column - Details */}
          <div className="space-y-6">
            {/* Pricing */}
            <Card className="bg-slate-50 border-slate-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-medium text-slate-600 uppercase tracking-wide">Current Price</h3>
                    <p className="text-3xl font-bold text-slate-900">${watch.asking_price?.toLocaleString()}</p>
                  </div>
                  <DollarSign className="w-8 h-8 text-slate-400" />
                </div>
                
                {watch.purchase_price && (
                  <div className="pt-4 border-t border-slate-200">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Purchase Price:</span>
                      <span className="font-medium">${watch.purchase_price?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm mt-1">
                      <span className="text-slate-600">Potential Profit:</span>
                      <span className="font-medium text-emerald-600">
                        ${((watch.asking_price || 0) - (watch.purchase_price || 0)).toLocaleString()}
                      </span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Watch Details */}
            <div className="grid grid-cols-2 gap-4">
              {watch.year && (
                <div className="p-4 bg-white border border-slate-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span className="text-sm font-medium text-slate-600">Year</span>
                  </div>
                  <p className="text-lg font-semibold text-slate-900">{watch.year}</p>
                </div>
              )}

              {watch.condition && (
                <div className="p-4 bg-white border border-slate-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Package className="w-4 h-4 text-slate-400" />
                    <span className="text-sm font-medium text-slate-600">Condition</span>
                  </div>
                  <p className="text-lg font-semibold text-slate-900 capitalize">
                    {watch.condition?.replace('_', ' ')}
                  </p>
                </div>
              )}

              {watch.movement && (
                <div className="p-4 bg-white border border-slate-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium text-slate-600">Movement</span>
                  </div>
                  <p className="text-lg font-semibold text-slate-900">{watch.movement}</p>
                </div>
              )}

              {watch.case_size && (
                <div className="p-4 bg-white border border-slate-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium text-slate-600">Case Size</span>
                  </div>
                  <p className="text-lg font-semibold text-slate-900">{watch.case_size}</p>
                </div>
              )}
            </div>

            {/* Additional Features */}
            <div className="space-y-3">
              {watch.box_papers && (
                <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span className="font-medium text-emerald-800">Includes Box & Papers</span>
                </div>
              )}
            </div>

            {/* Description */}
            {watch.description && (
              <div>
                <h3 className="font-semibold text-slate-900 mb-2">Description</h3>
                <p className="text-slate-700 leading-relaxed">{watch.description}</p>
              </div>
            )}

            {/* Metadata */}
            <div className="pt-6 border-t border-slate-200 text-sm text-slate-500">
              <p>Added on {format(new Date(watch.created_date), 'MMMM d, yyyy')}</p>
              {watch.updated_date !== watch.created_date && (
                <p>Last updated {format(new Date(watch.updated_date), 'MMMM d, yyyy')}</p>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <Button className="flex-1 bg-slate-900 hover:bg-slate-800 text-white">
                <Edit className="w-4 h-4 mr-2" />
                Edit Watch
              </Button>
              <Button variant="outline" className="flex-1">
                <ExternalLink className="w-4 h-4 mr-2" />
                Create Listing
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}