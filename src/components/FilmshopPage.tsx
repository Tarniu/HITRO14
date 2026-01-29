import { AIHeroSection } from './AIHeroSection';
import { BigPromiseHero } from './BigPromiseHero';
import { FilmshopFAQ } from './FilmshopFAQ';
import { WhyIsSafe } from './WhyIsSafe';
import { FilmshopMiniFAQ } from './FilmshopMiniFAQ';
import { useState, useEffect } from 'react';
import { Play, Clock, Users, Calendar, Zap, CheckCircle, ChevronRight, Star, Sparkles, Film, Camera, Package as PackageIcon, X, Rocket, TrendingUp, Target } from 'lucide-react';
import { useI18n } from '../contexts/I18nContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { Package, PackageTask } from '../App';
import { packages, getPackageCategory, PackageCategory } from '../data/packages'; // CENTRALIZED PACKAGES
import { motion } from 'motion/react';
import { PackageCardData } from '../types/PackageCardData';

type FilmshopPageProps = {
  onSelectPackage: (packageId: string, packageData?: PackageCardData) => void;
};

type Category = PackageCategory; // Use centralized type

export function FilmshopPage({ onSelectPackage }: FilmshopPageProps) {
  const { language } = useI18n();
  const { formatCurrency } = useCurrency();
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');
  const [selectedPackage, setSelectedPackage] = useState<PackageCardData | null>(null);
  const [showPackageModal, setShowPackageModal] = useState(false);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const categories = [
    { id: 'all' as Category, label: { pl: 'Wszystko', en: 'All Packages' } },
    { id: 'core' as Category, label: { pl: 'Core (Explainer)', en: 'Core (Explainer)' } },
    { id: 'growth' as Category, label: { pl: 'Growth (Demos)', en: 'Growth (Demos)' } },
    { id: 'enterprise' as Category, label: { pl: 'Enterprise', en: 'Enterprise' } },
  ];

  // B2B/SaaS FOCUSED PACKAGES
  const filmshopPackages: PackageCardData[] = [
    // ========== CORE: EXPLAINER VIDEOS ==========
    {
      id: 'saas-explainer-90s',
      name: language === 'pl' ? 'Explainer Video 90s' : 'Explainer Video 90s',
      type: 'video',
      description: language === 'pl'
        ? 'Wytłumacz swój produkt SaaS w 90 sekund. Idealny na homepage hero.'
        : 'Explain your SaaS product in 90 seconds. Perfect for homepage hero.',
      tagline: language === 'pl'
        ? 'Twój produkt wyjaśniony lepiej niż jakikolwiek pitch deck.'
        : 'Your product explained better than any pitch deck.',
      saasUseCase: language === 'pl'
        ? 'Homepage hero, landing pages, trial signup conversion'
        : 'Homepage hero, landing pages, trial signup conversion',
      duration: 1.5,
      price: 8500,
      category: 'core',
      shootDays: 1,
      estimatedDuration: language === 'pl' ? '7-10 dni' : '7-10 days',
      crewSize: '2-3',
      coverImage: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=800',
      tags: ['Explainer', 'SaaS', 'Homepage', 'Trial Conversion'],
      isBestseller: true,
      forWho: language === 'pl'
        ? ['Startupy SaaS', 'Serie A-B companies', 'Product launches', 'Rebranding']
        : ['SaaS startups', 'Series A-B companies', 'Product launches', 'Rebranding'],
      whatYouGet: language === 'pl'
        ? [
          'Video 60-90s wyjaśniające produkt',
          '1 dzień produkcji (screen recordings + voiceover)',
          'Script oparty o Your Product/Problem/Solution',
          'Animacje UI/UX produktu',
          'Professional voiceover',
          'Background music',
          'Wersje: 16:9 (web) + 1:1 (social)',
          'Delivery w 7-10 dni'
        ]
        : [
          '60-90s product explainer video',
          '1 day production (screen recordings + voiceover)',
          'Script based on Your Product/Problem/Solution',
          'UI/UX product animations',
          'Professional voiceover',
          'Background music',
          'Formats: 16:9 (web) + 1:1 (social)',
          'Delivery in 7-10 days'
        ],
      deliverables: ['Master 90s explainer', 'Social cuts', 'Thumbnail'],
      styles: ['Explainer', 'Product'],
      vibes: ['Clear', 'Professional', 'Conversion-focused'],
      defaultTasks: [
        {
          id: 'exp90-brief',
          name: 'Product brief call',
          description: 'Understanding your product, target audience, and key value props',
          roleNeeded: 'producer',
          durationEstimateHours: 2,
          type: 'preproduction',
          priority: 'critical',
        },
        {
          id: 'exp90-script',
          name: 'Script: Problem → Solution → CTA',
          description: 'Writing conversion-focused explainer script',
          roleNeeded: 'director',
          durationEstimateHours: 6,
          type: 'preproduction',
          priority: 'critical',
        },
        {
          id: 'exp90-storyboard',
          name: 'Storyboard & UI flow',
          description: 'Visual plan for product UI animations',
          roleNeeded: 'director',
          durationEstimateHours: 4,
          type: 'preproduction',
          priority: 'high',
        },
        {
          id: 'exp90-voiceover',
          name: 'Voiceover recording',
          description: 'Professional VO talent',
          roleNeeded: 'sound_engineer',
          durationEstimateHours: 2,
          type: 'other',
          priority: 'high',
        },
        {
          id: 'exp90-screen',
          name: 'Product screen recordings',
          description: 'Capturing key product features and UI',
          roleNeeded: 'camera_operator',
          durationEstimateHours: 4,
          type: 'shoot',
          priority: 'critical',
        },
        {
          id: 'exp90-animate',
          name: 'Animation & editing',
          description: 'Motion graphics, UI animations, transitions',
          roleNeeded: 'motion_designer',
          additionalRoles: ['editor'],
          durationEstimateHours: 16,
          type: 'motion',
          priority: 'critical',
        },
        {
          id: 'exp90-sound',
          name: 'Sound design + music',
          description: 'Background music and sound effects',
          roleNeeded: 'sound_engineer',
          durationEstimateHours: 3,
          type: 'sound',
          priority: 'medium',
        },
        {
          id: 'exp90-delivery',
          name: 'Export & delivery',
          description: 'Multiple formats for web and social',
          roleNeeded: 'editor',
          durationEstimateHours: 2,
          type: 'delivery',
          priority: 'medium',
        },
      ],
    },
    {
      id: 'saas-explainer-extended',
      name: language === 'pl' ? 'Explainer Video Extended (2-3 min)' : 'Explainer Video Extended (2-3 min)',
      type: 'video',
      description: language === 'pl'
        ? 'Głębsze wyjaśnienie produktu z demo flow i social proof.'
        : 'Deeper product explanation with demo flow and social proof.',
      tagline: language === 'pl'
        ? 'Dla złożonych produktów, które wymagają więcej czasu na wyjaśnienie.'
        : 'For complex products that need more time to explain.',
      saasUseCase: language === 'pl'
        ? 'Sales demos, webinar intros, investor presentations'
        : 'Sales demos, webinar intros, investor presentations',
      duration: 2.5,
      price: 14000,
      category: 'core',
      shootDays: 2,
      estimatedDuration: language === 'pl' ? '10-14 dni' : '10-14 days',
      crewSize: '3-4',
      coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800',
      tags: ['Extended Explainer', 'Enterprise', 'Sales Demo'],
      forWho: language === 'pl'
        ? ['Enterprise SaaS', 'Complex platforms', 'B2B tools', 'API products']
        : ['Enterprise SaaS', 'Complex platforms', 'B2B tools', 'API products'],
      whatYouGet: language === 'pl'
        ? [
          'Video 2-3 min z pełnym demo flow',
          'Deeper dive w kluczowe features',
          'Customer testimonials / logos',
          'Advanced animations',
          'Professional voiceover',
          'Wersje: long-form + 3 short clips (90s, 60s, 30s)'
        ]
        : [
          '2-3 min video with full demo flow',
          'Deeper dive into key features',
          'Customer testimonials / logos',
          'Advanced animations',
          'Professional voiceover',
          'Formats: long-form + 3 short clips (90s, 60s, 30s)'
        ],
      deliverables: ['Master 2-3min', 'Short cuts', 'Thumbnail pack'],
      styles: ['Extended Explainer', 'Demo'],
      vibes: ['Professional', 'Enterprise', 'Detailed'],
      defaultTasks: [
        { id: 'expext-brief', name: 'Deep product brief', roleNeeded: 'producer', durationEstimateHours: 3, type: 'preproduction', priority: 'critical' },
        { id: 'expext-script', name: 'Extended script writing', roleNeeded: 'director', durationEstimateHours: 10, type: 'preproduction', priority: 'critical' },
        { id: 'expext-storyboard', name: 'Detailed storyboard', roleNeeded: 'director', durationEstimateHours: 6, type: 'preproduction', priority: 'high' },
        { id: 'expext-voiceover', name: 'Voiceover recording', roleNeeded: 'sound_engineer', durationEstimateHours: 3, type: 'other', priority: 'high' },
        { id: 'expext-screen', name: 'Product screen recordings (extended)', roleNeeded: 'camera_operator', durationEstimateHours: 8, type: 'shoot', priority: 'critical' },
        { id: 'expext-animate', name: 'Animation & motion graphics', roleNeeded: 'motion_designer', additionalRoles: ['editor'], durationEstimateHours: 24, type: 'motion', priority: 'critical' },
        { id: 'expext-sound', name: 'Sound design + music', roleNeeded: 'sound_engineer', durationEstimateHours: 4, type: 'sound', priority: 'medium' },
        { id: 'expext-cuts', name: 'Short cuts for social/ads', roleNeeded: 'editor', durationEstimateHours: 6, type: 'edit', priority: 'high' },
        { id: 'expext-delivery', name: 'Full delivery package', roleNeeded: 'editor', durationEstimateHours: 2, type: 'delivery', priority: 'medium' },
      ],
    },
    // ========== GROWTH: PRODUCT DEMOS & FEATURE CLIPS ==========
    {
      id: 'saas-product-demo-pack',
      name: language === 'pl' ? 'Product Demo + 3 Feature Clips' : 'Product Demo + 3 Feature Clips',
      type: 'video',
      description: language === 'pl'
        ? 'Główny product tour + 3 krótkie klipy na kluczowe features. Idealne na onboarding i paid ads.'
        : 'Main product tour + 3 short clips for key features. Perfect for onboarding and paid ads.',
      tagline: language === 'pl'
        ? 'Pokaż produkt w akcji. Każdy feature osobno, dla maximum conversion.'
        : 'Show your product in action. Each feature separately, for maximum conversion.',
      saasUseCase: language === 'pl'
        ? 'User onboarding, feature announcements, paid ads (Facebook/LinkedIn), email campaigns'
        : 'User onboarding, feature announcements, paid ads (Facebook/LinkedIn), email campaigns',
      duration: 4,
      price: 11000,
      category: 'growth',
      shootDays: 2,
      estimatedDuration: language === 'pl' ? '10-12 dni' : '10-12 days',
      crewSize: '2-3',
      coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800',
      tags: ['Product Demo', 'Feature Clips', 'Onboarding', 'Paid Ads'],
      isBestseller: true,
      forWho: language === 'pl'
        ? ['Growth teams', 'Product marketing', 'Demand gen', 'Customer success']
        : ['Growth teams', 'Product marketing', 'Demand gen', 'Customer success'],
      whatYouGet: language === 'pl'
        ? [
          '1x Product Tour (90-120s)',
          '3x Feature Clips (30-45s każdy)',
          'Screen recordings z prawdziwego UI',
          'Click-through animations',
          'Text overlays z value props',
          'Wersje: 16:9, 1:1, 9:16 (każdy clip)',
          'Ready for ads & email'
        ]
        : [
          '1x Product Tour (90-120s)',
          '3x Feature Clips (30-45s each)',
          'Screen recordings from real UI',
          'Click-through animations',
          'Text overlays with value props',
          'Formats: 16:9, 1:1, 9:16 (each clip)',
          'Ready for ads & email'
        ],
      deliverables: ['Product tour', '3 feature clips', 'All aspect ratios', 'Thumbnail pack'],
      styles: ['Demo', 'Tutorial'],
      vibes: ['Practical', 'Clear', 'Conversion-focused'],
      defaultTasks: [
        { id: 'demo-brief', name: 'Product & features brief', roleNeeded: 'producer', durationEstimateHours: 2, type: 'preproduction', priority: 'critical' },
        { id: 'demo-scripts', name: 'Scripts for tour + 3 features', roleNeeded: 'director', durationEstimateHours: 8, type: 'preproduction', priority: 'critical' },
        { id: 'demo-screen', name: 'Screen recordings (tour + features)', roleNeeded: 'camera_operator', durationEstimateHours: 6, type: 'shoot', priority: 'critical' },
        { id: 'demo-edit-tour', name: 'Edit product tour', roleNeeded: 'editor', durationEstimateHours: 10, type: 'edit', priority: 'high' },
        { id: 'demo-edit-features', name: 'Edit 3 feature clips', roleNeeded: 'editor', durationEstimateHours: 12, type: 'edit', priority: 'high' },
        { id: 'demo-motion', name: 'Animations & text overlays', roleNeeded: 'motion_designer', durationEstimateHours: 10, type: 'motion', priority: 'high' },
        { id: 'demo-sound', name: 'Background music', roleNeeded: 'sound_engineer', durationEstimateHours: 2, type: 'sound', priority: 'medium' },
        { id: 'demo-formats', name: 'Multi-format export (16:9, 1:1, 9:16)', roleNeeded: 'editor', durationEstimateHours: 4, type: 'delivery', priority: 'medium' },
      ],
    },
    {
      id: 'saas-feature-pack-monthly',
      name: language === 'pl' ? 'Monthly Feature Pack (4 clips)' : 'Monthly Feature Pack (4 clips)',
      type: 'video',
      description: language === 'pl'
        ? 'Retainer: 4 krótkie feature clips/miesiąc dla ciągłej komunikacji produktu.'
        : 'Retainer: 4 short feature clips/month for continuous product communication.',
      tagline: language === 'pl'
        ? 'Regularna dawka contentu produktowego dla growth i demand gen.'
        : 'Regular dose of product content for growth and demand gen.',
      saasUseCase: language === 'pl'
        ? 'Monthly feature releases, A/B testing ads, email campaigns, social media'
        : 'Monthly feature releases, A/B testing ads, email campaigns, social media',
      duration: 2,
      price: 6500,
      category: 'growth',
      shootDays: 1,
      estimatedDuration: language === 'pl' ? '1 miesiąc (recurring)' : '1 month (recurring)',
      crewSize: '2',
      coverImage: 'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=800',
      tags: ['Retainer', 'Feature Clips', 'Monthly', 'Growth'],
      forWho: language === 'pl'
        ? ['Product teams', 'Growth marketers', 'Agile companies', 'Fast-shipping startups']
        : ['Product teams', 'Growth marketers', 'Agile companies', 'Fast-shipping startups'],
      whatYouGet: language === 'pl'
        ? [
          '4 feature clips (30-60s) per month',
          'Quick turnaround (5-7 dni)',
          'Consistent visual style',
          'All formats (16:9, 1:1, 9:16)',
          'Monthly planning call'
        ]
        : [
          '4 feature clips (30-60s) per month',
          'Quick turnaround (5-7 days)',
          'Consistent visual style',
          'All formats (16:9, 1:1, 9:16)',
          'Monthly planning call'
        ],
      deliverables: ['4 feature clips', 'All formats', 'Content calendar'],
      styles: ['Feature Clips'],
      vibes: ['Fast', 'Agile', 'Continuous'],
      defaultTasks: [
        { id: 'monthly-plan', name: 'Monthly content planning', roleNeeded: 'producer', durationEstimateHours: 2, type: 'preproduction', priority: 'high' },
        { id: 'monthly-screen', name: 'Screen recordings batch', roleNeeded: 'camera_operator', durationEstimateHours: 4, type: 'shoot', priority: 'critical' },
        { id: 'monthly-edit', name: 'Edit 4 clips', roleNeeded: 'editor', durationEstimateHours: 12, type: 'edit', priority: 'high' },
        { id: 'monthly-motion', name: 'Animations batch', roleNeeded: 'motion_designer', durationEstimateHours: 6, type: 'motion', priority: 'medium' },
        { id: 'monthly-delivery', name: 'Multi-format delivery', roleNeeded: 'editor', durationEstimateHours: 2, type: 'delivery', priority: 'medium' },
      ],
    },
    // ========== ENTERPRISE: CUSTOMER STORIES & CASE STUDIES ==========
    {
      id: 'saas-customer-story',
      name: language === 'pl' ? 'Customer Story (Video Case Study)' : 'Customer Story (Video Case Study)',
      type: 'video',
      description: language === 'pl'
        ? 'Prawdziwy klient opowiada, jak Twój produkt rozwiązał jego problem. Social proof, który sprzedaje.'
        : 'Real customer tells how your product solved their problem. Social proof that sells.',
      tagline: language === 'pl'
        ? 'Case study video, które Twoi salesi mogą wysłać w follow-upie.'
        : 'Case study video that your sales team can send in follow-ups.',
      saasUseCase: language === 'pl'
        ? 'Sales enablement, social proof, landing pages, case study library, conference talks'
        : 'Sales enablement, social proof, landing pages, case study library, conference talks',
      duration: 3,
      price: 15000,
      category: 'enterprise',
      shootDays: 1,
      estimatedDuration: language === 'pl' ? '14-18 dni' : '14-18 days',
      crewSize: '3-4',
      coverImage: 'https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?w=800',
      tags: ['Case Study', 'Customer Story', 'Social Proof', 'Sales Enablement'],
      isBestseller: true,
      isPremium: true,
      forWho: language === 'pl'
        ? ['Enterprise sales', 'Account-based marketing', 'Customer success', 'Brand teams']
        : ['Enterprise sales', 'Account-based marketing', 'Customer success', 'Brand teams'],
      whatYouGet: language === 'pl'
        ? [
          'Video 2-4 min (Customer interview + B-roll)',
          'Problem → Solution → Results structure',
          'On-site filming at customer location',
          'Professional interview setup',
          'Product UI B-roll',
          'Metrics & results graphics',
          'Wersje: Master + 60s teaser + 30s social',
          'Thumbnail pack'
        ]
        : [
          '2-4 min video (Customer interview + B-roll)',
          'Problem → Solution → Results structure',
          'On-site filming at customer location',
          'Professional interview setup',
          'Product UI B-roll',
          'Metrics & results graphics',
          'Formats: Master + 60s teaser + 30s social',
          'Thumbnail pack'
        ],
      deliverables: ['Master case study', 'Teaser 60s', 'Social cut 30s', 'Thumbnail pack'],
      styles: ['Case Study', 'Interview', 'Documentary'],
      vibes: ['Authentic', 'Professional', 'Trustworthy'],
      defaultTasks: [
        { id: 'case-brief', name: 'Customer & project brief', roleNeeded: 'producer', durationEstimateHours: 2, type: 'preproduction', priority: 'critical' },
        { id: 'case-prep', name: 'Interview questions & shot list', roleNeeded: 'director', durationEstimateHours: 4, type: 'preproduction', priority: 'high' },
        { id: 'case-travel', name: 'Travel to customer location', roleNeeded: 'director', additionalRoles: ['camera_operator', 'sound_engineer'], durationEstimateHours: 4, type: 'other', priority: 'high' },
        { id: 'case-interview', name: 'On-site interview filming', roleNeeded: 'camera_operator', additionalRoles: ['director', 'sound_engineer'], durationEstimateHours: 6, type: 'shoot', priority: 'critical' },
        { id: 'case-broll', name: 'B-roll at customer office', roleNeeded: 'camera_operator', durationEstimateHours: 3, type: 'shoot', priority: 'high' },
        { id: 'case-screen', name: 'Product UI screen recordings', roleNeeded: 'camera_operator', durationEstimateHours: 2, type: 'shoot', priority: 'medium' },
        { id: 'case-edit', name: 'Story edit (master cut)', roleNeeded: 'editor', durationEstimateHours: 16, type: 'edit', priority: 'critical' },
        { id: 'case-graphics', name: 'Metrics & results graphics', roleNeeded: 'motion_designer', durationEstimateHours: 6, type: 'motion', priority: 'high' },
        { id: 'case-color', name: 'Color grading', roleNeeded: 'colorist', durationEstimateHours: 4, type: 'color', priority: 'medium' },
        { id: 'case-sound', name: 'Sound design + music', roleNeeded: 'sound_engineer', durationEstimateHours: 4, type: 'sound', priority: 'medium' },
        { id: 'case-cuts', name: 'Short cuts (60s + 30s)', roleNeeded: 'editor', durationEstimateHours: 4, type: 'edit', priority: 'high' },
        { id: 'case-delivery', name: 'Full delivery package', roleNeeded: 'editor', durationEstimateHours: 2, type: 'delivery', priority: 'medium' },
      ],
    },
    {
      id: 'saas-case-study-series',
      name: language === 'pl' ? 'Case Study Series (3 customers)' : 'Case Study Series (3 customers)',
      type: 'video',
      description: language === 'pl'
        ? 'Seria 3 customer stories dla różnych use-cases / personas. Buduj case study library.'
        : 'Series of 3 customer stories for different use-cases / personas. Build your case study library.',
      tagline: language === 'pl'
        ? 'Dla każdej persony osobny case study. Maximum social proof.'
        : 'Separate case study for each persona. Maximum social proof.',
      saasUseCase: language === 'pl'
        ? 'Case study library, industry-specific sales materials, conference content, annual reports'
        : 'Case study library, industry-specific sales materials, conference content, annual reports',
      duration: 8,
      price: 38000,
      category: 'enterprise',
      shootDays: 3,
      estimatedDuration: language === 'pl' ? '4-6 tygodni' : '4-6 weeks',
      crewSize: '3-4',
      coverImage: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800',
      tags: ['Case Study Series', 'Enterprise', 'Multi-Persona', 'Library'],
      isPremium: true,
      forWho: language === 'pl'
        ? ['Enterprise companies', 'Multi-product SaaS', 'ABM campaigns', 'Industry leaders']
        : ['Enterprise companies', 'Multi-product SaaS', 'ABM campaigns', 'Industry leaders'],
      whatYouGet: language === 'pl'
        ? [
          '3 pełne case studies (2-4 min każdy)',
          '3 różne customer personas / industries',
          'Travel do 3 lokalizacji klientów',
          'Consistent visual style',
          '3x (Master + Teaser + Social cut)',
          'Case study landing page assets',
          'Full thumbnail pack'
        ]
        : [
          '3 full case studies (2-4 min each)',
          '3 different customer personas / industries',
          'Travel to 3 customer locations',
          'Consistent visual style',
          '3x (Master + Teaser + Social cut)',
          'Case study landing page assets',
          'Full thumbnail pack'
        ],
      deliverables: ['3 master case studies', '3 teasers', '3 social cuts', 'Thumbnail pack', 'Landing page assets'],
      styles: ['Case Study Series'],
      vibes: ['Enterprise', 'Comprehensive', 'Authority'],
      defaultTasks: [
        { id: 'series-brief', name: 'Series planning & customer selection', roleNeeded: 'producer', durationEstimateHours: 6, type: 'preproduction', priority: 'critical' },
        { id: 'series-prep', name: 'Interview prep for 3 customers', roleNeeded: 'director', durationEstimateHours: 8, type: 'preproduction', priority: 'high' },
        { id: 'series-shoot1', name: 'Customer 1 - filming', roleNeeded: 'camera_operator', additionalRoles: ['director', 'sound_engineer'], durationEstimateHours: 10, type: 'shoot', priority: 'critical' },
        { id: 'series-shoot2', name: 'Customer 2 - filming', roleNeeded: 'camera_operator', additionalRoles: ['director', 'sound_engineer'], durationEstimateHours: 10, type: 'shoot', priority: 'critical' },
        { id: 'series-shoot3', name: 'Customer 3 - filming', roleNeeded: 'camera_operator', additionalRoles: ['director', 'sound_engineer'], durationEstimateHours: 10, type: 'shoot', priority: 'critical' },
        { id: 'series-edit1', name: 'Edit case study 1', roleNeeded: 'editor', durationEstimateHours: 16, type: 'edit', priority: 'critical' },
        { id: 'series-edit2', name: 'Edit case study 2', roleNeeded: 'editor', durationEstimateHours: 16, type: 'edit', priority: 'critical' },
        { id: 'series-edit3', name: 'Edit case study 3', roleNeeded: 'editor', durationEstimateHours: 16, type: 'edit', priority: 'critical' },
        { id: 'series-graphics', name: 'Graphics for all 3 stories', roleNeeded: 'motion_designer', durationEstimateHours: 12, type: 'motion', priority: 'high' },
        { id: 'series-color', name: 'Color grading all 3', roleNeeded: 'colorist', durationEstimateHours: 8, type: 'color', priority: 'medium' },
        { id: 'series-sound', name: 'Sound design all 3', roleNeeded: 'sound_engineer', durationEstimateHours: 8, type: 'sound', priority: 'medium' },
        { id: 'series-cuts', name: 'Short cuts for all 3', roleNeeded: 'editor', durationEstimateHours: 8, type: 'edit', priority: 'high' },
        { id: 'series-delivery', name: 'Full series delivery', roleNeeded: 'editor', durationEstimateHours: 4, type: 'delivery', priority: 'medium' },
      ],
    },
    // ========== ADDITIONAL: SUPPORT PACKAGES ==========
    {
      id: 'saas-founder-story',
      name: language === 'pl' ? 'Founder Story Video' : 'Founder Story Video',
      type: 'video',
      description: language === 'pl'
        ? 'Historia założyciela i genezy produktu. Dla About Us page i investor relations.'
        : 'Founder story and product genesis. For About Us page and investor relations.',
      tagline: language === 'pl'
        ? 'Ludzie kupują od ludzi. Opowiedz swoją historię.'
        : 'People buy from people. Tell your story.',
      saasUseCase: language === 'pl'
        ? 'About page, investor decks, company culture, recruiting'
        : 'About page, investor decks, company culture, recruiting',
      duration: 2.5,
      price: 10000,
      category: 'enterprise',
      shootDays: 1,
      estimatedDuration: language === 'pl' ? '12-15 dni' : '12-15 days',
      crewSize: '3',
      coverImage: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?w=800',
      tags: ['Founder Story', 'Brand', 'Culture'],
      forWho: language === 'pl'
        ? ['Founders', 'Startups raising', 'Company rebranding', 'Talent acquisition']
        : ['Founders', 'Startups raising', 'Company rebranding', 'Talent acquisition'],
      whatYouGet: language === 'pl'
        ? [
          'Video 2-3 min founder interview',
          'Office/workspace B-roll',
          'Product in context',
          'Team shots (optional)',
          'Authentic storytelling',
          'Wersje: Master + 60s social cut'
        ]
        : [
          '2-3 min founder interview video',
          'Office/workspace B-roll',
          'Product in context',
          'Team shots (optional)',
          'Authentic storytelling',
          'Formats: Master + 60s social cut'
        ],
      deliverables: ['Master founder story', '60s social cut'],
      styles: ['Interview', 'Documentary'],
      vibes: ['Authentic', 'Inspiring', 'Human'],
      defaultTasks: [
        { id: 'founder-brief', name: 'Story discovery call', roleNeeded: 'producer', durationEstimateHours: 2, type: 'preproduction', priority: 'high' },
        { id: 'founder-prep', name: 'Interview questions & narrative', roleNeeded: 'director', durationEstimateHours: 4, type: 'preproduction', priority: 'high' },
        { id: 'founder-interview', name: 'Founder interview filming', roleNeeded: 'camera_operator', additionalRoles: ['director', 'sound_engineer'], durationEstimateHours: 4, type: 'shoot', priority: 'critical' },
        { id: 'founder-broll', name: 'Office & team B-roll', roleNeeded: 'camera_operator', durationEstimateHours: 3, type: 'shoot', priority: 'high' },
        { id: 'founder-edit', name: 'Story edit', roleNeeded: 'editor', durationEstimateHours: 12, type: 'edit', priority: 'high' },
        { id: 'founder-color', name: 'Color grading', roleNeeded: 'colorist', durationEstimateHours: 3, type: 'color', priority: 'medium' },
        { id: 'founder-sound', name: 'Sound + music', roleNeeded: 'sound_engineer', durationEstimateHours: 3, type: 'sound', priority: 'medium' },
        { id: 'founder-delivery', name: 'Delivery package', roleNeeded: 'editor', durationEstimateHours: 2, type: 'delivery', priority: 'medium' },
      ],
    },
    {
      id: 'saas-webinar-recap',
      name: language === 'pl' ? 'Webinar Highlight Reel' : 'Webinar Highlight Reel',
      type: 'video',
      description: language === 'pl'
        ? 'Zamień 60-minutowy webinar w 2-minutowy highlight reel dla social i nurture campaigns.'
        : 'Turn 60-min webinar into 2-min highlight reel for social and nurture campaigns.',
      tagline: language === 'pl'
        ? 'Webinar content, który żyje dłużej niż jeden livestream.'
        : 'Webinar content that lives longer than one livestream.',
      saasUseCase: language === 'pl'
        ? 'Post-webinar nurture, social proof, email campaigns, paid ads'
        : 'Post-webinar nurture, social proof, email campaigns, paid ads',
      duration: 2,
      price: 4500,
      category: 'growth',
      shootDays: 0,
      estimatedDuration: language === 'pl' ? '5-7 dni' : '5-7 days',
      crewSize: '1-2',
      coverImage: 'https://images.unsplash.com/photo-1591115765373-5207764f72e7?w=800',
      tags: ['Webinar', 'Repurpose', 'Content Marketing'],
      isExpress: true,
      forWho: language === 'pl'
        ? ['Growth teams', 'Content marketers', 'Demand gen', 'Community managers']
        : ['Growth teams', 'Content marketers', 'Demand gen', 'Community managers'],
      whatYouGet: language === 'pl'
        ? [
          '2-min highlight reel z webinaru',
          'Key takeaways & quotes',
          'Text overlays',
          'Background music',
          'Wersje: 16:9 + 1:1',
          'Fast turnaround (5-7 dni)'
        ]
        : [
          '2-min webinar highlight reel',
          'Key takeaways & quotes',
          'Text overlays',
          'Background music',
          'Formats: 16:9 + 1:1',
          'Fast turnaround (5-7 days)'
        ],
      deliverables: ['Highlight reel', 'Multiple formats'],
      styles: ['Webinar Recap'],
      vibes: ['Fast', 'Educational', 'Snackable'],
      defaultTasks: [
        { id: 'webinar-source', name: 'Receive webinar recording', roleNeeded: 'editor', durationEstimateHours: 1, type: 'preproduction', priority: 'high' },
        { id: 'webinar-review', name: 'Review & select highlights', roleNeeded: 'editor', durationEstimateHours: 3, type: 'preproduction', priority: 'high' },
        { id: 'webinar-edit', name: 'Edit highlight reel', roleNeeded: 'editor', durationEstimateHours: 8, type: 'edit', priority: 'critical' },
        { id: 'webinar-text', name: 'Add text overlays', roleNeeded: 'motion_designer', durationEstimateHours: 3, type: 'motion', priority: 'medium' },
        { id: 'webinar-sound', name: 'Background music', roleNeeded: 'sound_engineer', durationEstimateHours: 1, type: 'sound', priority: 'low' },
        { id: 'webinar-delivery', name: 'Multi-format export', roleNeeded: 'editor', durationEstimateHours: 1, type: 'delivery', priority: 'medium' },
      ],
    },
  ];

  const filteredPackages = selectedCategory === 'all' 
    ? filmshopPackages 
    : filmshopPackages.filter(pkg => pkg.category === selectedCategory);

  const handleOrderPackage = (pkg: PackageCardData) => {
    onSelectPackage(pkg.id, pkg);
  };

  const handleViewDetails = (pkg: PackageCardData) => {
    setSelectedPackage(pkg);
    setShowPackageModal(true);
  };

  const handleAIPackageSelect = (packageId: string) => {
    const pkg = filmshopPackages.find(p => p.id === packageId);
    if (pkg) {
      handleViewDetails(pkg);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* BIG PROMISE HERO SECTION - Main value proposition */}
      <BigPromiseHero />
      
      {/* AI HERO SECTION - Interactive package selector */}
      <AIHeroSection 
        packages={filmshopPackages}
        onPackageSelect={handleAIPackageSelect}
      />

      {/* WHY IS SAFE - Anti-objections */}
      <WhyIsSafe />

      {/* MINI FAQ - Answer objections before wizard */}
      <FilmshopMiniFAQ />

      {/* CATEGORIES */}
      <section className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-6 py-2 rounded-full whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat.label[language]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* PACKAGES GRID */}
      <section id="packages" className="max-w-7xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {filteredPackages.map((pkg, index) => (
            <motion.div
              key={pkg.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all border border-gray-200 hover:border-blue-300"
            >
              {/* Cover Image */}
              <div className="relative aspect-video overflow-hidden">
                <img 
                  src={pkg.coverImage} 
                  alt={pkg.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                
                {/* Labels */}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  {pkg.isBestseller && (
                    <div className="px-3 py-1 bg-orange-500 text-white text-xs rounded-full flex items-center gap-1">
                      <Star className="w-3 h-3" />
                      {language === 'pl' ? 'Bestseller' : 'Bestseller'}
                    </div>
                  )}
                  {pkg.isPremium && (
                    <div className="px-3 py-1 bg-purple-600 text-white text-xs rounded-full flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      {language === 'pl' ? 'Premium' : 'Premium'}
                    </div>
                  )}
                  {pkg.isExpress && (
                    <div className="px-3 py-1 bg-green-500 text-white text-xs rounded-full flex items-center gap-1">
                      <Zap className="w-3 h-3" />
                      {language === 'pl' ? 'Express' : 'Express'}
                    </div>
                  )}
                </div>

                {/* Price overlay */}
                <div className="absolute bottom-4 right-4">
                  <div className="px-4 py-2 bg-white/90 backdrop-blur rounded-lg">
                    <p className="text-xs text-gray-600">{language === 'pl' ? 'od' : 'from'}</p>
                    <p className="text-xl text-gray-900">{formatCurrency(pkg.price)}</p>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <h3 className="text-xl text-gray-900 mb-2">{pkg.name}</h3>
                <p className="text-sm text-blue-600 mb-3 italic">{pkg.tagline}</p>
                <p className="text-sm text-gray-600 mb-3">{pkg.description}</p>

                {/* SaaS Use Case */}
                {pkg.saasUseCase && (
                  <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
                    <p className="text-xs text-blue-800 mb-1">
                      {language === 'pl' ? '🎯 Use case:' : '🎯 Use case:'}
                    </p>
                    <p className="text-xs text-blue-700">{pkg.saasUseCase}</p>
                  </div>
                )}

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500">{language === 'pl' ? 'Produkcja' : 'Production'}</p>
                      <p>{pkg.estimatedDuration}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500">{language === 'pl' ? 'Długość' : 'Length'}</p>
                      <p>{pkg.duration} min</p>
                    </div>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {pkg.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="px-2 py-1 bg-gray-100 text-xs text-gray-600 rounded">
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleViewDetails(pkg)}
                    className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                  >
                    {language === 'pl' ? 'Szczegóły' : 'Details'}
                  </button>
                  <button
                    onClick={() => handleOrderPackage(pkg)}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 text-sm"
                  >
                    {language === 'pl' ? 'Zamów' : 'Order'}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* HOW IT WORKS - SaaS CONTEXT */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl text-gray-900 mb-4">
              {language === 'pl' ? 'Jak to działa?' : 'How it works?'}
            </h2>
            <p className="text-xl text-gray-600">
              {language === 'pl' 
                ? 'Od briefu do gotowego video w 4 krokach'
                : 'From brief to ready video in 4 steps'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              {
                step: '01',
                title: language === 'pl' ? 'Brief produktu' : 'Product brief',
                description: language === 'pl' 
                  ? 'Opowiedz nam o produkcie: kto to używa, jaki problem rozwiązuje, jakie są key features'
                  : 'Tell us about your product: who uses it, what problem it solves, what are the key features',
                icon: Target,
              },
              {
                step: '02',
                title: language === 'pl' ? 'Script & storyboard' : 'Script & storyboard',
                description: language === 'pl'
                  ? 'Tworzymy script w strukturze Problem → Solution → CTA + visual plan'
                  : 'We create script in Problem → Solution → CTA structure + visual plan',
                icon: CheckCircle,
              },
              {
                step: '03',
                title: language === 'pl' ? 'Produkcja' : 'Production',
                description: language === 'pl'
                  ? 'Screen recordings, animacje, voiceover – wszystko in-house'
                  : 'Screen recordings, animations, voiceover – all in-house',
                icon: Camera,
              },
              {
                step: '04',
                title: language === 'pl' ? 'Delivery & optimize' : 'Delivery & optimize',
                description: language === 'pl'
                  ? 'Gotowe video w różnych formatach + tips na optimization dla conversion'
                  : 'Ready video in multiple formats + tips for conversion optimization',
                icon: Rocket,
              },
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="relative"
              >
                <div className="bg-white p-6 rounded-xl shadow-lg">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                    <item.icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="text-sm text-blue-600 mb-2">{item.step}</div>
                  <h3 className="text-lg text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-600">{item.description}</p>
                </div>
                {index < 3 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
                    <ChevronRight className="w-8 h-8 text-gray-300" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ - SaaS FOCUSED */}
      <FilmshopFAQ />

      {/* PACKAGE DETAILS MODAL */}
      {showPackageModal && selectedPackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl"
          >
            {/* Modal Header */}
            <div className="relative">
              <img 
                src={selectedPackage.coverImage} 
                alt={selectedPackage.name}
                className="w-full h-64 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
              <button
                onClick={() => setShowPackageModal(false)}
                className="absolute top-4 right-4 p-2 bg-white/20 backdrop-blur rounded-lg hover:bg-white/30 transition-colors"
              >
                <X className="w-6 h-6 text-white" />
              </button>
              <div className="absolute bottom-6 left-6 text-white">
                <h2 className="text-3xl mb-2">{selectedPackage.name}</h2>
                <p className="text-xl text-blue-300 italic">{selectedPackage.tagline}</p>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-8 overflow-y-auto max-h-[calc(90vh-16rem)]">
              {/* SaaS Use Case */}
              {selectedPackage.saasUseCase && (
                <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
                  <h3 className="text-sm text-blue-900 mb-2">
                    {language === 'pl' ? '🎯 Typowy use case dla SaaS:' : '🎯 Typical SaaS use case:'}
                  </h3>
                  <p className="text-blue-800">{selectedPackage.saasUseCase}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                {/* What You Get */}
                <div>
                  <h3 className="text-xl text-gray-900 mb-4 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    {language === 'pl' ? 'Co dostajesz' : 'What you get'}
                  </h3>
                  <ul className="space-y-2">
                    {selectedPackage.whatYouGet.map((item, index) => (
                      <li key={index} className="flex items-start gap-2 text-gray-700">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* For Who */}
                <div>
                  <h3 className="text-xl text-gray-900 mb-4 flex items-center gap-2">
                    <Users className="w-5 h-5 text-purple-600" />
                    {language === 'pl' ? 'Dla kogo' : 'For who'}
                  </h3>
                  <ul className="space-y-2">
                    {selectedPackage.forWho.map((item, index) => (
                      <li key={index} className="flex items-start gap-2 text-gray-700">
                        <div className="w-1.5 h-1.5 rounded-full bg-purple-600 mt-2 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Tasks Breakdown */}
              <div className="mb-8">
                <h3 className="text-xl text-gray-900 mb-4">
                  {language === 'pl' ? 'Zakres prac' : 'Scope of work'}
                </h3>
                <div className="space-y-2">
                  {selectedPackage.defaultTasks.map((task, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${
                          task.type === 'shoot' ? 'bg-red-600' :
                          task.type === 'edit' ? 'bg-blue-600' :
                          task.type === 'preproduction' ? 'bg-green-600' :
                          task.type === 'motion' ? 'bg-purple-600' :
                          'bg-gray-600'
                        }`} />
                        <span className="text-sm text-gray-900">{task.name}</span>
                      </div>
                      <span className="text-xs text-gray-500">{task.durationEstimateHours}h</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price & CTA */}
              <div className="flex items-center justify-between p-6 bg-gray-50 rounded-xl">
                <div>
                  <p className="text-sm text-gray-600 mb-1">
                    {language === 'pl' ? 'Cena' : 'Price'}
                  </p>
                  <p className="text-3xl text-gray-900">{formatCurrency(selectedPackage.price)}</p>
                </div>
                <button
                  onClick={() => {
                    setShowPackageModal(false);
                    handleOrderPackage(selectedPackage);
                  }}
                  className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-lg"
                >
                  {language === 'pl' ? 'Zamów pakiet' : 'Order package'}
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}