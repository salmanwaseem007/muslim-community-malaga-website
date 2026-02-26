import { useState, useEffect } from 'react';
import { Link } from '@tanstack/react-router';
import { useActor } from '../hooks/useActor';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PrivacyPolicyContent } from '../backend';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

export default function AdminPrivacyPolicyPage() {
  const queryClient = useQueryClient();
  const { actor, isFetching: actorFetching } = useActor();

  const { data: privacyPolicyContent, isLoading } = useQuery<PrivacyPolicyContent>({
    queryKey: ['privacyPolicyContent'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getPrivacyPolicyContent();
    },
    enabled: !!actor && !actorFetching,
  });

  const updateContent = useMutation({
    mutationFn: async (params: { content: string; contentES: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updatePrivacyPolicyContent(params.content, params.contentES);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['privacyPolicyContent'] });
      toast.success('Privacy Policy content saved successfully');
    },
  });

  const [content, setContent] = useState('');
  const [contentES, setContentES] = useState('');
  const [isFormInitialized, setIsFormInitialized] = useState(false);

  const quillModules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ['bold', 'italic', 'underline'],
      [{ list: 'ordered' }, { list: 'bullet' }],
      ['link'],
      ['clean'],
    ],
  };

  useEffect(() => {
    if (privacyPolicyContent && !isFormInitialized) {
      setContent(privacyPolicyContent.content);
      setContentES(privacyPolicyContent.contentES || '');
      setIsFormInitialized(true);
    }
  }, [privacyPolicyContent, isFormInitialized]);

  const handleSave = async () => {
    if (!content.trim()) {
      toast.error('Please fill in the English content');
      return;
    }

    try {
      await updateContent.mutateAsync({
        content: content.trim(),
        contentES: contentES.trim(),
      });
    } catch (error) {
      toast.error('Failed to save content');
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
          <CardTitle>Privacy Policy</CardTitle>
          <CardDescription>
            Edit Privacy Policy content in English and Spanish. Use placeholders: {'{email}'}, {'{phone}'}, {'{location}'}, {'{name}'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="english" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="english">English</TabsTrigger>
              <TabsTrigger value="spanish">Spanish</TabsTrigger>
            </TabsList>

            <TabsContent value="english" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Content</Label>
                <ReactQuill
                  theme="snow"
                  value={content}
                  onChange={setContent}
                  className="h-96"
                  modules={quillModules}
                />
              </div>
            </TabsContent>

            <TabsContent value="spanish" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Contenido (Content)</Label>
                <ReactQuill
                  theme="snow"
                  value={contentES}
                  onChange={setContentES}
                  className="h-96"
                  modules={quillModules}
                />
              </div>
            </TabsContent>
          </Tabs>

          <Button
            onClick={handleSave}
            disabled={updateContent.isPending}
            className="w-full mt-24"
          >
            {updateContent.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Content'
            )}
          </Button>
        </CardContent>
      </Card>
    </>
  );
}
