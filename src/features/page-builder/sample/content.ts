import type {
  ArticlesBlock,
  CallToActionBlock,
  CmsLink,
  ContentBlock,
  FaqBlock,
  FeatureAccordionBlock,
  FeatureGridBlock,
  GalleryBlock,
  HeroBlock,
  LogoCloudBlock,
  MediaBlock,
  MediaContentBlock,
  Page,
  PricingBlock,
  StatsBlock,
  TeamBlock,
  TestimonialsBlock,
} from '@/payload-types'

import type { PageBlock } from '../render-blocks'
import { bold, h2, link, p, quote, richText, ul } from './lexical'
import type { MediaResolver } from './media'

/*
 * Sample content written like a real product site, so editors see how each section
 * is meant to be used. Shared by /design-system/blocks and `npm run seed`.
 */

const section = { scheme: 'default', paddingTop: 'lg', paddingBottom: 'lg' } as const

const button = (label: string, url: string, appearance: CmsLink['appearance'] = 'primary') => ({
  link: { type: 'custom' as const, url, label, appearance, newTab: false },
})

// ---------------------------------------------------------------- Heroes

export const heroSplit = (media: MediaResolver): HeroBlock => ({
  blockType: 'hero',
  eyebrow: 'New · Page builder 2.0',
  heading: 'Build beautiful pages without writing code',
  text: 'Pick a section, fill in your content and publish. Every block is designed, responsive and accessible out of the box.',
  links: [button('Start building', '/pricing'), button('See features', '#features', 'outline')],
  media: media('dashboard'),
  design: { ...section, layout: 'split', mediaPosition: 'right', paddingTop: 'lg' },
})

export const heroCentered = (media: MediaResolver | null): HeroBlock => ({
  blockType: 'hero',
  eyebrow: 'Pricing',
  heading: 'Simple pricing that grows with you',
  text: 'Start free, upgrade when your team is ready. No hidden fees, cancel any time.',
  links: media ? [button('Get started', '#plans'), button('Talk to sales', '/about', 'ghost')] : [],
  media: media ? media('dashboard') : null,
  design: { ...section, layout: 'centered', paddingBottom: media ? 'lg' : 'sm' },
})

export const heroBackground = (media: MediaResolver): HeroBlock => ({
  blockType: 'hero',
  eyebrow: 'Case study',
  heading: 'How Northwind relaunched 40 pages in a week',
  text: 'Marketing shipped a complete redesign without a single developer ticket.',
  links: [button('Read the story', '/about'), button('Watch the demo', '/about', 'secondary')],
  media: media('indigo'),
  design: { ...section, layout: 'background', height: 'tall' },
})

export const heroMinimal: HeroBlock = {
  blockType: 'hero',
  eyebrow: 'About us',
  heading: 'We help teams tell their story on the web',
  text: 'A small, senior team of designers and engineers building tools that make publishing feel effortless.',
  links: [],
  design: { ...section, layout: 'minimal', paddingTop: 'lg', paddingBottom: 'md' },
}

// ---------------------------------------------------------------- Content

export const contentArticle: ContentBlock = {
  blockType: 'content',
  columns: [
    {
      size: 'full',
      richText: richText(
        h2('Why sections beat a blank page'),
        p(
          'A blank editor invites inconsistency. Sections give every page the same rhythm, spacing and typography, so content teams can focus on ',
          bold('what'),
          ' to say instead of how it should look.',
        ),
        ul(['Designed once, reused everywhere'], ['Responsive at every breakpoint'], ['Accessible by default']),
        quote('Our editors went from three days per landing page to an afternoon.'),
        p('Read more about ', link('our approach', '/about'), ' or browse the full section library.'),
      ),
    },
  ],
  design: { ...section, width: 'narrow', paddingTop: 'md', paddingBottom: 'md' },
}

