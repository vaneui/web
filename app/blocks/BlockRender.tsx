'use client';

// The blocks as rendered on the site: the gallery thumbnails and the preview pages. A client
// module, so the library files stay exactly as they are copied (event handlers and all).
import React from 'react';
import { AboutPage } from './library/about-page';
import { AcceptInvite } from './library/accept-invite';
import { AccountMap } from './library/account-map';
import { AccountsAtRiskCard } from './library/accounts-at-risk';
import { ActivityFeed } from './library/activity-feed';
import { ActivityTimelineCard } from './library/activity-timeline';
import { AiChat } from './library/ai-chat';
import { AnnouncementBar } from './library/announcement-bar';
import { ApiKeys } from './library/api-keys';
import { AppHeader } from './library/app-header';
import { AppShell } from './library/app-shell';
import { AppSidebar } from './library/app-sidebar';
import { AppearanceSettings } from './library/appearance-settings';
import { AreaChartCard } from './library/area-chart';
import { Article } from './library/article';
import { AuditLog } from './library/audit-log';
import { BarChartCard } from './library/bar-chart';
import { BarListCard } from './library/bar-list';
import { Billing } from './library/billing';
import { BlogGrid } from './library/blog-grid';
import { BlogPage } from './library/blog-page';
import { BlogPost } from './library/blog-post';
import { BookCall } from './library/book-call';
import { BusiestHours } from './library/busiest-hours';
import { Careers } from './library/careers';
import { CareersPage } from './library/careers-page';
import { Cart } from './library/cart';
import { CartSummary } from './library/cart-summary';
import { Changelog } from './library/changelog';
import { ChangelogPage } from './library/changelog-page';
import { ChatThread } from './library/chat-thread';
import { Checkout } from './library/checkout';
import { ChurnReasonsCard } from './library/churn-reasons';
import { CodeWindow } from './library/code-window';
import { CohortHeatmapCard } from './library/cohort-heatmap';
import { Contact } from './library/contact';
import { ContactForm } from './library/contact-form';
import { ContactPage } from './library/contact-page';
import { ConversationList } from './library/conversation-list';
import { CookieConsent } from './library/cookie';
import { CookiePreferences } from './library/cookie-preferences';
import { CtaBand } from './library/cta-band';
import { CustomerTable } from './library/customer-table';
import { Dashboard } from './library/dashboard';
import { Subscriptions } from './library/data-table';
import { DeleteAccountCard } from './library/delete-account';
import { DeleteReport } from './library/delete-report';
import { DetailsPanel } from './library/details-panel';
import { DonutChartCard } from './library/donut-chart';
import { EmailAlertsCard } from './library/email-alerts';
import { EmptyConnect } from './library/empty-connect';
import { EmptyDone } from './library/empty-done';
import { EmptyReports } from './library/empty-reports';
import { EmptySearch } from './library/empty-search';
import { EmptyStates } from './library/empty-states';
import { ExportData } from './library/export-data';
import { Faq } from './library/faq';
import { FeatureUpsell } from './library/feature-upsell';
import { FeaturedPost } from './library/featured-post';
import { FeaturesBento } from './library/features-bento';
import { FeaturesGrid } from './library/features-grid';
import { FieldAddons } from './library/field-addons';
import { Footer } from './library/footer';
import { ForecastChartCard } from './library/forecast-chart';
import { ForgotPassword } from './library/forgot-password';
import { FormSections } from './library/form-sections';
import { FreeShipping } from './library/free-shipping';
import { FunnelChartCard } from './library/funnel-chart';
import { HeroCentered } from './library/hero-centered';
import { HeroSplit } from './library/hero-split';
import { HowItWorks } from './library/how-it-works';
import { IconRail } from './library/icon-rail';
import { Install } from './library/install';
import { IntegrationCard } from './library/integration-card';
import { Integrations } from './library/integrations';
import { InviteMembers } from './library/invite-members';
import { InvitePeopleCard } from './library/invite-people';
import { InvoiceCard } from './library/invoice-card';
import { InvoicesTable } from './library/invoices-table';
import { KanbanBoard } from './library/kanban-board';
import { KeyboardShortcuts } from './library/keyboard-shortcuts';
import { Landing } from './library/landing';
import { LegalDoc } from './library/legal-doc';
import { LegalPage } from './library/legal-page';
import { LineChartCard } from './library/line-chart';
import { Inbox } from './library/list-detail';
import { ProjectsLoading } from './library/loading';
import { LogoCloud } from './library/logo-cloud';
import { LostAccounts } from './library/lost-accounts';
import { MembersTable } from './library/members-table';
import { MessageThread } from './library/message-thread';
import { MostActiveCard } from './library/most-active';
import { MrrByPlan } from './library/mrr-by-plan';
import { Navbar } from './library/navbar';
import { NewReport } from './library/new-report';
import { Newsletter } from './library/newsletter';
import { NotFound } from './library/not-found';
import { NotificationListCard } from './library/notification-list';
import { NotificationMatrix } from './library/notification-matrix';
import { OnboardingChecklist } from './library/onboarding-checklist';
import { OpenTasks } from './library/open-tasks';
import { OrderReview } from './library/order-review';
import { PageHeader } from './library/page-header';
import { PageIntro } from './library/page-intro';
import { PaymentMethodCard } from './library/payment-method';
import { PendingInvitesCard } from './library/pending-invites';
import { PlanBreakdownCard } from './library/plan-breakdown';
import { PlanUsageCard } from './library/plan-usage';
import { PlanVsActual } from './library/plan-vs-actual';
import { PostPage } from './library/post-page';
import { Pricing } from './library/pricing';
import { PricingPlan } from './library/pricing-plan';
import { PricingToggle } from './library/pricing-toggle';
import { ProductCard } from './library/product-card';
import { ProductGrid } from './library/product-grid';
import { ProductPage } from './library/product-page';
import { ProductTour } from './library/product-tour';
import { Profile } from './library/profile';
import { ProfileCard } from './library/profile-card';
import { ProfileSettingsCard } from './library/profile-settings';
import { PromptBox } from './library/prompt-box';
import { QuoteCard } from './library/quote-card';
import { RecordHeader } from './library/record-header';
import { ReplyBox } from './library/reply-box';
import { ReportCard } from './library/report-card';
import { ResetPassword } from './library/reset-password';
import { RevenueChartCard } from './library/revenue-chart';
import { RevenueDashboard } from './library/revenue-dashboard';
import { RevenueTarget } from './library/revenue-target';
import { SecuritySessions } from './library/security-sessions';
import { SendFeedback } from './library/send-feedback';
import { ServerError } from './library/server-error';
import { SettingsPage } from './library/settings';
import { SettingsNav } from './library/settings-nav';
import { SetupChecklist } from './library/setup-checklist';
import { ShareReport } from './library/share-report';
import { SidebarWorkspace } from './library/sidebar-workspace';
import { SignIn } from './library/sign-in';
import { SignUp } from './library/sign-up';
import { SignUpForm } from './library/sign-up-form';
import { SlackAlert } from './library/slack-alert';
import { SparkListCard } from './library/spark-list';
import { StackedBarChartCard } from './library/stacked-bar-chart';
import { StarterPrompt } from './library/starter-prompt';
import { StatBarsCard } from './library/stat-bars';
import { StatCards } from './library/stat-cards';
import { StatComparisonCard } from './library/stat-comparison';
import { StatGaugeCard } from './library/stat-gauge';
import { StatGoalCard } from './library/stat-goal';
import { StatGroupCard } from './library/stat-group';
import { StatMoversCard } from './library/stat-movers';
import { StatSimpleCard } from './library/stat-simple';
import { StatSparkCard } from './library/stat-spark';
import { StatSplitCard } from './library/stat-split';
import { StatTrendCard } from './library/stat-trend';
import { StatsBand } from './library/stats-band';
import { StatusTrackerCard } from './library/status-tracker';
import { SuggestedPrompts } from './library/suggested-prompts';
import { TeamGrid } from './library/team-grid';
import { TeamMember } from './library/team-member';
import { TeamMembers } from './library/team-members';
import { Testimonial } from './library/testimonial';
import { TestimonialWall } from './library/testimonial-wall';
import { Timeline } from './library/timeline';
import { TrialEnds } from './library/trial-ends';
import { TwoFactor } from './library/two-factor';
import { UnsavedChanges } from './library/unsaved-changes';
import { UpgradePlan } from './library/upgrade-plan';
import { UsageLimit } from './library/usage-limit';
import { VerifyEmail } from './library/verify-email';
import { Webhooks } from './library/webhooks';
import { WeekSummaryCard } from './library/week-summary';
import { WhatMoved } from './library/what-moved';
import { WorkspaceSidebar } from './library/workspace-sidebar';

