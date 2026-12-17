
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Shield, Cookie, Settings, X, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { needsAnswer, readChoice, saveChoices } from "@/lib/consent";

type CookieSettings = {
  necessary: boolean;
  preferences: boolean;
  analytics: boolean;
  marketing: boolean;
}

export function CookieConsentBanner() {
  const [open, setOpen] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [cookieSettings, setCookieSettings] = useState<CookieSettings>({
    necessary: true, // Always required
    preferences: false,
    analytics: false,
    marketing: false,
  });

  const gpc = typeof navigator !== "undefined" && (navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

  useEffect(() => {
    // Ask only where consent is required and an answer is missing or has expired
    let active = true;
    void needsAnswer(["analytics", "advertising"]).then((ask) => { if (active && ask) setShowBanner(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    // Open settings showing the choices already saved
    if (!showSettingsDialog) return;
    setCookieSettings((current) => ({
      ...current,
      analytics: readChoice("analytics") === "granted",
      marketing: readChoice("advertising") === "granted",
    }));
  }, [showSettingsDialog]);

  const handleRejectAll = () => {
    saveCookieSettings({ necessary: true, preferences: false, analytics: false, marketing: false });
  };

  const handleAcceptAll = () => {
    const settings = {
      necessary: true,
      preferences: true,
      analytics: true,
      marketing: true,
    };
    saveCookieSettings(settings);
  };

  const handleAcceptSelected = () => {
    saveCookieSettings(cookieSettings);
  };

  const saveCookieSettings = (settings: CookieSettings) => {
    // Save settings to localStorage
    localStorage.setItem('cookie-consent', JSON.stringify(settings));
    localStorage.setItem('cookie-consent-date', new Date().toISOString());
    setShowBanner(false);
    setShowSettingsDialog(false);
    
    // Apply the choice to analytics and advertising at once, in every open tab
    saveChoices({
      analytics: settings.analytics ? "granted" : "denied",
      advertising: settings.marketing ? "granted" : "denied",
    });
  };

  const handleOpenSettings = () => {
    setShowBanner(false);
    setShowSettingsDialog(true);
  };

  return (
    <>
      {/* Main Cookie Banner */}
      {showBanner && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-card/95 backdrop-blur-sm border-t border-border z-50 animate-fade-in">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-start md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Cookie className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-medium text-foreground mb-1">We Value Your Privacy</h3>
                  <p className="text-sm text-muted-foreground">
                    We count visits without identifying you. If you accept, we also measure clicks. This helps us improve the site.
                    The Journal uses no advertising or social-media tracking tags. Choose "Accept All" or "Reject All", or open "Cookie Settings" to choose by purpose. See our <a href="/policy" className="underline">privacy and cookie policy</a>.
                  </p>
                </div>
              </div>
              <div className="flex gap-3 flex-col sm:flex-row">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleOpenSettings}
                  className="whitespace-nowrap"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Cookie Settings
                </Button>
                <Button 
                  size="sm" 
                  onClick={handleRejectAll}
                  className="whitespace-nowrap"
                >
                  <X className="h-4 w-4 mr-2" />
                  Reject All
                </Button>
                <Button 
                  size="sm" 
                  onClick={handleAcceptAll}
                  className="whitespace-nowrap"
                >
                  <Check className="h-4 w-4 mr-2" />
                  Accept All
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cookie Settings Dialog */}
      <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Cookie className="h-5 w-5" />
              Privacy and Cookie Settings
            </DialogTitle>
            <DialogDescription>
              Choose whether we may measure clicks in addition to basic visit counts.
            </DialogDescription>
          </DialogHeader>
          
          <Tabs defaultValue="necessary" className="mt-4">
            <TabsList>
              <TabsTrigger value="necessary">Necessary</TabsTrigger>
              <TabsTrigger value="preferences">Preferences</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="marketing">Marketing</TabsTrigger>
            </TabsList>
            
            <TabsContent value="necessary" className="border rounded-md p-4 mt-2">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="font-medium">Necessary Storage</h4>
                  <p className="text-muted-foreground text-sm">Required for the website and its features to work</p>
                </div>
                <Switch disabled checked id="necessary" />
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                One strictly necessary hosting cookie keeps each page on the same version of the site.
                The Journal also uses browser storage for sign-in sessions, settings, consent choices and drafts.
                These support the features you use and cannot be switched off here.
              </p>
            </TabsContent>
            
            <TabsContent value="preferences" className="border rounded-md p-4 mt-2">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="font-medium">App Preferences</h4>
                  <p className="text-muted-foreground text-sm">Settings saved in this browser</p>
                </div>
                <Switch 
                  id="preferences" 
                  checked={cookieSettings.preferences}
                  onCheckedChange={(checked) => 
                    setCookieSettings({...cookieSettings, preferences: checked})}
                />
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                The Journal stores some settings, consent answers and unfinished public drafts in your browser.
                This switch records your preference only; it does not enable an extra service or tracker.
              </p>
            </TabsContent>
            
            <TabsContent value="analytics" className="border rounded-md p-4 mt-2">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="font-medium">Visit Statistics</h4>
                  <p className="text-muted-foreground text-sm">Analytics, provided by Lovable</p>
                </div>
                <Switch 
                  id="analytics" 
                  disabled={gpc}
                  checked={!gpc && cookieSettings.analytics}
                  onCheckedChange={(checked) => 
                    setCookieSettings({...cookieSettings, analytics: checked})}
                />
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                We count visits without identifying you. If you accept, we also measure clicks.
                Basic visit statistics are counted for every visitor, whatever you choose here.
                Your choice is saved for 6 months after you reject and 12 months after you accept.
              </p>
            </TabsContent>
            
            <TabsContent value="marketing" className="border rounded-md p-4 mt-2">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="font-medium">Advertising</h4>
                  <p className="text-muted-foreground text-sm">Not currently used by the journal</p>
                </div>
                <Switch 
                  id="marketing" 
                  disabled={gpc}
                  checked={!gpc && cookieSettings.marketing}
                  onCheckedChange={(checked) => 
                    setCookieSettings({...cookieSettings, marketing: checked})}
                />
              </div>
              {gpc && <p className="text-sm text-primary mt-2">Your browser's privacy signal is on, so click measurement is off and advertising choices cannot be enabled.</p>}
              <p className="text-sm text-muted-foreground mt-2">
                The Journal does not load advertising or social-media tracking tags, and no visit,
                account or journal information is sent to advertising platforms. Your choice here is saved,
                but there is currently nothing for it to switch on.
              </p>
            </TabsContent>
          </Tabs>

          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button 
              variant="outline" 
              onClick={() => setShowSettingsDialog(false)}
            >
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button 
              variant="outline"
              onClick={handleRejectAll}
            >
              Reject All
            </Button>
            <Button 
              onClick={handleAcceptSelected}
            >
              <Shield className="h-4 w-4 mr-2" />
              Save Preferences
            </Button>
            <Button 
              onClick={handleAcceptAll}
              variant="secondary"
            >
              <Check className="h-4 w-4 mr-2" />
              Accept All
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Privacy Settings Button (always visible in the corner) */}
      {!showBanner && !showSettingsDialog && (
        <div className="fixed bottom-4 left-4 z-40">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowSettingsDialog(true)}
            className="rounded-full h-10 w-10 p-0 bg-card/80 backdrop-blur-sm"
            title="Privacy Settings"
          >
            <Cookie className="h-5 w-5" />
          </Button>
        </div>
      )}
    </>
  );
}
