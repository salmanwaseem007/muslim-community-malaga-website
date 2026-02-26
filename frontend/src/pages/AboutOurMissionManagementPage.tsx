import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Loader2, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { useGetAboutOurMissionContent, useUpdateAboutOurMissionContent } from '../hooks/useQueries';

export default function AboutOurMissionManagementPage() {
  const { data: content, isLoading } = useGetAboutOurMissionContent();
  const updateContent = useUpdateAboutOurMissionContent();

  const [ourMission, setOurMission] = useState('');
  const [mosqueProject, setMosqueProject] = useState('');
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (content && !isInitialized) {
      setOurMission(content.ourMission);
      setMosqueProject(content.mosqueProject);
      setIsInitialized(true);
    }
  }, [content, isInitialized]);

  const handleSave = async () => {
    if (!ourMission.trim() || !mosqueProject.trim()) {
      toast.error('Please fill in both sections');
      return;
    }

    try {
      await updateContent.mutateAsync({
        ourMission: ourMission.trim(),
        mosqueProject: mosqueProject.trim(),
        ourMissionES: '',
        mosqueProjectES: '',
      });
      toast.success('Mission content updated successfully');
    } catch (error) {
      toast.error('Failed to update mission content');
      console.error('Update error:', error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <FileText className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle>About Our Mission</CardTitle>
            <CardDescription>
              Edit the mission content displayed on the homepage
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <Label htmlFor="ourMission">Our Mission</Label>
              <Textarea
                id="ourMission"
                placeholder="Enter the mission statement..."
                value={ourMission}
                onChange={(e) => setOurMission(e.target.value)}
                rows={5}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                This text will appear in the "Our Mission" card on the homepage
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="mosqueProject">The Mosque Project</Label>
              <Textarea
                id="mosqueProject"
                placeholder="Enter the mosque project description..."
                value={mosqueProject}
                onChange={(e) => setMosqueProject(e.target.value)}
                rows={5}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                This text will appear in the "The Mosque Project" card on the homepage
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
                'Save Mission Content'
              )}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
