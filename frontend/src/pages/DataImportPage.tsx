import { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Upload, Loader2, FileJson, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useImportData } from '../hooks/useQueries';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '../components/ui/alert';
import { ExternalBlob } from '../backend';

export default function DataImportPage() {
  const importData = useImportData();
  const [isImporting, setIsImporting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type !== 'application/json') {
        toast.error('Please select a valid JSON file');
        return;
      }
      setSelectedFile(file);
      setImportStatus('idle');
      setErrorMessage('');
    }
  };

  const handleImportData = async () => {
    if (!selectedFile) {
      toast.error('Please select a file to import');
      return;
    }

    setIsImporting(true);
    setImportStatus('idle');
    setErrorMessage('');

    try {
      const fileContent = await selectedFile.text();
      const parsedData = JSON.parse(fileContent);

      // Validate JSON structure
      if (!parsedData.stripePaymentLinks || !parsedData.legalEntityDetails) {
        throw new Error('Invalid JSON structure: missing required fields');
      }

      // Convert blob URLs back to ExternalBlob objects for carousel images
      const processedData = {
        stripePaymentLinks: parsedData.stripePaymentLinks,
        legalEntityDetails: parsedData.legalEntityDetails,
        carouselImages: parsedData.carouselImages.map((img: any) => ({
          id: img.id,
          order: BigInt(img.order),
          filename: img.filename,
          blob: ExternalBlob.fromURL(img.blobUrl || img.blob),
          uploadTimestamp: BigInt(img.uploadTimestamp),
        })),
        aboutOurMissionContent: parsedData.aboutOurMissionContent,
        missionContent: parsedData.missionContent,
        aboutUsContent: parsedData.aboutUsContent,
        privacyPolicyContent: parsedData.privacyPolicyContent,
        faqs: parsedData.faqs.map((faq: any) => ({
          id: BigInt(faq.id),
          question: faq.question,
          answer: faq.answer,
          questionES: faq.questionES || '',
          answerES: faq.answerES || '',
          order: BigInt(faq.order),
        })),
        supportCategories: parsedData.supportCategories?.map((cat: any) => ({
          id: BigInt(cat.id),
          title: cat.title,
          titleES: cat.titleES || '',
          emoji: cat.emoji,
          description: cat.description,
          descriptionES: cat.descriptionES || '',
          order: BigInt(cat.order),
        })) || [],
        newsItems: parsedData.newsItems?.map((item: any) => ({
          id: BigInt(item.id),
          title: item.title,
          titleES: item.titleES || '',
          content: item.content,
          contentES: item.contentES || '',
          publishDate: BigInt(item.publishDate),
          status: item.status,
          pdfMetadata: item.pdfMetadata ? {
            filename: item.pdfMetadata.filename,
            blob: ExternalBlob.fromURL(item.pdfMetadata.blob),
            uploadDate: BigInt(item.pdfMetadata.uploadDate),
          } : null,
        })) || [],
        nextNewsId: parsedData.nextNewsId ? BigInt(parsedData.nextNewsId) : BigInt(1),
        nextFaqId: parsedData.nextFaqId ? BigInt(parsedData.nextFaqId) : BigInt(1),
      };

      await importData.mutateAsync(processedData);
      
      setImportStatus('success');
      toast.success('Data imported successfully');
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error: any) {
      console.error('Import error:', error);
      setImportStatus('error');
      
      let errorMsg = 'Failed to import data';
      if (error instanceof SyntaxError) {
        errorMsg = 'Invalid JSON file format';
      } else if (error.message) {
        errorMsg = error.message;
      }
      
      setErrorMessage(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsImporting(false);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <FileJson className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle>Data Import</CardTitle>
            <CardDescription>
              Import backend data from a JSON file
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {importStatus === 'success' && (
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Data imported successfully! All content has been updated.
            </AlertDescription>
          </Alert>
        )}

        {importStatus === 'error' && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {errorMessage || 'Failed to import data. Please check the file format.'}
            </AlertDescription>
          </Alert>
        )}

        <div className="rounded-lg border bg-muted/50 p-4">
          <h3 className="mb-2 font-medium">Import includes:</h3>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>• Stripe payment links</li>
            <li>• Legal entity details</li>
            <li>• Carousel images</li>
            <li>• About Our Mission content</li>
            <li>• Mission content</li>
            <li>• About Us content</li>
            <li>• Privacy Policy content</li>
            <li>• FAQ entries</li>
            <li>• Support categories</li>
            <li>• News items</li>
          </ul>
        </div>

        <div className="space-y-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileSelect}
            className="hidden"
          />
          
          <Button
            onClick={handleButtonClick}
            variant="outline"
            className="w-full"
            disabled={isImporting}
          >
            <Upload className="mr-2 h-4 w-4" />
            {selectedFile ? 'Change File' : 'Select JSON File'}
          </Button>

          {selectedFile && (
            <div className="rounded-lg border bg-muted/30 p-3">
              <p className="text-sm font-medium">Selected file:</p>
              <p className="text-sm text-muted-foreground truncate">{selectedFile.name}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {(selectedFile.size / 1024).toFixed(2)} KB
              </p>
            </div>
          )}

          <Button
            onClick={handleImportData}
            disabled={!selectedFile || isImporting}
            className="w-full"
            size="lg"
          >
            {isImporting ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Importing...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-5 w-5" />
                Import Data
              </>
            )}
          </Button>
        </div>

        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Warning:</strong> Importing data will replace all existing content. 
            Make sure to export your current data first if you want to keep a backup.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
