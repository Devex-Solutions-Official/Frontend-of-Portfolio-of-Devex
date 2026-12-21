import {
  AboutSection,
  ContactSection,
  FaqSection,
  HeroSection,
  ProcessSection,
  ProjectStartTimeline,
  ReviewsSection,
  ServicesSection,
  TechStackSection,
  WorkSection,
} from '../components/sections';
import { SITE } from '../data/site';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSiteContent } from '../context/ContentContext';
import { PROJECTS } from '../data/projects';

/**
 * Single-page portfolio home assembling all public sections.
 */
export function HomePage() {
  const { content } = useSiteContent();
  useDocumentTitle(`${SITE.name} — ${SITE.tagline}`, {
    description:
      'Devex Solutions is a software house in Lahore, Pakistan building websites, web applications, e-commerce stores, and AI solutions for growing businesses.',
    path: '/',
  });

  return (
    <>
      <HeroSection />
      <ServicesSection />
      <WorkSection projects={Array.isArray(content.projects) ? content.projects : PROJECTS} />
      <ProcessSection />
      <ProjectStartTimeline />
      <TechStackSection groups={content.techStack} heading={content.techStackHeading} description={content.techStackDescription} />
      <AboutSection />
      <FaqSection />
      <ReviewsSection />
      <ContactSection />
    </>
  );
}
