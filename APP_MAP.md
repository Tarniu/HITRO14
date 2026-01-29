# APP MAP — HITRO (Figma Hitro 1.2)

Ten dokument to mapa aplikacji i repo. Ma służyć jako:
- “spis treści” kodu dla człowieka
- “mapa kontekstu” dla AI, żeby nie wymyślała rzeczy spoza projektu
- szybki przewodnik: gdzie wpiąć nowy komponent, gdzie szukać logiki

---

## 1) Big picture: co to jest HITRO w tym repo?

To jest Vite + React SPA symulujące pełny system HITRO (projekty filmowe / ordery / workflow):
- role: **client / talent / admin**
- główne moduły: dashboardy, onboarding talentów, order wizard, order tabs, PM autopilot, pricing, risk, review packs, notifications, konsultacje, warsztaty, legal, versioning, itd.
- dużo logiki jest “mockowane” w `src/data/*` i `src/lib/supabase.ts`.

---

## 2) Runtime / entrypoints

### 2.1 HTML + bootstrap
- `index.html`
  - mount: `<div id="root"></div>`
  - ładuje `src/main.tsx`

- `src/main.tsx`
  - renderuje `<App />`
  - importuje `src/index.css`

### 2.2 App shell i routing
- `src/App.tsx`
  - zawiera “shell” aplikacji i custom routing oparty o `window.location.pathname`
  - nie ma React Routera

**Routing (praktycznie):**
- jeśli `currentPath === '/help'` lub `'/help-center'` -> `HelpCenterView`
- jeśli `currentPath === '/documentation/gamification-system'` -> dokumentacja gamification
- standardowo: render dashboard zależny od roli usera

---

## 3) Global state — Contexty (src/contexts)

W repo istnieją te konteksty:

- `UserContext.tsx`
  - przechowuje zalogowanego usera i listę userów
  - kluczowe: persystencja w localStorage:
    - `hitro_users` (obiekt per userId)
    - `hitro_last_user_id`
  - aktualizacje profilu: brands, locations, availability, gear
  - ważne: sporo logów debug + heurystyka “onboarding complete” (availability+phone)

- `I18nContext.tsx`
  - język `pl/en`
  - localStorage: `hitro_language`
  - `t(key)` mapuje na `src/translations/translations.ts`

- `OrderContext.tsx`
  - źródło prawdy dla orderów/projektów i akcji typu accept/decline PM
  - często wykorzystywane przez dashboardy

- `OrderCommunicationContext.tsx`
  - komunikacja wokół orderów (chat/zdarzenia)

- `ChatContext.tsx`
  - globalny chat / assistant UX

- `ReviewPackContext.tsx`
  - review packi i workflow review

- `CurrencyContext.tsx`
  - waluty, formatowanie

---

## 4) Data model — typy (src/types)

Najważniejszy “core”:
- `src/types/core.ts`
  - `User`, `UserType`
  - statusy projektu
  - PM assignment, success fees, compensation system
  - talent compensation system
  - dalej idą kolejne domeny

Pozostałe typy są podzielone na domeny:
- pricing: `src/types/pricing.ts`
- PM autopilot: `src/types/pm-autopilot.ts`
- risk: `src/types/risk-engine.ts`
- rights vault: `src/types/rights-vault.ts`
- rules: `src/types/rules.ts`
- workshops: `src/types/workshopTypes.ts`
- itd. (pełna lista w aneksie)

---

## 5) Mock dane (src/data)

Repo ma sporo danych mock:
- `mockData.ts` (użytkownicy, bazowe dane)
- `mockOrdersEmpty.ts`, `mockPricing.ts`, `mockTalents.ts`, `mockTalentAssignments.ts`, itd.
- task templates: `taskTemplates.ts`, `packageTasks.ts`, `packages.ts`
- eventy: `activityEventCatalog.ts`, `mockActivityEvents.ts`
- legal/rights/pricing/review packs

