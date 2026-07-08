import { z } from 'zod';
import {
  ProjectStatusEnum,
  ChangeRequestTypeEnum,
  ChangeRequestStatusEnum,
  CommentParentTypeEnum,
  ApprovalLevelEnum,
  ApprovalDecisionEnum,
  TaskDependencyTypeEnum,
  NotificationChannelEnum,
  NotificationEventTypeEnum,
  AttachmentParentTypeEnum,
  ScanStatusEnum,
  ModuleEnum,
  DisciplineEnum,
} from './enums';

const uuidSchema = z.string().uuid();

export const createProjectSchema = z.object({
  name: z.string().min(1).max(255),
  status: z.nativeEnum(ProjectStatusEnum).default('DRAFT'),
  productOwnerId: uuidSchema,
  templateId: uuidSchema.optional(),
  targetStartDate: z.string().datetime().optional(),
  targetEndDate: z.string().datetime().optional(),
});

export const updateProjectSchema = createProjectSchema.partial();

export const createTaskSchema = z.object({
  projectId: uuidSchema,
  module: z.nativeEnum(ModuleEnum),
  discipline: z.nativeEnum(DisciplineEnum).optional(),
  title: z.string().min(1).max(500),
  description: z.string().min(1),
  status: z.string().min(1),
  assigneeId: uuidSchema.optional(),
  dueDate: z.string().datetime().optional(),
  branchUrl: z.string().url().optional(),
  prUrl: z.string().url().optional(),
  commitSha: z.string().optional(),
});

export const updateTaskSchema = createTaskSchema.partial();

export const createUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(255),
  passwordHash: z.string().optional(),
  isActive: z.boolean().default(true),
});

export const updateUserSchema = createUserSchema.partial();

export const createCommentSchema = z.object({
  parentType: z.nativeEnum(CommentParentTypeEnum),
  parentId: uuidSchema,
  body: z.string().min(1).max(10000),
  mentionedUserIds: z.array(uuidSchema).default([]),
});

export const createChangeRequestSchema = z.object({
  projectId: uuidSchema,
  type: z.nativeEnum(ChangeRequestTypeEnum),
  description: z.string().min(1).max(5000),
  impactSummary: z.string().min(1).max(5000),
  status: z.nativeEnum(ChangeRequestStatusEnum).default('DRAFT'),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const registerSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(255),
  password: z.string().min(8).max(128),
});

export const approvalSchema = z.object({
  taskId: uuidSchema,
  level: z.nativeEnum(ApprovalLevelEnum),
  decision: z.nativeEnum(ApprovalDecisionEnum),
  comment: z.string().max(5000).optional(),
});

export const createTaskDependencySchema = z.object({
  taskId: uuidSchema,
  dependsOnTaskId: uuidSchema,
  type: z.nativeEnum(TaskDependencyTypeEnum),
});

export const createAttachmentSchema = z.object({
  parentType: z.nativeEnum(AttachmentParentTypeEnum),
  parentId: uuidSchema,
  fileUrl: z.string().url(),
  fileType: z.string().min(1).max(100),
  scanStatus: z.nativeEnum(ScanStatusEnum).default('PENDING'),
});

export const createNotificationPreferenceSchema = z.object({
  eventType: z.nativeEnum(NotificationEventTypeEnum),
  channel: z.nativeEnum(NotificationChannelEnum),
  enabled: z.boolean().default(true),
  quietHoursStart: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  quietHoursEnd: z.string().regex(/^\d{2}:\d{2}$/).optional(),
});

export const createCABVoteSchema = z.object({
  decisionId: uuidSchema,
  meetingId: uuidSchema,
  voterId: uuidSchema,
  vote: z.nativeEnum(ApprovalDecisionEnum),
});
