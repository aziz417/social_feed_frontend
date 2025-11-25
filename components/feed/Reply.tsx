'use client';

import { useState } from 'react';
import { Comment as CommentType } from '@/types';

interface ReplyProps {
  reply: CommentType;
  onLike: (replyId: string) => Promise<void>;
  onDelete?: (replyId: string) => void;
  formatTimeAgo: (dateString: string) => string;
}

export default function Reply({
  reply,
  onLike,
  formatTimeAgo,
}: ReplyProps) {
  const [isLiking, setIsLiking] = useState(false);

  const handleLike = async () => {
    if (isLiking) return;
    setIsLiking(true);
    try {
      await onLike(reply.id);
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <div className="_comment_main _reply_item">
      <div className="_comment_image">
        <a href="#" className="_comment_image_link">
          <img src="assets/images/txt_img.png" className="_comment_img1 _reply_img" alt="User" />
        </a>
      </div>
      <div className="_comment_area">
        <div className="_comment_details">
          <div className="_comment_details_top">
            <div className="_comment_name">
              <a href="#">
                <h4 className="_comment_name_title _reply_name">
                  {reply?.user?.first_name} {reply?.user?.last_name}
                </h4>
              </a>
            </div>
          </div>
          <div className="_comment_status">
            <p className="_comment_status_text">
              <span>{reply.comment_text}</span>
            </p>
          </div>
          <div className="_total_reactions" style={{ opacity: reply.likes_count > 0 ? 1 : 0, height: reply.likes_count > 0 ? 'auto' : '0', overflow: 'hidden' }}>
            <div className="_total_react">
              <span className="_reaction_like">
                <svg xmlns="http://www.w3.org/2000/svg" width={12} height={12} viewBox="0 0 24 24" fill={reply.is_liked_by_me ? "#1890FF" : "none"} stroke={reply.is_liked_by_me ? "#1890FF" : "currentColor"} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
                </svg>
              </span>
            </div>
            <span className="_total">{reply.likes_count}</span>
          </div>
          <div className="_comment_reply">
            <div className="_comment_reply_num">
              <ul className="_comment_reply_list">
                <li>
                  <button
                    type="button"
                    onClick={handleLike}
                    disabled={isLiking}
                    className={reply.is_liked_by_me ? '_liked_btn' : ''}
                  >
                    <span style={{ color: reply.is_liked_by_me ? '#1890FF' : 'inherit', fontWeight: reply.is_liked_by_me ? '600' : 'normal' }}>
                      {isLiking ? '...' : (reply.is_liked_by_me ? 'Liked' : 'Like')}
                    </span>
                  </button>
                </li>
                <li><span className="_time_link">{formatTimeAgo(reply.created_at)}</span></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
