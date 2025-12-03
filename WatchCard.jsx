import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Eye, Upload, Trash2 } from "lucide-react";

export default function WatchCard({ 
  watch, 
  onClick, 
  statusColors, 
  getStatusIcon, 
  onPushToMarketplace,
  onDelete,
  connectedPlatforms = []
}) {
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  return (
    <Card className="bg-white/95 backdrop-blur-sm border-slate-200/60 hover:shadow-xl transition-all duration-300 cursor-pointer group">
      <CardContent className="p-0">
        {/* Image Section */}
        <div className="relative h-48 bg-slate-100 rounded-t-lg overflow-hidden" onClick={onClick}>
          {watch.photos && watch.photos.length > 0 ? (
            <img
              src={watch.photos[0]}
              alt={`${watch.brand} ${watch.model}`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
              <span className="text-slate-400 text-4xl">⌚</span>
            </div>
          )}
          
          {/* Status Badge */}
          <div className="absolute top-3 left-3">
            <Badge className={`${statusColors[watch.status]} border shadow-sm flex items-center gap-1`}>
              {getStatusIcon(watch.status)}
              <span className="capitalize">{watch.status?.replace('_', ' ')}</span>
            </Badge>
          </div>

          {/* Actions Menu */}
          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="icon"
                  variant="secondary"
                  className="h-8 w-8 bg-white/90 hover:bg-white shadow-lg"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={onClick}>
                  <Eye className="w-4 h-4 mr-2" />
                  View Details
                </DropdownMenuItem>
                {watch.status === 'available' && (
                  <DropdownMenuItem 
                    onClick={(e) => {
                      e.stopPropagation();
                      onPushToMarketplace(watch);
                    }}
                    disabled={connectedPlatforms.length === 0}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Push to Marketplace
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(watch);
                  }}
                  className="text-red-600 focus:text-red-600 focus:bg-red-50"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Watch
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Info Section */}
        <div className="p-4 space-y-3" onClick={onClick}>
          <div>
            <h3 className="font-bold text-slate-900 text-lg truncate">
              {watch.brand}
            </h3>
            <p className="text-sm text-slate-600 truncate">
              {watch.model}
            </p>
            {watch.reference && (
              <p className="text-xs text-slate-500 truncate">
                Ref: {watch.reference}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">Asking Price</p>
              <p className="text-xl font-bold text-slate-900">
                {formatCurrency(watch.asking_price)}
              </p>
            </div>
            {watch.condition && (
              <Badge variant="outline" className="capitalize">
                {watch.condition.replace('_', ' ')}
              </Badge>
            )}
          </div>

          {watch.year && (
            <p className="text-xs text-slate-500">
              Year: {watch.year}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}