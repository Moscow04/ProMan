export const DepartmentEnum = {
  PRODUCT: 'PRODUCT',
  ENGINEERING: 'ENGINEERING',
  BRAND: 'BRAND',
  BUSINESS_ANALYSIS: 'BUSINESS_ANALYSIS',
  CROSS_CUTTING: 'CROSS_CUTTING',
} as const;

export type DepartmentType = (typeof DepartmentEnum)[keyof typeof DepartmentEnum];

export const ModuleEnum = {
  PRODUCT: 'PRODUCT',
  ENGINEERING: 'ENGINEERING',
  BRAND: 'BRAND',
  BUSINESS_ANALYSIS: 'BUSINESS_ANALYSIS',
} as const;

export type ModuleType = (typeof ModuleEnum)[keyof typeof ModuleEnum];

export const DisciplineEnum = {
  FRONTEND: 'FRONTEND',
  BACKEND: 'BACKEND',
  CLOUD_DEVOPS: 'CLOUD_DEVOPS',
  QA: 'QA',
} as const;

export type DisciplineType = (typeof DisciplineEnum)[keyof typeof DisciplineEnum];

export const ProductTaskStatus = {
  DRAFT: 'DRAFT',
  ASSIGNED: 'ASSIGNED',
  IN_PROGRESS: 'IN_PROGRESS',
  SUBMITTED_FOR_REVIEW: 'SUBMITTED_FOR_REVIEW',
  LEAD_APPROVED: 'LEAD_APPROVED',
  CPO_APPROVED: 'CPO_APPROVED',
  DONE: 'DONE',
  REJECTED: 'REJECTED',
  REWORK: 'REWORK',
} as const;

export type ProductTaskStatusType = (typeof ProductTaskStatus)[keyof typeof ProductTaskStatus];

export const EngineeringTaskStatus = {
  BACKLOG: 'BACKLOG',
  ASSIGNED: 'ASSIGNED',
  IN_PROGRESS: 'IN_PROGRESS',
  READY_FOR_REVIEW: 'READY_FOR_REVIEW',
  LEAD_APPROVED: 'LEAD_APPROVED',
  CTO_APPROVED: 'CTO_APPROVED',
  DONE: 'DONE',
  REOPENED: 'REOPENED',
  REWORK_REQUESTED: 'REWORK_REQUESTED',
} as const;

export type EngineeringTaskStatusType = (typeof EngineeringTaskStatus)[keyof typeof EngineeringTaskStatus];

export const BrandTaskStatus = {
  DRAFT: 'DRAFT',
  ASSIGNED: 'ASSIGNED',
  IN_PROGRESS: 'IN_PROGRESS',
  SUBMITTED_FOR_REVIEW: 'SUBMITTED_FOR_REVIEW',
  LEAD_APPROVED: 'LEAD_APPROVED',
  CBO_APPROVED: 'CBO_APPROVED',
  DONE: 'DONE',
  REJECTED: 'REJECTED',
  REWORK: 'REWORK',
} as const;

export type BrandTaskStatusType = (typeof BrandTaskStatus)[keyof typeof BrandTaskStatus];

export const BATaskStatus = {
  DRAFT: 'DRAFT',
  ASSIGNED: 'ASSIGNED',
  IN_PROGRESS: 'IN_PROGRESS',
  SUBMITTED_FOR_REVIEW: 'SUBMITTED_FOR_REVIEW',
  LEAD_APPROVED: 'LEAD_APPROVED',
  COO_APPROVED: 'COO_APPROVED',
  DONE: 'DONE',
  REJECTED: 'REJECTED',
  REWORK: 'REWORK',
} as const;

export type BATaskStatusType = (typeof BATaskStatus)[keyof typeof BATaskStatus];

export const ApprovalLevelEnum = {
  LEAD: 'LEAD',
  CHIEF: 'CHIEF',
} as const;

export type ApprovalLevelType = (typeof ApprovalLevelEnum)[keyof typeof ApprovalLevelEnum];

export const ApprovalDecisionEnum = {
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  REWORK_REQUESTED: 'REWORK_REQUESTED',
} as const;

export type ApprovalDecisionType = (typeof ApprovalDecisionEnum)[keyof typeof ApprovalDecisionEnum];