export const contentColumns: ContentBlock = {
  blockType: 'content',
  columns: [
    {
      size: 'half',
      richText: richText(
        h2('Our mission'),
        p('Make publishing on the web fast, beautiful and accessible for every team, not just the ones with engineers on call.'),
      ),
    },
    {
      size: 'half',
      richText: richText(
        h2('How we work'),
        p('We design systems, not pages. Every section is built from shared tokens, so a brand change updates the whole site at once.'),
      ),
      enableLink: true,
      link: { type: 'custom', url: '/pricing', label: 'See plans', appearance: 'outline' },
    },
  ],
  design: { ...section, width: 'default', paddingTop: 'md', paddingBottom: 'md' },
}

export const mediaContentLeft = (media: MediaResolver): MediaContentBlock => ({
  blockType: 'mediaContent',
  media: media('teal'),
  eyebrow: 'Design system',
  heading: 'On-brand by default, flexible when you need it',
  richText: richText(
    p('Colours, type and spacing come from one set of design tokens. Switch a section to the brand or dark background and every button and card adapts automatically.'),
    ul(['Four background styles per section'], ['Five spacing sizes'], ['Anchors for in-page navigation']),
  ),
  links: [button('Read the guide', '/about', 'outline')],
  design: { ...section, mediaPosition: 'left', mediaStyle: 'rounded' },
})

export const mediaContentRight = (media: MediaResolver): MediaContentBlock => ({
  blockType: 'mediaContent',
  media: media('amber'),
  eyebrow: 'Live preview',
  heading: 'See every change before you publish',
  richText: richText(
    p('Edit on the left, watch the page update on the right — on mobile, tablet and desktop. Drafts autosave, so nothing is lost.'),
  ),
  links: [button('Try it now', '/admin')],
  design: { ...section, mediaPosition: 'right', mediaStyle: 'framed' },
})

// ---------------------------------------------------------------- Features

const featureItems: FeatureGridBlock['items'] = [
  { title: 'Drag-and-drop sections', icon: 'layers', text: 'Reorder, duplicate and hide sections in seconds.' },
  { title: 'Live preview', icon: 'smartphone', text: 'See changes on mobile, tablet and desktop as you type.' },
  { title: 'Built-in SEO', icon: 'search', text: 'Titles, descriptions, social images and a sitemap.' },
  { title: 'Fast everywhere', icon: 'gauge', text: 'Server-rendered and cached at the edge. 100 Lighthouse scores.' },
  { title: 'Accessible', icon: 'circle-check', text: 'Keyboard navigation, focus states and semantic HTML.' },
  { title: 'Secure by design', icon: 'shield-check', text: 'Drafts stay private; only published pages go live.' },
]

export const featureCards: FeatureGridBlock = {
  blockType: 'featureGrid',
  eyebrow: 'Features',
  heading: 'Everything you need to launch',
  intro: 'A complete toolkit for marketing sites, landing pages and documentation.',
  items: featureItems,
  design: { ...section, layout: 'grid', columns: '3', style: 'cards', align: 'center', anchor: 'features' },
}

export const featurePlain: FeatureGridBlock = {
  blockType: 'featureGrid',
  eyebrow: 'Our values',
  heading: 'What we care about',
  items: [
    { title: 'Craft', icon: 'pen-tool', text: 'Details matter. We sweat spacing, motion and copy.' },
    { title: 'Clarity', icon: 'lightbulb', text: 'Simple tools, plain language, no surprises.' },
    { title: 'Care', icon: 'heart', text: 'We build for everyone, including people using assistive tech.' },
  ],
  design: { ...section, layout: 'grid', columns: '3', style: 'plain', align: 'left' },
}

export const featureCentered: FeatureGridBlock = {
  blockType: 'featureGrid',
  heading: 'Works with your stack',
  items: [
    { title: 'Next.js', icon: 'code', text: 'App Router and server components.' },
    { title: 'PostgreSQL', icon: 'layers', text: 'Reliable, relational, scalable.' },
    { title: 'Docker', icon: 'cloud', text: 'One image for every environment.' },
    { title: 'Cloudflare', icon: 'globe', text: 'Cached close to your visitors.' },
  ],
  design: { ...section, scheme: 'muted', layout: 'grid', columns: '4', style: 'centered', align: 'center' },
}

