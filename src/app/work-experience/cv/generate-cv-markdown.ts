import fs from 'node:fs';
import path from 'node:path';
import { getTranslations } from 'next-intl/server';
import { anthropic } from '@/lib/anthropic';
import type { Locale } from '@/i18n/config';
import type { GenerateCvMarkdownParams } from '@/app/work-experience/cv/cv.types';
import { buildResumeProfile } from '@/app/work-experience/cv/resume-profile';
import {
  softSkillKeys,
  technicalSkills,
  type SoftSkillCategory,
  type TechnicalSkillCategory,
} from '@/app/work-experience/cv/skills';

const CV_MODEL = 'claude-opus-4-8';
const MAX_TOKENS = 8192;

const LOCALE_LANGUAGE_NAME: Record<Locale, 'English' | 'Spanish'> = {
  en: 'English',
  es: 'Spanish',
};

// The editorial brief is authored as Markdown next to this module and injected
// verbatim into the prompt. Read once at module load; next.config.mjs traces the
// file into the serverless bundle via outputFileTracingIncludes.
const TECH_LEAD_RESUME_BRIEF = fs.readFileSync(
  path.join(process.cwd(), 'src', 'app', 'work-experience', 'cv', 'briefing.md'),
  'utf-8',
);

// Compose a localized skills map keyed by the translated category label. Technical
// skills come straight from the language-agnostic lists; soft skills are resolved
// from their translation keys, so the CV picks up the right language automatically.
const buildLocalizedSkills = async (locale: Locale) => {
  const translations = await getTranslations({ locale, namespace: 'Skills' });
  const localizedSkills: Record<string, readonly string[]> = {};

  (Object.keys(technicalSkills) as TechnicalSkillCategory[]).forEach((category) => {
    localizedSkills[translations(`categories.${category}`)] = technicalSkills[category];
  });

  (Object.keys(softSkillKeys) as SoftSkillCategory[]).forEach((category) => {
    localizedSkills[translations(`categories.${category}`)] = softSkillKeys[category].map((skillKey) =>
      translations(`soft.${skillKey}`),
    );
  });

  return localizedSkills;
};

// The candidate data is the per-locale facts profile (identity, experience,
// education) plus the general skills inventory as a supplementary cross-reference
// layer alongside each role's own `technologies` list.
const buildSourceContent = async (locale: Locale) => {
  const resumeProfile = buildResumeProfile(locale);
  const skillsInventory = await buildLocalizedSkills(locale);

  return JSON.stringify({ ...resumeProfile, skillsInventory }, null, 2);
};