To jest kluczowe: wiele ekranów działa “na mockach”, więc dodając moduł UI możesz:
- rozszerzyć mock data
- albo dorobić service/hook, który symuluje backend

---

## 6) UI kit (src/components/ui)

To jest warstwa prymitywów (shadcn/radix style):
- button, dialog, sheet, drawer, tabs, table, tooltip, select, form, input, badge, card, itd.
- dodatkowo: `hitro-ui.tsx` (większe kompozycje)
- to jest “jedyny słuszny” sposób budowy UI prymitywów

Zasada:
- nowy przycisk? użyj `Button`
- nowy modal? użyj `Dialog` / `Sheet` / `Drawer`
- nie twórz osobnych “mini-ui” komponentów w feature folderach, jeśli to powtarzalne

---

## 7) Główne “apki w apce” — dashboardy per rola

### 7.1 Login
- `src/components/LoginView.tsx`
  - wybór/logowanie usera (na mockUsers)
  - po zalogowaniu: wchodzi się do odpowiedniego dashboardu

### 7.2 Client
- `src/components/ClientDashboard.tsx`
  - główny panel klienta
  - w środku używa modułów z `src/components/client/*`, `order-tabs/*`, `order/*`, `dashboard/*`

Najczęstsze “podsystemy klienta”:
- activity feed / next actions / project snapshot
- review packs widget
- recovery options
- SLA widget
- order timeline

### 7.3 Talent
- `src/components/TalentDashboard.tsx`
  - widoki: `dashboard | tasks | jobs | locations | performance`
  - integruje:
    - `src/components/dashboard/*` (work queue, next actions, onboarding checklist, earnings preview, reputation)
    - `src/components/talent/*` (tasks view, unified projects, performance view, acceptance modals)
    - `src/components/profile/ProfileView.tsx`

Talent ma też onboarding:
- `src/components/onboarding/TalentOnboardingWizard.tsx` + `steps/*`

### 7.4 Admin
- `src/components/AdminDashboard.tsx`
  - panel admina, dużo narzędzi (QA, PM analytics, rules, templates, holidays, payouts, audit, itd.)
  - jego “podapki” są w `src/components/admin/*` oraz `src/components/admin/qa/*`

---

## 8) Onboarding talentów (src/components/onboarding)

To jest rozbudowany system:
- wizard UI (header/footer/stepper)
- kroki w `steps/*` (availability, gear, portfolio, preferences, rules, verification, complete)
- bonusy, komponenty pomocnicze, modale (exit/resume, offer simulation)

Ważne:
- onboarding wpływa na flagi usera (np. hasCompletedOnboarding)
- używane są helpery z `src/utils/setupScoreHelpers.ts` itd.

---

## 9) Orders / Projects: wizualizacja i edycja

Najważniejsze miejsca:
- `src/components/order/*` — widoki związane z orderem
- `src/components/order-wizard/*` — tworzenie orderu (wizard)
- `src/components/order-tabs/*` — zakładki projektu (brief, schedule, team, tasks, finances, legal, itd.)
- `src/contexts/OrderContext.tsx` — stan i akcje
- `src/utils/order*` — helpery finansów, migracji, draftów, itd.

---

## 10) PM / Production Manager (src/components/pm + src/services/pm*)

System PM jest rozbity na:
- UI:
  - `src/components/pm/*` (kompensacje, SLA, risk chips, acceptance modals, recovery dashboard, settings, itd.)
- services:
  - `pmAnalyticsService.ts`, `pmAssignmentService.ts`, `pmNotificationService.ts`, itd.
- types:
  - `src/types/pm-autopilot.ts`

---

## 11) Pricing (docs + utils + components)

Źródła prawdy:
- docs: `src/docs/PRICING_*` i `src/docs/pricing-system.md`
- utils: `src/utils/pricingEngine.ts`, `src/utils/surchargeCalculator.ts`
- types: `src/types/pricing.ts`, `src/types/surcharge-policy.ts`
- UI: `src/components/pricing/*`, elementy w wizard/order-tabs

