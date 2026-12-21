import { Link } from 'react-router-dom';
import { Button, Card, Section } from '../components/ui';
import { SITE } from '../data/site';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

/**
 * Plain-language privacy policy reflecting only what the site actually does.
 */
export function PrivacyPage() {
  useDocumentTitle(`Privacy Policy — ${SITE.name}`, {
    description:
      'What information the Devex Solutions contact and review forms collect, including the limited anonymous site statistics we retain.',
    path: '/privacy',
  });

  return (
    <Section
      eyebrow="LEGAL"
      heading="Privacy Policy"
      headingAs="h1"
      description="What information this website collects and how it is used."
    >
      <div className="max-w-3xl space-y-6">
        <Card className="space-y-3">
          <h2 className="text-lg font-bold text-ink">Forms on this site</h2>
          <p className="text-base leading-relaxed text-ink-muted">
            The contact form collects your name, email address, selected service, and message so we
            can respond to your project inquiry. The client review form collects your name, email
            address, optional role or company, optional project name, star rating, and review
            message.
          </p>
        </Card>

        <Card className="space-y-3">
          <h2 className="text-lg font-bold text-ink">How review information is displayed</h2>
          <p className="text-base leading-relaxed text-ink-muted">
            Submitted reviews are held for moderation before appearing on the site. Your email
            address is never shown publicly on the reviews section.
          </p>
        </Card>

        <Card className="space-y-3">
          <h2 className="text-lg font-bold text-ink">Cookies and anonymous site statistics</h2>
          <p className="text-base leading-relaxed text-ink-muted">
            This site sets no tracking cookies and uses no third-party analytics. It counts broad
            actions such as project opens and contact submissions, and records browser performance
            samples. The statistics are daily totals kept for up to 30 days; they are not linked to
            an IP address, URL, search text, name, email, cookie, or device identifier.
          </p>
        </Card>

        {/* TODO: Confirm data retention period and deletion request workflow with the backend owner. */}

        <div>
          <Button as={Link} to="/" variant="secondary">
            Back to home
          </Button>
        </div>
      </div>
    </Section>
  );
}
