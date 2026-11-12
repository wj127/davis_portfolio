import type { Locale } from '@/i18n/config';
import type { ResumeProfile } from '@/app/work-experience/cv/cv.types';
import { identityEN, identityES } from '@/app/work-experience/cv/identity';
import { universityOfBarcelonaEN, universityOfBarcelonaES } from '@/app/work-experience/cv/education';
import { hainokEN, hainokES } from '@/app/work-experience/cv/company-roles/hainok';
import { tryHackMeEN, tryHackMeES } from '@/app/work-experience/cv/company-roles/tryhackme';
import { proptexEN, proptexES } from '@/app/work-experience/cv/company-roles/proptex';
import { inAtlasEN, inAtlasES } from '@/app/work-experience/cv/company-roles/inAtlas';

// Experience is listed in reverse chronological order so the model receives the
// roles exactly as they must appear in the rendered resume.
const resumeProfiles: Record<Locale, ResumeProfile> = {
  en: {
    identity: identityEN,
    experience: [hainokEN, tryHackMeEN, proptexEN, inAtlasEN],
    education: [universityOfBarcelonaEN],
  },
  es: {
    identity: identityES,
    experience: [hainokES, tryHackMeES, proptexES, inAtlasES],
    education: [universityOfBarcelonaES],
  },
};

export const buildResumeProfile = (locale: Locale): ResumeProfile => resumeProfiles[locale];