---

## 12) Notifications / activity feed

Warstwa logiki:
- `src/services/notificationService.ts`
- `src/services/notificationScheduler.ts`
- `src/services/smartNotificationsEngine.ts`
- `src/services/notificationTemplates.ts`
- `src/services/notificationSoundService.ts`
UI:
- `src/components/NotificationSystem.tsx` (i inne w `components/notifications/*`)
Dane:
- `src/data/mockActivityEvents.ts`, `activityEventCatalog.ts`
Typy:
- `src/types/notifications.ts`, `src/types/notification.ts`, `src/types/activityFeed.ts`

---

## 13) Risk / Review packs / Recovery

Risk:
- UI: `src/components/risk/*`, `src/components/risk-dashboard/*`
- services: `riskManagementService.ts`, `riskNotificationService.ts`
- utils: `src/utils/sensitiveContentDetector.ts`, `delayTracking.ts`, `projectStatusHelpers.ts`
- types: `src/types/risk-engine.ts`

Review packs:
- docs: `src/docs/REVIEW_PACK_SYSTEM.md`
- context: `ReviewPackContext.tsx`
- service: `reviewPackService.ts`
- data: `mockReviewPacks.ts`

Recovery:
- docs: `src/docs/RECOVERY_AND_CLIENT_MESSAGING.md`
- service: `recoveryOptionsService.ts`
- UI: np. `client/RecoveryOptionsPanel.tsx`

---

## 14) Consultations / Workshops

Consultations:
- docs: `src/docs/consultations/*`
- UI: `src/components/consultation/*`, `src/components/modals/consultation-wizard/*`
- services: `consultationResolutionEngine.ts`, `consultationNotificationService.ts`
- utils: `consultationSyncService.ts` i simplified sync
- data: `mockConsultations.ts`

Workshops:
- docs: `src/docs/workshops/*`
- types: `src/types/workshopTypes.ts`
- service: `workshopService.ts`
- UI: `src/components/workshop/*`

---

## 15) Supabase (aktualnie: mock runtime)

- `src/lib/supabase.ts`
  - mock client (from/select/insert/update/delete)
- `src/supabase/migrations/*`
  - SQL schema, RLS, functions, holidays schema

W praktyce:
- UI nie powinno zakładać realnego backendu
- jeśli dodajesz fetch/persist: użyj service i mock, albo przygotuj feature flag

---

## 16) Hooks (src/hooks)

Hooki spinają dane + UI:
- `useUnifiedOrders`, `useUnifiedConsultations`
- `useNextBestAction`, `useSmartSuggestions`
- `usePMSLAMonitor`, `useDynamicLoadScore`
- `useOrderForecast`, `useTaskRisk`, `useTaskProgress`
- `useDraftRecovery`, `useAutoSave`

Zasada:
- jeśli nowa funkcja jest “stateful”: rozważ hook zamiast pchać logikę do komponentu

---

## 17) “Jak dodać nowy moduł i go nie rozwalić”

1) zdecyduj: to jest UI primitive czy feature component?
2) umieść plik w poprawnym folderze
3) dodaj typy do `src/types/*` (a nie w pliku UI)
4) dodaj helpery do `src/utils/*` lub orkiestrację do `src/services/*`
5) wpnij w dashboard / wizard / tab
6) uruchom:
   - `npm run dev`
   - `npm run build`

---

# ANEKS A — inventory kluczowych katalogów (realne nazwy plików)

Poniżej są listy plików z repo (żeby AI niczego nie “wymyślała”).

## A1) Największe katalogi komponentów (wybrane)

