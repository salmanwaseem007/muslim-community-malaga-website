import { useState, useEffect } from 'react';
import { useGetAboutUsContent, useUpdateAboutUsContent } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import { Loader2, Info } from 'lucide-react';
import { toast } from 'sonner';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

export default function AboutUsManagementPage() {
  const { data: content, isLoading } = useGetAboutUsContent();
  const updateContent = useUpdateAboutUsContent();
  const [editorContent, setEditorContent] = useState('');
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (content && !isInitialized) {
      setEditorContent(content.content);
      setIsInitialized(true);
    }
  }, [content, isInitialized]);

  const handleSave = async () => {
    if (!editorContent.trim()) {
      toast.error('Content cannot be empty');
      return;
    }

    try {
      await updateContent.mutateAsync({
        content: editorContent,
        contentES: '',
      });
      toast.success('About Us content updated successfully');
    } catch (error) {
      toast.error('Failed to update About Us content');
      console.error('Update error:', error);
    }
  };

  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, 4, 5, 6, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ list: 'ordered' }, { list: 'bullet' }],
      [{ indent: '-1' }, { indent: '+1' }],
      ['link'],
      ['clean'],
    ],
  };

  const formats = [
    'header',
    'bold',
    'italic',
    'underline',
    'strike',
    'list',
    'bullet',
    'indent',
    'link',
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Info className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle>About Us Management</CardTitle>
            <CardDescription>
              Edit the About Us page content with rich text formatting
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <Label htmlFor="aboutUsContent">About Us Content</Label>
              <div className="rounded-md border">
                <ReactQuill
                  theme="snow"
                  value={editorContent}
                  onChange={setEditorContent}
                  modules={modules}
                  formats={formats}
                  className="min-h-[400px]"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Use the editor toolbar to format your content with headings, lists, links, and more
              </p>
            </div>

            <Button
              onClick={handleSave}
              disabled={updateContent.isPending}
              className="w-full"
            >
              {updateContent.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save About Us Content'
              )}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
