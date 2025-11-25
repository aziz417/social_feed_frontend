'use client';

import { useState } from 'react';
import { Comment as CommentType } from '@/types';
import Reply from './Reply';

interface AuthUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

interface CommentProps {
  comment: CommentType;
  postId: string;
  onLike: (commentId: string) => Promise<void>;
  onReply: (commentId: string, text: string) => Promise<void>;
  onDelete?: (commentId: string) => void;
  formatTimeAgo: (dateString: string) => string;
  user?: AuthUser | null;
}

export default function Comment({
  comment,
  postId: _postId,
  onLike,
  onReply,
  onDelete: _onDelete,
  formatTimeAgo,
  user,
}: CommentProps) {
  // Note: _postId and _onDelete are reserved for future use (delete functionality)
  void _postId;
  void _onDelete;
  // Get user initials for avatar
  const getUserInitials = () => {
    if (user?.name) {
      const names = user.name.split(' ');
      if (names.length >= 2) {
        return `${names[0][0]}${names[1][0]}`.toUpperCase();
      }
      return names[0][0].toUpperCase();
    }
    return 'U';
  };
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [isLiking, setIsLiking] = useState(false);

  const handleLike = async () => {
    if (isLiking) return;
    setIsLiking(true);
    try {
      await onLike(comment.id);
    } finally {
      setIsLiking(false);
    }
  };

  const handleReplyLike = async (replyId: string) => {
    await onLike(replyId);
  };

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = replyText.trim();
    if (!text) return;

    setSubmitting(true);
    try {
      await onReply(comment.id, text);
      setReplyText('');
      setShowReplyForm(false);
    } catch (error) {
      console.error('Error submitting reply:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="_comment_main">
      <div className="_comment_image">
        <a href="#" className="_comment_image_link">
          <img src="assets/images/txt_img.png" className="_comment_img1" alt="User" />
        </a>
      </div>
      <div className="_comment_area">
        <div className="_comment_details">
          <div className="_comment_details_top">
            <div className="_comment_name">
              <a href="#">
                <h4 className="_comment_name_title">
                  {comment?.user?.first_name} {comment?.user?.last_name}
                </h4>
              </a>
            </div>
          </div>
          <div className="_comment_status">
            <p className="_comment_status_text">
              <span>{comment.comment_text}</span>
            </p>
          </div>
          <div className="_total_reactions" style={{ opacity: comment.likes_count > 0 ? 1 : 0, height: comment.likes_count > 0 ? 'auto' : '0', overflow: 'hidden' }}>
            <div className="_total_react">
              <span className="_reaction_like">
                <svg xmlns="http://www.w3.org/2000/svg" width={14} height={14} viewBox="0 0 24 24" fill={comment.is_liked_by_me ? "#1890FF" : "none"} stroke={comment.is_liked_by_me ? "#1890FF" : "currentColor"} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
                </svg>
              </span>
            </div>
            <span className="_total">{comment.likes_count}</span>
          </div>
          <div className="_comment_reply">
            <div className="_comment_reply_num">
              <ul className="_comment_reply_list">
                <li>
                  <button
                    type="button"
                    onClick={handleLike}
                    disabled={isLiking}
                    className={comment.is_liked_by_me ? '_liked_btn' : ''}
                  >
                    <span style={{ color: comment.is_liked_by_me ? '#1890FF' : 'inherit', fontWeight: comment.is_liked_by_me ? '600' : 'normal' }}>
                      {isLiking ? '...' : (comment.is_liked_by_me ? 'Liked' : 'Like')}
                    </span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setShowReplyForm(!showReplyForm)}
                  >
                    <span>{showReplyForm ? 'Cancel' : 'Reply'}</span>
                  </button>
                </li>
                <li><span className="_time_link">{formatTimeAgo(comment.created_at)}</span></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Reply Form */}
        {showReplyForm && (
          <div className="_feed_inner_comment_box _reply_form_box">
            <form className="_feed_inner_comment_box_form" onSubmit={handleSubmitReply}>
              <div className="_feed_inner_comment_box_content">
                <div className="_feed_inner_comment_box_content_image">
                  {user?.image ? (
                    <img src={user.image} className="_comment_img" alt={user.name || 'User'} />
                  ) : (
                    <div className="_user_avatar_initials _comment_img">
                      {getUserInitials()}
                    </div>
                  )}
                </div>
                <div className="_feed_inner_comment_box_content_txt">
                  <textarea
                    className="form-control _comment_textarea"
                    placeholder="Write a reply..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    disabled={submitting}
                    rows={2}
                  />
                </div>
              </div>
              <div className="_feed_inner_comment_box_icon">
                <button
                  type="submit"
                  className="_feed_inner_comment_box_icon_btn _reply_submit_btn"
                  disabled={submitting || !replyText.trim()}
                >
                  {submitting ? 'Sending...' : 'Reply'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Render Replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="_replies_section">
            {comment.replies.map(reply => (
              <Reply
                key={reply.id}
                reply={reply}
                onLike={handleReplyLike}
                formatTimeAgo={formatTimeAgo}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
