import { Github, Linkedin, User } from 'lucide-react';
import { ABOUT_PRINCIPLES, TEAM_MEMBERS } from '../../data/company';
import { useRevealOnce } from '../../hooks/useDocumentTitle';
import { ImagePlaceholder, Section } from '../ui';
import { useSiteContent } from '../../context/ContentContext';
import { safeExternalUrl } from '../../utils/urls';

/**
 * Editorial About section:
 * - Left (55% desktop): mono kicker, underlined headline, two editable paragraphs,
 *   and 3-row hairline principles list.
 * - Right (45% desktop): side-by-side founder cards with 4:5 portrait placeholder,
 *   accent-tinted offset frame, name, role, LinkedIn/GitHub icon links, and closing line.
 */
export function AboutSection() {
  const { content } = useSiteContent();
  const rowReveal = useRevealOnce();
  const principles = Array.isArray(content.aboutPrinciples) ? content.aboutPrinciples : ABOUT_PRINCIPLES;
  const members = Array.isArray(content.teamMembers) ? content.teamMembers : TEAM_MEMBERS;

  return (
    <Section id="about" wide>
      <div
        ref={rowReveal.ref}
        className={`grid grid-cols-1 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)] gap-10 lg:gap-12 xl:gap-14 items-start reveal-card ${
          rowReveal.revealed ? 'is-visible' : ''
        }`}
      >
        <div className="text-left">
          <p className="eyebrow mb-3">{content.aboutEyebrow || 'ABOUT DEVEX'}</p>

          <h2 className="text-ink">
            {content.aboutHeading || 'A small team that'}{' '}
            <span className="underline decoration-accent decoration-[3px] md:decoration-[4px] underline-offset-[6px]">
              {content.aboutHeadingAccent || 'builds your software directly'}
            </span>
            .
          </h2>

          <div className="mt-5 space-y-4 text-base md:text-[17px] leading-[1.65] text-ink-muted">
            <p>
              {content.aboutDescription || 'Devex Solutions is a two-person software house based in Lahore, Pakistan. We build and deploy websites, e-commerce stores, custom web applications, and AI tools for growing businesses in Pakistan and internationally.'}
            </p>
            <p>
              {content.aboutSecondDescription || 'You work directly with the people planning, designing, and writing your software—from the first conversation through production launch.'}
            </p>
          </div>

          <ul className="mt-8 border-t border-b border-border divide-y divide-border">
            {principles.map((principle, index) => (
              <li
                key={`${principle.title}-${index}`}
                className="group px-3 py-4 flex items-start gap-4 transition-colors duration-200 ease-out hover:bg-bg-soft/80"
              >
                <span className="font-mono text-xs font-semibold text-accent pt-1 shrink-0">
                  {principle.number || String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-ink transition-colors duration-200 ease-out group-hover:text-accent">
                    {principle.title}
                  </h3>
                  <p className="mt-1 text-sm leading-[1.55] text-ink-muted">
                    {principle.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="text-left">
          <div className="grid grid-cols-1 min-[480px]:grid-cols-2 gap-6">
            {members.map((member, index) => {
              const linkedin = safeExternalUrl(member.linkedin);
              const github = safeExternalUrl(member.github);
              const hasLinkedIn = Boolean(linkedin);
              const hasGitHub = Boolean(github);

              return (
                <article key={`${member.name}-${index}`} className="flex flex-col">
                  {/* Soft accent-tinted offset frame behind portrait */}
                  <div className="relative pb-2.5 pr-2.5">
                    <div
                      aria-hidden="true"
                      className="absolute top-2.5 left-2.5 right-0 bottom-0 rounded-[16px] bg-bg-soft border-2 border-[#B3CEFA] pointer-events-none"
                    />
                    <div className="relative z-10 aspect-[4/5] rounded-[16px] overflow-hidden border border-border bg-bg-soft">
                      {member.image ? (
                        <img
                          src={member.image}
                          alt={member.imageAlt || `${member.name}, ${member.role}`}
                          width={800}
                          height={1000}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover object-top block"
                        />
                      ) : (
                        <ImagePlaceholder label="Founder photo, 800 x 1000" icon={User} />
                      )}
                    </div>
                  </div>

                  <div className="mt-4">
                    <h3 className="text-base sm:text-lg font-bold text-ink">{member.name}</h3>
                    <p className="mt-1 text-sm text-ink-muted">{member.role}</p>

                    <div className="mt-2.5 flex items-center gap-2">
                      <a
                        href={hasLinkedIn ? linkedin : '#about'}
                        target={hasLinkedIn ? '_blank' : undefined}
                        rel={hasLinkedIn ? 'noopener noreferrer' : undefined}
                        onClick={hasLinkedIn ? undefined : (event) => event.preventDefault()}
                        aria-label={`${member.name} on LinkedIn${hasLinkedIn ? '' : ' (profile link placeholder)'}`}
                        className="inline-flex items-center justify-center w-11 h-11 rounded-button border border-border bg-bg-soft text-ink-muted hover:border-accent hover:text-accent transition-colors duration-150 ease-out"
                      >
                        <Linkedin size={16} aria-hidden="true" />
                      </a>
                      <a
                        href={hasGitHub ? github : '#about'}
                        target={hasGitHub ? '_blank' : undefined}
                        rel={hasGitHub ? 'noopener noreferrer' : undefined}
                        onClick={hasGitHub ? undefined : (event) => event.preventDefault()}
                        aria-label={`${member.name} on GitHub${hasGitHub ? '' : ' (profile link placeholder)'}`}
                        className="inline-flex items-center justify-center w-11 h-11 rounded-button border border-border bg-bg-soft text-ink-muted hover:border-accent hover:text-accent transition-colors duration-150 ease-out"
                      >
                        <Github size={16} aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="mt-5 text-sm text-ink-muted">
            {content.aboutClosing || 'You work directly with the people who build it.'}
          </p>
        </div>
      </div>
    </Section>
  );
}
