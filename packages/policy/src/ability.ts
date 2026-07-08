import { AbilityBuilder, AbilityClass, PureAbility, ExtractSubjectType, InferSubjects } from '@casl/ability';
import { Action, Subjects } from './types';

export type AppAbility = PureAbility<[Action, Subjects]>;
export const AppAbility = PureAbility as AbilityClass<AppAbility>;

type DefinePermissions = (user: {
  id: string;
  roles: string[];
  isSuperAdmin: boolean;
  projectRoles?: Array<{ projectId: string; role: string }>;
  userId: string;
}) => AppAbility;

export function buildAbility(user: Parameters<DefinePermissions>[0]): AppAbility {
  const { can, cannot, build } = new AbilityBuilder(AppAbility);

  // SUPER_ADMIN can do everything except hard-delete users
  if (user.isSuperAdmin) {
    can(Action.MANAGE, 'all');
    cannot(Action.DELETE, 'User').because('Users are soft-deleted, not hard-deleted');
  }

  // CEO is read-only on everything
  if (user.roles.includes('CEO')) {
    can(Action.READ, 'all');
  }

  // Product roles
  if (user.roles.includes('CPO')) {
    can(Action.CREATE, 'Project');
    can(Action.UPDATE, 'Task', { module: 'PRODUCT' });
    can(Action.READ, 'all');
    can(Action.APPROVE, 'TaskApproval', { level: 'CHIEF' });
  }

  if (user.roles.includes('PRODUCT_MANAGER')) {
    can(Action.CREATE, 'Task');
    can(Action.UPDATE, 'Task', { module: 'PRODUCT' });
    can(Action.READ, 'all');
    can(Action.ASSIGN, 'Task', { module: 'PRODUCT' });
  }

  if (user.roles.includes('PRODUCT_DESIGNER')) {
    can(Action.CREATE, 'Task', { module: 'PRODUCT' });
    can(Action.UPDATE, 'Task', { assigneeId: user.userId });
    can(Action.READ, 'Task', { assigneeId: user.userId });
  }

  if (user.roles.includes('PRODUCT_DESIGN_TEAM_LEAD')) {
    can(Action.UPDATE, 'Task', { module: 'PRODUCT' });
    can(Action.APPROVE, 'TaskApproval', { level: 'LEAD' });
    can(Action.READ, 'Task', { module: 'PRODUCT' });
  }

  // Engineering roles
  if (user.roles.includes('CTO')) {
    can(Action.READ, 'all');
    can(Action.UPDATE, 'Task', { module: 'ENGINEERING' });
    can(Action.APPROVE, 'TaskApproval', { level: 'CHIEF' });
  }

  if (user.roles.some(r => r.startsWith('ENG_TEAM_LEAD'))) {
    can(Action.UPDATE, 'Task', { module: 'ENGINEERING' });
    can(Action.APPROVE, 'TaskApproval', { level: 'LEAD' });
    can(Action.ASSIGN, 'Task', { module: 'ENGINEERING' });
    can(Action.READ, 'Task', { module: 'ENGINEERING' });
  }

  if (user.roles.includes('FRONTEND_DEVELOPER') || 
      user.roles.includes('BACKEND_DEVELOPER') || 
      user.roles.includes('CLOUD_DEVOPS_ENGINEER')) {
    can(Action.UPDATE, 'Task', { assigneeId: user.userId });
    can(Action.READ, 'Task', { assigneeId: user.userId });
  }

  if (user.roles.includes('QA_ENGINEER')) {
    can(Action.CREATE, 'Task');
    can(Action.UPDATE, 'Task', { assigneeId: user.userId });
    can(Action.READ, 'Task');
  }

  // Brand roles
  if (user.roles.includes('CBO')) {
    can(Action.UPDATE, 'Task', { module: 'BRAND' });
    can(Action.APPROVE, 'TaskApproval', { level: 'CHIEF' });
    can(Action.READ, 'all');
  }

  if (user.roles.includes('BRAND_TEAM_LEAD')) {
    can(Action.UPDATE, 'Task', { module: 'BRAND' });
    can(Action.APPROVE, 'TaskApproval', { level: 'LEAD' });
    can(Action.READ, 'Task', { module: 'BRAND' });
  }

  if (user.roles.includes('BRAND_DESIGNER') || 
      user.roles.includes('GRAPHICS_DESIGNER') || 
      user.roles.includes('MOTION_DESIGNER')) {
    can(Action.UPDATE, 'Task', { assigneeId: user.userId });
    can(Action.READ, 'Task', { assigneeId: user.userId });
  }

  // BA roles
  if (user.roles.includes('COO')) {
    can(Action.UPDATE, 'Task', { module: 'BUSINESS_ANALYSIS' });
    can(Action.APPROVE, 'TaskApproval', { level: 'CHIEF' });
    can(Action.READ, 'all');
  }

  if (user.roles.includes('BA_TEAM_LEAD')) {
    can(Action.UPDATE, 'Task', { module: 'BUSINESS_ANALYSIS' });
    can(Action.APPROVE, 'TaskApproval', { level: 'LEAD' });
    can(Action.READ, 'Task', { module: 'BUSINESS_ANALYSIS' });
  }

  if (user.roles.includes('DATA_ANALYST') || user.roles.includes('BUSINESS_ANALYST')) {
    can(Action.UPDATE, 'Task', { assigneeId: user.userId });
    can(Action.READ, 'Task', { assigneeId: user.userId });
  }

  // PRODUCT_OWNER (project-scoped via ABAC) - only if we have project context
  if (user.projectRoles?.some(r => r.role === 'PRODUCT_OWNER')) {
    const ownedProjectIds = user.projectRoles
      .filter(r => r.role === 'PRODUCT_OWNER')
      .map(r => r.projectId);
    
    can(Action.MANAGE, 'Task', { projectId: { $in: ownedProjectIds } });
    can(Action.MANAGE, 'ProjectMember', { projectId: { $in: ownedProjectIds } });
    can(Action.CREATE, 'ChangeRequest');
    // PO can never approve
    cannot(Action.APPROVE, 'TaskApproval');
  }

  if (user.roles.includes('CAB_MEMBER')) {
    can(Action.READ, 'ChangeRequest');
    can(Action.READ, 'CABDecision');
    can(Action.CREATE, 'CABVote');
    can(Action.READ, 'CABMeeting');
  }

  // Self-approval prevention - enforced for ALL roles
  cannot(Action.APPROVE, 'TaskApproval', { 'task.assigneeId': user.userId });

  // Every authenticated user can read and comment
  can(Action.READ, 'Project');
  can(Action.READ, 'User');
  can(Action.CREATE, 'Comment');
  can(Action.READ, 'Comment');
  can(Action.READ, 'Attachment');

  return build();
}
