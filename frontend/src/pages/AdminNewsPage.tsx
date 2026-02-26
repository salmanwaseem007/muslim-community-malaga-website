import React, { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trash2, Edit, ChevronLeft, ChevronRight } from 'lucide-react';
import { NewsItem, Variant_published_draft, PDFMetadata } from '../backend';
import {
  useGetAllNews,
  useCreateNewsItem,
  useUpdateNewsItem,
  useDeleteNewsItem,
} from '../hooks/useQueries';
import AdminNewsInlineForm from '../components/AdminNewsInlineForm';

export default function AdminNewsPage() {
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);

  const { data: paginatedResult, isLoading, isFetching } = useGetAllNews(currentPage, pageSize);
  const createNews = useCreateNewsItem();
  const updateNews = useUpdateNewsItem();
  const deleteNews = useDeleteNewsItem();

  const newsItems = paginatedResult?.newsItems || [];
  const totalPages = Number(paginatedResult?.totalPages || 1);
  const totalRecords = Number(paginatedResult?.totalRecords || 0);

  useEffect(() => {
    return () => {
      queryClient.removeQueries({ queryKey: ['news'] });
    };
  }, [queryClient]);

  const handleSubmit = async (
    id: bigint | null,
    title: string,
    titleES: string,
    content: string,
    contentES: string,
    status: Variant_published_draft,
    pdfMetadata: PDFMetadata | null
  ) => {
    if (id !== null) {
      await updateNews.mutateAsync({
        id,
        title,
        titleES,
        content,
        contentES,
        status,
        pdfMetadata,
      });
    } else {
      await createNews.mutateAsync({
        title,
        titleES,
        content,
        contentES,
        status,
        pdfMetadata,
      });
      setCurrentPage(1);
    }
    setEditingNews(null);
  };

  const handleDelete = async (id: bigint) => {
    if (window.confirm('Are you sure you want to delete this news item?')) {
      await deleteNews.mutateAsync(id);
      
      if (newsItems.length === 1 && currentPage > 1) {
        setCurrentPage((prev) => Math.max(1, prev - 1));
      }
    }
  };

  const handleEdit = (news: NewsItem) => {
    setEditingNews(news);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingNews(null);
  };

  const handlePreviousPage = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  };

  return (
    <div className="space-y-8">
      <AdminNewsInlineForm
        editingNews={editingNews}
        onSubmit={handleSubmit}
        onCancel={handleCancelEdit}
        isSubmitting={createNews.isPending || updateNews.isPending}
      />

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">
            All News Items ({totalRecords})
          </h2>
        </div>

        {isLoading || isFetching ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : newsItems.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <p className="text-center text-muted-foreground">
                No news items yet. Create your first news article above.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid gap-4">
              {newsItems.map((news) => (
                <Card key={news.id.toString()} className="relative">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <CardTitle className="text-xl">{news.title}</CardTitle>
                          <Badge
                            variant={
                              news.status === Variant_published_draft.published
                                ? 'default'
                                : 'secondary'
                            }
                          >
                            {news.status === Variant_published_draft.published
                              ? 'Published'
                              : 'Draft'}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {new Date(Number(news.publishDate) / 1000000).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleEdit(news)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleDelete(news.id)}
                          disabled={deleteNews.isPending}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div
                      className="prose prose-sm max-w-none line-clamp-3"
                      dangerouslySetInnerHTML={{ __html: news.content }}
                    />
                    {news.pdfMetadata && (
                      <p className="text-sm text-muted-foreground mt-2">
                        📎 PDF attached: {news.pdfMetadata.filename}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePreviousPage}
                  disabled={currentPage === 1 || isFetching}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages || isFetching}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
