'use client';

// The blocks as rendered on the site: the gallery thumbnails and the preview pages. A client
// module, so the library files stay exactly as they are copied (event handlers and all).
import React from 'react';
import { ActivityFeed } from './library/activity-feed';
import { AiChat } from './library/ai-chat';
import { AppShell } from './library/app-shell';
import { Billing } from './library/billing';
import { BlogGrid } from './library/blog-grid';
import { Cart } from './library/cart';
import { Checkout } from './library/checkout';
import { CookieConsent } from './library/cookie';
import { CtaBand } from './library/cta-band';
import { Dashboard } from './library/dashboard';
import { Subscriptions } from './library/data-table';
import { EmptyConnect } from './library/empty-connect';
import { EmptyDone } from './library/empty-done';
import { EmptyReports } from './library/empty-reports';
import { EmptySearch } from './library/empty-search';
import { EmptyStates } from './library/empty-states';
import { Faq } from './library/faq';
import { FeaturesBento } from './library/features-bento';
import { FeaturesGrid } from './library/features-grid';
import { FieldAddons } from './library/field-addons';
import { Footer } from './library/footer';
import { FormSections } from './library/form-sections';
import { HeroCentered } from './library/hero-centered';
import { HeroSplit } from './library/hero-split';
import { Install } from './library/install';
import { Landing } from './library/landing';
import { Inbox } from './library/list-detail';
import { ProjectsLoading } from './library/loading';
import { LogoCloud } from './library/logo-cloud';
import { Navbar } from './library/navbar';
import { Newsletter } from './library/newsletter';
import { OnboardingChecklist } from './library/onboarding-checklist';
import { PageHeader } from './library/page-header';
import { Pricing } from './library/pricing';
import { PricingToggle } from './library/pricing-toggle';
import { ProductGrid } from './library/product-grid';
import { ProductPage } from './library/product-page';
import { Profile } from './library/profile';
import { RevenueDashboard } from './library/revenue-dashboard';
import { SettingsPage } from './library/settings';
import { SidebarWorkspace } from './library/sidebar-workspace';
import { SignIn } from './library/sign-in';
import { SignUp } from './library/sign-up';
import { StatBarsCard } from './library/stat-bars';
import { StatCards } from './library/stat-cards';
import { StatComparisonCard } from './library/stat-comparison';
import { StatGaugeCard } from './library/stat-gauge';
import { StatGoalCard } from './library/stat-goal';
import { StatGroupCard } from './library/stat-group';
import { StatMoversCard } from './library/stat-movers';
import { StatSplitCard } from './library/stat-split';
import { StatTrendCard } from './library/stat-trend';
import { StatsBand } from './library/stats-band';
import { SuggestedPrompts } from './library/suggested-prompts';
import { TeamMembers } from './library/team-members';
import { Testimonial } from './library/testimonial';

const RENDER: Record<string, () => React.ReactElement> = {
  'landing': () => <Landing/>,
  'navbar': () => <Navbar/>,
  'hero-centered': () => <HeroCentered/>,
  'hero-split': () => <HeroSplit/>,
  'logo-cloud': () => <LogoCloud/>,
  'features-grid': () => <FeaturesGrid/>,
  'features-bento': () => <FeaturesBento/>,
  'stats-band': () => <StatsBand/>,
  'testimonial': () => <Testimonial/>,
  'pricing': () => <Pricing/>,
  'pricing-toggle': () => <PricingToggle/>,
  'faq': () => <Faq/>,
  'install': () => <Install/>,
  'newsletter': () => <Newsletter/>,
  'cta-band': () => <CtaBand/>,
  'blog-grid': () => <BlogGrid/>,
  'footer': () => <Footer/>,
  'sign-in': () => <SignIn/>,
  'sign-up': () => <SignUp/>,
  'onboarding-checklist': () => <OnboardingChecklist/>,
  'app-shell': () => <AppShell/>,
  'sidebar-workspace': () => <SidebarWorkspace/>,
  'page-header': () => <PageHeader/>,
  'settings': () => <SettingsPage/>,
  'team-members': () => <TeamMembers/>,
  'billing': () => <Billing/>,
  // With a message open, so the wide layout shows both panes and the narrow one shows the back button
  'list-detail': () => <Inbox selectedId="m1"/>,
  'form-sections': () => <FormSections/>,
  'field-addons': () => <FieldAddons/>,
  'profile': () => <Profile/>,
  'revenue-dashboard': () => <RevenueDashboard/>,
  'dashboard': () => <Dashboard/>,
  'stat-cards': () => <StatCards/>,
  'stat-bars': () => <StatBarsCard/>,
  'stat-comparison': () => <StatComparisonCard/>,
  'stat-gauge': () => <StatGaugeCard/>,
  'stat-goal': () => <StatGoalCard/>,
  'stat-group': () => <StatGroupCard/>,
  'stat-movers': () => <StatMoversCard/>,
  'stat-split': () => <StatSplitCard/>,
  'stat-trend': () => <StatTrendCard/>,
  'data-table': () => <Subscriptions/>,
  'activity-feed': () => <ActivityFeed/>,
  'product-grid': () => <ProductGrid/>,
  'product-page': () => <ProductPage/>,
  'cart': () => <Cart/>,
  'checkout': () => <Checkout/>,
  'empty-states': () => <EmptyStates/>,
  'empty-connect': () => <EmptyConnect/>,
  'empty-done': () => <EmptyDone/>,
  'empty-reports': () => <EmptyReports/>,
  'empty-search': () => <EmptySearch/>,
  'loading': () => <ProjectsLoading/>,
  'cookie': () => <CookieConsent/>,
  'ai-chat': () => <AiChat/>,
  'suggested-prompts': () => <SuggestedPrompts/>,
};

/** One block from app/blocks/library, by its slug */
export function BlockRender({ slug }: { slug: string }) {
  const render = RENDER[slug];
  return render ? render() : null;
}
