/**
 * AUTO-QUOTE MODULE INDEX
 * 
 * Exports all Auto-Quote components for easy importing.
 */

// Main flows
export { ClientAutoQuoteFlow } from './ClientAutoQuoteFlow';
export { PMAutoQuoteReview } from './PMAutoQuoteReview';
export { ConstraintPortal } from './ConstraintPortal';

// Change Order workflow
export { 
  ChangeOrderCreator,
  ClientChangeOrderReview,
  changeOrderService,
  useChangeOrder,
} from './ChangeOrderWorkflow';
export type { ChangeOrder, ChangeOrderStatus, ChangeType, LineItemChange } from './ChangeOrderWorkflow';

// Shared components
export {
  ConfidencePill,
  AssumptionsChips,
  CostDriverChip,
  RiskScannerBanner,
  QuestionStepper,
  ImpactHint,
  CostBreakdownDrawer,
  ScheduleOptionCard,
  HoldTimer,
  ChangeOrderNotice,
  FinalSummaryCard,
} from './SharedComponents';

// Re-export existing AutoQuoteWizard if it exists
export { AutoQuoteWizard } from '../quotes/AutoQuoteWizard';