// ---------------------------------------------------------------- Marketing

export const logoCloud = (media: MediaResolver): LogoCloudBlock => ({
  blockType: 'logoCloud',
  heading: 'Trusted by fast-moving teams',
  logos: [
    { name: 'Northwind', logo: media('logoNorthwind') },
    { name: 'Blockly', logo: media('logoBlockly') },
    { name: 'Summit', logo: media('logoSummit') },
    { name: 'Voltra', logo: media('logoVoltra') },
    { name: 'Tidal', logo: media('logoTidal') },
    { name: 'Hexa', logo: media('logoHexa') },
  ],
  design: { ...section, grayscale: true, paddingTop: 'sm', paddingBottom: 'md' },
})

export const statsDark: StatsBlock = {
  blockType: 'stats',
  eyebrow: 'By the numbers',
  heading: 'Teams ship faster with sections',
  items: [
    { value: '12', label: 'Designed sections', description: 'With 25+ layout variations' },
    { value: '4×', label: 'Faster page launches', description: 'Compared to hand-built pages' },
    { value: '100', label: 'Lighthouse score', description: 'Performance and accessibility' },
    { value: '0', label: 'Lines of code', description: 'Needed to publish a page' },
  ],
  design: { ...section, scheme: 'dark', style: 'divided', align: 'left' },
}

export const statsCards: StatsBlock = {
  blockType: 'stats',
  items: [
    { value: '2019', label: 'Founded' },
    { value: '28', label: 'People' },
    { value: '14', label: 'Countries' },
    { value: '1.2k', label: 'Customers' },
  ],
  design: { ...section, scheme: 'muted', style: 'cards', align: 'center', paddingTop: 'md', paddingBottom: 'md' },
}

export const testimonialsGrid = (media: MediaResolver): TestimonialsBlock => ({
  blockType: 'testimonials',
  eyebrow: 'Testimonials',
  heading: 'Loved by content teams',
  items: [
    {
      quote: 'We rebuilt our entire marketing site in two weeks. The sections just work — on every screen.',
      name: 'Amara Mensah',
      role: 'Head of Marketing, Northwind',
      avatar: media('avatar1'),
    },
    {
      quote: 'Live preview changed how we review pages. Stakeholders sign off in minutes instead of days.',
      name: 'Jonas Richter',
      role: 'Content Lead, Blockly',
      avatar: media('avatar2'),
    },
    {
      quote: 'Finally a CMS where the design stays consistent no matter who is editing.',
      name: 'Sofia Kowalski',
      role: 'Brand Designer, Summit',
      avatar: media('avatar3'),
    },
  ],
  design: { ...section, scheme: 'muted', layout: 'grid', align: 'center' },
})

export const testimonialFeatured = (media: MediaResolver): TestimonialsBlock => ({
  blockType: 'testimonials',
  items: [
    {
      quote: 'Switching to section-based pages cut our launch time by 75%. It is the best investment we made this year.',
      name: 'Leo Park',
      role: 'VP Growth, Voltra',
      avatar: media('avatar4'),
    },
  ],
  design: { ...section, layout: 'featured', align: 'center' },
})

export const pricing: PricingBlock = {
  blockType: 'pricing',
  eyebrow: 'Plans',
  heading: 'Choose the plan that fits',
  intro: 'All plans include unlimited pages, live preview and SSL.',
  plans: [
    {
      name: 'Starter',
      price: '$0',
      period: '/month',
      description: 'For personal sites and side projects.',
      features: [{ label: '1 editor' }, { label: 'All 12 sections' }, { label: 'Community support' }],
      link: { type: 'custom', url: '/admin', label: 'Start free' },
    },
    {
      name: 'Team',
      price: '$29',
      period: '/month',
      badge: 'Most popular',
      highlighted: true,
      description: 'For growing teams who publish every week.',
      features: [
        { label: '10 editors' },
        { label: 'Drafts & scheduled publishing' },
        { label: 'Version history' },
        { label: 'Priority email support' },
      ],
      link: { type: 'custom', url: '/admin', label: 'Start 14-day trial' },
    },
    {
      name: 'Business',
      price: '$99',
      period: '/month',
      description: 'For organisations with advanced needs.',
      features: [{ label: 'Unlimited editors' }, { label: 'SSO & audit log' }, { label: 'Dedicated success manager' }],
      link: { type: 'custom', url: '/about', label: 'Contact sales' },
    },
  ],
  footnote: 'Prices in USD, billed monthly. Cancel any time.',
  design: { ...section, align: 'center', anchor: 'plans', paddingTop: 'md' },
}

