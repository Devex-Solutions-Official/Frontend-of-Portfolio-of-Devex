import { useState } from 'react';
import { ImagePlaceholder } from '../components/ui';
import { ProjectImageViewer } from './ProjectImageViewer';

export function ProjectMedia({ projectName, videoUrl, gallery }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = gallery[activeIndex] || gallery[0];
  return <section aria-label={`${projectName} media`} className="space-y-5">
    {videoUrl && <div className="overflow-hidden rounded-card border border-border bg-[#0A1324] shadow-[0_18px_50px_rgba(10,19,36,0.14)]">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 text-white">
        <span className="text-sm font-semibold">Project video</span>
        <span className="font-mono text-[10px] uppercase tracking-widest text-white/60">Media preview</span>
      </div>
      <video controls playsInline preload="metadata" className="block aspect-video w-full bg-black accent-[#60A5FA]" aria-label={`${projectName} project video`}>
        <source src={videoUrl} />
        Your browser does not support HTML video.
      </video>
    </div>}
    <div className="overflow-hidden rounded-card border border-border bg-bg">
      {activeImage ? <figure>
        <ProjectImageViewer projectName={projectName} gallery={gallery} activeIndex={activeIndex} onChange={setActiveIndex} />
        {activeImage.caption && <figcaption className="border-t border-border px-4 py-3 text-sm text-ink-muted">{activeImage.caption}</figcaption>}
      </figure> : <div className="aspect-[16/10]"><ImagePlaceholder label="Project screenshot, 1280 x 800" /></div>}
    </div>
    {gallery.length > 1 && <div role="group" aria-label={`${projectName} screenshot choices`} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {gallery.map((image, index) => <button key={image.file} type="button" aria-pressed={index === activeIndex}
        aria-label={`Show ${image.caption || `screenshot ${index + 1}`}`} onClick={() => setActiveIndex(index)}
        className={`min-h-11 overflow-hidden rounded-button border text-left text-xs font-semibold ${index === activeIndex ? 'border-accent bg-bg-soft text-ink' : 'border-border text-ink-muted'}`}>
        <img src={image.src} alt="" loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover object-top" />
        <span className="block truncate px-3 py-2">{image.caption || `Screenshot ${index + 1}`}</span>
      </button>)}
    </div>}
  </section>;
}
