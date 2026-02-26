import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useGetFAQs } from '../hooks/useQueries';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/accordion';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export default function FAQsPage() {
  const queryClient = useQueryClient();
  const { data: faqs = [], isLoading } = useGetFAQs();
  const { language, t } = useLanguage();

  useEffect(() => {
    return () => {
      queryClient.removeQueries({ queryKey: ['faqs'] });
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
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">{t('faqs.title')}</h1>
        <p className="text-xl text-muted-foreground">
          {t('faqs.subtitle')}
        </p>
      </div>

      {faqs.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">{t('faqs.noFaqs')}</p>
        </div>
      ) : (
        <Accordion type="single" collapsible className="space-y-4">
          {faqs.map((faq) => {
            // Get localized content based on current language
            const question = language === 'es' && faq.questionES && faq.questionES.trim() !== ''
              ? faq.questionES
              : faq.question;
            
            const answer = language === 'es' && faq.answerES && faq.answerES.trim() !== ''
              ? faq.answerES
              : faq.answer;

            return (
              <AccordionItem key={faq.id.toString()} value={faq.id.toString()} className="border rounded-lg px-6">
                <AccordionTrigger className="text-left hover:no-underline py-6">
                  <div
                    className="font-semibold text-lg pr-4"
                    dangerouslySetInnerHTML={{ __html: question }}
                  />
                </AccordionTrigger>
                <AccordionContent className="pb-6 pt-2">
                  <div
                    className="text-muted-foreground prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: answer }}
                  />
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      )}
    </div>
  );
}