const faqItems: FaqBlock['items'] = [
  {
    question: 'Do I need a developer to build pages?',
    answer: richText(p('No. Pick sections, fill in the fields and publish. Developers only step in to add brand-new section types.')),
  },
  {
    question: 'Can I preview changes before publishing?',
    answer: richText(p('Yes. Open ', bold('Live Preview'), ' in the editor to see the page update as you type, on mobile, tablet and desktop.')),
  },
  {
    question: 'What happens to unpublished edits?',
    answer: richText(p('They are saved as a draft automatically. Visitors keep seeing the published version until you press Publish.')),
  },
  {
    question: 'Is it good for SEO?',
    answer: richText(
      p('Every page has its own SEO tab for the title, description and social image. Pages are server-rendered and listed in the sitemap automatically.'),
    ),
  },
  {
    question: 'Can I change the colours?',
    answer: richText(p('Each section has four background styles. The brand colours themselves are defined once in the design tokens.')),
  },
]

export const faqSplit: FaqBlock = {
  blockType: 'faq',
  eyebrow: 'FAQ',
  heading: 'Questions, answered',
  intro: 'Can’t find what you’re looking for? Get in touch with our team.',
  items: faqItems,
  design: { ...section, layout: 'split' },
}

export const faqStacked: FaqBlock = {
  blockType: 'faq',
  heading: 'Billing questions',
  items: (faqItems ?? []).slice(0, 3),
  design: { ...section, layout: 'stacked', scheme: 'muted' },
}

export const ctaBanner: CallToActionBlock = {
  blockType: 'callToAction',
  heading: 'Ready to build your next page?',
  text: 'Start with a template, make it yours, and publish today.',
  links: [button('Get started free', '/pricing'), button('Book a demo', '/about', 'secondary')],
  design: { ...section, style: 'banner', paddingTop: 'md', paddingBottom: 'lg' },
}

export const ctaSplit: CallToActionBlock = {
  blockType: 'callToAction',
  heading: 'Want to work with us?',
  text: 'We are always looking for curious designers and engineers.',
  links: [button('See open roles', '/about')],
  design: { ...section, style: 'split', paddingTop: 'md' },
}

export const ctaSimple: CallToActionBlock = {
  blockType: 'callToAction',
  heading: 'Still deciding?',
  text: 'Try every feature free for 14 days. No credit card required.',
  links: [button('Start your trial', '/admin'), button('Compare plans', '#plans', 'link')],
  design: { ...section, style: 'simple', scheme: 'muted' },
}

// ---------------------------------------------------------------- Media

export const mediaWide = (media: MediaResolver): MediaBlock => ({
  blockType: 'mediaBlock',
  media: media('indigo'),
  caption: 'Our studio in Lisbon, where most of the design work happens.',
  design: { ...section, size: 'wide', paddingTop: 'sm', paddingBottom: 'md' },
})

export const gallery = (media: MediaResolver): GalleryBlock => ({
  blockType: 'gallery',
  eyebrow: 'Inside the team',
  heading: 'A few moments from this year',
  images: [
    { media: media('teal'), caption: 'Design sprint' },
    { media: media('amber'), caption: 'Brand workshop' },
    { media: media('violet'), caption: 'Launch day' },
    { media: media('sky'), caption: 'Team offsite' },
    { media: media('slate'), caption: 'Late-night release' },
    { media: media('indigo'), caption: 'Community meetup' },
  ],
  design: { ...section, columns: '3', aspect: 'landscape', align: 'center' },
})

