import { loadCSS } from './aem.js';

/**
 * Tax season FAQ accordion.
 *
 * Turns every <h3> question in a section styled "tax-faq" into a native
 * <details>/<summary> accordion item; the content between one question and
 * the next (or the CTA button) becomes the answer.
 *
 * Inside the Universal Editor the markup is left untouched so rich-text
 * editing keeps working (the CSS still styles the plain headings).
 */

const isInEditor = () => {
  try {
    return window.self !== window.top;
  } catch (e) {
    return true;
  }
};

const isStopNode = (el) => el.tagName === 'H1'
  || el.tagName === 'H2'
  || el.tagName === 'H3'
  || el.classList.contains('button-container')
  || el.querySelector('a.button');

function buildAccordion(container) {
  const questions = [...container.children].filter((el) => el.tagName === 'H3');
  if (!questions.length) return;

  const list = document.createElement('div');
  list.className = 'tax-faq-list';
  questions[0].before(list);

  questions.forEach((h3) => {
    const details = document.createElement('details');
    details.className = 'tax-faq-item';

    const summary = document.createElement('summary');
    const answer = document.createElement('div');
    answer.className = 'tax-faq-answer';

    let next = h3.nextElementSibling;
    while (next && next !== list && !isStopNode(next)) {
      const current = next;
      next = next.nextElementSibling;
      answer.append(current);
    }

    summary.append(h3);
    details.append(summary, answer);
    list.append(details);
  });
}

export default function decorateTaxFaq(main) {
  const sections = main.querySelectorAll('.section.tax-faq');
  if (!sections.length) return;

  loadCSS(`${window.hlx.codeBasePath}/styles/tax-faq.css`);

  if (isInEditor()) return;

  sections.forEach((section) => {
    if (section.dataset.taxFaqDecorated) return;
    section.dataset.taxFaqDecorated = 'true';

    // Questions may sit directly in the default-content wrapper (delivery)
    // or inside a rich-text wrapper (author preview).
    const containers = new Set(
      [...section.querySelectorAll('h3')].map((h3) => h3.parentElement),
    );
    containers.forEach(buildAccordion);
  });
}
