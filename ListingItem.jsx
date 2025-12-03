import React from 'react';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, MessageSquare, DollarSign, MoreVertical, CheckCircle, PauseCircle, XCircle, Edit, Trash2, Upload } from "lucide-react";
import { format } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

const platformLogos = {
  eBay: 'https://img.icons8.com/color/48/ebay.png',
  Chrono24: 'https://img.icons8.com/color/48/chrono24.png',
  Reddit: 'https://img.icons8.com/color/48/reddit.png',
  "Facebook Marketplace": 'https://img.icons8.com/color/48/facebook-marketplace.png',
};

const statusConfig = {
    active: { icon: CheckCircle, color: "text-emerald-500", label: "Active" },
    paused: { icon: PauseCircle, color: "text-amber-500", label: "Paused" },
    sold: { icon: DollarSign, color: "text-slate-600", label: "Sold" },
    expired: { icon: XCircle, color: "text-red-500", label: "Expired" }
};

export default function ListingItem({ listing, watch, onEdit, onDelete, onPushToMarketplace }) {
  if (!listing) return null;
  const { icon: StatusIcon, color: statusColor, label: statusLabel } = statusConfig[listing.status] || statusConfig.paused;

  return (
    <Card className="bg-white/95 backdrop-blur-sm border-slate-200/60 shadow-lg p-4 transition-all duration-300 hover:shadow-xl">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Watch Image */}
        <div className="w-full md:w-32 h-32 flex-shrink-0 bg-slate-100 rounded-lg overflow-hidden">
          {watch && watch.photos && watch.photos[0] ? (
            <img src={watch.photos[0]} alt={listing.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200" />
          )}
        </div>

        {/* Listing Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-lg text-slate-900 truncate">{listing.title}</h3>
          {watch && (
              <p className="text-sm text-slate-500 font-medium">{watch.brand} {watch.model} - {watch.reference}</p>
          )}
          <div className="flex items-center gap-2 mt-2">
            <StatusIcon className={`w-4 h-4 ${statusColor}`} />
            <span className={`text-sm font-semibold ${statusColor}`}>{statusLabel}</span>
            <span className="text-slate-400">·</span>
            <span className="text-sm text-slate-500">
              Listed on {format(new Date(listing.listing_date || listing.created_date), 'MMM d, yyyy')}
            </span>
          </div>
          
          {/* Platforms */}
          <div className="flex items-center gap-2 mt-3">
              <span className="text-sm font-medium text-slate-600">Channels:</span>
              {listing.platforms?.map(platform => (
                  <img key={platform} src={platformLogos[platform]} alt={platform} title={platform} className="w-6 h-6"/>
              ))}
          </div>
        </div>

        {/* Stats & Price */}
        <div className="flex md:flex-col justify-between items-end md:w-48">
          <div className="flex items-center gap-4 text-sm text-slate-600">
            <div className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              <span>{listing.views || 0}</span>
            </div>
            <div className="flex items-center gap-1">
              <MessageSquare className="w-4 h-4" />
              <span>{listing.offers_received || 0}</span>
            </div>
          </div>
          <div className="text-right">
              <p className="text-2xl font-bold text-slate-900">${listing.price?.toLocaleString()}</p>
          </div>
        </div>
        
        {/* Actions */}
        <div className="flex items-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreVertical className="w-5 h-5 text-slate-500" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => onEdit?.(listing)}>
                <Edit className="w-4 h-4 mr-2" />
                Edit Listing
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onPushToMarketplace?.(listing)}>
                <Upload className="w-4 h-4 mr-2" />
                Push to Marketplace
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="text-red-600 focus:text-red-600"
                onClick={() => onDelete?.(listing)}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Listing
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </Card>
  );
}