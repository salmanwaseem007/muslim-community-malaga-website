import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'en' | 'es';

interface LanguageContextType {
  language: Language;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.about': 'About Us',
    'nav.faqs': 'FAQs',
    'nav.news': 'News & Updates',
    'nav.contact': 'Contact Us',
    'nav.privacy': 'Privacy Policy',
    'nav.adminDashboard': 'Admin Dashboard',
    'nav.logout': 'Logout',

    // Home Page
    'home.heroHeadline': 'Building a New Mosque for Our Community',
    'home.heroSubtext': 'Join us in creating a sacred space for prayer, education, and community growth in Malaga.',
    'home.donateNow': 'Donate Now',
    'home.donationOptions': 'Donation Options',
    'home.yourChoice': 'Your Choice',
    'home.aboutOurMission': 'About Our Mission',
    'home.ourMission': 'Our Mission',
    'home.mosqueProject': 'Mosque Project',
    'home.whySupportUs': 'Why Support Us?',
    'home.getInTouch': 'Get in Touch',
    'home.contactDetails': 'Contact Details',
    'home.email': 'Email',
    'home.phone': 'Phone',
    'home.location': 'Location',
    'home.bankDetails': 'Bank Details',
    'home.accountHolder': 'Account Holder',
    'home.iban': 'IBAN',
    'home.concept': 'Concept',
    'home.getDirections': 'Get Directions',
    'home.locationMapUnavailable': 'Location map unavailable',

    // Toast Messages
    'toast.copiedToClipboard': 'copied to clipboard',
    'toast.failedToCopy': 'Failed to copy',
    'toast.loggedOut': 'Logged out successfully',

    // About Us Page
    'aboutUs.title': 'About Us',
    'aboutUs.subtitle': 'Learn more about our community and mission',

    // FAQs Page
    'faqs.title': 'Frequently Asked Questions',
    'faqs.subtitle': 'Find answers to common questions about our mosque and community',
    'faqs.noFaqs': 'No FAQs available yet.',

    // Privacy Policy Page
    'privacy.title': 'Privacy Policy',
    'privacy.subtitle': 'How we handle your personal information',

    // Contact Page
    'contact.title': 'Contact Us',
    'contact.subtitle': 'Get in touch with our community',
    'contact.legalEntityDetails': 'Organization Details',
    'contact.organizationDetails': 'Organization Details',
    'contact.organizationName': 'Organization Name',
    'contact.name': 'Name',
    'contact.taxId': 'Tax ID',
    'contact.contactPerson': 'Contact Person',
    'contact.email': 'Email',
    'contact.phone': 'Phone',
    'contact.whatsapp': 'WhatsApp',
    'contact.location': 'Location',
    'contact.bankDetails': 'Bank Details',
    'contact.accountHolder': 'Account Holder',
    'contact.iban': 'IBAN',
    'contact.bicSwift': 'BIC/SWIFT',
    'contact.bankName': 'Bank Name',
    'contact.concept': 'Concept',
    'contact.socialMedia': 'Social Media',

    // News & Updates Page
    'news.title': 'News & Updates',
    'news.subtitle': 'Stay informed about our latest activities and announcements',
    'news.loadMore': 'Load More',
    'news.loading': 'Loading...',
    'news.noNews': 'No news available at the moment',
    'news.emptyState': 'No news available at the moment',
    'news.downloadPDF': 'Download PDF',
    'news.pdf': 'PDF',
    'news.articlesPublished': 'article',
    'news.articlesPublishedPlural': 'articles',
    'news.published': 'published',

    // Payment Success Page
    'payment.success.title': 'Thank You!',
    'payment.success.subtitle': 'Your donation was successful',
    'payment.success.message': 'Your generous contribution will help support our community programs and services.',
    'payment.success.blessing': 'May Allah reward you for your generosity',
    'payment.success.returnHome': 'Return to Home',

    // Payment Failure Page
    'payment.failure.title': 'Payment Cancelled',
    'payment.failure.subtitle': 'Your donation was not completed',
    'payment.failure.message': 'Your payment was cancelled or failed to process. No charges were made to your account.',
    'payment.failure.tryAgain': 'Try Again',
    'payment.failure.returnHome': 'Return to Home',

