import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryFrame } from '../types/siteContent';
import { ResilientImage } from './ResilientImage';

interface GalleryLightboxProps {
  frames: GalleryFrame[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export function GalleryLightbox({
  frames,
  activeIndex,
  onClose,
  onNavigate,
}: GalleryLightboxProps) {
  const isOpen = activeIndex !== null && frames[activeIndex] !== undefined;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight') {
        onNavigate((activeIndex + 1) % frames.length);
      } else if (event.key === 'ArrowLeft') {
        onNavigate((activeIndex - 1 + frames.length) % frames.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, activeIndex, frames.length, onClose, onNavigate]);

  if (!isOpen || activeIndex === null) return null;

  const frame = frames[activeIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={frame.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 p-4 backdrop-blur-md md:p-8"
      onClick={onClose}
    >
      <div
        className="glass-panel relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="glass-toolbar flex items-center justify-between gap-4 rounded-t-3xl border-x-0 border-t-0 px-6 py-4">
          <div className="flex min-w-0 items-center gap-3 text-xs text-muted-foreground">
            <span className="font-mono tabular-nums text-cyber">
              0{activeIndex + 1} / 0{frames.length}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{frame.location}</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="hidden truncate font-mono sm:inline">{frame.cameraMeta}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close gallery preview"
            className="btn-hacker-outline !min-h-[40px] !w-10 !p-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center justify-center bg-background/60">
          <ResilientImage
            src={frame.src}
            alt={frame.alt}
            className="max-h-[62vh] w-full object-contain"
          />

          <button
            type="button"
            onClick={() => onNavigate((activeIndex - 1 + frames.length) % frames.length)}
            aria-label="Previous frame"
            className="btn-hacker-outline !absolute left-3 top-1/2 !min-h-[44px] !w-11 -translate-y-1/2 !p-0"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate((activeIndex + 1) % frames.length)}
            aria-label="Next frame"
            className="btn-hacker-outline !absolute right-3 top-1/2 !min-h-[44px] !w-11 -translate-y-1/2 !p-0"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="glass-toolbar flex flex-col justify-between gap-3 rounded-b-3xl border-x-0 border-b-0 px-6 py-5 md:flex-row md:items-center">
          <div className="min-w-0">
            <h3 className="font-display text-xl font-semibold text-foreground">
              {frame.title}
            </h3>
            <p className="mt-1 text-sm font-light text-muted-foreground">
              {frame.story}
            </p>
          </div>
          <p className="shrink-0 font-mono text-xs text-cyber/85">{frame.alt}</p>
        </div>
      </div>
    </div>
  );
}
