import { RouterProvider, createRouter, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import HomePage from './pages/HomePage';
import ContactPage from './pages/ContactPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import ProfilePage from './pages/ProfilePage';
import PaymentSuccessPage from './pages/PaymentSuccessPage';
import PaymentFailurePage from './pages/PaymentFailurePage';
import FAQsPage from './pages/FAQsPage';
import AboutUsPage from './pages/AboutUsPage';
import NewsUpdatesPage from './pages/NewsUpdatesPage';
import Layout from './components/Layout';
import AdminLayout from './components/AdminLayout';
import AdminRouteGuard from './components/AdminRouteGuard';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminPaymentLinksPage from './pages/AdminPaymentLinksPage';
import AdminOrganizationDetailsPage from './pages/AdminOrganizationDetailsPage';
import AdminNewsPage from './pages/AdminNewsPage';
import AdminImagesPage from './pages/AdminImagesPage';
import AdminAboutOurMissionPage from './pages/AdminAboutOurMissionPage';
import AdminSupportCategoriesPage from './pages/AdminSupportCategoriesPage';
import AdminAboutUsPage from './pages/AdminAboutUsPage';
import AdminPrivacyPolicyPage from './pages/AdminPrivacyPolicyPage';
import AdminFAQsPage from './pages/AdminFAQsPage';
import AdminDataExportPage from './pages/AdminDataExportPage';
import AdminDataImportPage from './pages/AdminDataImportPage';
import AdminUsersPage from './pages/AdminUsersPage';
import { Toaster } from './components/ui/sonner';
import { ThemeProvider } from 'next-themes';
import { LanguageProvider } from './contexts/LanguageContext';

const rootRoute = createRootRoute({
  component: Layout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

const contactRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/contact',
  component: ContactPage,
});

const privacyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/privacy-policy',
  component: PrivacyPolicyPage,
});

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/profile',
  component: ProfilePage,
});

const faqsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/faqs',
  component: FAQsPage,
});

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about',
  component: AboutUsPage,
});

const newsUpdatesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/news-updates',
  component: NewsUpdatesPage,
});

const paymentSuccessRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/payment-success',
  component: PaymentSuccessPage,
});

const paymentFailureRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/payment-failure',
  component: PaymentFailurePage,
});

// Admin routes with nested structure
const adminLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  component: () => (
    <AdminRouteGuard>
      <AdminLayout>
        <Outlet />
      </AdminLayout>
    </AdminRouteGuard>
  ),
});

const adminDashboardRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/',
  component: AdminDashboardPage,
});

const adminPaymentLinksRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/payment-links',
  component: AdminPaymentLinksPage,
});

const adminOrganizationDetailsRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/organization-details',
  component: AdminOrganizationDetailsPage,
});

const adminNewsRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/news',
  component: AdminNewsPage,
});

const adminImagesRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/images',
  component: AdminImagesPage,
});

const adminAboutOurMissionRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/about-our-mission',
  component: AdminAboutOurMissionPage,
});

const adminSupportCategoriesRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/support-categories',
  component: AdminSupportCategoriesPage,
});

const adminAboutUsRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/about-us',
  component: AdminAboutUsPage,
});

const adminPrivacyPolicyRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/privacy-policy',
  component: AdminPrivacyPolicyPage,
});

const adminFaqsRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/faqs',
  component: AdminFAQsPage,
});

const adminDataExportRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/data-export',
  component: AdminDataExportPage,
});

const adminDataImportRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/data-import',
  component: AdminDataImportPage,
});

const adminUsersRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/users',
  component: AdminUsersPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  adminLayoutRoute.addChildren([
    adminDashboardRoute,
    adminPaymentLinksRoute,
    adminOrganizationDetailsRoute,
    adminNewsRoute,
    adminImagesRoute,
    adminAboutOurMissionRoute,
    adminSupportCategoriesRoute,
    adminAboutUsRoute,
    adminPrivacyPolicyRoute,
    adminFaqsRoute,
    adminDataExportRoute,
    adminDataImportRoute,
    adminUsersRoute,
  ]),
  contactRoute,
  privacyRoute,
  profileRoute,
  faqsRoute,
  aboutRoute,
  newsUpdatesRoute,
  paymentSuccessRoute,
  paymentFailureRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <RouterProvider router={router} />
        <Toaster />
      </ThemeProvider>
    </LanguageProvider>
  );
}
