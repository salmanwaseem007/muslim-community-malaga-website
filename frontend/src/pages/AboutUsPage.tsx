import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useGetAboutUsContent } from '../hooks/useQueries';
import { Card, CardContent } from '../components/ui/card';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { getLocalizedContent } from '../utils/localization';

export default function AboutUsPage() {
  const queryClient = useQueryClient();
  const { data: content, isLoading } = useGetAboutUsContent();
  const { language, t } = useLanguage();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    return () => {
      queryClient.removeQueries({ queryKey: ['about-us'], exact: false });
    };
  }, [queryClient]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-8 md:py-16">
      <div className="container max-w-7xl mx-auto px-4 space-y-8 md:space-y-12">
        {/* Page Title */}
        <div className="text-center">
          <h1 className="text-3xl font-bold sm:text-4xl md:text-5xl">{t('aboutUs.title')}</h1>
          <p className="mt-3 text-base text-muted-foreground sm:text-lg md:mt-4 md:text-xl">
            {t('aboutUs.subtitle')}
          </p>
        </div>

        {/* Content */}
        <Card>
          <CardContent className="pt-6">
            <div 
              className="prose prose-slate max-w-none dark:prose-invert"
              dangerouslySetInnerHTML={{ __html: getLocalizedContent(content, 'content', language) }}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
