import { useNavigate } from '@tanstack/react-router';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { XCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export default function PaymentFailurePage() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="container flex min-h-[60vh] items-center justify-center py-12">
      <Card className="w-full max-w-md text-center shadow-xl">
        <CardHeader>
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10">
            <XCircle className="h-12 w-12 text-destructive" />
          </div>
          <CardTitle className="text-2xl">{t('payment.failure.title')}</CardTitle>
          <CardDescription>{t('payment.failure.subtitle')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-muted-foreground">
            {t('payment.failure.message')}
          </p>
          <div className="flex flex-col gap-3">
            <Button onClick={() => navigate({ to: '/' })} className="w-full">
              {t('payment.failure.tryAgain')}
            </Button>
            <Button onClick={() => navigate({ to: '/' })} variant="outline" className="w-full">
              {t('payment.failure.returnHome')}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
