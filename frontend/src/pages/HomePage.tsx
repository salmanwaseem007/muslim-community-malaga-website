import { useEffect, useState, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useGetHomePageData } from '../hooks/useQueries';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Loader2, MapPin, Mail, Phone, Copy, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import ImageLightbox from '../components/ImageLightbox';
import { useLanguage } from '../contexts/LanguageContext';
import { getLocalizedContent } from '../utils/localization';

export default function HomePage() {
  const queryClient = useQueryClient();
  const { data: homePageData, isLoading } = useGetHomePageData();
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [currentCarouselIndex, setCurrentCarouselIndex] = useState(0);
  const [loadingButton, setLoadingButton] = useState<string | null>(null);
  const { language, t } = useLanguage();

  // Transform carousel images for lightbox
  const lightboxImages = useMemo(() => {
    if (!homePageData?.carouselImages) return [];
    return homePageData.carouselImages.map((img) => ({
      id: img.id,
      url: img.blob.getDirectURL(),
      filename: img.filename,
    }));
  }, [homePageData?.carouselImages]);

  useEffect(() => {
    return () => {
      queryClient.removeQueries({ queryKey: ['home-page-data'], exact: false });
    };
  }, [queryClient]);

  // Carousel auto-advance
  useEffect(() => {
    if (!homePageData?.carouselImages || homePageData.carouselImages.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentCarouselIndex((prev) => 
        prev === homePageData.carouselImages.length - 1 ? 0 : prev + 1
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [homePageData?.carouselImages]);

  // URL validation helper
  const isValidUrl = (url: string | undefined): boolean => {
    if (!url) return false;
    const trimmed = url.trim();
    return trimmed !== '';
  };

  const handleDonation = async (link: string | undefined, buttonId: string) => {
    // Defensive URL validation
    if (!link || link.trim() === '') {
      return;
    }

    setLoadingButton(buttonId);
    // Simulate brief loading state
    await new Promise(resolve => setTimeout(resolve, 300));
    window.open(link, '_blank', 'noopener,noreferrer');
    setLoadingButton(null);
  };

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const handleCarouselNext = () => {
    if (homePageData?.carouselImages) {
      setCurrentCarouselIndex((prev) => 
        prev === homePageData.carouselImages.length - 1 ? 0 : prev + 1
      );
    }
  };

  const handleCarouselPrev = () => {
    if (homePageData?.carouselImages) {
      setCurrentCarouselIndex((prev) => 
        prev === 0 ? homePageData.carouselImages.length - 1 : prev - 1
      );
    }
  };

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

  const getOpenStreetMapEmbedUrl = (coordinates: string) => {
    const parts = coordinates.split(',');
    const lat = parseFloat(parts[0].trim());
    const lng = parseFloat(parts[1].trim());
    return `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.01},${lat - 0.01},${lng + 0.01},${lat + 0.01}&layer=mapnik&marker=${lat},${lng}`;
  };

  const isValidCoordinates = (coordinates: string): boolean => {
    if (!coordinates || coordinates.trim() === '') return false;
    const parts = coordinates.split(',');
    if (parts.length !== 2) return false;
    const lat = parseFloat(parts[0].trim());
    const lng = parseFloat(parts[1].trim());
    return !isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen">
        {/* Hero Section Loading */}
        <section className="py-8">
          <div className="container">
            <div className="grid gap-8 md:grid-cols-2 md:gap-12">
              <div className="flex flex-col justify-center space-y-6">
                <div className="h-12 w-3/4 animate-pulse rounded-lg bg-muted" />
                <div className="h-24 w-full animate-pulse rounded-lg bg-muted" />
                <div className="h-12 w-48 animate-pulse rounded-full bg-muted" />
              </div>
              <div className="flex h-96 items-center justify-center rounded-2xl bg-muted">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
              </div>
            </div>
          </div>
        </section>

        {/* Donation Options Loading */}
        <section className="bg-background py-8">
          <div className="container">
            <div className="mx-auto max-w-4xl space-y-8">
              <div className="h-10 w-64 animate-pulse rounded-lg bg-muted mx-auto" />
              <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-24 animate-pulse rounded-2xl bg-muted" />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* About Our Mission Loading */}
        <section className="bg-muted/30 py-8">
          <div className="container">
            <div className="mx-auto max-w-4xl space-y-8">
              <div className="h-10 w-64 animate-pulse rounded-lg bg-muted mx-auto" />
              <div className="grid gap-6 md:grid-cols-2">
                {[1, 2].map((i) => (
                  <div key={i} className="h-48 animate-pulse rounded-2xl bg-muted" />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Why Support Us Loading */}
        <section className="bg-background py-8">
          <div className="container">
            <div className="mx-auto max-w-6xl space-y-8">
              <div className="h-10 w-64 animate-pulse rounded-lg bg-muted mx-auto" />
              <div className="grid gap-6 md:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-64 animate-pulse rounded-2xl bg-muted" />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Get in Touch Loading */}
        <section className="bg-muted/30 py-8">
          <div className="container">
            <div className="mx-auto max-w-6xl">
              <div className="grid gap-8 md:grid-cols-2">
                <div className="h-96 animate-pulse rounded-2xl bg-muted" />
                <div className="h-96 animate-pulse rounded-2xl bg-muted" />
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const { carouselImages, aboutOurMission, legalEntityDetails, paymentLinks, supportCategories } = homePageData || {};
  const hasValidCoordinates = legalEntityDetails ? isValidCoordinates(legalEntityDetails.coordinates) : false;

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="py-8 md:py-12">
        <div className="container">
          <div className="grid gap-8 md:grid-cols-2 md:gap-12">
            {/* Hero Text */}
            <div className="flex flex-col justify-center space-y-6">
              <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-5xl lg:text-6xl">
                {t('home.heroHeadline')}
              </h1>
              <p className="text-lg text-muted-foreground md:text-xl">
                {t('home.heroSubtext')}
              </p>
              <div>
                <Button
                  size="lg"
                  className="rounded-full px-8 py-6 text-lg font-semibold shadow-lg transition-all hover:scale-105"
                  onClick={() => handleDonation(paymentLinks?.customLink, 'hero-donate')}
                  disabled={!isValidUrl(paymentLinks?.customLink) || loadingButton === 'hero-donate'}
                  style={{
                    opacity: isValidUrl(paymentLinks?.customLink) ? 1 : 0.5,
                    cursor: isValidUrl(paymentLinks?.customLink) ? 'pointer' : 'not-allowed',
                  }}
                >
                  {loadingButton === 'hero-donate' ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      {t('home.donateNow')}
                    </>
                  ) : (
                    t('home.donateNow')
                  )}
                </Button>
              </div>
            </div>

            {/* Hero Image Carousel */}
            <div className="relative overflow-hidden rounded-2xl shadow-2xl">
              {carouselImages && carouselImages.length > 0 ? (
                <>
                  <div
                    className="h-96 w-full cursor-pointer bg-cover bg-center transition-all duration-500"
                    style={{
                      backgroundImage: `url(${carouselImages[currentCarouselIndex].blob.getDirectURL()})`,
                    }}
                    onClick={() => openLightbox(currentCarouselIndex)}
                  />
                  {carouselImages.length > 1 && (
                    <>
                      <button
                        onClick={handleCarouselPrev}
                        className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white transition-all hover:bg-black/70"
                        aria-label="Previous image"
                      >
                        <ChevronLeft className="h-6 w-6" />
                      </button>
                      <button
                        onClick={handleCarouselNext}
                        className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white transition-all hover:bg-black/70"
                        aria-label="Next image"
                      >
                        <ChevronRight className="h-6 w-6" />
                      </button>
                      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
                        {carouselImages.map((_, index) => (
                          <button
                            key={index}
                            onClick={() => setCurrentCarouselIndex(index)}
                            className={`h-2 w-2 rounded-full transition-all ${
                              index === currentCarouselIndex ? 'w-8 bg-white' : 'bg-white/50'
                            }`}
                            aria-label={`Go to image ${index + 1}`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="flex h-96 items-center justify-center bg-muted">
                  <p className="text-muted-foreground">No images available</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Donation Options Section */}
      <section className="bg-background py-8 md:py-12">
        <div className="container">
          <div className="mx-auto max-w-4xl space-y-8">
            <h2 className="text-center text-3xl font-bold md:text-4xl">{t('home.donationOptions')}</h2>
            <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
              <Button
                variant="outline"
                size="lg"
                className="h-24 flex-col gap-2 text-lg font-semibold transition-all hover:scale-105 hover:border-primary hover:bg-primary/5"
                onClick={() => handleDonation(paymentLinks?.tenEurLink, 'donate-10')}
                disabled={!isValidUrl(paymentLinks?.tenEurLink) || loadingButton === 'donate-10'}
                style={{
                  opacity: isValidUrl(paymentLinks?.tenEurLink) ? 1 : 0.5,
                  cursor: isValidUrl(paymentLinks?.tenEurLink) ? 'pointer' : 'not-allowed',
                }}
              >
                {loadingButton === 'donate-10' ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                  <>
                    <span className="text-2xl">€10</span>
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="h-24 flex-col gap-2 text-lg font-semibold transition-all hover:scale-105 hover:border-primary hover:bg-primary/5"
                onClick={() => handleDonation(paymentLinks?.twentyEurLink, 'donate-20')}
                disabled={!isValidUrl(paymentLinks?.twentyEurLink) || loadingButton === 'donate-20'}
                style={{
                  opacity: isValidUrl(paymentLinks?.twentyEurLink) ? 1 : 0.5,
                  cursor: isValidUrl(paymentLinks?.twentyEurLink) ? 'pointer' : 'not-allowed',
                }}
              >
                {loadingButton === 'donate-20' ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                  <>
                    <span className="text-2xl">€20</span>
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="h-24 flex-col gap-2 text-lg font-semibold transition-all hover:scale-105 hover:border-primary hover:bg-primary/5"
                onClick={() => handleDonation(paymentLinks?.fiftyEurLink, 'donate-50')}
                disabled={!isValidUrl(paymentLinks?.fiftyEurLink) || loadingButton === 'donate-50'}
                style={{
                  opacity: isValidUrl(paymentLinks?.fiftyEurLink) ? 1 : 0.5,
                  cursor: isValidUrl(paymentLinks?.fiftyEurLink) ? 'pointer' : 'not-allowed',
                }}
              >
                {loadingButton === 'donate-50' ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                  <>
                    <span className="text-2xl">€50</span>
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="h-24 flex-col gap-2 text-lg font-semibold transition-all hover:scale-105 hover:border-primary hover:bg-primary/5"
                onClick={() => handleDonation(paymentLinks?.customLink, 'donate-custom')}
                disabled={!isValidUrl(paymentLinks?.customLink) || loadingButton === 'donate-custom'}
                style={{
                  opacity: isValidUrl(paymentLinks?.customLink) ? 1 : 0.5,
                  cursor: isValidUrl(paymentLinks?.customLink) ? 'pointer' : 'not-allowed',
                }}
              >
                {loadingButton === 'donate-custom' ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                  <>
                    <span className="text-2xl">💝</span>
                    <span>{t('home.yourChoice')}</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* About Our Mission Section */}
      <section className="bg-muted/30 py-8 md:py-12">
        <div className="container">
          <div className="mx-auto max-w-4xl space-y-8">
            <h2 className="text-center text-3xl font-bold md:text-4xl">{t('home.aboutOurMission')}</h2>
            <div className="grid gap-6 md:grid-cols-2">
              <Card className="transition-shadow hover:shadow-lg">
                <CardHeader>
                  <CardTitle className="text-2xl">{t('home.ourMission')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    {aboutOurMission ? getLocalizedContent(aboutOurMission, 'ourMission', language) : ''}
                  </p>
                </CardContent>
              </Card>
              <Card className="transition-shadow hover:shadow-lg">
                <CardHeader>
                  <CardTitle className="text-2xl">{t('home.mosqueProject')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    {aboutOurMission ? getLocalizedContent(aboutOurMission, 'mosqueProject', language) : ''}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Why Support Us Section */}
      <section className="bg-background py-8 md:py-12">
        <div className="container">
          <div className="mx-auto max-w-6xl space-y-8">
            <h2 className="text-center text-3xl font-bold md:text-4xl">{t('home.whySupportUs')}</h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {supportCategories?.map((category) => (
                <Card key={Number(category.id)} className="transition-shadow hover:shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3 text-xl">
                      <span className="text-3xl">{category.emoji}</span>
                      {getLocalizedContent(category, 'title', language)}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">
                      {getLocalizedContent(category, 'description', language)}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Get in Touch Section */}
      <section className="bg-muted/30 py-8 md:py-12">
        <div className="container">
          <div className="mx-auto max-w-6xl space-y-8">
            <h2 className="text-center text-3xl font-bold md:text-4xl">{t('home.getInTouch')}</h2>
            <div className="grid gap-8 md:grid-cols-2">
              {/* Contact Information */}
              <Card className="flex flex-col">
                <CardHeader>
                  <CardTitle className="text-2xl">{t('home.contactDetails')}</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 space-y-6">
                  {/* Email */}
                  <div className="flex items-start gap-4">
                    <Mail className="mt-1 h-5 w-5 shrink-0 text-primary" />
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">{t('home.email')}</p>
                      <div className="flex items-center gap-2">
                        <a
                          href={`mailto:${legalEntityDetails?.email || ''}`}
                          className="text-foreground hover:text-primary transition-colors"
                        >
                          {legalEntityDetails?.email || ''}
                        </a>
                        <button
                          onClick={() => copyToClipboard(legalEntityDetails?.email || '', t('home.email'))}
                          className="text-muted-foreground hover:text-primary transition-colors"
                          aria-label="Copy email"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="flex items-start gap-4">
                    <Phone className="mt-1 h-5 w-5 shrink-0 text-primary" />
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">{t('home.phone')}</p>
                      <div className="flex items-center gap-2">
                        <a
                          href={`tel:${legalEntityDetails?.phoneNumber || ''}`}
                          className="text-foreground hover:text-primary transition-colors"
                        >
                          {legalEntityDetails?.phoneNumber || ''}
                        </a>
                        <button
                          onClick={() => copyToClipboard(legalEntityDetails?.phoneNumber || '', t('home.phone'))}
                          className="text-muted-foreground hover:text-primary transition-colors"
                          aria-label="Copy phone"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Location */}
                  <div className="flex items-start gap-4">
                    <MapPin className="mt-1 h-5 w-5 shrink-0 text-primary" />
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">{t('home.location')}</p>
                      <p className="text-foreground">{legalEntityDetails?.location || ''}</p>
                    </div>
                  </div>

                  {/* Bank Details */}
                  <div className="space-y-3 rounded-lg border border-border bg-muted/50 p-4">
                    <h3 className="font-semibold text-foreground">{t('home.bankDetails')}</h3>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="font-medium text-muted-foreground">{t('home.accountHolder')}: </span>
                        <span className="text-foreground">{legalEntityDetails?.bankDetails.accountHolder || ''}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-muted-foreground">{t('home.iban')}: </span>
                        <span className="text-foreground">{legalEntityDetails?.bankDetails.iban || ''}</span>
                        <button
                          onClick={() => copyToClipboard(legalEntityDetails?.bankDetails.iban || '', t('home.iban'))}
                          className="text-muted-foreground hover:text-primary transition-colors"
                          aria-label="Copy IBAN"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                      </div>
                      <div>
                        <span className="font-medium text-muted-foreground">{t('home.concept')}: </span>
                        <span className="text-foreground">{legalEntityDetails?.bankDetails.concept || ''}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Map */}
              <div className="flex flex-col gap-4">
                <div className="flex-1 overflow-hidden rounded-lg">
                  {hasValidCoordinates && legalEntityDetails ? (
                    <iframe
                      title="Location Map"
                      src={getOpenStreetMapEmbedUrl(legalEntityDetails.coordinates)}
                      className="h-full w-full rounded-lg border-0"
                      style={{ minHeight: '400px' }}
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full min-h-[400px] items-center justify-center rounded-lg bg-gray-100">
                      <p className="text-muted-foreground">{t('home.locationMapUnavailable')}</p>
                    </div>
                  )}
                </div>
                {hasValidCoordinates && legalEntityDetails && (
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full"
                    onClick={() => window.open(getGoogleMapsUrl(legalEntityDetails.coordinates), '_blank', 'noopener,noreferrer')}
                  >
                    <ExternalLink className="mr-2 h-5 w-5" />
                    {t('home.getDirections')}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox */}
      <ImageLightbox
        images={lightboxImages}
        initialIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
    </div>
  );
}
