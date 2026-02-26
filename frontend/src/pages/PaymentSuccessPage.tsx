import { useNavigate } from '@tanstack/react-router';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { CheckCircle2, Heart } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export default function PaymentSuccessPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="container flex min-h-[60vh] items-center justify-center py-12">
      <Card className="w-full max-w-md text-center shadow-xl">
        <CardHeader>
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/20">
            <CheckCircle2 className="h-12 w-12 text-green-600 dark:text-green-400" />
          </div>
          <CardTitle className="text-2xl">{t('payment.success.title')}</CardTitle>
          <CardDescription>{t('payment.success.subtitle')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <p className="text-muted-foreground">
              {t('payment.success.message')}
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Heart className="h-4 w-4 fill-destructive text-destructive" />
              <span>{t('payment.success.blessing')}</span>
            </div>
          </div>
          <Button onClick={() => navigate({ to: '/' })} className="w-full">
            {t('payment.success.returnHome')}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