// ---------------------------------------------------------------- Product sections

export const heroQuote = (media: MediaResolver): HeroBlock => ({
  ...heroSplit(media),
  eyebrow: 'For product teams',
  heading: 'Launch pages your customers trust',
  text: 'Pick a section, write your story and publish. Every page is fast, accessible and on-brand from the first draft.',
  quote: {
    text: 'We rebuilt our whole marketing site in a week, and nobody had to touch code.',
    author: 'Jonas Richter, Head of Growth',
    avatar: media('avatar2'),
  },
  design: { ...heroSplit(media).design, scheme: 'dark' },
})

export const statsTicker: StatsBlock = {
  blockType: 'stats',
  items: [
    { value: '2.4M', label: 'Pages served', description: 'Every month, from the edge' },
    { value: '18k', label: 'Pages published', description: 'By teams of every size' },
    { value: '99.99%', label: 'Uptime', description: 'Over the last 12 months' },
    { value: '0.6s', label: 'Median load', description: 'On a mid-range phone' },
    { value: '40+', label: 'Integrations', description: 'Analytics, CRM and forms' },
  ],
  design: { ...section, scheme: 'dark', style: 'ticker', align: 'left', paddingTop: 'md', paddingBottom: 'md' },
}

export const featureAccordion = (media: MediaResolver): FeatureAccordionBlock => ({
  blockType: 'featureAccordion',
  eyebrow: 'Why teams switch',
  heading: 'Less waiting on developers, more shipping',
  intro: 'Everything your marketing team needs to own the website, with guard rails that keep it fast and on-brand.',
  items: [
    {
      title: 'Edit right on the page',
      icon: 'pen-tool',
      text: 'Click any section to change its words, images and buttons. What you see while editing is exactly what visitors get.',
      media: media('dashboard'),
    },
    {
      title: 'Check every screen size',
      icon: 'smartphone',
      text: 'Switch between desktop, tablet and phone before you publish, so nothing breaks on small screens.',
      media: media('teal'),
    },
    {
      title: 'Drafts that never go live by accident',
      icon: 'shield-check',
      text: 'Changes save as drafts automatically. Visitors only see a page once someone presses Publish.',
      media: media('violet'),
    },
    {
      title: 'Fast without trying',
      icon: 'gauge',
      text: 'Images are resized for every device and pages are cached close to your visitors.',
      media: media('sky'),
      enableLink: true,
      link: { type: 'custom', url: '/pricing', label: 'See the plans', newTab: false },
    },
  ],
  design: { ...section, mediaPosition: 'right', align: 'center' },
})

export const featureBento: FeatureGridBlock = {
  blockType: 'featureGrid',
  eyebrow: 'Services',
  heading: 'One toolkit for the whole website',
  intro: 'From the first landing page to a full product site, without switching tools.',
  items: [
    { title: 'Landing pages in minutes', icon: 'rocket', text: 'Start from a template, swap the words and images, and publish the same afternoon.' },
    { title: 'Search-ready', icon: 'search', text: 'Titles, descriptions and share images for every page.' },
    { title: 'Brand guard rails', icon: 'palette', text: 'Colours and type come from your design system.' },
    { title: 'Team friendly', icon: 'users', text: 'Editors, reviewers and developers work in one place.' },
    { title: 'Measure what works', icon: 'chart-column', text: 'Connect your analytics and see which sections convert, then double down on what visitors respond to.' },
  ],
  links: [button('Explore every feature', '/pricing', 'outline')],
  design: { ...section, scheme: 'muted', layout: 'bento', columns: '3', style: 'cards', align: 'center' },
}

export const mediaContentChecklist = (media: MediaResolver): MediaContentBlock => ({
  blockType: 'mediaContent',
  media: media('sky'),
  eyebrow: 'Anywhere',
  heading: 'Publish from wherever your team works',
  richText: richText(
    p('Whether you are fixing a typo on the train or launching a campaign from the office, the editor works in any modern browser.'),
  ),
  checklist: [
    { text: 'Works on laptop and tablet' },
    { text: 'Autosaves every change' },
    { text: 'Roles for editors and reviewers' },
    { text: 'Help when you need it' },
  ],
  links: [button('Start building', '/admin')],
  design: { ...section, mediaPosition: 'right', mediaStyle: 'framed' },
})

