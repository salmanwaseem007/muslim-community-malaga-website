import { Link } from '@tanstack/react-router';
import { Heart } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const appIdentifier = encodeURIComponent(window.location.hostname || 'unknown-app');
  const { t } = useLanguage();
  
  return (
    <footer className="border-t bg-muted/30 py-8">
      <div className="container">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
            <Link to="/privacy-policy" className="hover:text-foreground">
              {t('footer.privacyPolicy')}
            </Link>
            <span>•</span>
            <Link to="/contact" className="hover:text-foreground">
              {t('footer.contactUs')}
            </Link>
            <span>•</span>
            <Link to="/news-updates" className="hover:text-foreground">
              {t('footer.newsUpdates')}
            </Link>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>© {currentYear}. Built with</span>
            <Heart className="h-4 w-4 fill-red-500 text-red-500" />
            <span>using</span>
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${appIdentifier}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground"
            >
              caffeine.ai
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
