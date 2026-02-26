import { useState, useEffect } from 'react';
import { Link } from '@tanstack/react-router';
import { useGetSupportCategories, useUpdateSupportCategories } from '../hooks/useQueries';
import { SupportCategory } from '../backend';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminSupportCategoriesPage() {
  const { data: categories = [], isLoading } = useGetSupportCategories();
  const updateCategories = useUpdateSupportCategories();

  const [editedCategories, setEditedCategories] = useState<SupportCategory[]>([]);
  const [isFormInitialized, setIsFormInitialized] = useState(false);

  useEffect(() => {
    if (categories.length > 0 && !isFormInitialized) {
      setEditedCategories(categories);
      setIsFormInitialized(true);
    }
  }, [categories, isFormInitialized]);

  const handleUpdateCategory = (index: number, field: keyof SupportCategory, value: string) => {
    const updated = [...editedCategories];
    updated[index] = { ...updated[index], [field]: value };
    setEditedCategories(updated);
  };

  const handleSave = async () => {
    try {
      await updateCategories.mutateAsync(editedCategories);
      toast.success('Support categories saved successfully');
    } catch (error) {
      toast.error('Failed to save support categories');
      console.error('Save error:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <Link to="/admin">
        <Button variant="ghost" size="sm" className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>Support Categories</CardTitle>
          <CardDescription>Edit "Why Support Us?" section categories in English and Spanish</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {editedCategories.map((category, index) => (
            <div key={Number(category.id)} className="rounded-lg border p-4">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">{category.emoji}</span>
                <h3 className="text-lg font-semibold">Category {index + 1}</h3>
              </div>

              <Tabs defaultValue="english" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="english">English</TabsTrigger>
                  <TabsTrigger value="spanish">Spanish</TabsTrigger>
                </TabsList>

                <TabsContent value="english" className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor={`title-${index}`}>Title</Label>
                    <Input
                      id={`title-${index}`}
                      value={category.title}
                      onChange={(e) => handleUpdateCategory(index, 'title', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`description-${index}`}>Description</Label>
                    <Textarea
                      id={`description-${index}`}
                      value={category.description}
                      onChange={(e) => handleUpdateCategory(index, 'description', e.target.value)}
                      rows={3}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="spanish" className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor={`titleES-${index}`}>Título (Title)</Label>
                    <Input
                      id={`titleES-${index}`}
                      value={category.titleES || ''}
                      onChange={(e) => handleUpdateCategory(index, 'titleES', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`descriptionES-${index}`}>Descripción (Description)</Label>
                    <Textarea
                      id={`descriptionES-${index}`}
                      value={category.descriptionES || ''}
                      onChange={(e) => handleUpdateCategory(index, 'descriptionES', e.target.value)}
                      rows={3}
                    />
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          ))}

          <Button
            onClick={handleSave}
            disabled={updateCategories.isPending}
            className="w-full"
          >
            {updateCategories.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Categories'
            )}
          </Button>
        </CardContent>
      </Card>
    </>
  );
}