export const articles = (media: MediaResolver): ArticlesBlock => ({
  blockType: 'articles',
  eyebrow: 'From the blog',
  heading: 'Guides for better pages',
  intro: 'Practical advice on writing, design and performance from the team.',
  items: [
    {
      title: 'Five things every landing page needs above the fold',
      excerpt: 'A clear promise, proof, one main action and fast-loading visuals. Here is how to fit them into the first screen.',
      image: media('amber'),
      category: 'Guides',
      date: '2026-11-18T12:00:00.000Z',
      readingTime: '6 min read',
      link: { type: 'custom', url: '/about', label: 'Read the guide', newTab: false },
    },
    {
      title: 'Writing alt text that actually helps',
      image: media('indigo'),
      category: 'Accessibility',
      date: '2026-11-04T12:00:00.000Z',
      readingTime: '4 min read',
      link: { type: 'custom', url: '/about', label: 'Read more', newTab: false },
    },
    {
      title: 'How we reached a 100 Lighthouse score',
      image: media('slate'),
      category: 'Engineering',
      date: '2026-10-21T12:00:00.000Z',
      readingTime: '8 min read',
      link: { type: 'custom', url: '/about', label: 'Read more', newTab: false },
    },
    {
      title: 'Choosing colours for dark sections',
      image: media('teal'),
      category: 'Design',
      date: '2026-10-07T12:00:00.000Z',
      readingTime: '5 min read',
      link: { type: 'custom', url: '/about', label: 'Read more', newTab: false },
    },
  ],
  links: [button('View all articles', '/about', 'outline')],
  design: { ...section, layout: 'featured', align: 'left' },
})

// ---------------------------------------------------------------- Pages

export interface SamplePage {
  title: string
  slug: string
  meta: NonNullable<Page['meta']>
  layout: PageBlock[]
}

export function samplePages(media: MediaResolver): SamplePage[] {
  return [
    {
      title: 'Home',
      slug: 'home',
      meta: {
        title: 'Build beautiful pages without code',
        description: 'Designed, responsive sections you can combine into any page — with live preview and built-in SEO.',
      },
      layout: [
        heroSplit(media),
        logoCloud(media),
        featureCards,
        mediaContentLeft(media),
        statsDark,
        mediaContentRight(media),
        testimonialsGrid(media),
        faqSplit,
        ctaBanner,
      ],
    },
    {
      title: 'About',
      slug: 'about',
      meta: { description: 'Meet the small, senior team building tools that make publishing effortless.' },
      layout: [heroMinimal, mediaWide(media), contentColumns, statsCards, featurePlain, gallery(media), ctaSplit],
    },
    {
      title: 'Pricing',
      slug: 'pricing',
      meta: { description: 'Simple, transparent pricing. Start free and upgrade when your team is ready.' },
      layout: [heroCentered(null), pricing, featureCentered, testimonialFeatured(media), faqStacked, ctaSimple],
    },
    {
      title: 'Product launch',
      slug: 'product',
      meta: { description: 'Launch pages your customers trust: fast, accessible and on-brand from the first draft.' },
      layout: [
        heroQuote(media),
        statsTicker,
        featureAccordion(media),
        featureBento,
        mediaContentChecklist(media),
        testimonialsGrid(media),
        articles(media),
        faqStacked,
        ctaBanner,
      ],
    },
  ]
}

