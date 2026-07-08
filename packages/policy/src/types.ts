export enum Action {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  APPROVE = 'approve',
  ASSIGN = 'assign',
  MANAGE = 'manage',
}

export type Subjects = 'User' | 'Role' | 'Project' | 'Task' | 'TaskApproval' | 'Comment' 
  | 'Attachment' | 'Notification' | 'ChangeRequest' | 'CABDecision' | 'CABMeeting' | 'CABVote'
  | 'AuditLog' | 'PortfolioSnapshot' | 'Risk' | 'Milestone' | 'ProjectMember' | 'Integration'
  | 'ApiKey' | 'all';
