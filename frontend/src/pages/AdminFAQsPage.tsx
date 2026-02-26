import { useState, useRef } from 'react';
import { Link } from '@tanstack/react-router';
import { useGetFAQs, useDeleteFAQ } from '../hooks/useQueries';
import { FAQ } from '../backend';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { ArrowLeft, Loader2, Edit, Trash2 } from 'lucide-react';
import AdminFAQsInlineForm from '../components/AdminFAQsInlineForm';

export default function AdminFAQsPage() {
  const { data: faqs = [], isLoading } = useGetFAQs();
  const deleteFAQ = useDeleteFAQ();
  const formRef = useRef<HTMLDivElement>(null);

  const [editingFAQ, setEditingFAQ] = useState<FAQ | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const handleEdit = (faq: FAQ) => {
    setEditingFAQ(faq);
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 50);
  };

  const handleEditComplete = () => {
    setEditingFAQ(null);
  };

  const handleDelete = async (id: bigint) => {
    if (confirm('Are you sure you want to delete this FAQ?')) {
      try {
        await deleteFAQ.mutateAsync(id);
      } catch (error) {
        console.error('Delete error:', error);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const totalPages = Math.ceil(faqs.length / itemsPerPage);
  const paginatedFAQs = faqs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <>
      <Link to="/admin">
        <Button variant="ghost" size="sm" className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
      </Link>

      <div className="space-y-6" ref={formRef}>
        <AdminFAQsInlineForm 
          editingFAQ={editingFAQ}
          onEditComplete={handleEditComplete}
        />

        <Card>
          <CardHeader>
            <CardTitle>Existing FAQs</CardTitle>
            <CardDescription>View, edit, and delete FAQs</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {paginatedFAQs.map((faq) => (
                <div key={faq.id.toString()} className="flex items-start justify-between rounded-lg border p-4">
                  <div className="flex-1">
                    <div className="font-semibold mb-2" dangerouslySetInnerHTML={{ __html: faq.question }} />
                    <div className="text-sm text-muted-foreground line-clamp-2" dangerouslySetInnerHTML={{ __html: faq.answer }} />
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(faq)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(faq.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-6">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <span className="text-sm">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
