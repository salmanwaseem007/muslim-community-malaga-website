import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useGetStripePaymentLinks, useUpdateStripePaymentLinks } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminPaymentLinksPage() {
  const queryClient = useQueryClient();
  const { data: paymentLinks, isLoading } = useGetStripePaymentLinks();
  const updatePaymentLinks = useUpdateStripePaymentLinks();

  const [tenEurLink, setTenEurLink] = useState('');
  const [twentyEurLink, setTwentyEurLink] = useState('');
  const [fiftyEurLink, setFiftyEurLink] = useState('');
  const [customLink, setCustomLink] = useState('');
  const [isFormInitialized, setIsFormInitialized] = useState(false);

  useEffect(() => {
    return () => {
      queryClient.removeQueries({ queryKey: ['payment-links'], exact: false });
    };
  }, [queryClient]);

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
    if (!url || url.trim() === '') return true;
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleSave = async () => {
    if (!isValidUrl(tenEurLink) || !isValidUrl(twentyEurLink) || !isValidUrl(fiftyEurLink) || !isValidUrl(customLink)) {
      toast.error('Please enter valid URLs');
      return;
    }

    try {
      await updatePaymentLinks.mutateAsync({
        tenEurLink: tenEurLink.trim(),
        twentyEurLink: twentyEurLink.trim(),
        fiftyEurLink: fiftyEurLink.trim(),
        customLink: customLink.trim(),
      });
      toast.success('Payment links saved successfully');
    } catch (error) {
      toast.error('Failed to save payment links');
      console.error('Payment links save error:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <Link to="/admin">
        <Button variant="ghost" size="sm" className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>Stripe Payment Links</CardTitle>
          <CardDescription>
            Configure redirect URLs for donation buttons
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="tenEurLink">10 EUR Donation Link</Label>
            <Input
              id="tenEurLink"
              type="url"
              value={tenEurLink}
              onChange={(e) => setTenEurLink(e.target.value)}
              placeholder="https://buy.stripe.com/..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="twentyEurLink">20 EUR Donation Link</Label>
            <Input
              id="twentyEurLink"
              type="url"
              value={twentyEurLink}
              onChange={(e) => setTwentyEurLink(e.target.value)}
              placeholder="https://buy.stripe.com/..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="fiftyEurLink">50 EUR Donation Link</Label>
            <Input
              id="fiftyEurLink"
              type="url"
              value={fiftyEurLink}
              onChange={(e) => setFiftyEurLink(e.target.value)}
              placeholder="https://buy.stripe.com/..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="customLink">Custom Amount Link</Label>
            <Input
              id="customLink"
              type="url"
              value={customLink}
              onChange={(e) => setCustomLink(e.target.value)}
              placeholder="https://buy.stripe.com/..."
            />
          </div>

          <Button
            onClick={handleSave}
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
        </CardContent>
      </Card>
    </>
  );
}
