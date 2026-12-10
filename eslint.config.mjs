import nextVitals from 'eslint-config-next/core-web-vitals';

const config = [
  { ignores: ['.next/**', 'node_modules/**', 'IERF_Content/**', 'next-env.d.ts'] },
  ...nextVitals,
  {
    rules: {
      // Plain <img> is intentional for editor-supplied URLs.
      '@next/next/no-img-element': 'off',
      'react/no-unescaped-entities': 'off',
    },
  },
];

export default config;
