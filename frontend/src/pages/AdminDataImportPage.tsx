import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useImportData } from '../hooks/useQueries';
import { ExportData, ExternalBlob } from '../backend';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { ArrowLeft, Loader2, Upload } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminDataImportPage() {
  const importData = useImportData();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleImport = async () => {
    if (!selectedFile) {
      toast.error('Please select a file');
      return;
    }

    try {
      const text = await selectedFile.text();

      // Define field sets for type conversion
      const natFields = new Set(['id', 'order', 'nextNewsId', 'nextFaqId']);
      const intFields = new Set(['uploadTimestamp', 'publishDate', 'uploadDate']);

      const data = JSON.parse(text, (key, value) => {
        // Convert Nat fields (only digits) to BigInt
        if (natFields.has(key) && typeof value === 'string' && /^\d+$/.test(value)) {
          return BigInt(value);
        }

        // Convert Int fields (optional minus sign + digits) to BigInt
        if (intFields.has(key) && typeof value === 'string' && /^-?\d+$/.test(value)) {
          return BigInt(value);
        }

        // Only convert actual blob fields (exact key match "blob")
        if (key === 'blob' && typeof value === 'string') {
          return ExternalBlob.fromURL(value);
        }

        // Return all other values unchanged
        return value;
      }) as ExportData;

      // Validate FAQ IDs are numeric
      if (data.faqs && Array.isArray(data.faqs)) {
        for (const faq of data.faqs) {
          if (typeof faq.id !== 'bigint') {
            toast.error('Invalid FAQ data: FAQ IDs must be numeric values');
            return;
          }
        }
      }

      // Validate nextFaqId and nextNewsId are present and numeric
      if (data.nextFaqId !== undefined && typeof data.nextFaqId !== 'bigint') {
        toast.error('Invalid data: nextFaqId must be a numeric value');
        return;
      }

      if (data.nextNewsId !== undefined && typeof data.nextNewsId !== 'bigint') {
        toast.error('Invalid data: nextNewsId must be a numeric value');
        return;
      }

      await importData.mutateAsync(data);
      toast.success('Data imported successfully');
      setSelectedFile(null);
    } catch (error) {
      toast.error('Failed to import data. Please check the file format.');
      console.error('Import error:', error);
    }
  };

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
          <CardTitle>Data Import</CardTitle>
          <CardDescription>Import backend data from JSON file</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="importFile">Select JSON File</Label>
            <Input
              id="importFile"
              type="file"
              accept=".json"
              onChange={handleFileSelect}
            />
            {selectedFile && (
              <p className="text-sm text-muted-foreground">
                Selected: {selectedFile.name}
              </p>
            )}
          </div>

          <Button
            onClick={handleImport}
            disabled={!selectedFile || importData.isPending}
            className="w-full"
          >
            {importData.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Importing...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Import Data
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </>
  );
}
