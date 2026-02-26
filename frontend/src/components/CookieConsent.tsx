import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader } from './ui/card';
import { Link } from '@tanstack/react-router';
import { Cookie, X, ChevronDown, ChevronUp } from 'lucide-react';
import { Switch } from './ui/switch';
import { useLanguage } from '../contexts/LanguageContext';

const CONSENT_STORAGE_KEY = 'cookie-consent-status';

export default function CookieConsent() {
  const [showConsent, setShowConsent] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [functional] = useState(true);
  const [analytical, setAnalytical] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const { t } = useLanguage();

  // Initialize consent state from localStorage on mount
  useEffect(() => {
    const localConsent = localStorage.getItem(CONSENT_STORAGE_KEY);
    
    if (localConsent) {
      // User has already made a choice ('accepted', 'rejected', 'custom', or 'dismissed')
      setShowConsent(false);
    } else {
      // No consent value exists, show the modal
      setShowConsent(true);
    }
  }, []);

  const savePreferences = (consentStatus: string) => {
    // Save to localStorage
    localStorage.setItem(CONSENT_STORAGE_KEY, consentStatus);
    
    // Close modal immediately
    setShowConsent(false);
  };

  const handleAcceptAll = () => {
    setAnalytical(true);
    setMarketing(true);
    savePreferences('accepted');
  };

  const handleRejectAll = () => {
    setAnalytical(false);
    setMarketing(false);
    savePreferences('rejected');
  };

  const handleSaveCustom = () => {
    savePreferences('custom');
  };

  const handleClose = () => {
    // Allow closing without saving preferences, mark as dismissed
    savePreferences('dismissed');
  };

  // Don't render if consent has already been given
  if (!showConsent) return null;

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-1.5rem)] max-w-[340px] sm:max-w-md animate-in slide-in-from-bottom-5 duration-300">
      <Card className="shadow-2xl border-2 gap-2 py-2">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-3 pt-3 sm:px-6 sm:pt-6">
          <div className="flex items-center gap-2">
            <Cookie className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            <h3 className="text-base sm:text-lg font-semibold">{t('cookies.title')}</h3>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 rounded-full"
            onClick={handleClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <div className="border-t border-border/50" />
        <CardContent className="space-y-3 sm:space-y-4 px-3 py-3 sm:px-6 sm:py-6">
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            {t('cookies.message')}{' '}
            <Link to="/privacy-policy" className="text-primary underline hover:text-primary/80 font-medium">
              {t('cookies.privacyPolicy')}
            </Link>
          </p>

          <div className="space-y-2 sm:space-y-3">
            <Button 
              onClick={handleAcceptAll} 
              className="w-full bg-green-600 hover:bg-green-700 text-white font-medium text-xs sm:text-sm py-2 sm:py-2.5"
            >
              {t('cookies.acceptAll')}
            </Button>

            <div className="flex gap-2">
              <Button 
                onClick={handleRejectAll} 
                variant="outline" 
                className="flex-1 font-medium text-xs sm:text-sm py-2 sm:py-2.5"
              >
                {t('cookies.rejectAll')}
              </Button>
              <Button
                onClick={() => setShowPreferences(!showPreferences)}
                variant="outline"
                className="flex-1 font-medium text-xs sm:text-sm py-2 sm:py-2.5"
              >
                {t('cookies.manage')}
                {showPreferences ? (
                  <ChevronUp className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
                ) : (
                  <ChevronDown className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
                )}
              </Button>
            </div>
          </div>

          {showPreferences && (
            <div className="space-y-3 sm:space-y-4 pt-3 sm:pt-4 border-t animate-in slide-in-from-top-2 duration-200">
              <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="space-y-0.5 flex-1 min-w-0">
                    <label className="text-xs sm:text-sm font-medium block">{t('cookies.functional')}</label>
                    <p className="text-[10px] sm:text-xs text-muted-foreground">
                      {t('cookies.functionalDesc')}
                    </p>
                  </div>
                  <Switch
                    checked={functional}
                    disabled
                    className="data-[state=checked]:bg-green-600 shrink-0"
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="space-y-0.5 flex-1 min-w-0">
                    <label className="text-xs sm:text-sm font-medium block">{t('cookies.analytical')}</label>
                    <p className="text-[10px] sm:text-xs text-muted-foreground">
                      {t('cookies.analyticalDesc')}
                    </p>
                  </div>
                  <Switch
                    checked={analytical}
                    onCheckedChange={setAnalytical}
                    className="data-[state=checked]:bg-green-600 shrink-0"
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="space-y-0.5 flex-1 min-w-0">
                    <label className="text-xs sm:text-sm font-medium block">{t('cookies.marketing')}</label>
                    <p className="text-[10px] sm:text-xs text-muted-foreground">
                      {t('cookies.marketingDesc')}
                    </p>
                  </div>
                  <Switch
                    checked={marketing}
                    onCheckedChange={setMarketing}
                    className="data-[state=checked]:bg-green-600 shrink-0"
                  />
                </div>
              </div>

              <Button 
                onClick={handleSaveCustom} 
                className="w-full bg-green-600 hover:bg-green-700 text-white font-medium text-xs sm:text-sm py-2 sm:py-2.5"
              >
                {t('cookies.savePreferences')}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
