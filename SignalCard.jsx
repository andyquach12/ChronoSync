import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  MoreVertical,
  Edit,
  Pause,
  Play,
  Trash2,
  CheckCircle2,
  ExternalLink,
  Calendar,
  DollarSign,
  MapPin,
  Package
} from "lucide-react";
import { format } from "date-fns";

const priorityConfig = {
  High: { icon: '🔴', color: 'text-red-600', bgColor: 'bg-red-100' },
  Normal: { icon: '🟡', color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
  Low: { icon: '⚪', color: 'text-slate-400', bgColor: 'bg-slate-100' }
};

const statusConfig = {
  Active: { color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  Paused: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  Completed: { color: 'bg-blue-100 text-blue-800 border-blue-200' }
};

export default function SignalCard({ signal, matches, onEdit, onDelete, onPauseResume, onMarkAcquired }) {
  const priority = priorityConfig[signal.priority] || priorityConfig.Normal;
  const statusStyle = statusConfig[signal.status] || statusConfig.Active;

  // Get recent matches (last 2)
  const recentMatches = matches
    .sort((a, b) => new Date(b.created_date) - new Date(a.created_date))
    .slice(0, 2);

  const formatPrice = (price, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  const getSignalTitle = () => {
    if (signal.signal_name) return signal.signal_name;
    
    const parts = [signal.brand, signal.model];
    if (signal.dial_color && signal.dial_color !== 'Any') {
      parts.push(signal.dial_color);
    }
    if (signal.year_min || signal.year_max) {
      if (signal.year_min && signal.year_max && signal.year_min === signal.year_max) {
        parts.push(signal.year_min);
      } else if (signal.year_min && !signal.year_max) {
        parts.push(`${signal.year_min}+`);
      } else if (!signal.year_min && signal.year_max) {
        parts.push(`-${signal.year_max}`);
      } else if (signal.year_min && signal.year_max) {
        parts.push(`${signal.year_min}-${signal.year_max}`);
      }
    }
    return parts.filter(Boolean).join(' ');
  };

  return (
    <Card className="bg-white/95 backdrop-blur-sm border-slate-200/60 hover:shadow-lg transition-shadow">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-xl font-bold text-slate-900">
                {getSignalTitle()}
              </h3>
              <Badge className={`${statusStyle.color} border`}>
                {signal.status}
              </Badge>
              <Badge variant="outline" className={`${priority.color} border-current`}>
                <span className="mr-1">{priority.icon}</span>
                {signal.priority}
              </Badge>
            </div>
            {signal.customer_name && (
              <p className="text-sm text-slate-600">
                Customer: <span className="font-medium">{signal.customer_name}</span>
              </p>
            )}
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(signal)}>
                <Edit className="w-4 h-4 mr-2" />
                Edit Signal
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onPauseResume(signal)}>
                {signal.status === 'Active' ? (
                  <>
                    <Pause className="w-4 h-4 mr-2" />
                    Pause Signal
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Resume Signal
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onMarkAcquired(signal)}>
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Mark as Acquired
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onDelete(signal.id)}
                className="text-red-600"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Signal
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent>
        <div className="grid md:grid-cols-2 gap-6">
          {/* Criteria Summary */}
          <div>
            <h4 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <Package className="w-4 h-4" />
              Criteria Summary
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-slate-700">
                <DollarSign className="w-4 h-4 text-slate-400" />
                <span className="font-medium">Price:</span>
                <span>
                  {signal.price_min && signal.price_max ? (
                    `${formatPrice(signal.price_min, signal.currency)} - ${formatPrice(signal.price_max, signal.currency)}`
                  ) : signal.price_min ? (
                    `${formatPrice(signal.price_min, signal.currency)}+`
                  ) : signal.price_max ? (
                    `Up to ${formatPrice(signal.price_max, signal.currency)}`
                  ) : (
                    'Any price'
                  )}
                </span>
              </div>

              {(signal.year_min || signal.year_max) && !signal.any_year && (
                <div className="flex items-center gap-2 text-slate-700">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span className="font-medium">Year:</span>
                  <span>
                    {signal.year_min && signal.year_max && signal.year_min === signal.year_max ? (
                      signal.year_min
                    ) : signal.year_min && signal.year_max ? (
                      `${signal.year_min}-${signal.year_max}`
                    ) : signal.year_min ? (
                      `${signal.year_min}+`
                    ) : (
                      `Up to ${signal.year_max}`
                    )}
                  </span>
                </div>
              )}

              {signal.conditions && signal.conditions.length > 0 && (
                <div className="flex items-start gap-2 text-slate-700">
                  <span className="font-medium">Condition:</span>
                  <span>{signal.conditions.join(', ')}</span>
                </div>
              )}

              {(signal.box_required !== 'Not Required' || signal.papers_required !== 'Not Required') && (
                <div className="flex items-start gap-2 text-slate-700">
                  <span className="font-medium">Accessories:</span>
                  <span>
                    {[
                      signal.box_required !== 'Not Required' && `Box ${signal.box_required}`,
                      signal.papers_required !== 'Not Required' && `Papers ${signal.papers_required}`
                    ].filter(Boolean).join(', ')}
                  </span>
                </div>
              )}

              {!signal.any_location && signal.seller_locations && signal.seller_locations.length > 0 && (
                <div className="flex items-center gap-2 text-slate-700">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span className="font-medium">Location:</span>
                  <span>{signal.seller_locations.join(', ')}</span>
                </div>
              )}
            </div>
          </div>

          {/* Search Activity */}
          <div>
            <h4 className="font-semibold text-slate-900 mb-3">Search Activity</h4>
            <div className="space-y-2 text-sm text-slate-700">
              <div className="flex justify-between">
                <span>Created:</span>
                <span className="font-medium">
                  {format(new Date(signal.created_date), 'MMM d, yyyy')}
                </span>
              </div>
              {signal.last_checked && (
                <div className="flex justify-between">
                  <span>Last Checked:</span>
                  <span className="font-medium">
                    {format(new Date(signal.last_checked), 'MMM d, h:mm a')}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Platforms:</span>
                <span className="font-medium">
                  {signal.platforms?.length || 0} monitoring
                </span>
              </div>
              <div className="flex justify-between">
                <span>Total Matches:</span>
                <span className="font-medium text-emerald-600">
                  {matches.length}
                </span>
              </div>
            </div>

            {/* Recent Matches */}
            {recentMatches.length > 0 && (
              <div className="mt-4">
                <h5 className="font-medium text-slate-900 mb-2 text-sm">Recent Alerts:</h5>
                <div className="space-y-2">
                  {recentMatches.map((match, index) => (
                    <div 
                      key={index}
                      className="flex items-start justify-between text-xs bg-slate-50 p-2 rounded-lg"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-slate-900">
                          {format(new Date(match.created_date), 'MMM d')} - {match.platform}
                        </p>
                        <p className="text-slate-600">
                          {formatPrice(match.price, match.currency)}
                        </p>
                      </div>
                      {match.listing_url && (
                        <a
                          href={match.listing_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-700"
                        >
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mt-6 pt-4 border-t border-slate-200">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => onEdit(signal)}
            className="flex-1"
          >
            View All Matches ({matches.length})
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => onEdit(signal)}
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => onPauseResume(signal)}
          >
            {signal.status === 'Active' ? (
              <>
                <Pause className="w-4 h-4 mr-2" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Resume
              </>
            )}
          </Button>
        </div>

        {signal.notes && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-xs text-slate-600">
              <span className="font-medium">Notes:</span> {signal.notes}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}