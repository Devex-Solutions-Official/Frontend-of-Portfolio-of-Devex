import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../../data/company';
import { Section } from '../ui';
import { useSiteContent } from '../../context/ContentContext';

/**
 * Centered accessible FAQ accordion with single-item open state,
 * 250ms height/opacity transition, accent hover tint, and keyboard navigation.
 */
export function FaqSection() {
  const { content } = useSiteContent();
  const items = Array.isArray(content.faqItems) ? content.faqItems : FAQ_ITEMS;
  const [openId, setOpenId] = useState(items[0]?.id ?? null);
  const buttonRefs = useRef([]);
  useEffect(() => {
    if (!items.some((item) => item.id === openId)) setOpenId(items[0]?.id ?? null);
  }, [items, openId]);

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  const handleKeyDown = (event, index) => {
    const count = items.length;
    if (!count) return;
    let nextIndex = null;

    if (event.key === 'ArrowDown') {
      nextIndex = (index + 1) % count;
    } else if (event.key === 'ArrowUp') {
      nextIndex = (index - 1 + count) % count;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = count - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      buttonRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <Section
      id="faq"
      eyebrow="FAQ"
      heading={content.faqHeading || 'Frequently asked questions'}
      description={content.faqDescription || 'Plain answers on how we work, project timelines, and post-launch support.'}
      align="center"
      soft
    >
      <div className="max-w-[780px] mx-auto divide-y divide-[#243B63] border border-[#243B63] bg-[#111E36] rounded-card overflow-hidden">
        {items.map((item, index) => {
          const isOpen = openId === item.id;
          const buttonId = `faq-btn-${item.id}`;
          const panelId = `faq-panel-${item.id}`;

          return (
            <div
              key={item.id}
              className={`border-l-[3px] transition-colors duration-[250ms] ease-out ${
                isOpen ? 'border-l-[#3B82F6] bg-[#152440]' : 'border-l-transparent'
              }`}
            >
              <h3 className="text-base md:text-lg font-semibold text-[#F8FAFC]">
                <button
                  ref={(el) => {
                    buttonRefs.current[index] = el;
                  }}
                  type="button"
                  id={buttonId}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(item.id)}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                  className="w-full min-h-[56px] px-6 py-4 flex items-center justify-between gap-4 text-left text-[#F8FAFC] transition-[background-color,color] duration-[200ms] ease-out hover:bg-[#172745] hover:text-[#7CB3FF] focus-visible:bg-[#172745] focus-visible:text-[#7CB3FF]"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    size={20}
                    aria-hidden="true"
                    className={`shrink-0 transition-[transform,color] duration-[250ms] ease-out ${
                      isOpen ? 'rotate-180 text-[#7CB3FF]' : 'text-[#B4C6E0]'
                    }`}
                  />
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                aria-hidden={!isOpen}
                className={`grid transition-[grid-template-rows,opacity,visibility] duration-[250ms] ease-out ${
                  isOpen
                    ? 'grid-rows-[1fr] opacity-100 visible'
                    : 'grid-rows-[0fr] opacity-0 invisible'
                }`}
              >
                <div className="overflow-hidden">
                  <p className="px-6 pb-5 pr-10 text-sm md:text-base leading-[1.6] text-[#B4C6E0] text-left">
                    {item.answer}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
