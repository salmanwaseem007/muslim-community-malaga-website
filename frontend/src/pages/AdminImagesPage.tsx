import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useGetCarouselImages, useUploadCarouselImage, useReorderCarouselImages, useDeleteCarouselImage } from '../hooks/useQueries';
import { ExternalBlob } from '../backend';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { ArrowLeft, Loader2, Upload, ArrowUp, ArrowDown, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminImagesPage() {
  const { data: images = [], isLoading } = useGetCarouselImages();
  const uploadImage = useUploadCarouselImage();
  const reorderImages = useReorderCarouselImages();
  const deleteImage = useDeleteCarouselImage();

  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const img = new Image();
      const reader = new FileReader();

      reader.onload = (event) => {
        img.onload = async () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;

          ctx.drawImage(img, 0, 0);

          canvas.toBlob(
            async (blob) => {
              if (!blob) return;

              const arrayBuffer = await blob.arrayBuffer();
              const uint8Array = new Uint8Array(arrayBuffer);
              const externalBlob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
                setUploadProgress(percentage);
              });

              const id = `img-${Date.now()}`;
              const order = BigInt(images.length);

              await uploadImage.mutateAsync({
                id,
                order,
                filename: file.name.replace(/\.[^/.]+$/, '.webp'),
                blob: externalBlob,
              });

              toast.success('Image uploaded successfully');
              setUploadProgress(0);
              e.target.value = '';
            },
            'image/webp',
            0.9
          );
        };
        img.src = event.target?.result as string;
      };

      reader.readAsDataURL(file);
    } catch (error) {
      toast.error('Failed to upload image');
      console.error('Upload error:', error);
      setUploadProgress(0);
    }
  };

  const handleMoveUp = async (index: number) => {
    if (index === 0) return;

    const newOrder = [...images];
    [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];

    try {
      await reorderImages.mutateAsync(newOrder.map((img) => img.id));
      toast.success('Image order updated');
    } catch (error) {
      toast.error('Failed to reorder images');
      console.error('Reorder error:', error);
    }
  };

  const handleMoveDown = async (index: number) => {
    if (index === images.length - 1) return;

    const newOrder = [...images];
    [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];

    try {
      await reorderImages.mutateAsync(newOrder.map((img) => img.id));
      toast.success('Image order updated');
    } catch (error) {
      toast.error('Failed to reorder images');
      console.error('Reorder error:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this image?')) {
      try {
        await deleteImage.mutateAsync(id);
        toast.success('Image deleted successfully');
      } catch (error) {
        toast.error('Failed to delete image');
        console.error('Delete error:', error);
      }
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
          <CardTitle>Carousel Images</CardTitle>
          <CardDescription>Manage homepage carousel images</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="imageUpload">Upload New Image</Label>
            <Input
              id="imageUpload"
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              disabled={uploadImage.isPending}
            />
            {uploadProgress > 0 && uploadProgress < 100 && (
              <p className="text-sm text-muted-foreground">Upload progress: {uploadProgress}%</p>
            )}
          </div>

          <div className="space-y-4">
            {images.map((image, index) => (
              <div key={image.id} className="flex items-center gap-4 rounded-lg border p-4">
                <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded bg-muted">
                  <img
                    src={image.blob.getDirectURL()}
                    alt={image.filename}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <p className="font-medium">{image.filename}</p>
                  <p className="text-sm text-muted-foreground">Order: {Number(image.order) + 1}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleMoveUp(index)}
                    disabled={index === 0 || reorderImages.isPending}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleMoveDown(index)}
                    disabled={index === images.length - 1 || reorderImages.isPending}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(image.id)}
                    disabled={deleteImage.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </>
  );
}