### admin
AdminCallsOpsPanel.tsx
AdminCapacityTriage.tsx
AdminInterventionQueue.tsx
AdminRiskOverview.tsx
AdminTalentQAView.tsx
AlertThresholdsConfig.tsx
ApplicationDecisionPanel.tsx
AuditLogPanel.tsx
ChangeRequestsPanel.tsx
CompensationRulesEditor.tsx
ConsultationChangeHistory.tsx
ConsultationChangesPanel.tsx
ConsultationsManager.tsx
CustomTemplateBuilder.tsx
DateRangeSelector.tsx
DeclineReasonsChart.tsx
EmailReportConfig.tsx
ExpenseApprovalDashboard.tsx
HolidayCalendarManager.tsx
HolidayCalendarView.tsx
HolidayFormModal.tsx
HolidayImportModal.tsx
HolidayStatsPanel.tsx
HolidayTableView.tsx
MentoringCostPanel.tsx
PMAnalyticsDashboard.tsx
PMApplicationsQueue.tsx
PMCandidateReview.tsx
PMCapacityAnalytics.tsx
PMComparisonTool.tsx
PMPerformanceTable.tsx
PMTrendsChart.tsx
PayoutManagement.tsx
PerformanceMetricsDashboard.tsx
PerformanceResponsibilityPanel.tsx
PolicyTemplatesManager.tsx
PredictiveInsightsPanel.tsx
QuotesListView.tsx
RateRulesEditor.tsx
SLATrackingPanel.tsx
TalentAnalyticsDashboard.tsx
TalentApplicationReview.tsx
TalentApplicationsQueue.tsx
TemplateAnalyticsDashboard.tsx
TemplateApprovalWorkflow.tsx
TemplateImportExport.tsx
TemplateTestingSandbox.tsx
TemplateVersionComparison.tsx
TemplateVersionManager.tsx
VerificationConsole.tsx
qa/RequestUpdateModal.tsx
qa/TalentQADetailView.tsx
qa/TalentQAQueueTable.tsx

### onboarding
AnimatedStepContainer.tsx
ExitResumeModal.tsx
KeyboardShortcuts.tsx
KeyboardShortcutsTooltip.tsx
LoadingSkeleton.tsx
MobileOptimizer.tsx
ProgressBarEnhanced.tsx
ProgressStepper.tsx
ProgressStepperEnhanced.tsx
ResumeScreen.tsx
SuccessCelebration.tsx
TalentOnboardingWizard.tsx
WizardFooter.tsx
WizardHeader.tsx
bonuses/OnboardingBonusWidgets.tsx
components/ExperienceProofCard.tsx
components/IdentityVerificationCard.tsx
components/InlineConflictBanner.tsx
components/OfferSimulationModal.tsx
components/SkillCheckCard.tsx
components/VerificationBadge.tsx
steps/AvailabilityStep.tsx
steps/AvailabilityStepEnhanced.tsx
steps/CompleteStep.tsx
steps/GearLogisticsStep.tsx
steps/GearLogisticsStep_UI.tsx
steps/PMApplicationStep.tsx
steps/PaymentLegalStep.tsx
steps/PaymentLegalStep_UI.tsx
steps/PersonalInfoStep.tsx
steps/PortfolioStep.tsx
steps/PortfolioStep_UI.tsx
steps/PreferencesStep.tsx
steps/RatesMultipliersStep.tsx
steps/RatesMultipliersStep_UI.tsx
steps/RoleSelectionStep.tsx
steps/RoleSelectionStepEnhanced.tsx
steps/RulesStep.tsx
steps/RulesStep_UI.tsx
steps/SkillsExperienceStep.tsx
steps/VerificationStep.tsx
steps/WelcomeStep.tsx