const RENDER: Record<string, () => React.ReactElement> = {
  'landing': () => <Landing/>,
  'about-page': () => <AboutPage/>,
  'careers-page': () => <CareersPage/>,
  'contact-page': () => <ContactPage/>,
  'blog-page': () => <BlogPage/>,
  'post-page': () => <PostPage/>,
  'changelog-page': () => <ChangelogPage/>,
  'legal-page': () => <LegalPage/>,
  'navbar': () => <Navbar/>,
  'announcement-bar': () => <AnnouncementBar/>,
  'app-header': () => <AppHeader/>,
  'record-header': () => <RecordHeader/>,
  'hero-centered': () => <HeroCentered/>,
  'hero-split': () => <HeroSplit/>,
  'page-intro': () => <PageIntro/>,
  'logo-cloud': () => <LogoCloud/>,
  'features-grid': () => <FeaturesGrid/>,
  'features-bento': () => <FeaturesBento/>,
  'how-it-works': () => <HowItWorks/>,
  'integrations': () => <Integrations/>,
  'integration-card': () => <IntegrationCard/>,
  'stats-band': () => <StatsBand/>,
  'testimonial': () => <Testimonial/>,
  'testimonial-wall': () => <TestimonialWall/>,
  'quote-card': () => <QuoteCard/>,
  'team-grid': () => <TeamGrid/>,
  'team-member': () => <TeamMember/>,
  'careers': () => <Careers/>,
  'timeline': () => <Timeline/>,
  'pricing': () => <Pricing/>,
  'pricing-plan': () => <PricingPlan/>,
  'pricing-toggle': () => <PricingToggle/>,
  'faq': () => <Faq/>,
  'contact': () => <Contact/>,
  'contact-form': () => <ContactForm/>,
  'install': () => <Install/>,
  'code-window': () => <CodeWindow/>,
  'changelog': () => <Changelog/>,
  'newsletter': () => <Newsletter/>,
  'cta-band': () => <CtaBand/>,
  'blog-grid': () => <BlogGrid/>,
  'featured-post': () => <FeaturedPost/>,
  'blog-post': () => <BlogPost/>,
  'article': () => <Article/>,
  'legal-doc': () => <LegalDoc/>,
  'footer': () => <Footer/>,
  'sign-in': () => <SignIn/>,
  'sign-up': () => <SignUp/>,
  'sign-up-form': () => <SignUpForm/>,
  'forgot-password': () => <ForgotPassword/>,
  'reset-password': () => <ResetPassword/>,
  'verify-email': () => <VerifyEmail/>,
  'two-factor': () => <TwoFactor/>,
  'accept-invite': () => <AcceptInvite/>,
  'onboarding-checklist': () => <OnboardingChecklist/>,
  'setup-checklist': () => <SetupChecklist/>,
  'book-call': () => <BookCall/>,
  'product-tour': () => <ProductTour/>,
  'app-shell': () => <AppShell/>,
  'sidebar-workspace': () => <SidebarWorkspace/>,
  'page-header': () => <PageHeader/>,
  'settings': () => <SettingsPage/>,
  'team-members': () => <TeamMembers/>,
  'billing': () => <Billing/>,
  // With a message open, so the wide layout shows both panes and the narrow one shows the back button
  'list-detail': () => <Inbox selectedId="m1"/>,
  'form-sections': () => <FormSections/>,
  'profile-settings': () => <ProfileSettingsCard/>,
  'email-alerts': () => <EmailAlertsCard/>,
  'notification-matrix': () => <NotificationMatrix/>,
  'appearance-settings': () => <AppearanceSettings/>,
  'delete-account': () => <DeleteAccountCard/>,
  'security-sessions': () => <SecuritySessions/>,
  'invite-people': () => <InvitePeopleCard/>,
  'pending-invites': () => <PendingInvitesCard/>,
  'api-keys': () => <ApiKeys/>,
  'webhooks': () => <Webhooks/>,
  'field-addons': () => <FieldAddons/>,
  'slack-alert': () => <SlackAlert/>,
  'profile': () => <Profile/>,
  'profile-card': () => <ProfileCard/>,
  'revenue-dashboard': () => <RevenueDashboard/>,
  'app-sidebar': () => <AppSidebar/>,
  'workspace-sidebar': () => <WorkspaceSidebar/>,
  'conversation-list': () => <ConversationList selectedId="m1"/>,
  'message-thread': () => <MessageThread/>,
  'icon-rail': () => <IconRail/>,
  'settings-nav': () => <SettingsNav/>,
  'dashboard': () => <Dashboard/>,
  'stat-cards': () => <StatCards/>,
  'stat-bars': () => <StatBarsCard/>,
  'stat-comparison': () => <StatComparisonCard/>,
  'stat-gauge': () => <StatGaugeCard/>,
  'stat-goal': () => <StatGoalCard/>,
  'stat-group': () => <StatGroupCard/>,
  'spark-list': () => <SparkListCard/>,
  'what-moved': () => <WhatMoved/>,
  'stat-movers': () => <StatMoversCard/>,
  'stat-split': () => <StatSplitCard/>,
  'stat-trend': () => <StatTrendCard/>,
  'stat-spark': () => <StatSparkCard/>,
  'stat-simple': () => <StatSimpleCard/>,
  'week-summary': () => <WeekSummaryCard/>,
  'most-active': () => <MostActiveCard/>,
  'revenue-chart': () => <RevenueChartCard/>,
  'account-map': () => <AccountMap/>,
  'busiest-hours': () => <BusiestHours/>,
  'plan-vs-actual': () => <PlanVsActual/>,
  'revenue-target': () => <RevenueTarget/>,
  'mrr-by-plan': () => <MrrByPlan/>,
  'area-chart': () => <AreaChartCard/>,
  'line-chart': () => <LineChartCard/>,
  'bar-chart': () => <BarChartCard/>,
  'stacked-bar-chart': () => <StackedBarChartCard/>,
  'donut-chart': () => <DonutChartCard/>,
  'bar-list': () => <BarListCard/>,
  'funnel-chart': () => <FunnelChartCard/>,
  'forecast-chart': () => <ForecastChartCard/>,
  'plan-breakdown': () => <PlanBreakdownCard/>,
  'plan-usage': () => <PlanUsageCard/>,
  'trial-ends': () => <TrialEnds/>,
  'usage-limit': () => <UsageLimit/>,
  'feature-upsell': () => <FeatureUpsell/>,
  'payment-method': () => <PaymentMethodCard/>,
  'cohort-heatmap': () => <CohortHeatmapCard/>,
  'churn-reasons': () => <ChurnReasonsCard/>,
  'data-table': () => <Subscriptions/>,
  'kanban-board': () => <KanbanBoard/>,
  'customer-table': () => <CustomerTable/>,
  'details-panel': () => <DetailsPanel/>,
  'accounts-at-risk': () => <AccountsAtRiskCard/>,
  'open-tasks': () => <OpenTasks/>,
  'lost-accounts': () => <LostAccounts/>,
  'status-tracker': () => <StatusTrackerCard/>,
  'invoices-table': () => <InvoicesTable/>,
  'invoice-card': () => <InvoiceCard/>,
  'members-table': () => <MembersTable/>,
  'activity-timeline': () => <ActivityTimelineCard/>,
  'audit-log': () => <AuditLog/>,
  'report-card': () => <ReportCard/>,
  'notification-list': () => <NotificationListCard/>,
  'reply-box': () => <ReplyBox/>,
  'activity-feed': () => <ActivityFeed/>,
  'product-grid': () => <ProductGrid/>,
  'product-card': () => <ProductCard/>,
  'product-page': () => <ProductPage/>,
  'cart': () => <Cart/>,
  'checkout': () => <Checkout/>,
  'free-shipping': () => <FreeShipping/>,
  'cart-summary': () => <CartSummary/>,
  'order-review': () => <OrderReview/>,
  'empty-states': () => <EmptyStates/>,
  'empty-connect': () => <EmptyConnect/>,
  'empty-done': () => <EmptyDone/>,
  'empty-reports': () => <EmptyReports/>,
  'empty-search': () => <EmptySearch/>,
  'loading': () => <ProjectsLoading/>,
  'not-found': () => <NotFound/>,
  'server-error': () => <ServerError/>,
  'delete-report': () => <DeleteReport/>,
  'invite-members': () => <InviteMembers/>,
  'share-report': () => <ShareReport/>,
  'new-report': () => <NewReport/>,
  'upgrade-plan': () => <UpgradePlan/>,
  'export-data': () => <ExportData/>,
  'keyboard-shortcuts': () => <KeyboardShortcuts/>,
  'send-feedback': () => <SendFeedback/>,
  'unsaved-changes': () => <UnsavedChanges/>,
  'cookie-preferences': () => <CookiePreferences/>,
  'cookie': () => <CookieConsent/>,
  'ai-chat': () => <AiChat/>,
  'suggested-prompts': () => <SuggestedPrompts/>,
  'chat-thread': () => <ChatThread/>,
  'prompt-box': () => <PromptBox/>,
  'starter-prompt': () => <StarterPrompt/>,
};

/** One block from app/blocks/library, by its slug */
export function BlockRender({ slug }: { slug: string }) {
  const render = RENDER[slug];
  return render ? render() : null;
}
