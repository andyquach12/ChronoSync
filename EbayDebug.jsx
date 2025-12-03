
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, CheckCircle, XCircle } from "lucide-react";

export default function EbayDebug() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [connections, setConnections] = useState([]);
  const [allConnections, setAllConnections] = useState([]);
  const [error, setError] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Get current user
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      console.log('Current user:', currentUser);

      // Get user's connections - ✅ Filter by user_email
      const userConnections = await base44.entities.EbayConnection.filter({ 
        user_email: currentUser.email 
      });
      setConnections(userConnections);
      console.log('User connections:', userConnections);

      // Get ALL connections (using service role to debug)
      const allConns = await base44.entities.EbayConnection.list();
      setAllConnections(allConns);
      console.log('All connections:', allConns);

    } catch (err) {
      console.error('Error loading data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">eBay Connection Debug</h1>
        <Button onClick={loadData} disabled={loading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-red-800">
              <XCircle className="w-5 h-5" />
              <span className="font-semibold">Error: {error}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Current User */}
      <Card>
        <CardHeader>
          <CardTitle>Current User</CardTitle>
        </CardHeader>
        <CardContent>
          {user ? (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-600">Email</p>
                  <p className="font-mono">{user.email}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Full Name</p>
                  <p className="font-mono">{user.full_name}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">User ID</p>
                  <p className="font-mono">{user.id}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">OAuth State</p>
                  <p className="font-mono">{user.ebay_oauth_state || 'None'}</p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-slate-600">Loading...</p>
          )}
        </CardContent>
      </Card>

      {/* User's Connections */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Your eBay Connections (by user_email)
            <Badge variant={connections.length > 0 ? "default" : "secondary"}>
              {connections.length}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {connections.length === 0 ? (
            <div className="text-center py-8">
              <XCircle className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <p className="text-slate-600">No connections found for your account</p>
              <p className="text-sm text-slate-500 mt-1">
                user_email: {user?.email}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {connections.map((conn) => (
                <Card key={conn.id} className="border-emerald-200 bg-emerald-50">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-5 h-5 text-emerald-600" />
                          <h3 className="font-bold text-lg">{conn.store_name}</h3>
                          <Badge className="bg-emerald-600">Active</Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-slate-600">eBay Username</p>
                            <p className="font-mono">{conn.ebay_username}</p>
                          </div>
                          <div>
                            <p className="text-slate-600">User Email (Owner)</p>
                            <p className="font-mono">{conn.user_email}</p>
                          </div>
                          <div>
                            <p className="text-slate-600">Marketplace</p>
                            <p className="font-mono">{conn.marketplace_id}</p>
                          </div>
                          <div>
                            <p className="text-slate-600">Created</p>
                            <p className="font-mono">
                              {new Date(conn.created_date).toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-600">Connection ID</p>
                            <p className="font-mono text-xs">{conn.id}</p>
                          </div>
                          <div>
                            <p className="text-slate-600">Created By (System)</p>
                            <p className="font-mono text-xs">{conn.created_by}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* All Connections (Debug) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            All eBay Connections (Debug - by user_email)
            <Badge variant="outline">{allConnections.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {allConnections.length === 0 ? (
            <p className="text-slate-600 text-center py-4">
              No connections exist in the database
            </p>
          ) : (
            <div className="space-y-2">
              {allConnections.map((conn) => (
                <div 
                  key={conn.id} 
                  className={`p-3 rounded border ${
                    conn.user_email === user?.email 
                      ? 'border-blue-200 bg-blue-50' 
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div>
                      <span className="font-semibold">{conn.store_name}</span>
                      {conn.user_email === user?.email && (
                        <Badge className="ml-2 text-xs">Yours</Badge>
                      )}
                    </div>
                    <div className="font-mono text-xs">{conn.user_email}</div>
                    <div className="font-mono text-xs text-right">
                      {new Date(conn.created_date).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-blue-900">How to Use This Debug Page</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-blue-900">
          <div>
            <h4 className="font-semibold mb-2">Expected Behavior:</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm">
              <li>After you connect eBay, a connection should appear in "Your eBay Connections"</li>
              <li>The connection's "Created By" should match your email</li>
              <li>OAuth State should be cleared (show "None") after successful connection</li>
            </ol>
          </div>
          
          <div>
            <h4 className="font-semibold mb-2">If No Connection Shows:</h4>
            <ul className="list-disc list-inside space-y-1 text-sm">
              <li>Check "All Connections" to see if ANY connections exist</li>
              <li>Check browser console for errors during OAuth</li>
              <li>Try connecting again and watch the popup window carefully</li>
              <li>Click Refresh after connecting to force reload</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