### client
ActionCenterPanel.tsx
ActionRequiredTabs.tsx
ActivityFeed.tsx
ActivityFeedEnhanced.tsx
ActivityFeedItem.tsx
ActivityFeedItemEnhanced.tsx
ActivityGroupHeader.tsx
AlternativeOptionsList.tsx
BriefConsultationCard.tsx
BriefStatusCard.tsx
ChangeOrderApprovalCard.tsx
ClientCostTransparency.tsx
ClientMissionControl.tsx
ClientProjectHealthDashboard.tsx
ClientReviewPacksWidget.tsx
CostImpactComparison.tsx
CostSummaryCard.tsx
FeedEmptyState.tsx
FeedErrorState.tsx
FeedFilterTabs.tsx
HeartbeatUpdateCard.tsx
NegotiationThread.tsx
NextActionCard.tsx
NextActionHero.tsx
NextActionStack.tsx
OrderTimelineWidget.tsx
ProductionManagerCard.tsx
ProjectHealthBanner.tsx
ProjectSnapshot.tsx
ProjectSnapshotCard.tsx
QuickActionsBar.tsx
RecoveryOptionsPanel.tsx
RiskBanner.tsx
SLAWidget.tsx
UpcomingEventCard.tsx
UpsellServiceCard.tsx

### talent
AcceptCommitmentModal.tsx
AcceptConsultationModal.tsx
BrandConsultationsSection.tsx
BrandConsultationsSectionComplete.tsx
CommitmentCard.tsx
ConflictModal.tsx
EmergencyRequestModal.tsx
ExpenseSubmissionForm.tsx
MarkOutcomeModal.tsx
MentorMatchingPanel.tsx
PriorityQueueView.tsx
ProductionManagerAcceptanceModal.tsx
ProjectAcceptanceCard.tsx
ReceiptUpload.tsx
ReliabilityIndexWidget.tsx
RescheduleRequestModal.tsx
TalentActiveProjects.tsx
TalentCommitmentsView.tsx
TalentCompensationBreakdown.tsx
TalentDetailDrawer.tsx
TalentEarningsDashboard.tsx
TalentMotivatonDashboard.tsx
TalentPerformanceView.tsx
TalentReliabilityDashboard.tsx
TalentRiskTasksWidget.tsx
TalentTasksViewV2.tsx
TaskConfidenceWidget.tsx
TaskQuickActions.tsx
TravelCostCalculator.tsx
UnifiedProjectsView.tsx
WithdrawFromProjectModal.tsx
WithdrawRequestExtendedModal.tsx
gamification/LevelCard.tsx
gamification/ScoreCard.tsx
gamification/UnlocksPanel.tsx

### pm
AutoAssignPMModal.tsx
BriefPreview.tsx
CapacityMeter.tsx
ClientCostTransparency.tsx
CompensationBreakdown.tsx
CompensationCard.tsx
GatesMissingInputs.tsx
GatesProgressBar.tsx
LoadScoreBreakdown.tsx
NextStepCard.tsx
OfferDecisionScreen.tsx
PMAcceptanceModal.tsx
PMEarningGoals.tsx
PMEarningsDashboard.tsx
PMEarningsDashboardDemo.tsx
PMEarningsQuickStats.tsx
PMPerformanceTrends.tsx
PMRecoveryDashboard.tsx
PMSettings.tsx
PMWorklogTracking.tsx
ProjectIdentityHeader.tsx
RiskChipsRow.tsx
RiskSummaryChips.tsx
SLADecisionTimer.tsx
SLATimer.tsx
ScopeQuickView.tsx
TeamCoordinationPreview.tsx
WithdrawRequestReviewModal.tsx
WithdrawRequestsAlert.tsx

### wizard
AlternativeDatesSuggestions.tsx
CallScheduledConfirmation.tsx
ClientBudgetSummary.tsx
CostImpactPreview.tsx
DatePickerWithSurcharges.tsx
DateTimeSelection.tsx
FunctionalitySelection.tsx
GoalStepVisual.tsx
LocationSelection.tsx
LocationSelectionV2.tsx
OrderSummary.tsx
OrderWizardPolicyStep.tsx
PackageQuiz.tsx
PaymentStep.tsx
ProductionPlanStep.tsx
ProjectBriefStep.tsx
ProjectPolicyTemplateSelector.tsx
RateSurchargePreview.tsx
ReferenceCollection.tsx
ScheduleCallModal.tsx
StyleSelection.tsx
TeamTasksStep.tsx
TimelineEstimationStep.tsx
VisualStyleConfigurator.tsx
VisualStyleSelection.tsx

