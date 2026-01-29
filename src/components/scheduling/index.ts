/**
 * SESSION PLANNING MODULE EXPORTS
 * 
 * Constraint-Based Scheduling & Dependency Planner
 */

// Components
export { PlanDayScreen } from './PlanDayScreen';
export { ParticipantPortal } from './ParticipantPortal';

// Re-export types
export type { 
  SessionPlan,
  Segment,
  SegmentParticipant,
  SegmentResource,
  Constraint,
  ScheduleDraft,
  ScheduleBlock,
  CostImpact,
  CostDriver,
} from '../../types/sessionPlanning';

// Re-export templates
export {
  SEGMENT_TEMPLATES,
  getSegmentTemplate,
  getContentTemplates,
  getOperationalTemplates,
} from '../../types/segmentTemplates';