    // Profile Page
    'profile.title': 'Profile',
    'profile.subtitle': 'Manage your account information',
    'profile.loginRequired': 'Please login to view your profile',
    'profile.accountInfo': 'Account Information',
    'profile.principalId': 'Principal ID',
    'profile.role': 'Role',
    'profile.admin': 'Admin',
    'profile.user': 'User',
    'profile.personalInfo': 'Personal Information',
    'profile.name': 'Name',
    'profile.edit': 'Edit',
    'profile.cancel': 'Cancel',
    'profile.save': 'Save',
    'profile.saving': 'Saving...',
    'profile.enterName': 'Please enter your name',
    'profile.savedSuccess': 'Profile saved successfully',
    'profile.savedError': 'Failed to save profile',
    'profile.copied': 'Principal ID copied to clipboard',

    // Cookie Consent
    'cookies.title': 'Cookie Preferences',
    'cookies.message': 'We use cookies to enhance your browsing experience and analyze our traffic. By clicking "Accept All", you consent to our use of cookies. Read our',
    'cookies.privacyPolicy': 'Privacy Policy',
    'cookies.acceptAll': 'Accept All',
    'cookies.rejectAll': 'Reject All',
    'cookies.manage': 'Manage',
    'cookies.savePreferences': 'Save Preferences',
    'cookies.functional': 'Functional Cookies',
    'cookies.functionalDesc': 'Required for the website to function properly',
    'cookies.analytical': 'Analytical Cookies',
    'cookies.analyticalDesc': 'Help us understand how visitors use our website',
    'cookies.marketing': 'Marketing Cookies',
    'cookies.marketingDesc': 'Used to track visitors across websites',

