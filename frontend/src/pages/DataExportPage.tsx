import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Download, Loader2, FileJson } from 'lucide-react';
import { useActor } from '../hooks/useActor';
import { toast } from 'sonner';

export default function DataExportPage() {
  const { actor } = useActor();
  const [isExporting, setIsExporting] = useState(false);

  const handleExportData = async () => {
    if (!actor) {
      toast.error('Actor not available');
      return;
    }

    setIsExporting(true);
    try {
      const data = await actor.exportData();
      
      // Convert ExternalBlob objects to URLs for JSON serialization
      const exportableData = {
        stripePaymentLinks: data.stripePaymentLinks,
        legalEntityDetails: data.legalEntityDetails,
        carouselImages: data.carouselImages.map(img => ({
          id: img.id,
          order: Number(img.order),
          filename: img.filename,
          blobUrl: img.blob.getDirectURL(),
          uploadTimestamp: Number(img.uploadTimestamp),
        })),
        aboutOurMissionContent: data.aboutOurMissionContent,
        missionContent: data.missionContent,
        aboutUsContent: data.aboutUsContent,
        privacyPolicyContent: data.privacyPolicyContent,
        faqs: data.faqs.map(faq => ({
          id: faq.id,
          question: faq.question,
          answer: faq.answer,
          order: Number(faq.order),
        })),
      };

      // Create JSON blob
      const jsonString = JSON.stringify(exportableData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      
      // Create download link
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `mcm-data-export-${new Date().toISOString().split('T')[0]}.json`;
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast.success('Data exported successfully');
    } catch (error: any) {
      console.error('Export error:', error);
      toast.error('Failed to export data');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <FileJson className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle>Data Export</CardTitle>
            <CardDescription>
              Export all backend data as a JSON file
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg border bg-muted/50 p-4">
          <h3 className="mb-2 font-medium">Export includes:</h3>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>• Stripe payment links</li>
            <li>• Legal entity details</li>
            <li>• Carousel images (URLs and metadata)</li>
            <li>• About Our Mission content</li>
            <li>• Mission content</li>
            <li>• About Us content</li>
            <li>• Privacy Policy content</li>
            <li>• FAQ entries</li>
          </ul>
        </div>

        <Button
          onClick={handleExportData}
          disabled={isExporting || !actor}
          className="w-full"
          size="lg"
        >
          {isExporting ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Exporting...
            </>
          ) : (
            <>
              <Download className="mr-2 h-5 w-5" />
              Export JSON
            </>
          )}
        </Button>

        <p className="text-xs text-muted-foreground text-center">
          The exported file will be downloaded to your device
        </p>
      </CardContent>
    </Card>
  );
}