### modals
AddBrandModal.tsx
AddGearModal.tsx
AddLegalDocumentModal.tsx
AssignProductionManagerModal.tsx
BrandDetailsModal.tsx
BriefConsultationWizard.tsx
CancelOrderModal.tsx
ContactAdminModal.tsx
CreateBrandModal.tsx
CreateGearRentalModal.tsx
EditBriefModal.tsx
EditGearModal.tsx
EditTaskModal.tsx
InvitePeopleModal.tsx
PaymentModal.tsx
ReassignTalentModal.tsx
ShareDocumentConfirmationModal.tsx
ViewBrandModal.tsx
consultation-wizard/ConsultationPackageSelector.tsx
consultation-wizard/ConsultationPayment.tsx
consultation-wizard/ConsultationScheduler.tsx

### order-tabs
ActorsCastTab.tsx
AutoMatchingDiagnostics.tsx
BriefTab.tsx
ChatActivityTab.tsx
ContractsLegalTab.tsx
ContractsLegalTabWrapper.tsx
CostumesTab.tsx
DowntimeCostSection.tsx
FinancesTab.tsx
FinancialsTab.tsx
GearTab.tsx
IntroCallActivityCard.tsx
LocationsTab.tsx
OrderBrandAssetsWidget.tsx
OrderOverviewTab.tsx
ProductionDesignTab.tsx
ResponsibilityTab.tsx
RushTalentSuggestionsPanel.tsx
SLADashboard.tsx
ScheduleTab.tsx
ScreenplayTab.tsx
ShotListTab.tsx
StatusTab.tsx
TalentMatchingDiagnosticTab.tsx
TalentsCrewTab.tsx
TasksTab.tsx
TeamTab.tsx
team/AccessRequestCard.tsx
team/MemberCard.tsx
team/TeamActivityLog.tsx

### dashboard
CallsDataInspector.tsx
CallsVisibilityExplainer.tsx
EarningsPreview.tsx
NextActionDashboard.tsx
NextBestActionBanner.tsx
NextBestActionCard.tsx
OnboardingChecklistWidget.tsx
PingClientModal.tsx
ProjectBlockersCard.tsx
ProjectHealthBar.tsx
ReputationCard.tsx
ScheduledCallsList.tsx
TimeSyncPill.tsx
UnifiedConsultationCard.tsx
WorkQueue.tsx

### profile
AvailabilitySection.tsx
DangerZoneSection.tsx
DataExportSection.tsx
EarningsHistorySection.tsx
MyBrandsSection.tsx
MyGearSection.tsx
MyLocationsSection.tsx
PersonalInfoSection.tsx
PreferencesSection.tsx
ProfileView.tsx

---

## A2) Contexts / Services / Utils / Types (pełne listy)

### contexts
ChatContext.tsx
CurrencyContext.tsx
I18nContext.tsx
OrderCommunicationContext.tsx
OrderContext.tsx
ReviewPackContext.tsx
UserContext.tsx

