import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useGetPublishedNews } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Loader2, Download, Calendar } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export default function NewsUpdatesPage() {
  const queryClient = useQueryClient();
  const { language, t } = useLanguage();
  const { data, isLoading } = useGetPublishedNews();
  const [loadingPdf, setLoadingPdf] = useState<bigint | null>(null);

  const newsItems = data?.items || [];
  const totalCount = data?.total ? Number(data.total) : 0;

  useEffect(() => {
    return () => {
      queryClient.removeQueries({ queryKey: ['published-news'] });
    };
  }, [queryClient]);

  const handleDownloadPdf = async (newsId: bigint, pdfMetadata: any) => {
    setLoadingPdf(newsId);
    try {
      const bytes = await pdfMetadata.blob.getBytes();
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = pdfMetadata.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('PDF download error:', error);
    } finally {
      setLoadingPdf(null);
    }
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return date.toLocaleDateString(language === 'es' ? 'es-ES' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">{t('news.title')}</h1>
        <p className="text-xl text-muted-foreground">
          {t('news.subtitle')}
        </p>
        {totalCount > 0 && (
          <p className="text-sm text-muted-foreground mt-2">
            {totalCount} {totalCount === 1 ? t('news.articlesPublished') : t('news.articlesPublishedPlural')} {t('news.published')}
          </p>
        )}
      </div>

      {newsItems.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">{t('news.emptyState')}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {newsItems.map((item) => {
            // Get localized content based on current language
            const title = language === 'es' && item.titleES && item.titleES.trim() !== ''
              ? item.titleES
              : item.title;

            const content = language === 'es' && item.contentES && item.contentES.trim() !== ''
              ? item.contentES
              : item.content;

            return (
              <Card key={item.id.toString()}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <CardTitle className="text-2xl mb-2">{title}</CardTitle>
                      <CardDescription className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        {formatDate(item.publishDate)}
                      </CardDescription>
                    </div>
                    {item.pdfMetadata && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownloadPdf(item.id, item.pdfMetadata)}
                        disabled={loadingPdf === item.id}
                      >
                        {loadingPdf === item.id ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            {t('news.loading')}
                          </>
                        ) : (
                          <>
                            <Download className="mr-2 h-4 w-4" />
                            {t('news.downloadPDF')}
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div
                    className="prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: content }}
                  />
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