export const featureImageCards = (media: MediaResolver): FeatureGridBlock => ({
  blockType: 'featureGrid',
  heading: 'Everything you need to succeed. All in one platform.',
  intro: 'Powerful, easy-to-use tools to help you grow, optimize, and scale your business—without the overwhelm.',
  items: [
    {
      title: 'Tailored billing solutions',
      image: media('dashboard'),
      text: 'Automate recurring invoices, usage tiers, and tax calculations in one place.',
    },
    {
      title: 'Inventory oversight',
      image: media('teal'),
      text: 'Track stock levels across warehouses in real time with low-inventory alerts.',
    },
    {
      title: 'Smartphone application',
      image: media('violet'),
      text: 'Approve expenses, check cash flow, and manage orders from anywhere.',
    },
    {
      title: 'Structured expenses',
      image: media('indigo'),
      text: 'Categorise team spending automatically with custom approval rules.',
    },
    {
      title: 'Sort receipts',
      image: media('sky'),
      text: 'Capture and match receipts to transactions in seconds with smart OCR.',
    },
    {
      title: 'Analytics and reports',
      image: media('amber'),
      text: 'Export board-ready financial summaries and live cohort metrics.',
    },
  ],
  design: { ...section, layout: 'imageCards', columns: '3', style: 'cards', align: 'center' },
})

export const teamHoverOverlay = (media: MediaResolver): TeamBlock => ({
  blockType: 'team',
  eyebrow: 'Our team',
  heading: 'Our innovative, dynamic and talented team',
  intro: 'Each member brings a unique blend of engineering, design, and product expertise.',
  members: [
    {
      name: 'John Smith',
      role: 'CEO & Founder',
      photo: media('avatar1'),
      socials: [
        { platform: 'linkedin', url: 'https://linkedin.com' },
        { platform: 'twitter', url: 'https://x.com' },
        { platform: 'github', url: 'https://github.com' },
      ],
    },
    {
      name: 'Elena Rostova',
      role: 'Head of Design',
      photo: media('avatar2'),
      socials: [
        { platform: 'linkedin', url: 'https://linkedin.com' },
        { platform: 'instagram', url: 'https://instagram.com' },
        { platform: 'website', url: 'https://example.com' },
      ],
    },
    {
      name: 'Marcus Vance',
      role: 'VP of Engineering',
      photo: media('avatar3'),
      socials: [
        { platform: 'linkedin', url: 'https://linkedin.com' },
        { platform: 'github', url: 'https://github.com' },
        { platform: 'youtube', url: 'https://youtube.com' },
      ],
    },
  ],
  design: { ...section, columns: '3', style: 'hoverOverlay', align: 'center' },
})

export const mediaContentFloating = (media: MediaResolver): MediaContentBlock => ({
  blockType: 'mediaContent',
  media: media('dashboard'),
  floatingStat: {
    prefix: '$',
    value: 245450,
    label: 'Monthly processed volume',
  },
  floatingMedia: media('slate'),
  heading: 'Designed to deliver tangible outcomes',
  richText: richText(
    p('Take control of your operations with real-time visibility, automated workflows, and clear financial reporting.'),
  ),
  checklist: [
    { text: 'Clarity over clutter' },
    { text: 'People before features' },
    { text: 'Security as a standard' },
  ],
  links: [button('Get started', '/pricing')],
  design: { ...section, mediaPosition: 'left', mediaStyle: 'rounded' },
})

export const ctaChecklistBanner: CallToActionBlock = {
  blockType: 'callToAction',
  heading: 'We appreciate our valued clients and strive to provide the best service possible.',
  checklist: [
    { text: 'Innovative startups and ambitious scale-ups' },
    { text: 'Enterprise teams running global operations' },
    { text: 'Agencies and consultants managing client sites' },
    { text: 'Finance, marketing, and product teams collaborating' },
  ],
  links: [button('Get started', '/pricing', 'secondary')],
  design: { ...section, style: 'checklistBanner', paddingTop: 'md', paddingBottom: 'lg' },
}

export const ctaNewsletter: CallToActionBlock = {
  blockType: 'callToAction',
  heading: 'Build a complete website using our assistance',
  text: 'Start your free trial today and see your ideas come to life easily and creatively.',
  emailPlaceholder: 'Enter your email',
  submitLabel: 'Get started',
  checklist: [{ text: 'No credit card required' }, { text: '14-Day free trial' }],
  design: { ...section, style: 'newsletter', paddingTop: 'lg', paddingBottom: 'lg' },
}

