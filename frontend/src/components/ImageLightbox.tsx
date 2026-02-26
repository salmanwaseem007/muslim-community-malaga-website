import { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';

interface ImageLightboxProps {
  images: Array<{ id: string; url: string; filename: string }>;
  initialIndex: number;
  isOpen: boolean;
  onClose: () => void;
}

export default function ImageLightbox({ images, initialIndex, isOpen, onClose }: ImageLightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  // Minimum swipe distance (in px)
  const minSwipeDistance = 50;

  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        handlePrevious();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    // Prevent body scroll when lightbox is open
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, currentIndex]);

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < images.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;

    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      handleNext();
    } else if (isRightSwipe) {
      handlePrevious();
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  const currentImage = images[currentIndex];
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === images.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={handleBackdropClick}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Close Button */}
      <Button
        onClick={onClose}
        variant="ghost"
        size="icon"
        className="absolute right-4 top-4 z-10 h-10 w-10 rounded-full bg-black/50 text-white transition-all hover:bg-black/70 md:h-12 md:w-12"
        aria-label="Close lightbox"
      >
        <X className="h-5 w-5 md:h-6 md:w-6" />
      </Button>

      {/* Previous Button */}
      <Button
        onClick={handlePrevious}
        disabled={isFirst}
        variant="ghost"
        size="icon"
        className="absolute left-2 z-10 h-12 w-12 rounded-full bg-black/30 text-white transition-all hover:bg-black/60 disabled:cursor-not-allowed disabled:opacity-30 md:left-4 md:h-14 md:w-14"
        aria-label="Previous image"
      >
        <ChevronLeft className="h-6 w-6 md:h-8 md:w-8" />
      </Button>

      {/* Next Button */}
      <Button
        onClick={handleNext}
        disabled={isLast}
        variant="ghost"
        size="icon"
        className="absolute right-2 z-10 h-12 w-12 rounded-full bg-black/30 text-white transition-all hover:bg-black/60 disabled:cursor-not-allowed disabled:opacity-30 md:right-4 md:h-14 md:w-14"
        aria-label="Next image"
      >
        <ChevronRight className="h-6 w-6 md:h-8 md:w-8" />
      </Button>

      {/* Image Container */}
      <div className="relative flex h-full w-full items-center justify-center p-4 md:p-8">
        <img
          src={currentImage.url}
          alt={currentImage.filename}
          className="max-h-full max-w-full object-contain transition-opacity duration-300"
          style={{ userSelect: 'none' }}
        />
      </div>

      {/* Image Counter */}
      <div className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full bg-black/50 px-4 py-2 text-sm text-white md:text-base">
        {currentIndex + 1} / {images.length}
      </div>
    </div>
  );
}
