import path from 'path';
import { fileURLToPath } from 'url';
import createNextIntlPlugin from 'next-intl/plugin';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: __dirname,
  },
  // The CV editorial brief is only read via fs at runtime, so file tracing would
  // otherwise exclude it from the serverless bundle on Vercel.
  outputFileTracingIncludes: {
    '/**': ['./src/app/work-experience/cv/briefing.md'],
  },
  sassOptions: {
    includePaths: [path.join(__dirname, 'src', 'styles')],
  },
};

export default withNextIntl(nextConfig);
