import {
  ProductTaskStatus,
  EngineeringTaskStatus,
  BrandTaskStatus,
  BATaskStatus,
  NotificationEventTypeEnum,
  NotificationChannelEnum,
} from './enums';

export const PRODUCT_TASK_TRANSITIONS: Record<string, string[]> = {
  [ProductTaskStatus.DRAFT]: [ProductTaskStatus.ASSIGNED],
  [ProductTaskStatus.ASSIGNED]: [ProductTaskStatus.IN_PROGRESS],
  [ProductTaskStatus.IN_PROGRESS]: [ProductTaskStatus.SUBMITTED_FOR_REVIEW],
  [ProductTaskStatus.SUBMITTED_FOR_REVIEW]: [ProductTaskStatus.LEAD_APPROVED, ProductTaskStatus.REJECTED, ProductTaskStatus.REWORK],
  [ProductTaskStatus.LEAD_APPROVED]: [ProductTaskStatus.CPO_APPROVED, ProductTaskStatus.REJECTED, ProductTaskStatus.REWORK],
  [ProductTaskStatus.CPO_APPROVED]: [ProductTaskStatus.DONE],
  [ProductTaskStatus.REJECTED]: [ProductTaskStatus.DRAFT],
  [ProductTaskStatus.REWORK]: [ProductTaskStatus.IN_PROGRESS],
};

export const ENGINEERING_TASK_TRANSITIONS: Record<string, string[]> = {
  [EngineeringTaskStatus.BACKLOG]: [EngineeringTaskStatus.ASSIGNED],
  [EngineeringTaskStatus.ASSIGNED]: [EngineeringTaskStatus.IN_PROGRESS],
  [EngineeringTaskStatus.IN_PROGRESS]: [EngineeringTaskStatus.READY_FOR_REVIEW],
  [EngineeringTaskStatus.READY_FOR_REVIEW]: [EngineeringTaskStatus.LEAD_APPROVED, EngineeringTaskStatus.REWORK_REQUESTED],
  [EngineeringTaskStatus.LEAD_APPROVED]: [EngineeringTaskStatus.CTO_APPROVED, EngineeringTaskStatus.REWORK_REQUESTED],
  [EngineeringTaskStatus.CTO_APPROVED]: [EngineeringTaskStatus.DONE],
  [EngineeringTaskStatus.REOPENED]: [EngineeringTaskStatus.ASSIGNED],
  [EngineeringTaskStatus.REWORK_REQUESTED]: [EngineeringTaskStatus.IN_PROGRESS],
};

export const BRAND_TASK_TRANSITIONS: Record<string, string[]> = {
  [BrandTaskStatus.DRAFT]: [BrandTaskStatus.ASSIGNED],
  [BrandTaskStatus.ASSIGNED]: [BrandTaskStatus.IN_PROGRESS],
  [BrandTaskStatus.IN_PROGRESS]: [BrandTaskStatus.SUBMITTED_FOR_REVIEW],
  [BrandTaskStatus.SUBMITTED_FOR_REVIEW]: [BrandTaskStatus.LEAD_APPROVED, BrandTaskStatus.REJECTED, BrandTaskStatus.REWORK],
  [BrandTaskStatus.LEAD_APPROVED]: [BrandTaskStatus.CBO_APPROVED, BrandTaskStatus.REJECTED, BrandTaskStatus.REWORK],
  [BrandTaskStatus.CBO_APPROVED]: [BrandTaskStatus.DONE],
  [BrandTaskStatus.REJECTED]: [BrandTaskStatus.DRAFT],
  [BrandTaskStatus.REWORK]: [BrandTaskStatus.IN_PROGRESS],
};

export const BA_TASK_TRANSITIONS: Record<string, string[]> = {
  [BATaskStatus.DRAFT]: [BATaskStatus.ASSIGNED],
  [BATaskStatus.ASSIGNED]: [BATaskStatus.IN_PROGRESS],
  [BATaskStatus.IN_PROGRESS]: [BATaskStatus.SUBMITTED_FOR_REVIEW],
  [BATaskStatus.SUBMITTED_FOR_REVIEW]: [BATaskStatus.LEAD_APPROVED, BATaskStatus.REJECTED, BATaskStatus.REWORK],
  [BATaskStatus.LEAD_APPROVED]: [BATaskStatus.COO_APPROVED, BATaskStatus.REJECTED, BATaskStatus.REWORK],
  [BATaskStatus.COO_APPROVED]: [BATaskStatus.DONE],
  [BATaskStatus.REJECTED]: [BATaskStatus.DRAFT],
  [BATaskStatus.REWORK]: [BATaskStatus.IN_PROGRESS],
};

export const DEFAULT_NOTIFICATION_PREFERENCES = [
  { eventType: NotificationEventTypeEnum.TASK_ASSIGNED, channel: NotificationChannelEnum.IN_APP, enabled: true },
  { eventType: NotificationEventTypeEnum.TASK_ASSIGNED, channel: NotificationChannelEnum.EMAIL, enabled: true },
  { eventType: NotificationEventTypeEnum.STATUS_CHANGE, channel: NotificationChannelEnum.IN_APP, enabled: true },
  { eventType: NotificationEventTypeEnum.APPROVAL_REQUESTED, channel: NotificationChannelEnum.IN_APP, enabled: true },
  { eventType: NotificationEventTypeEnum.APPROVAL_REQUESTED, channel: NotificationChannelEnum.EMAIL, enabled: true },
  { eventType: NotificationEventTypeEnum.APPROVED, channel: NotificationChannelEnum.IN_APP, enabled: true },
  { eventType: NotificationEventTypeEnum.REJECTED, channel: NotificationChannelEnum.IN_APP, enabled: true },
  { eventType: NotificationEventTypeEnum.COMMENT_MENTION, channel: NotificationChannelEnum.IN_APP, enabled: true },
  { eventType: NotificationEventTypeEnum.COMMENT_MENTION, channel: NotificationChannelEnum.EMAIL, enabled: true },
  { eventType: NotificationEventTypeEnum.DEADLINE_APPROACHING, channel: NotificationChannelEnum.IN_APP, enabled: true },
  { eventType: NotificationEventTypeEnum.DEADLINE_APPROACHING, channel: NotificationChannelEnum.EMAIL, enabled: true },
  { eventType: NotificationEventTypeEnum.CAB_DECISION, channel: NotificationChannelEnum.IN_APP, enabled: true },
  { eventType: NotificationEventTypeEnum.PROJECT_ADDED, channel: NotificationChannelEnum.IN_APP, enabled: true },
];

export const LAUNCH_READINESS_WEIGHTS = {
  velocity: 0.25,
  budgetBurnPct: 0.20,
  onTimePct: 0.25,
  riskScore: 0.30,
};

export const SLA_TIMERS = {
  approvalDeadlineHours: 72,
  deadlineWarningHours: 24,
};

export const RISK_SEVERITY_LEVELS = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const;

export const RISK_STATUSES = ['IDENTIFIED', 'MITIGATED', 'MONITORING', 'CLOSED'] as const;

export const ALLOCATION_PCT_MIN = 0;
export const ALLOCATION_PCT_MAX = 100;
