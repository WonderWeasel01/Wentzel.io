export function buildCvPdfFilename(language: 'da' | 'en'): string {
  return language === 'da'
    ? 'Alexander Wentzel - CV.pdf'
    : 'Alexander Wentzel - CV - Eng.pdf';
}

const INLINE_STYLE_PROPS = [
  'color',
  'background',
  'background-color',
  'background-image',
  'border',
  'border-top',
  'border-right',
  'border-bottom',
  'border-left',
  'border-color',
  'border-top-color',
  'border-right-color',
  'border-bottom-color',
  'border-left-color',
  'border-width',
  'border-style',
  'border-radius',
  'box-shadow',
  'font',
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'line-height',
  'letter-spacing',
  'text-align',
  'text-decoration',
  'text-decoration-color',
  'text-transform',
  'padding',
  'margin',
  'display',
  'width',
  'height',
  'max-width',
  'min-width',
  'min-height',
  'box-sizing',
  'white-space',
  'overflow',
  'list-style',
  'list-style-type',
  'vertical-align',
  'opacity',
  'position',
  'top',
  'left',
  'right',
  'bottom',
  'inset',
  'object-fit',
  'object-position',
  'flex',
  'flex-direction',
  'flex-wrap',
  'align-items',
  'justify-content',
  'gap',
  'row-gap',
  'column-gap',
  'grid-template-columns',
] as const;

function inlineComputedStyles(source: Element, target: Element) {
  if (source instanceof HTMLElement && target instanceof HTMLElement) {
    const computed = getComputedStyle(source);
    for (const prop of INLINE_STYLE_PROPS) {
      target.style.setProperty(prop, computed.getPropertyValue(prop));
    }
  }

  const sourceChildren = Array.from(source.children);
  const targetChildren = Array.from(target.children);
  for (let i = 0; i < sourceChildren.length; i += 1) {
    const nextTarget = targetChildren[i];
    if (nextTarget) inlineComputedStyles(sourceChildren[i], nextTarget);
  }
}

function stripUnsupportedColors(doc: Document) {
  doc.querySelectorAll('style').forEach((styleTag) => {
    const text = styleTag.textContent ?? '';
    if (/oklch|oklab|color-mix|lab\(|lch\(/i.test(text)) {
      styleTag.remove();
    }
  });

  doc.querySelectorAll('link[rel="stylesheet"]').forEach((link) => {
    link.remove();
  });
}

export async function downloadStructuredCvPdf(options: {
  element: HTMLElement;
  language: 'da' | 'en';
}): Promise<void> {
  const { element, language } = options;
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ]);

  const clone = element.cloneNode(true) as HTMLElement;
  inlineComputedStyles(element, clone);

  const host = document.createElement('div');
  host.setAttribute('data-cv-pdf-host', 'true');
  host.style.cssText = [
    'position: fixed',
    'left: -10000px',
    'top: 0',
    'width: 210mm',
    'background: #ffffff',
    'color: #111827',
    'pointer-events: none',
    'z-index: -1',
  ].join(';');
  host.appendChild(clone);
  document.body.appendChild(host);

  try {
    const canvas = await html2canvas(clone, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      onclone: (clonedDoc) => {
        stripUnsupportedColors(clonedDoc);
      },
    });

    const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const imgData = canvas.toDataURL('image/jpeg', 0.96);
    let imgWidth = pageWidth;
    let imgHeight = (canvas.height * imgWidth) / canvas.width;

    if (imgHeight > pageHeight) {
      imgHeight = pageHeight;
      imgWidth = (canvas.width * imgHeight) / canvas.height;
    }

    const x = (pageWidth - imgWidth) / 2;
    pdf.addImage(imgData, 'JPEG', x, 0, imgWidth, imgHeight);
    pdf.save(buildCvPdfFilename(language));
  } finally {
    host.remove();
  }
}
