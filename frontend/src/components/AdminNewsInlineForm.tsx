import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, X } from 'lucide-react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { NewsItem, Variant_published_draft, PDFMetadata } from '../backend';
import { ExternalBlob } from '../backend';

interface AdminNewsInlineFormProps {
  editingNews: NewsItem | null;
  onSubmit: (
    id: bigint | null,
    title: string,
    titleES: string,
    content: string,
    contentES: string,
    status: Variant_published_draft,
    pdfMetadata: PDFMetadata | null
  ) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

export default function AdminNewsInlineForm({
  editingNews,
  onSubmit,
  onCancel,
  isSubmitting,
}: AdminNewsInlineFormProps) {
  const [title, setTitle] = useState('');
  const [titleES, setTitleES] = useState('');
  const [content, setContent] = useState('');
  const [contentES, setContentES] = useState('');
  const [status, setStatus] = useState<Variant_published_draft>(
    Variant_published_draft.draft
  );
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfFilename, setPdfFilename] = useState<string>('');
  const [existingPdfMetadata, setExistingPdfMetadata] = useState<PDFMetadata | null>(null);

  useEffect(() => {
    if (editingNews) {
      setTitle(editingNews.title);
      setTitleES(editingNews.titleES);
      setContent(editingNews.content);
      setContentES(editingNews.contentES);
      setStatus(editingNews.status);
      setExistingPdfMetadata(editingNews.pdfMetadata || null);
      setPdfFilename(editingNews.pdfMetadata?.filename || '');
      setPdfFile(null);
    } else {
      setTitle('');
      setTitleES('');
      setContent('');
      setContentES('');
      setStatus(Variant_published_draft.draft);
      setPdfFile(null);
      setPdfFilename('');
      setExistingPdfMetadata(null);
    }
  }, [editingNews]);

  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
      setPdfFilename(file.name);
      setExistingPdfMetadata(null);
    }
  };

  const handleRemovePdf = () => {
    setPdfFile(null);
    setPdfFilename('');
    setExistingPdfMetadata(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let pdfMetadata: PDFMetadata | null = null;

    if (pdfFile) {
      const arrayBuffer = await pdfFile.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      const blob = ExternalBlob.fromBytes(uint8Array);

      pdfMetadata = {
        filename: pdfFile.name,
        blob,
        uploadDate: BigInt(Date.now() * 1000000),
      };
    } else if (existingPdfMetadata) {
      pdfMetadata = existingPdfMetadata;
    }

    await onSubmit(
      editingNews?.id || null,
      title,
      titleES,
      content,
      contentES,
      status,
      pdfMetadata
    );
  };

  const isEditMode = !!editingNews;

  return (
    <Card className={isEditMode ? 'border-blue-500 bg-blue-50/50' : ''}>
      <CardHeader>
        <CardTitle>
          {isEditMode ? 'Edit News Item' : 'Create New News Item'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Tabs defaultValue="english" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="english">English</TabsTrigger>
              <TabsTrigger value="spanish">Spanish</TabsTrigger>
            </TabsList>

            <TabsContent value="english" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title (English)</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter news title in English"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Content (English)</Label>
                <div className="h-64">
                  <ReactQuill
                    theme="snow"
                    value={content}
                    onChange={setContent}
                    placeholder="Write your news content in English..."
                    className="h-48"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="spanish" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="titleES">Title (Spanish)</Label>
                <Input
                  id="titleES"
                  value={titleES}
                  onChange={(e) => setTitleES(e.target.value)}
                  placeholder="Enter news title in Spanish"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contentES">Content (Spanish)</Label>
                <div className="h-64">
                  <ReactQuill
                    theme="snow"
                    value={contentES}
                    onChange={setContentES}
                    placeholder="Write your news content in Spanish..."
                    className="h-48"
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={status}
              onValueChange={(value) =>
                setStatus(value as Variant_published_draft)
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={Variant_published_draft.draft}>
                  Draft
                </SelectItem>
                <SelectItem value={Variant_published_draft.published}>
                  Published
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pdf">PDF Attachment (Optional)</Label>
            {(pdfFilename || existingPdfMetadata) ? (
              <div className="flex items-center gap-2 p-3 border rounded-md bg-muted">
                <span className="flex-1 text-sm truncate">
                  {pdfFilename || existingPdfMetadata?.filename}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={handleRemovePdf}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Input
                  id="pdf"
                  type="file"
                  accept="application/pdf"
                  onChange={handlePdfUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('pdf')?.click()}
                  className="w-full"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload PDF
                </Button>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting} className="flex-1">
              {isSubmitting
                ? 'Saving...'
                : isEditMode
                  ? 'Update News Item'
                  : 'Create News Item'}
            </Button>
            {isEditMode && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
