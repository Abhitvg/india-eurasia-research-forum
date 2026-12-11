'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

const SITE = 'https://www.indiaeurasia.org';
const LANGUAGES = [
  { code: 'en', short: 'EN', name: 'English', label: 'Read this page in English' },
  { code: 'hi', short: 'HI', name: 'हिन्दी', label: 'Read this page in Hindi' },
  { code: 'ru', short: 'RU', name: 'Русский', label: 'Read this page in Russian' },
] as const;

type Code = (typeof LANGUAGES)[number]['code'];

// Hindi and Russian are Google's translated copies of the English page, served from *.translate.goog.
const isGoogleCopy = () => window.location.hostname.endsWith('.translate.goog');

/** `large` is the version in the mobile menu; `light` is for the transparent header over the home photo. */
export default function LanguageSwitcher({ large = false, light = false }: { large?: boolean; light?: boolean }) {
  const pathname = usePathname() || '/';
  const [current, setCurrent] = useState<Code>('en');

  useEffect(() => {
    const target = isGoogleCopy() ? new URLSearchParams(window.location.search).get('_x_tr_tl') : null;
    if (target === 'hi' || target === 'ru') setCurrent(target); // eslint-disable-line react-hooks/set-state-in-effect -- known only in the browser
  }, [pathname]);

  const choose = (code: Code) => {
    // Always start from the English address, never from an already translated one.
    const page = `${SITE}${pathname}`;
    if (code !== 'en') {
      window.location.assign(`https://translate.google.com/translate?sl=en&tl=${code}&u=${encodeURIComponent(page)}`);
    } else if (isGoogleCopy()) {
      window.location.assign(page);
    } else if (/\btranslated-(ltr|rtl)\b/.test(document.documentElement.className)) {
      window.location.reload(); // translated by the browser itself
    }
  };

  return (
    // translate="no" stops the translator renaming the buttons (it once turned "HI" into the Russian for "Hello").
    <div role="group" aria-label="Language" translate="no" className={`notranslate flex items-center ${large ? 'gap-2' : 'gap-0.5'}`}>
      {LANGUAGES.map(({ code, short, name, label }) => (
        <button
          key={code}
          type="button"
          lang={code}
          onClick={() => choose(code)}
          aria-label={`${short}: ${label}`}
          aria-pressed={current === code}
          className={large
            ? `flex-1 py-3 rounded-xl text-xs font-black border transition-all ${current === code ? 'bg-[#1B3B5F] text-white border-[#1B3B5F]' : 'bg-white text-[#1B3B5F] border-gray-100 hover:border-[#1B3B5F]/30'}`
            : `px-2 py-1 rounded-full text-[10px] font-black transition-all ${current === code ? 'underline underline-offset-4' : ''} ${light ? 'text-white' : 'text-[#1B3B5F]'}`}
        >
          {large ? name : short}
        </button>
      ))}
    </div>
  );
}