    // Footer
    'footer.privacyPolicy': 'Privacy Policy',
    'footer.contactUs': 'Contact Us',
    'footer.newsUpdates': 'News & Updates',
    'footer.copyright': 'All rights reserved.',
    'footer.builtWith': 'Built with love using',
  },
  es: {
    // Navigation
    'nav.home': 'Inicio',
    'nav.about': 'Sobre Nosotros',
    'nav.faqs': 'Preguntas Frecuentes',
    'nav.news': 'Noticias y Actualizaciones',
    'nav.contact': 'Contáctenos',
    'nav.privacy': 'Política de Privacidad',
    'nav.adminDashboard': 'Admin Dashboard',
    'nav.logout': 'Cerrar Sesión',

    // Home Page
    'home.heroHeadline': 'Construyendo una Nueva Mezquita para Nuestra Comunidad',
    'home.heroSubtext': 'Únete a nosotros en la creación de un espacio sagrado para la oración, la educación y el crecimiento comunitario en Málaga.',
    'home.donateNow': 'Donar Ahora',
    'home.donationOptions': 'Opciones de Donación',
    'home.yourChoice': 'Tu Elección',
    'home.aboutOurMission': 'Sobre Nuestra Misión',
    'home.ourMission': 'Nuestra Misión',
    'home.mosqueProject': 'Proyecto de Mezquita',
    'home.whySupportUs': '¿Por Qué Apoyarnos?',
    'home.getInTouch': 'Ponte en Contacto',
    'home.contactDetails': 'Detalles de Contacto',
    'home.email': 'Correo Electrónico',
    'home.phone': 'Teléfono',
    'home.location': 'Ubicación',
    'home.bankDetails': 'Detalles Bancarios',
    'home.accountHolder': 'Titular de la Cuenta',
    'home.iban': 'IBAN',
    'home.concept': 'Concepto',
    'home.getDirections': 'Obtener Direcciones',
    'home.locationMapUnavailable': 'Mapa de ubicación no disponible',

    // Toast Messages
    'toast.copiedToClipboard': 'copiado al portapapeles',
    'toast.failedToCopy': 'Error al copiar',
    'toast.loggedOut': 'Sesión cerrada exitosamente',

    // About Us Page
    'aboutUs.title': 'Sobre Nosotros',
    'aboutUs.subtitle': 'Conoce más sobre nuestra comunidad y misión',

    // FAQs Page
    'faqs.title': 'Preguntas Frecuentes',
    'faqs.subtitle': 'Encuentra respuestas a preguntas comunes sobre nuestra mezquita y comunidad',
    'faqs.noFaqs': 'Aún no hay preguntas frecuentes disponibles.',

    // Privacy Policy Page
    'privacy.title': 'Política de Privacidad',
    'privacy.subtitle': 'Cómo manejamos tu información personal',

    // Contact Page
    'contact.title': 'Contáctenos',
    'contact.subtitle': 'Ponte en contacto con nuestra comunidad',
    'contact.legalEntityDetails': 'Detalles de la Organización',
    'contact.organizationDetails': 'Detalles de la Organización',
    'contact.organizationName': 'Nombre de la Organización',
    'contact.name': 'Nombre',
    'contact.taxId': 'NIF',
    'contact.contactPerson': 'Persona de Contacto',
    'contact.email': 'Correo Electrónico',
    'contact.phone': 'Teléfono',
    'contact.whatsapp': 'WhatsApp',
    'contact.location': 'Ubicación',
    'contact.bankDetails': 'Detalles Bancarios',
    'contact.accountHolder': 'Titular de la Cuenta',
    'contact.iban': 'IBAN',
    'contact.bicSwift': 'BIC/SWIFT',
    'contact.bankName': 'Nombre del Banco',
    'contact.concept': 'Concepto',
    'contact.socialMedia': 'Redes Sociales',

    // News & Updates Page
    'news.title': 'Noticias y Actualizaciones',
    'news.subtitle': 'Mantente informado sobre nuestras últimas actividades y anuncios',
    'news.loadMore': 'Cargar Más',
    'news.loading': 'Cargando...',
    'news.noNews': 'No hay noticias disponibles en este momento',
    'news.emptyState': 'No hay noticias disponibles en este momento',
    'news.downloadPDF': 'Descargar PDF',
    'news.pdf': 'PDF',
    'news.articlesPublished': 'artículo',
    'news.articlesPublishedPlural': 'artículos',
    'news.published': 'publicados',

    // Payment Success Page
    'payment.success.title': '¡Gracias!',
    'payment.success.subtitle': 'Tu donación fue exitosa',
    'payment.success.message': 'Tu generosa contribución ayudará a apoyar nuestros programas y servicios comunitarios.',
    'payment.success.blessing': 'Que Allah te recompense por tu generosidad',
    'payment.success.returnHome': 'Volver al Inicio',

    // Payment Failure Page
    'payment.failure.title': 'Pago Cancelado',
    'payment.failure.subtitle': 'Tu donación no se completó',
    'payment.failure.message': 'Tu pago fue cancelado o no se pudo procesar. No se realizaron cargos a tu cuenta.',
    'payment.failure.tryAgain': 'Intentar de Nuevo',
    'payment.failure.returnHome': 'Volver al Inicio',

    // Profile Page
    'profile.title': 'Perfil',
    'profile.subtitle': 'Administra la información de tu cuenta',
    'profile.loginRequired': 'Por favor inicia sesión para ver tu perfil',
    'profile.accountInfo': 'Información de la Cuenta',
    'profile.principalId': 'ID Principal',
    'profile.role': 'Rol',
    'profile.admin': 'Administrador',
    'profile.user': 'Usuario',
    'profile.personalInfo': 'Información Personal',
    'profile.name': 'Nombre',
    'profile.edit': 'Editar',
    'profile.cancel': 'Cancelar',
    'profile.save': 'Guardar',
    'profile.saving': 'Guardando...',
    'profile.enterName': 'Por favor ingresa tu nombre',
    'profile.savedSuccess': 'Perfil guardado exitosamente',
    'profile.savedError': 'Error al guardar el perfil',
    'profile.copied': 'ID Principal copiado al portapapeles',

    // Cookie Consent
    'cookies.title': 'Preferencias de Cookies',
    'cookies.message': 'Utilizamos cookies para mejorar tu experiencia de navegación y analizar nuestro tráfico. Al hacer clic en "Aceptar Todo", aceptas nuestro uso de cookies. Lee nuestra',
    'cookies.privacyPolicy': 'Política de Privacidad',
    'cookies.acceptAll': 'Aceptar Todo',
    'cookies.rejectAll': 'Rechazar Todo',
    'cookies.manage': 'Gestionar',
    'cookies.savePreferences': 'Guardar Preferencias',
    'cookies.functional': 'Cookies Funcionales',
    'cookies.functionalDesc': 'Necesarias para que el sitio web funcione correctamente',
    'cookies.analytical': 'Cookies Analíticas',
    'cookies.analyticalDesc': 'Nos ayudan a entender cómo los visitantes usan nuestro sitio web',
    'cookies.marketing': 'Cookies de Marketing',
    'cookies.marketingDesc': 'Utilizadas para rastrear visitantes en sitios web',

    // Footer
    'footer.privacyPolicy': 'Política de Privacidad',
    'footer.contactUs': 'Contáctenos',
    'footer.newsUpdates': 'Noticias y Actualizaciones',
    'footer.copyright': 'Todos los derechos reservados.',
    'footer.builtWith': 'Construido con amor usando',
  },
};

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('language');
    if (saved === 'en' || saved === 'es') {
      return saved;
    }
    const browserLang = navigator.language.toLowerCase();
    return browserLang.startsWith('es') ? 'es' : 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'es' : 'en'));
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