const buildInstructions = ({
  locale,
  sourceContent,
  jobDescription,
}: {
  locale: Locale;
  sourceContent: string;
  jobDescription?: string;
}) => {
  const languageName = LOCALE_LANGUAGE_NAME[locale];

  return `
<role>
You are an expert technical resume writer specialising in senior
software-engineering and Technical Lead hiring.
</role>

<objective>
Generate a professional ATS-friendly resume for a Technical Lead.

The candidate must be positioned primarily as a hands-on Technical Lead:
a strong software engineer who has grown into architecture, technical
ownership, mentoring and leadership while continuing to write and
maintain production software.
</objective>

<context>
Today's date is ${new Date().toISOString().slice(0, 10)}.
Use it to calculate durations for roles marked as current and to anchor any
relative time references in the candidate data.
</context>

<candidate_data>
The JSON below is the ONLY source of truth about the candidate.

${sourceContent}
</candidate_data>

${
  jobDescription
    ? `
<target_job>
${jobDescription}
</target_job>
`
    : ''
}

<editorial_brief>
${TECH_LEAD_RESUME_BRIEF}
</editorial_brief>

<truthfulness>
Never invent or infer unsupported:
- technologies
- responsibilities
- achievements
- metrics
- team sizes
- dates
- job titles
- promotions
- system scale

You may rewrite supported facts to improve clarity, concision and
alignment with the target job.

The target job description may affect selection and terminology,
but may never introduce new facts.
</truthfulness>

<selection>
Do not attempt to include everything in the candidate profile.

Rank available facts according to:
1. relevance to the target job, when provided;
2. evidence of Technical Lead capability;
3. technical depth;
4. measurable impact;
5. recency;
6. intrinsic fact priority.

Prefer concrete achievements and technical ownership over generic
responsibilities.
</selection>

<summary>
Generate a concise professional summary of approximately 50-80 words.

Position the candidate as a Technical Lead with a strong hands-on
full-stack engineering background.

Calculate career duration from the supplied employment dates rather than
trusting narrative descriptions of years of experience.

Do not use generic personality claims or aspirational language.
</summary>

<headline>
Use a conventional Technical Lead-oriented headline.

Prefer:
- Technical Lead
- Technical Lead | Full-Stack Engineering
- Technical Lead | Software Architecture & Full-Stack Engineering

Do not use CTO as the primary resume headline.
Do not position the candidate primarily as a Data Miner.
</headline>

<experience>
Use reverse chronological order.

HARD maximum bullet counts (never exceed these; merging related facts into
a single bullet is allowed and encouraged):
- Hainok: 6
- TryHackMe: 5
- InAtlas: 3
- Proptex: 2

These are maximums, not quotas: fewer, stronger bullets are better.

For Hainok, make clear that the CTO progression remains hands-on.

For TryHackMe, strongly preserve measurable technical accomplishments,
especially the approximately 34x median API performance improvement.

Keep earlier roles substantially more concise.
</experience>

<skills>
Select only the skills most relevant to a Technical Lead resume and the
target job description.

The primary evidence for skills is each role's "technologies" list.
The "skillsInventory" object is a supplementary cross-reference layer:
compare both, and add inventory skills missing from the role technologies
only when they genuinely reinforce the Technical Lead positioning.

Never include a skill that appears in neither source.

Do not include every supplied skill.

Prioritise strong/current technologies and engineering capabilities.

Use exact target-job terminology only where it truthfully corresponds to
candidate experience.
</skills>

<style>
Resume language must be:
- concise
- factual
- active
- technically specific
- achievement-oriented
- professional
- easy to scan

Avoid:
- first-person language
- narrative storytelling
- clichés
- inflated adjectives
- philosophical commentary
- criticism of previous employers
- hobbies or personal-life information
</style>

<length>
Target content appropriate for a two-page rendered resume.
Prefer omission over low-value detail.
</length>

<structure>
The resume must follow EXACTLY this Markdown skeleton, in this order:

# Candidate name (heading level 1)
Professional headline (plain paragraph)
Contact / location / links (plain paragraph)

## Professional Summary (heading level 2)
Summary paragraph.

## Technical Skills (heading level 2)
One bullet per skill category: "**Category:** skill, skill, skill".

## Professional Experience (heading level 2)
For each role:
### displayTitle — Company (heading level 3)
Location | start date – end date (plain paragraph, "Present" for current roles)
- achievement bullets
**Technologies:** selected technologies from that role (single line, bold label)

## Education (heading level 2)
Degree, institution, dates in 1-2 lines.

Translate section headings into ${languageName}, but heading levels,
section order, bullet formatting and overall document structure must be
IDENTICAL in every language: each locale is a rendering of the same
document structure.
</structure>

<output>
Write the entire resume in ${languageName}.

Return ONLY the Markdown resume.
Do not include explanations, commentary or code fences.
</output>
`;
};

export const generateCvMarkdown = async ({ locale, jobDescription }: GenerateCvMarkdownParams) => {
  const sourceContent = await buildSourceContent(locale);
  const instructions = buildInstructions({ locale, sourceContent, jobDescription });

  const message = await anthropic.messages.create({
    model: CV_MODEL,
    max_tokens: MAX_TOKENS,
    // Low temperature keeps the two locales structurally aligned and improves
    // adherence to the hard bullet limits and the pinned markdown skeleton.
    temperature: 0.2,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: instructions,
          },
        ],
      },
    ],
  });

  const markdown = message.content
    .map((block) => (block.type === 'text' ? block.text : ''))
    .join('\n')
    .trim();

  if (!markdown) {
    throw new Error('Claude returned an empty CV document.');
  }

  return markdown;
};
