import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Loader2, Heart } from 'lucide-react';
import { toast } from 'sonner';
import { useGetSupportCategories, useUpdateSupportCategories } from '../hooks/useQueries';
import { SupportCategory } from '../backend';

export default function SupportCategoriesManagementPage() {
  const { data: supportCategories, isLoading } = useGetSupportCategories();
  const updateSupportCategories = useUpdateSupportCategories();

  const [categories, setCategories] = useState<SupportCategory[]>([]);

  useEffect(() => {
    if (supportCategories && supportCategories.length > 0) {
      setCategories(supportCategories);
    }
  }, [supportCategories]);

  const handleCategoryChange = (id: number, field: 'title' | 'description', value: string) => {
    setCategories((prev) =>
      prev.map((cat) =>
        Number(cat.id) === id ? { ...cat, [field]: value } : cat
      )
    );
  };

  const handleSave = async () => {
    try {
      await updateSupportCategories.mutateAsync(categories);
      toast.success('Support categories updated successfully');
    } catch (error) {
      toast.error('Failed to update support categories');
      console.error('Support categories update error:', error);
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
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Heart className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle>Support Categories</CardTitle>
            <CardDescription>
              Manage the "Why Support Us?" section content displayed on the homepage
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {categories.map((category) => (
          <div key={category.id} className="space-y-3 rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{category.emoji}</span>
              <h3 className="text-lg font-semibold">{category.title}</h3>
            </div>
            <div className="space-y-2">
              <Label htmlFor={`title-${category.id}`}>Title</Label>
              <Input
                id={`title-${category.id}`}
                value={category.title}
                onChange={(e) => handleCategoryChange(Number(category.id), 'title', e.target.value)}
                placeholder="Category title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`description-${category.id}`}>Description</Label>
              <Textarea
                id={`description-${category.id}`}
                value={category.description}
                onChange={(e) => handleCategoryChange(Number(category.id), 'description', e.target.value)}
                placeholder="Category description"
                rows={3}
              />
            </div>
          </div>
        ))}

        <Button
          onClick={handleSave}
          disabled={updateSupportCategories.isPending}
          className="w-full"
        >
          {updateSupportCategories.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            'Save Support Categories'
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
