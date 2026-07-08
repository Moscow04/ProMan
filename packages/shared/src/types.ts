import type {
  DepartmentType,
  ModuleType,
  DisciplineType,
  ApprovalLevelType,
  ApprovalDecisionType,
  ProjectStatusType,
  ChangeRequestTypeType,
  ChangeRequestStatusType,
  CABVoteType,
  CABVoteValueType,
  NotificationEventTypeType,
  NotificationChannelType,
  ScanStatusType,
  CommentParentType,
  AttachmentParentType,
  TaskDependencyType,
  AuditActionType,
} from './enums';
import type { RoleType } from './roles';

export interface User {
  id: string;
  email: string;
  name: string;
  passwordHash?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Role {
  id: string;
  name: RoleType;
  department?: DepartmentType;
}

export interface Department {
  id: string;
  name: string;
  chiefRoleId: string;
}

export interface Project {
  id: string;
  name: string;
  status: ProjectStatusType;
  productOwnerId: string;
  templateId?: string;
  targetStartDate?: string;
  targetEndDate?: string;
  createdAt: string;
}

export interface ProjectMember {
  id: string;
  projectId: string;
  userId: string;
  role: RoleType;
  isLoan: boolean;
  allocationPct: number;
  startDate?: string;
  endDate?: string;
}

export interface Task {
  id: string;
  projectId: string;
  module: ModuleType;
  discipline?: DisciplineType;
  title: string;
  description: string;
  status: string;
  assigneeId?: string;
  dueDate?: string;
  branchUrl?: string;
  prUrl?: string;
  commitSha?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskApproval {
  id: string;
  taskId: string;
  approverId: string;
  level: ApprovalLevelType;
  decision: ApprovalDecisionType;
  comment?: string;
  decidedAt: string;
}

export interface TaskDependency {
  id: string;
  taskId: string;
  dependsOnTaskId: string;
  type: TaskDependencyType;
}

export interface Comment {
  id: string;
  parentType: CommentParentType;
  parentId: string;
  authorId: string;
  body: string;
  mentionedUserIds: string[];
  createdAt: string;
}

export interface Attachment {
  id: string;
  parentType: AttachmentParentType;
  parentId: string;
  fileUrl: string;
  fileType: string;
  scanStatus: ScanStatusType;
  uploadedById: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationEventTypeType;
  payload: Record<string, unknown>;
  readAt?: string;
  createdAt: string;
}

export interface NotificationPreference {
  id: string;
  userId: string;
  eventType: NotificationEventTypeType;
  channel: NotificationChannelType;
  enabled: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
}

export interface ChangeRequest {
  id: string;
  projectId: string;
  raisedById: string;
  type: ChangeRequestTypeType;
  description: string;
  impactSummary: string;
  status: ChangeRequestStatusType;
}

export interface CABMeeting {
  id: string;
  date: string;
  chairUserId: string;
  attendeeIds: string[];
}

export interface CABDecision {
  id: string;
  changeRequestId: string;
  meetingId: string;
  outcome: CABVoteType;
  conditionsStructured?: Record<string, unknown>;
  conditionsText?: string;
  publishedAt?: string;
  correctsDecisionId?: string;
}

export interface CABVote {
  id: string;
  decisionId: string;
  meetingId: string;
  voterId: string;
  vote: CABVoteValueType;
}

export interface AuditLog {
  id: string;
  actorId: string;
  entityType: string;
  entityId: string;
  oldValue?: string;
  newValue?: string;
  ipAddress: string;
  createdAt: string;
}

export interface PortfolioSnapshot {
  id: string;
  projectId: string;
  date: string;
  velocity: number;
  budgetBurnPct: number;
  onTimePct: number;
  riskScore: number;
  launchReadinessScore: number;
}

export interface Risk {
  id: string;
  projectId: string;
  title: string;
  severity: string;
  ownerId: string;
  mitigation: string;
  status: string;
}
