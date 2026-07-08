import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CommentsService {
  constructor(private prisma: PrismaService) {}

  async findAll(parentType: string, parentId: string) {
    const where: any = { parentType, parentId };
    return this.prisma.comment.findMany({
      where,
      include: {
        author: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data: {
    content: string;
    parentType: string;
    parentId: string;
    taskId?: string;
    projectId?: string;
  }, user: any) {
    const mentions = this.parseMentions(data.content);

    const comment = await this.prisma.comment.create({
      data: {
        content: data.content,
        authorId: user.id,
        parentType: data.parentType,
        parentId: data.parentId,
        taskId: data.taskId,
        projectId: data.projectId,
      },
      include: {
        author: { select: { id: true, name: true, email: true } },
      },
    });

    if (mentions.length > 0) {
      await this.createMentionNotifications(mentions, comment, user);
    }

    return comment;
  }

  async delete(id: string, user: any) {
    const comment = await this.prisma.comment.findUnique({ where: { id } });
    if (!comment) throw new NotFoundException('Comment not found');
    if (comment.authorId !== user.id) throw new ForbiddenException('You can only delete your own comments');

    await this.prisma.comment.delete({ where: { id } });
    return { message: 'Comment deleted successfully' };
  }

  private parseMentions(content: string): string[] {
    const mentionRegex = /@([a-zA-Z0-9._-]+)/g;
    const mentions: string[] = [];
    let match;
    while ((match = mentionRegex.exec(content)) !== null) {
      mentions.push(match[1]);
    }
    return mentions;
  }

  private async createMentionNotifications(mentions: string[], comment: any, actor: any) {
    for (const mention of mentions) {
      try {
        const user = await this.prisma.user.findFirst({ where: { name: mention } });
        if (user && user.id !== actor.id) {
          await this.prisma.notification.create({
            data: {
              userId: user.id,
              type: 'MENTION',
              title: `${actor.name} mentioned you in a comment`,
              message: comment.content.substring(0, 200),
              entityType: 'COMMENT',
              entityId: comment.id,
            },
          });
        }
      } catch {
        // silently skip invalid mentions
      }
    }
  }
}