export const testimonialsMarquee = (media: MediaResolver): TestimonialsBlock => ({
  ...testimonialsGrid(media),
  eyebrow: 'Reviews',
  heading: 'Hear from our customers about their experiences with us',
  intro: 'From seamless onboarding to exceptional support and tangible results.',
  design: { ...section, scheme: 'muted', layout: 'marquee', align: 'center' },
})

// ---------------------------------------------------------------- Library (showcase)

export interface LibraryEntry {
  title: string
  variant: string
  block: PageBlock
}

/** Every section and its main variations, for /design-system/blocks. */
export function blockLibrary(media: MediaResolver): LibraryEntry[] {
  return [
    { title: 'Hero', variant: 'Split', block: heroSplit(media) },
    { title: 'Hero', variant: 'Centred with image', block: heroCentered(media) },
    { title: 'Hero', variant: 'Background image', block: heroBackground(media) },
    { title: 'Hero', variant: 'Minimal', block: heroMinimal },
    { title: 'Hero', variant: 'Dark with customer quote', block: heroQuote(media) },
    { title: 'Text', variant: 'Article', block: contentArticle },
    { title: 'Text', variant: 'Two columns', block: contentColumns },
    { title: 'Image & text', variant: 'Image left, rounded', block: mediaContentLeft(media) },
    { title: 'Image & text', variant: 'Image right, framed', block: mediaContentRight(media) },
    { title: 'Image & text', variant: 'With checklist', block: mediaContentChecklist(media) },
    { title: 'Image & text', variant: 'Floating stat & card', block: mediaContentFloating(media) },
    { title: 'Features', variant: 'Cards', block: featureCards },
    { title: 'Features', variant: 'Image cards (animated)', block: featureImageCards(media) },
    { title: 'Features', variant: 'Plain, left aligned', block: featurePlain },
    { title: 'Features', variant: 'Centred, subtle background', block: featureCentered },
    { title: 'Features', variant: 'Bento with button', block: featureBento },
    { title: 'Team', variant: 'Hover overlay cards', block: teamHoverOverlay(media) },
    { title: 'Feature accordion', variant: 'Image right', block: featureAccordion(media) },
    { title: 'FAQ', variant: 'Split', block: faqSplit },
    { title: 'FAQ', variant: 'Stacked', block: faqStacked },
    { title: 'Image', variant: 'Wide with caption', block: mediaWide(media) },
    { title: 'Gallery', variant: '3 columns', block: gallery(media) },
    { title: 'Call to action', variant: 'Banner', block: ctaBanner },
    { title: 'Call to action', variant: 'Checklist banner', block: ctaChecklistBanner },
    { title: 'Call to action', variant: 'Newsletter split', block: ctaNewsletter },
    { title: 'Call to action', variant: 'Split', block: ctaSplit },
    { title: 'Call to action', variant: 'Simple', block: ctaSimple },
    { title: 'Numbers', variant: 'Divided, dark background', block: statsDark },
    { title: 'Numbers', variant: 'Cards', block: statsCards },
    { title: 'Numbers', variant: 'Ticker, dark', block: statsTicker },
    {
      title: 'Numbers',
      variant: 'Plain, brand background',
      block: { ...statsDark, design: { ...statsDark.design, scheme: 'brand', style: 'plain', align: 'center' } },
    },
    { title: 'Testimonials', variant: 'Grid', block: testimonialsGrid(media) },
    { title: 'Testimonials', variant: 'Featured', block: testimonialFeatured(media) },
    { title: 'Testimonials', variant: 'Marquee', block: testimonialsMarquee(media) },
    { title: 'Pricing', variant: 'Three plans', block: pricing },
    { title: 'Articles', variant: 'Featured', block: articles(media) },
    {
      title: 'Articles',
      variant: 'Grid',
      block: { ...articles(media), items: articles(media).items?.slice(0, 3), design: { ...articles(media).design, layout: 'grid', align: 'center' } },
    },
    { title: 'Logos', variant: 'Greyscale', block: logoCloud(media) },
  ]
}
