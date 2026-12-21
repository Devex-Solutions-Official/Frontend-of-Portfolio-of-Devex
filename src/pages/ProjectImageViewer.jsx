import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';

export function ProjectImageViewer({ projectName, gallery, activeIndex, onChange }) {
  const openerRef = useRef(null);
  const dialogRef = useRef(null);
  const [open, setOpen] = useState(false);
  const image = gallery[activeIndex];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      try {
        dialog.showModal();
      } catch (error) {
        if (import.meta.env.DEV) console.error('Unable to open project image viewer:', error);
        setOpen(false);
      }
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const step = (direction) => onChange((activeIndex + direction + gallery.length) % gallery.length);
  return <>
    <button ref={openerRef} type="button" onClick={() => setOpen(true)} aria-label={`Expand ${image.caption || 'project screenshot'}`}
      className="group relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden bg-bg-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
      <img src={image.src} alt={image.alt} width={image.width} height={image.height} decoding="async"
        className={`block h-full w-full ${image.type === 'mobile' ? 'object-contain p-4' : 'object-cover object-top'}`} />
      <span className="absolute bottom-3 right-3 inline-flex min-h-10 items-center gap-2 rounded-full bg-slate-950/85 px-3 text-xs font-semibold text-white opacity-90 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100">
        <Maximize2 size={14} aria-hidden="true" /> View larger
      </span>
    </button>
    <dialog ref={dialogRef} aria-label={`${projectName} image viewer`} onClose={() => setOpen(false)}
      className="m-auto max-h-[92dvh] w-[min(96vw,1200px)] max-w-none rounded-2xl border border-white/15 bg-[#081324] p-3 text-white shadow-2xl backdrop:bg-black/85 sm:p-5">
      <div className="flex items-center justify-between gap-4 pb-3">
        <p className="min-w-0 truncate text-sm font-semibold">{image.caption || `${projectName} screenshot ${activeIndex + 1}`}</p>
        <button type="button" autoFocus onClick={() => setOpen(false)} aria-label="Close image viewer"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-white/20 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400">
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <div className="relative flex max-h-[78dvh] items-center justify-center">
        {gallery.length > 1 && <button type="button" aria-label="Previous screenshot" onClick={() => step(-1)}
          className="absolute left-2 z-10 grid h-11 w-11 place-items-center rounded-full bg-black/65 hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"><ChevronLeft aria-hidden="true" /></button>}
        <img src={image.src} alt={image.alt} width={image.width} height={image.height} decoding="async" className="max-h-[78dvh] max-w-full object-contain" />
        {gallery.length > 1 && <button type="button" aria-label="Next screenshot" onClick={() => step(1)}
          className="absolute right-2 z-10 grid h-11 w-11 place-items-center rounded-full bg-black/65 hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"><ChevronRight aria-hidden="true" /></button>}
      </div>
      <p className="pt-3 text-center text-xs text-white/70">{activeIndex + 1} of {gallery.length}</p>
    </dialog>
  </>;
}
