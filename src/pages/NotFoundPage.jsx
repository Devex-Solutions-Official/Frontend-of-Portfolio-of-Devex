import { Link } from 'react-router-dom';
import { Button, Section } from '../components/ui';
import { SITE } from '../data/site';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

/**
 * 404 fallback page for unknown routes or project slugs.
 */
export function NotFoundPage() {
  useDocumentTitle(`Page not found — ${SITE.name}`, {
    description: 'The requested page could not be found on Devex Solutions.',
    path: '/404',
    noindex: true,
  });

  return (
    <Section
      eyebrow="404"
      heading="Page not found"
      headingAs="h1"
      description="The page you are looking for does not exist or may have moved."
    >
      <div className="flex flex-wrap gap-3">
        <Button as={Link} to="/" variant="primary">
          Back to home
        </Button>
        <Button as={Link} to="/#contact" variant="secondary">
          Contact us
        </Button>
      </div>
    </Section>
  );
}
