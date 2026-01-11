import { useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface Image {
  url: string;
  title: string;
  description?: string;
}

interface ImageCarouselProps {
  images: Image[];
}

export function ImageCarousel({ images }: ImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  if (!images || images.length === 0) return null;

  const itemWidth = 280; // Width of each card + gap

  const goToPrevious = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => Math.min(images.length - 1, prev + 1));
  };

  // Handle mouse/touch drag
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - containerRef.current.offsetLeft);
    setScrollLeft(containerRef.current.scrollLeft);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!containerRef.current) return;
    setIsDragging(true);
    setStartX(e.touches[0].pageX - containerRef.current.offsetLeft);
    setScrollLeft(containerRef.current.scrollLeft);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !containerRef.current) return;
    e.preventDefault();
    const x = e.pageX - containerRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    containerRef.current.scrollLeft = scrollLeft - walk;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || !containerRef.current) return;
    const x = e.touches[0].pageX - containerRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    containerRef.current.scrollLeft = scrollLeft - walk;
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // Scroll to current index
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        left: currentIndex * itemWidth,
        behavior: 'smooth'
      });
    }
  }, [currentIndex]);

  return (
    <div className="relative w-full mt-2 overflow-hidden">
      {/* Navigation Buttons - Only show if more than 2 items and on larger screens */}
      {images.length > 2 && (
        <>
          <button
            onClick={goToPrevious}
            disabled={currentIndex === 0}
            className={cn(
              "absolute left-2 top-1/2 -translate-y-1/2 z-10",
              "w-8 h-8 rounded-full bg-black/60 hover:bg-black/80",
              "flex items-center justify-center transition-all",
              "disabled:opacity-30 disabled:cursor-not-allowed",
              "shadow-lg",
              "hidden sm:flex"
            )}
            aria-label="Previous image"
          >
            <ChevronLeft className="w-5 h-5 text-white" />
          </button>
          <button
            onClick={goToNext}
            disabled={currentIndex >= images.length - 2}
            className={cn(
              "absolute right-2 top-1/2 -translate-y-1/2 z-10",
              "w-8 h-8 rounded-full bg-black/60 hover:bg-black/80",
              "flex items-center justify-center transition-all",
              "disabled:opacity-30 disabled:cursor-not-allowed",
              "shadow-lg",
              "hidden sm:flex"
            )}
            aria-label="Next image"
          >
            <ChevronRight className="w-5 h-5 text-white" />
          </button>
        </>
      )}

      {/* Scrollable Container */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={cn(
          "flex gap-3 overflow-x-auto scrollbar-hide",
          "snap-x snap-mandatory scroll-smooth",
          isDragging ? "cursor-grabbing" : "cursor-grab",
          "pb-2"
        )}
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {images.map((image, index) => (
          <div
            key={index}
            className="flex-shrink-0 snap-start w-[85%] sm:w-[260px]"
          >
            <div className="rounded-xl overflow-hidden bg-white shadow-md hover:shadow-lg transition-shadow">
              {/* Image */}
              <div className="relative aspect-video bg-gray-100">
                <img
                  src={image.url}
                  alt={image.title}
                  className="w-full h-full object-cover"
                  draggable={false}
                  onError={(e) => {
                    e.currentTarget.src = "/placeholder.svg";
                  }}
                />
              </div>

              {/* Info */}
              <div className="p-3 bg-white">
                <h3 className="text-foreground text-sm font-semibold line-clamp-1">
                  {image.title}
                </h3>
                {image.description && (
                  <p className="text-muted-foreground text-xs mt-1 line-clamp-2">
                    {image.description}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Dots Indicator */}
      {images.length > 1 && (
        <div className="flex justify-center gap-1.5 mt-2">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={cn(
                "w-2 h-2 rounded-full transition-all",
                Math.abs(index - currentIndex) === 0
                  ? "bg-white w-4"
                  : Math.abs(index - currentIndex) === 1
                  ? "bg-white/70"
                  : "bg-white/30 hover:bg-white/50"
              )}
              aria-label={`Go to image ${index + 1}`}
            />
          ))}
        </div>
      )}

      {/* Swipe Hint for Mobile */}
      {images.length > 1 && (
        <p className="text-white/40 text-xs text-center mt-2 sm:hidden">
          👆 Swipe to see more
        </p>
      )}
    </div>
  );
}
