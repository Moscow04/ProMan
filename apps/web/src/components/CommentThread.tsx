'use client';
import { useState } from 'react';
import { cn, formatRelativeTime, getInitials } from '@/lib/utils';
import { Button } from './ui/Button';
import { Send, Reply } from 'lucide-react';

interface Comment {
  id: string;
  text: string;
  author: { name: string };
  createdAt: string;
  parentId?: string | null;
  replies?: Comment[];
}

interface CommentThreadProps {
  comments: Comment[];
  onAddComment: (text: string, parentId?: string) => Promise<void>;
  className?: string;
}

function CommentItem({ comment, onReply, depth = 0 }: { comment: Comment; onReply: (id: string) => void; depth?: number }) {
  return (
    <div className={cn(depth > 0 && 'ml-8 pl-4 border-l-2 border-gray-100')}>
      <div className="flex gap-3 py-3">
        <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
          <span className="text-xs font-medium text-primary-700">{getInitials(comment.author.name)}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-900">{comment.author.name}</span>
            <span className="text-xs text-gray-400">{formatRelativeTime(comment.createdAt)}</span>
          </div>
          <p className="text-sm text-gray-700 mt-0.5 whitespace-pre-wrap">{comment.text}</p>
          <button
            onClick={() => onReply(comment.id)}
            className="flex items-center gap-1 mt-1.5 text-xs text-gray-400 hover:text-primary-600 transition-colors"
          >
            <Reply className="h-3 w-3" />
            Reply
          </button>
        </div>
      </div>
      {comment.replies?.map((reply) => (
        <CommentItem key={reply.id} comment={reply} onReply={onReply} depth={depth + 1} />
      ))}
    </div>
  );
}

export function CommentThread({ comments, onAddComment, className }: CommentThreadProps) {
  const [newComment, setNewComment] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const handleSubmit = async () => {
    if (!newComment.trim() || sending) return;
    setSending(true);
    try {
      await onAddComment(newComment.trim(), replyTo || undefined);
      setNewComment('');
      setReplyTo(null);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className={cn('space-y-4', className)}>
      <h3 className="text-base font-semibold text-gray-900">
        Comments ({comments.length})
      </h3>

      <div className="space-y-2">
        {comments.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-6">No comments yet. Start the conversation.</p>
        )}
        {comments.map((comment) => (
          <CommentItem key={comment.id} comment={comment} onReply={(id) => setReplyTo(id)} />
        ))}
      </div>

      {replyTo && (
        <div className="flex items-center gap-2 text-sm text-primary-600 bg-primary-50 rounded-lg px-3 py-2">
          <Reply className="h-4 w-4" />
          <span>Replying to a comment</span>
          <button onClick={() => setReplyTo(null)} className="ml-auto text-gray-400 hover:text-gray-600">
            Cancel
          </button>
        </div>
      )}

      <div className="flex gap-3 items-start">
        <div className="flex-1 relative">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Write a comment..."
            rows={2}
            className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 resize-none"
          />
        </div>
        <Button size="icon" onClick={handleSubmit} loading={sending} disabled={!newComment.trim()}>
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
