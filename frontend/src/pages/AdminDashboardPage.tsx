import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { 
  CreditCard, 
  Building2, 
  Newspaper, 
  Image, 
  Target, 
  Heart, 
  Info, 
  Shield, 
  HelpCircle, 
  Download, 
  Upload, 
  Users 
} from 'lucide-react';

export default function AdminDashboardPage() {
  const queryClient = useQueryClient();

  useEffect(() => {
    return () => {
      queryClient.removeQueries({ queryKey: ['admin-dashboard'], exact: false });
    };
  }, [queryClient]);

  const sections = [
    {
      title: 'Stripe Payment Links',
      description: 'Manage donation redirect URLs',
      icon: CreditCard,
      path: '/admin/payment-links',
      color: 'text-blue-600',
    },
    {
      title: 'Organization Details',
      description: 'Legal entity, bank details, and social media',
      icon: Building2,
      path: '/admin/organization-details',
      color: 'text-green-600',
    },
    {
      title: 'News & Updates',
      description: 'Manage news articles and announcements',
      icon: Newspaper,
      path: '/admin/news',
      color: 'text-purple-600',
    },
    {
      title: 'Images',
      description: 'Manage carousel images',
      icon: Image,
      path: '/admin/images',
      color: 'text-pink-600',
    },
    {
      title: 'About Our Mission',
      description: 'Edit mission statement and mosque project',
      icon: Target,
      path: '/admin/about-our-mission',
      color: 'text-orange-600',
    },
    {
      title: 'Support Categories',
      description: 'Manage "Why Support Us?" section',
      icon: Heart,
      path: '/admin/support-categories',
      color: 'text-red-600',
    },
    {
      title: 'About Us',
      description: 'Edit About Us page content',
      icon: Info,
      path: '/admin/about-us',
      color: 'text-indigo-600',
    },
    {
      title: 'Privacy Policy',
      description: 'Edit Privacy Policy content',
      icon: Shield,
      path: '/admin/privacy-policy',
      color: 'text-teal-600',
    },
    {
      title: 'FAQs',
      description: 'Manage frequently asked questions',
      icon: HelpCircle,
      path: '/admin/faqs',
      color: 'text-yellow-600',
    },
    {
      title: 'Data Export',
      description: 'Export all backend data as JSON',
      icon: Download,
      path: '/admin/data-export',
      color: 'text-cyan-600',
    },
    {
      title: 'Data Import',
      description: 'Import data from JSON file',
      icon: Upload,
      path: '/admin/data-import',
      color: 'text-lime-600',
    },
    {
      title: 'Users',
      description: 'Manage user roles and permissions',
      icon: Users,
      path: '/admin/users',
      color: 'text-violet-600',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {sections.map((section) => (
        <Link key={section.path} to={section.path}>
          <Card className="transition-all hover:shadow-lg hover:scale-[1.02] cursor-pointer h-full">
            <CardHeader>
              <div className="flex items-center gap-3">
                <section.icon className={`h-6 w-6 ${section.color}`} />
                <CardTitle className="text-lg">{section.title}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription>{section.description}</CardDescription>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
