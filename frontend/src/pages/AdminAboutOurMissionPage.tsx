import { useState, useEffect } from 'react';
import { Link } from '@tanstack/react-router';
import { useGetAboutOurMissionContent, useUpdateAboutOurMissionContent } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminAboutOurMissionPage() {
  const { data: content, isLoading } = useGetAboutOurMissionContent();
  const updateContent = useUpdateAboutOurMissionContent();

  const [ourMission, setOurMission] = useState('');
  const [mosqueProject, setMosqueProject] = useState('');
  const [ourMissionES, setOurMissionES] = useState('');
  const [mosqueProjectES, setMosqueProjectES] = useState('');
  const [isFormInitialized, setIsFormInitialized] = useState(false);

  useEffect(() => {
    if (content && !isFormInitialized) {
      setOurMission(content.ourMission);
      setMosqueProject(content.mosqueProject);
      setOurMissionES(content.ourMissionES || '');
      setMosqueProjectES(content.mosqueProjectES || '');
      setIsFormInitialized(true);
    }
  }, [content, isFormInitialized]);

  const handleSave = async () => {
    if (!ourMission.trim() || !mosqueProject.trim()) {
      toast.error('Please fill in all English fields');
      return;
    }

    try {
      await updateContent.mutateAsync({
        ourMission: ourMission.trim(),
        mosqueProject: mosqueProject.trim(),
        ourMissionES: ourMissionES.trim(),
        mosqueProjectES: mosqueProjectES.trim(),
      });
      toast.success('Content saved successfully');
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
          <CardTitle>About Our Mission</CardTitle>
          <CardDescription>Edit mission and mosque project content in English and Spanish</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="english" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="english">English</TabsTrigger>
              <TabsTrigger value="spanish">Spanish</TabsTrigger>
            </TabsList>

            <TabsContent value="english" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="ourMission">Our Mission</Label>
                <Textarea
                  id="ourMission"
                  value={ourMission}
                  onChange={(e) => setOurMission(e.target.value)}
                  rows={6}
                  placeholder="Enter mission statement..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="mosqueProject">The Mosque Project</Label>
                <Textarea
                  id="mosqueProject"
                  value={mosqueProject}
                  onChange={(e) => setMosqueProject(e.target.value)}
                  rows={6}
                  placeholder="Enter mosque project description..."
                />
              </div>
            </TabsContent>

            <TabsContent value="spanish" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="ourMissionES">Nuestra Misión (Our Mission)</Label>
                <Textarea
                  id="ourMissionES"
                  value={ourMissionES}
                  onChange={(e) => setOurMissionES(e.target.value)}
                  rows={6}
                  placeholder="Ingrese la declaración de misión..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="mosqueProjectES">El Proyecto de la Mezquita (The Mosque Project)</Label>
                <Textarea
                  id="mosqueProjectES"
                  value={mosqueProjectES}
                  onChange={(e) => setMosqueProjectES(e.target.value)}
                  rows={6}
                  placeholder="Ingrese la descripción del proyecto de la mezquita..."
                />
              </div>
            </TabsContent>
          </Tabs>

          <Button
            onClick={handleSave}
            disabled={updateContent.isPending}
            className="w-full mt-6"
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
