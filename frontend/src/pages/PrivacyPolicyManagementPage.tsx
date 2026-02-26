import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import { Loader2, Shield, Info } from 'lucide-react';
import { toast } from 'sonner';
import { useGetPrivacyPolicyContent, useUpdatePrivacyPolicyContent } from '../hooks/useQueries';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

export default function PrivacyPolicyManagementPage() {
  const { data: content, isLoading } = useGetPrivacyPolicyContent();
  const updateContent = useUpdatePrivacyPolicyContent();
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
      toast.success('Privacy Policy updated successfully');
    } catch (error) {
      toast.error('Failed to update Privacy Policy');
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
            <Shield className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle>Privacy Policy Management</CardTitle>
            <CardDescription>
              Edit the Privacy Policy page content with rich text formatting
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
          <div className="flex gap-3">
            <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-blue-900">Placeholder Support</p>
              <p className="text-sm text-blue-700">
                You can use the following placeholders in your content:
              </p>
              <ul className="text-sm text-blue-700 list-disc list-inside space-y-1 mt-2">
                <li><code className="bg-blue-100 px-1 rounded">{'{email}'}</code> - Organization email</li>
                <li><code className="bg-blue-100 px-1 rounded">{'{phone}'}</code> - Organization phone number</li>
                <li><code className="bg-blue-100 px-1 rounded">{'{location}'}</code> - Organization location</li>
                <li><code className="bg-blue-100 px-1 rounded">{'{name}'}</code> - Organization name</li>
              </ul>
              <p className="text-sm text-blue-700 mt-2">
                These will be automatically replaced with actual values from your organization details.
              </p>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <Label htmlFor="privacyPolicyContent">Privacy Policy Content</Label>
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
                'Save Privacy Policy'
              )}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