### services
abTestingService.ts
activityEventGenerator.ts
activityFeedService.ts
aiAssistantService.ts
alternativeProposalService.ts
analyticsService.ts
auditService.ts
autoAssignmentService.ts
autoFlaggingEngine.ts
batchService.ts
brandDirectoryService.ts
budgetService.ts
compensationCalculatorService.ts
consultationNotificationService.ts
consultationResolutionEngine.ts
emailService.ts
expenseService.ts
gracePeriodDetectionService.ts
holidayService.ts
mentorMatchingService.ts
mentorSessionService.ts
mlNotificationTiming.ts
mobileAppPushService.ts
nextActionEngine.ts
nextActionEngineV2.ts
notificationScheduler.ts
notificationService.ts
notificationSoundService.ts
notificationTemplates.ts
outcomePlanAIService.ts
outcomePlanMappingService.ts
outcomePlanService.ts
paymentService.ts
pdfService.ts
pmAnalyticsExportService.ts
pmAnalyticsPredictionsService.ts
pmAnalyticsService.ts
pmAssignmentService.ts
pmAutoReassignService.ts
pmLoadScoreService.ts
pmNotificationService.ts
predictiveAnalytics.ts
productionManagerService.ts
profileService.ts
progressTrackingService.ts
projectEventService.ts
projectHealthService.ts
projectMembersService.ts
pushNotificationService.ts
rateRulesService.ts
reconciliationTriggerService.ts
recoveryOptionsService.ts
reviewPackService.ts
riskManagementService.ts
riskNotificationService.ts
rulesEngine.ts
scheduleCallService.ts
slaTrackingService.ts
slackService.ts
smartNotificationsEngine.ts
smartSuggestionsEngine.ts
smsService.ts
talentApplicationService.ts
talentCompensationService.ts
talentResponsibilityService.ts
unifiedProjectService.ts
webhookService.ts
whatsappService.ts
workshopService.ts

### utils
activityLogHelpers.ts
authorization.ts
autoAssignmentEngine.ts
availabilityConverter.ts
availabilityUtils.ts
briefExport.ts
clientTasksUtils.ts
clipboardHelper.ts
consultationSyncService.ts
cost-engine.ts
dataMinimization.ts
dateUtils.ts
definitionOfDonePresets.ts
delayTracking.ts
gamificationEngine.ts
gamificationToasts.ts
gearConstants.ts
gearHelpers.ts
labor-law-compliance.ts
mockDataHelpers.ts
orderDraftManager.ts
orderFinancials.ts
orderMigration.ts
ownerRoleValidation.ts
payoutHelpers.ts
pmSLAUtils.ts
portfolioHelpers.ts
pricingEngine.ts
pricingMockData.ts
projectStatusHelpers.ts
qaEngine.ts
rewardSystem.ts
rulesHelpers.ts
rushTalentMatcher.ts
scheduleCalculations.ts
sensitiveContentDetector.ts
setupScoreHelpers.ts
simplifiedConsultationSync.ts
slaTracking.ts
supabase/info.tsx
surchargeCalculator.ts
talentMatcher.ts
talentMatching.ts
taskAccountability.ts
taskExecutionModules.ts
taskGeneration.ts
taskTypeMockData.ts
taskTypeSystem.ts
taxCalculations.ts
template-conflict-detector.ts
template-import-export.ts
versionDiff.ts
wizardStepMapping.ts

### types
PackageCardData.ts
activityFeed.ts
analytics.ts
approvalInbox.ts
audit.ts
batch.ts
brand-system-upgrade.ts
briefing.ts
budget.ts
client-team.ts
clientApproval.ts
contracts-legal-extended.ts
core.ts
cost-engine.ts
documentation.ts
expense.ts
feedback-approvals.ts
feedback.ts
gearRental.ts
growth-engine.ts
holidays.ts
invites.ts
legal.ts
next-action-engine.ts
notification.ts
notifications.ts
nudges.ts
order-wizard-draft.ts
orderCommunication.ts
payments.ts
payouts.ts
pm-autopilot.ts
predictive.ts
pricing.ts
projectEvents.ts
quote.ts
rateRules.ts
review-rounds.ts
rights-vault.ts
risk-engine.ts
rules.ts
rush-auto-proposals.ts
surcharge-policy.ts
talent-commitment.ts
talent-commitments-extended.ts
talent-directory.ts
talent-reliability.ts
talentApplication.ts
talentMatching.ts
taskLibrary.ts
teamPermissions.ts
template-approval.ts
template-versioning.ts
userProfile.ts
version-history.ts
versioning.ts
video-proposals.ts
worklog.ts
workshopTypes.ts