export const ProjectStatusEnum = {
  DRAFT: 'DRAFT',
  ACTIVE: 'ACTIVE',
  ON_HOLD: 'ON_HOLD',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export type ProjectStatusType = (typeof ProjectStatusEnum)[keyof typeof ProjectStatusEnum];

export const ChangeRequestTypeEnum = {
  SCOPE: 'SCOPE',
  TIMELINE: 'TIMELINE',
  BUDGET: 'BUDGET',
  RESOURCE: 'RESOURCE',
} as const;

export type ChangeRequestTypeType = (typeof ChangeRequestTypeEnum)[keyof typeof ChangeRequestTypeEnum];

export const ChangeRequestStatusEnum = {
  DRAFT: 'DRAFT',
  SUBMITTED: 'SUBMITTED',
  UNDER_REVIEW: 'UNDER_REVIEW',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  DEFERRED: 'DEFERRED',
} as const;

export type ChangeRequestStatusType = (typeof ChangeRequestStatusEnum)[keyof typeof ChangeRequestStatusEnum];

export const CABVoteEnum = {
  APPROVED: 'APPROVED',
  APPROVED_WITH_CONDITIONS: 'APPROVED_WITH_CONDITIONS',
  REJECTED: 'REJECTED',
  DEFERRED: 'DEFERRED',
} as const;

export type CABVoteType = (typeof CABVoteEnum)[keyof typeof CABVoteEnum];

export const CABVoteValueEnum = {
  YES: 'YES',
  NO: 'NO',
  ABSTAIN: 'ABSTAIN',
} as const;

export type CABVoteValueType = (typeof CABVoteValueEnum)[keyof typeof CABVoteValueEnum];

export const NotificationEventTypeEnum = {
  TASK_ASSIGNED: 'TASK_ASSIGNED',
  STATUS_CHANGE: 'STATUS_CHANGE',
  APPROVAL_REQUESTED: 'APPROVAL_REQUESTED',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  COMMENT_MENTION: 'COMMENT_MENTION',
  DEADLINE_APPROACHING: 'DEADLINE_APPROACHING',
  CAB_DECISION: 'CAB_DECISION',
  PROJECT_ADDED: 'PROJECT_ADDED',
} as const;

export type NotificationEventTypeType = (typeof NotificationEventTypeEnum)[keyof typeof NotificationEventTypeEnum];

export const NotificationChannelEnum = {
  IN_APP: 'IN_APP',
  EMAIL: 'EMAIL',
  SLACK: 'SLACK',
} as const;

export type NotificationChannelType = (typeof NotificationChannelEnum)[keyof typeof NotificationChannelEnum];

export const ScanStatusEnum = {
  PENDING: 'PENDING',
  CLEAN: 'CLEAN',
  QUARANTINED: 'QUARANTINED',
} as const;

export type ScanStatusType = (typeof ScanStatusEnum)[keyof typeof ScanStatusEnum];

export const CommentParentTypeEnum = {
  TASK: 'TASK',
  PROJECT: 'PROJECT',
} as const;

export type CommentParentType = (typeof CommentParentTypeEnum)[keyof typeof CommentParentTypeEnum];

export const AttachmentParentTypeEnum = {
  TASK: 'TASK',
  PROJECT: 'PROJECT',
} as const;

export type AttachmentParentType = (typeof AttachmentParentTypeEnum)[keyof typeof AttachmentParentTypeEnum];

export const TaskDependencyTypeEnum = {
  BLOCKS: 'BLOCKS',
  RELATES_TO: 'RELATES_TO',
} as const;

export type TaskDependencyType = (typeof TaskDependencyTypeEnum)[keyof typeof TaskDependencyTypeEnum];

export const IntegrationTypeEnum = {
  GITHUB: 'GITHUB',
  SLACK: 'SLACK',
  EMAIL: 'EMAIL',
  FIGMA: 'FIGMA',
} as const;

export type IntegrationType = (typeof IntegrationTypeEnum)[keyof typeof IntegrationTypeEnum];

export const AuditActionEnum = {
  CREATE: 'CREATE',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
} as const;

export type AuditActionType = (typeof AuditActionEnum)[keyof typeof AuditActionEnum];
