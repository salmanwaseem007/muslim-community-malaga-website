import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useGetLegalEntityDetails } from '../hooks/useQueries';
import { Loader2, Mail, Phone, MapPin, Copy, ExternalLink } from 'lucide-react';
import { SiFacebook, SiX, SiInstagram, SiYoutube, SiTelegram, SiTiktok, SiLinkedin } from 'react-icons/si';
import { toast } from 'sonner';
import { useLanguage } from '../contexts/LanguageContext';

export default function ContactPage() {
  const queryClient = useQueryClient();
  const { data: legalEntityDetails, isLoading } = useGetLegalEntityDetails();
  const { t } = useLanguage();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    return () => {
      queryClient.removeQueries({ queryKey: ['legal-entity-details'], exact: false });
    };
  }, [queryClient]);

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} ${t('toast.copiedToClipboard')}`);
    } catch (error) {
      toast.error(`${t('toast.failedToCopy')} ${label}`);
    }
  };

  const getGoogleMapsUrl = (coordinates: string) => {
    return `https://www.google.com/maps/dir/?api=1&destination=${coordinates}`;
  };

  const isValidCoordinates = (coordinates: string): boolean => {
    if (!coordinates || coordinates.trim() === '') return false;
    const parts = coordinates.split(',');
    if (parts.length !== 2) return false;
    const lat = parseFloat(parts[0].trim());
    const lng = parseFloat(parts[1].trim());
    return !isNaN(lat) && !isNaN(lng);
  };

  const socialMediaLinks = [
    { platform: 'Facebook', icon: SiFacebook, url: legalEntityDetails?.facebook, color: 'hover:text-[#1877F2]' },
    { platform: 'X (Twitter)', icon: SiX, url: legalEntityDetails?.twitter, color: 'hover:text-[#000000]' },
    { platform: 'Instagram', icon: SiInstagram, url: legalEntityDetails?.instagram, color: 'hover:text-[#E4405F]' },
    { platform: 'YouTube', icon: SiYoutube, url: legalEntityDetails?.youtube, color: 'hover:text-[#FF0000]' },
    { platform: 'Telegram', icon: SiTelegram, url: legalEntityDetails?.telegram, color: 'hover:text-[#26A5E4]' },
    { platform: 'TikTok', icon: SiTiktok, url: legalEntityDetails?.tiktok, color: 'hover:text-[#000000]' },
    { platform: 'LinkedIn', icon: SiLinkedin, url: legalEntityDetails?.linkedin, color: 'hover:text-[#0A66C2]' },
  ].filter((link) => link.url && link.url.trim() !== '');

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!legalEntityDetails) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg text-muted-foreground">Contact information not available</p>
      </div>
    );
  }

  const hasValidCoordinates = isValidCoordinates(legalEntityDetails.coordinates);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-8 md:py-16">
      <div className="container space-y-8 md:space-y-12">
        {/* Page Title */}
        <div className="text-center">
          <h1 className="text-3xl font-bold sm:text-4xl md:text-5xl">{t('contact.title')}</h1>
          <p className="mt-3 text-base text-muted-foreground sm:text-lg md:mt-4 md:text-xl">
            {t('contact.subtitle')}
          </p>
        </div>

        {/* Legal Entity Details Section */}
        <div className="rounded-2xl bg-white p-6 shadow-lg md:p-8">
          <h2 className="mb-6 text-2xl font-bold md:text-3xl">{t('contact.legalEntityDetails')}</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t('contact.organizationName')}</p>
              <p className="mt-1 text-base font-semibold md:text-lg">{legalEntityDetails.name}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t('contact.contactPerson')}</p>
              <p className="mt-1 text-base font-semibold md:text-lg">{legalEntityDetails.contactPerson}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t('contact.taxId')}</p>
              <div className="mt-1 flex items-center gap-2">
                <p className="text-base font-semibold md:text-lg">{legalEntityDetails.taxId}</p>
                <button
                  onClick={() => copyToClipboard(legalEntityDetails.taxId, t('contact.taxId'))}
                  className="rounded p-1 transition-colors hover:bg-muted"
                  aria-label="Copy Tax ID to clipboard"
                >
                  <Copy className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t('contact.email')}</p>
              <a
                href={`mailto:${legalEntityDetails.email}`}
                className="mt-1 flex items-center gap-2 text-base font-semibold text-[oklch(0.50_0.15_160)] hover:underline md:text-lg"
              >
                <Mail className="h-4 w-4" />
                {legalEntityDetails.email}
              </a>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t('contact.phone')}</p>
              <a
                href={`tel:${legalEntityDetails.phoneNumber}`}
                className="mt-1 flex items-center gap-2 text-base font-semibold text-[oklch(0.50_0.15_160)] hover:underline md:text-lg"
              >
                <Phone className="h-4 w-4" />
                {legalEntityDetails.phoneNumber}
              </a>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t('contact.whatsapp')}</p>
              <a
                href={`https://wa.me/${legalEntityDetails.whatsappNumber.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 flex items-center gap-2 text-base font-semibold text-[oklch(0.50_0.15_160)] hover:underline md:text-lg"
              >
                <Phone className="h-4 w-4" />
                {legalEntityDetails.whatsappNumber}
              </a>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm font-medium text-muted-foreground">{t('contact.location')}</p>
              {hasValidCoordinates ? (
                <a
                  href={getGoogleMapsUrl(legalEntityDetails.coordinates)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 flex items-center gap-2 text-base font-semibold text-[oklch(0.50_0.15_160)] hover:underline md:text-lg"
                >
                  <MapPin className="h-4 w-4 shrink-0" />
                  {legalEntityDetails.location}
                  <ExternalLink className="h-4 w-4" />
                </a>
              ) : (
                <div className="mt-1 flex items-center gap-2 text-base font-semibold md:text-lg">
                  <MapPin className="h-4 w-4 shrink-0" />
                  {legalEntityDetails.location}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bank Details Section */}
        <div className="rounded-2xl bg-white p-6 shadow-lg md:p-8">
          <h2 className="mb-6 text-2xl font-bold md:text-3xl">{t('contact.bankDetails')}</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t('contact.accountHolder')}</p>
              <div className="mt-1 flex items-center gap-2">
                <p className="text-base font-semibold md:text-lg">{legalEntityDetails.bankDetails.accountHolder}</p>
                <button
                  onClick={() => copyToClipboard(legalEntityDetails.bankDetails.accountHolder, t('contact.accountHolder'))}
                  className="rounded p-1 transition-colors hover:bg-muted"
                  aria-label="Copy Account Holder to clipboard"
                >
                  <Copy className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t('contact.iban')}</p>
              <div className="mt-1 flex items-center gap-2">
                <p className="text-base font-mono font-semibold md:text-lg">{legalEntityDetails.bankDetails.iban}</p>
                <button
                  onClick={() => copyToClipboard(legalEntityDetails.bankDetails.iban, t('contact.iban'))}
                  className="rounded p-1 transition-colors hover:bg-muted"
                  aria-label="Copy IBAN to clipboard"
                >
                  <Copy className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
            </div>
            {legalEntityDetails.bankDetails.bicSwift && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('contact.bicSwift')}</p>
                <p className="mt-1 text-base font-mono font-semibold md:text-lg">
                  {legalEntityDetails.bankDetails.bicSwift}
                </p>
              </div>
            )}
            {legalEntityDetails.bankDetails.bankName && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('contact.bankName')}</p>
                <p className="mt-1 text-base font-semibold md:text-lg">{legalEntityDetails.bankDetails.bankName}</p>
              </div>
            )}
            <div className="md:col-span-2">
              <p className="text-sm font-medium text-muted-foreground">{t('contact.concept')}</p>
              <div className="mt-1 flex items-center gap-2">
                <p className="text-base font-semibold md:text-lg">{legalEntityDetails.bankDetails.concept}</p>
                <button
                  onClick={() => copyToClipboard(legalEntityDetails.bankDetails.concept, t('contact.concept'))}
                  className="rounded p-1 transition-colors hover:bg-muted"
                  aria-label="Copy Concept to clipboard"
                >
                  <Copy className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Social Media Section */}
        {socialMediaLinks.length > 0 && (
          <div className="rounded-2xl bg-white p-6 shadow-lg md:p-8">
            <h2 className="mb-6 text-2xl font-bold md:text-3xl">{t('contact.socialMedia')}</h2>
            <div className="flex flex-wrap gap-4">
              {socialMediaLinks.map((link) => (
                <a
                  key={link.platform}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-2 rounded-lg border-2 border-muted px-4 py-3 text-base font-semibold transition-all hover:border-primary ${link.color} md:text-lg`}
                  aria-label={`Visit our ${link.platform} page`}
                >
                  <link.icon className="h-5 w-5 md:h-6 md:w-6" />
                  {link.platform}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
