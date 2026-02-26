import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Loader2, Link as LinkIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useGetStripePaymentLinks, useUpdateStripePaymentLinks } from '../hooks/useQueries';

export default function StripePaymentLinksPage() {
  const { data: paymentLinks, isLoading: paymentLinksLoading } = useGetStripePaymentLinks();
  const updatePaymentLinks = useUpdateStripePaymentLinks();

  const [tenEurLink, setTenEurLink] = useState('');
  const [twentyEurLink, setTwentyEurLink] = useState('');
  const [fiftyEurLink, setFiftyEurLink] = useState('');
  const [customLink, setCustomLink] = useState('');
  const [isFormInitialized, setIsFormInitialized] = useState(false);

  // Load existing payment links into form
  useEffect(() => {
    if (paymentLinks && !isFormInitialized) {
      setTenEurLink(paymentLinks.tenEurLink);
      setTwentyEurLink(paymentLinks.twentyEurLink);
      setFiftyEurLink(paymentLinks.fiftyEurLink);
      setCustomLink(paymentLinks.customLink);
      setIsFormInitialized(true);
    }
  }, [paymentLinks, isFormInitialized]);

  const isValidUrl = (url: string): boolean => {
    if (!url.trim()) return true; // Empty is valid (optional)
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleSavePaymentLinks = async () => {
    // Validate URLs
    if (!isValidUrl(tenEurLink)) {
      toast.error('Please enter a valid URL for 10 EUR Payment Link');
      return;
    }
    if (!isValidUrl(twentyEurLink)) {
      toast.error('Please enter a valid URL for 20 EUR Payment Link');
      return;
    }
    if (!isValidUrl(fiftyEurLink)) {
      toast.error('Please enter a valid URL for 50 EUR Payment Link');
      return;
    }
    if (!isValidUrl(customLink)) {
      toast.error('Please enter a valid URL for Custom Payment Link');
      return;
    }

    try {
      await updatePaymentLinks.mutateAsync({
        tenEurLink: tenEurLink.trim(),
        twentyEurLink: twentyEurLink.trim(),
        fiftyEurLink: fiftyEurLink.trim(),
        customLink: customLink.trim(),
      });
      toast.success('Stripe payment links saved successfully');
    } catch (error) {
      toast.error('Failed to save Stripe payment links');
      console.error('Payment links save error:', error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <LinkIcon className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle>Stripe Payment Links</CardTitle>
            <CardDescription>
              Configure Stripe payment redirect URLs for donation buttons
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {paymentLinksLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <Label htmlFor="tenEurLink">10 EUR Payment Link</Label>
              <Input
                id="tenEurLink"
                type="url"
                placeholder="https://buy.stripe.com/..."
                value={tenEurLink}
                onChange={(e) => setTenEurLink(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Stripe payment link for the €10 donation button
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="twentyEurLink">20 EUR Payment Link</Label>
              <Input
                id="twentyEurLink"
                type="url"
                placeholder="https://buy.stripe.com/..."
                value={twentyEurLink}
                onChange={(e) => setTwentyEurLink(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Stripe payment link for the €20 donation button
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="fiftyEurLink">50 EUR Payment Link</Label>
              <Input
                id="fiftyEurLink"
                type="url"
                placeholder="https://buy.stripe.com/..."
                value={fiftyEurLink}
                onChange={(e) => setFiftyEurLink(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Stripe payment link for the €50 donation button
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="customLink">Custom Payment Link</Label>
              <Input
                id="customLink"
                type="url"
                placeholder="https://buy.stripe.com/..."
                value={customLink}
                onChange={(e) => setCustomLink(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Stripe payment link for "Donate Now" and "Your Choice" buttons
              </p>
            </div>

            <Button
              onClick={handleSavePaymentLinks}
              disabled={updatePaymentLinks.isPending}
              className="w-full"
            >
              {updatePaymentLinks.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Payment Links'
              )}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
