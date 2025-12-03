import React, { useState } from 'react';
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
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield, Key, ExternalLink, CheckCircle, Loader2 } from "lucide-react";

export default function ConnectionDialog({ isOpen, onClose, integration, onConfirm }) {
  const [step, setStep] = useState('intro'); // intro, auth, connecting, success
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  if (!integration) return null;

  const handleConnect = () => {
    setStep('auth');
  };

  const handleAuth = (e) => {
    e.preventDefault();
    setStep('connecting');
    
    // Simulate OAuth flow
    setTimeout(() => {
      setStep('success');
      setTimeout(() => {
        onConfirm();
        setStep('intro');
        setEmail('');
        setPassword('');
      }, 2000);
    }, 2000);
  };

  const handleClose = () => {
    setStep('intro');
    setEmail('');
    setPassword('');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <img src={integration.logo} alt={integration.name} className="w-12 h-12" />
            <div>
              <DialogTitle className="text-2xl">Connect to {integration.name}</DialogTitle>
              <DialogDescription>
                Link your {integration.name} account to sync listings
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {step === 'intro' && (
            <>
              <Alert className="bg-blue-50 border-blue-200">
                <Shield className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-800 text-sm">
                  Your credentials are encrypted and securely stored. We'll never share your data.
                </AlertDescription>
              </Alert>

              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="text-sm font-medium text-slate-900 mb-3">What you'll be able to do:</p>
                <ul className="text-sm text-slate-600 space-y-2">
                  {integration.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-sm text-amber-900">
                  <strong>Note:</strong> You'll be redirected to {integration.name}'s secure login page to authorize ChronoSync.
                </p>
              </div>

              <Button 
                onClick={handleConnect}
                className={`w-full bg-gradient-to-r ${integration.color} text-white hover:opacity-90 h-12 text-base font-semibold`}
              >
                <ExternalLink className="w-5 h-5 mr-2" />
                Continue to {integration.name}
              </Button>
            </>
          )}

          {step === 'auth' && (
            <>
              <div className="text-center py-4">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <img src={integration.logo} alt={integration.name} className="w-10 h-10" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-1">
                  Sign in to {integration.name}
                </h3>
                <p className="text-sm text-slate-600">
                  Enter your {integration.name} credentials
                </p>
              </div>

              <form onSubmit={handleAuth} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email or Username</Label>
                  <Input
                    id="email"
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={`Your ${integration.name} email`}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Your password"
                    required
                  />
                </div>

                <Alert className="bg-slate-50 border-slate-200">
                  <Key className="h-4 w-4 text-slate-600" />
                  <AlertDescription className="text-slate-700 text-xs">
                    ChronoSync will request read/write access to manage your listings. You can revoke access anytime.
                  </AlertDescription>
                </Alert>

                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={handleClose} className="flex-1">
                    Cancel
                  </Button>
                  <Button 
                    type="submit"
                    disabled={!email || !password}
                    className={`flex-1 bg-gradient-to-r ${integration.color} text-white hover:opacity-90`}
                  >
                    Authorize ChronoSync
                  </Button>
                </div>
              </form>
            </>
          )}

          {step === 'connecting' && (
            <div className="text-center py-12">
              <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                Connecting to {integration.name}...
              </h3>
              <p className="text-sm text-slate-600">
                Authenticating and setting up integration
              </p>
            </div>
          )}

          {step === 'success' && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-10 h-10 text-emerald-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                Successfully Connected!
              </h3>
              <p className="text-sm text-slate-600">
                Your {integration.name} account is now linked to ChronoSync
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}