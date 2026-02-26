import { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { useGetCarouselImages, useUploadCarouselImage, useReorderCarouselImages, useDeleteCarouselImage } from '../hooks/useQueries';
import { Loader2, Upload, Trash2, ChevronUp, ChevronDown, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import { ExternalBlob } from '../backend';

export default function ImagesPage() {
  const { data: images, isLoading: imagesLoading } = useGetCarouselImages();
  const uploadImage = useUploadCarouselImage();
  const reorderImages = useReorderCarouselImages();
  const deleteImage = useDeleteCarouselImage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    try {
      setUploadProgress(0);

      // Convert image to webp format
      const webpBlob = await convertToWebP(file);
      
      // Create ExternalBlob with upload progress tracking
      const blob = ExternalBlob.fromBytes(new Uint8Array(await webpBlob.arrayBuffer())).withUploadProgress(
        (percentage) => setUploadProgress(percentage)
      );

      const id = `img-${Date.now()}`;
      const order = BigInt(images ? images.length : 0);
      const filename = file.name.replace(/\.[^/.]+$/, '.webp');

      await uploadImage.mutateAsync({ id, order, filename, blob });
      toast.success('Image uploaded successfully');
      setUploadProgress(0);

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error('Failed to upload image');
      setUploadProgress(0);
    }
  };

  const convertToWebP = async (file: File): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Failed to convert image to WebP'));
            }
          },
          'image/webp',
          0.9
        );
      };

      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  };

  const handleMoveUp = async (index: number) => {
    if (!images || index === 0) return;

    const newOrder = [...images];
    [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];

    try {
      await reorderImages.mutateAsync(newOrder.map((img) => img.id));
      toast.success('Image order updated');
    } catch (error) {
      toast.error('Failed to reorder images');
    }
  };

  const handleMoveDown = async (index: number) => {
    if (!images || index === images.length - 1) return;

    const newOrder = [...images];
    [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];

    try {
      await reorderImages.mutateAsync(newOrder.map((img) => img.id));
      toast.success('Image order updated');
    } catch (error) {
      toast.error('Failed to reorder images');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this image?')) return;

    try {
      await deleteImage.mutateAsync(id);
      toast.success('Image deleted successfully');
    } catch (error) {
      toast.error('Failed to delete image');
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Upload className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle>Upload Images</CardTitle>
              <CardDescription>
                Add images to the carousel on the landing page
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="imageUpload">Select Image</Label>
            <Input
              ref={fileInputRef}
              id="imageUpload"
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              disabled={uploadImage.isPending}
            />
            <p className="text-xs text-muted-foreground">
              Images will be automatically converted to WebP format for optimal performance
            </p>
          </div>

          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Uploading...</span>
                <span className="font-medium">{uploadProgress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Images List */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <ImageIcon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle>Carousel Images</CardTitle>
              <CardDescription>
                {imagesLoading
                  ? 'Loading images...'
                  : `${images?.length || 0} image${images?.length === 1 ? '' : 's'} in carousel`}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {imagesLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : images && images.length > 0 ? (
            <div className="space-y-4">
              {images.map((image, index) => (
                <Card key={image.id}>
                  <CardContent className="flex items-center gap-4 p-4">
                    {/* Image Preview */}
                    <div className="h-24 w-32 flex-shrink-0 overflow-hidden rounded-lg border">
                      <img
                        src={image.blob.getDirectURL()}
                        alt={image.filename}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    {/* Image Info */}
                    <div className="flex-1 space-y-1">
                      <p className="font-medium">{image.filename}</p>
                      <p className="text-sm text-muted-foreground">
                        Position: {index + 1} of {images.length}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleMoveUp(index)}
                        disabled={index === 0 || reorderImages.isPending}
                        title="Move up"
                      >
                        <ChevronUp className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleMoveDown(index)}
                        disabled={index === images.length - 1 || reorderImages.isPending}
                        title="Move down"
                      >
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => handleDelete(image.id)}
                        disabled={deleteImage.isPending}
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-muted-foreground">
              <ImageIcon className="mx-auto mb-4 h-12 w-12 opacity-50" />
              <p>No images uploaded yet</p>
              <p className="mt-2 text-sm">Upload your first image to get started</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
