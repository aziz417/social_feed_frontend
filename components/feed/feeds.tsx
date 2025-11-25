'use client';

import { useState, useEffect } from 'react';
import { Post, Comment as CommentType, LikedUser } from '@/types';
import { commentsApi, postsApi } from '@/lib/api';
import Comment from './Comment';

interface AuthUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

interface FeedsProps {
  posts: Post[];
  onLike: (postId: string) => Promise<{ liked: boolean; likes_count: number }>;
  user?: AuthUser | null;
}

export default function Feeds({ posts, onLike, user }: FeedsProps) {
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
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [comments, setComments] = useState<Record<string, CommentType[]>>({});
  const [loadingComments, setLoadingComments] = useState<Record<string, boolean>>({});
  const [commentText, setCommentText] = useState<Record<string, string>>({});
  const [submittingComment, setSubmittingComment] = useState<Record<string, boolean>>({});
  const [likingPost, setLikingPost] = useState<Record<string, boolean>>({});
  const [likedUsers, setLikedUsers] = useState<Record<string, LikedUser[]>>({});
  const [localCommentCounts, setLocalCommentCounts] = useState<Record<string, number>>({});

  // Fetch liked users for posts with likes
  useEffect(() => {
    const fetchLikedUsers = async () => {
      for (const post of posts) {
        if (post.likes_count > 0 && !likedUsers[post.id]) {
          try {
            const users = await postsApi.getLikes(post.id);
            setLikedUsers(prev => ({ ...prev, [post.id]: users }));
          } catch (error) {
            console.error('Error fetching liked users:', error);
          }
        }
      }
    };
    fetchLikedUsers();
  }, [posts]);

  const formatTimeAgo = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

      if (diffInSeconds < 60) return 'just now';
      if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
      if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
      if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d`;
      return date.toLocaleDateString();
    } catch {
      return 'recently';
    }
  };

  const getImageUrl = (imagePath: string | null) => {
    if (!imagePath) return null;
    if (imagePath.startsWith('http')) return imagePath;
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    return `${baseUrl.replace('/api', '')}${imagePath}`;
  };

  // Handle post like with loading state
  const handlePostLike = async (postId: string) => {
    if (likingPost[postId]) return;
    setLikingPost(prev => ({ ...prev, [postId]: true }));
    try {
      const result = await onLike(postId);
      // Refresh liked users after like/unlike
      if (result.likes_count > 0) {
        const users = await postsApi.getLikes(postId);
        setLikedUsers(prev => ({ ...prev, [postId]: users }));
      } else {
        setLikedUsers(prev => ({ ...prev, [postId]: [] }));
      }
    } finally {
      setLikingPost(prev => ({ ...prev, [postId]: false }));
    }
  };

  // Fetch comments for a post
  const fetchComments = async (postId: string) => {
    setLoadingComments(prev => ({ ...prev, [postId]: true }));
    try {
      const fetchedComments = await commentsApi.getComments(postId);
      setComments(prev => ({ ...prev, [postId]: fetchedComments }));
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setLoadingComments(prev => ({ ...prev, [postId]: false }));
    }
  };

  // Toggle comments visibility
  const toggleComments = async (postId: string) => {
    const isExpanding = !expandedComments[postId];
    setExpandedComments(prev => ({ ...prev, [postId]: isExpanding }));

    if (isExpanding && !comments[postId]) {
      await fetchComments(postId);
    }
  };

  // Create a new comment
  const handleCreateComment = async (postId: string, e: React.FormEvent) => {
    e.preventDefault();
    const text = commentText[postId]?.trim();
    if (!text) return;

    setSubmittingComment(prev => ({ ...prev, [postId]: true }));
    try {
      const newComment = await commentsApi.createComment(postId, { comment_text: text });
      setComments(prev => ({
        ...prev,
        [postId]: [...(prev[postId] || []), newComment]
      }));
      setCommentText(prev => ({ ...prev, [postId]: '' }));
      // Auto expand comments after posting
      setExpandedComments(prev => ({ ...prev, [postId]: true }));
      // Update local comment count
      setLocalCommentCounts(prev => ({
        ...prev,
        [postId]: (prev[postId] ?? posts.find(p => p.id === postId)?.comments_count ?? 0) + 1
      }));
    } catch (error) {
      console.error('Error creating comment:', error);
    } finally {
      setSubmittingComment(prev => ({ ...prev, [postId]: false }));
    }
  };

  // Create a reply to a comment
  const handleCreateReply = async (postId: string, commentId: string, text: string) => {
    const newReply = await commentsApi.createReply(commentId, { comment_text: text });

    // Update comments with the new reply
    setComments(prev => {
      const postComments = prev[postId] || [];
      return {
        ...prev,
        [postId]: postComments.map(comment => {
          if (comment.id === commentId) {
            return {
              ...comment,
              replies: [...(comment.replies || []), newReply],
              replies_count: comment.replies_count + 1
            };
          }
          return comment;
        })
      };
    });
  };

  // Toggle like on a comment or reply
  const handleCommentLike = async (commentId: string, postId: string): Promise<void> => {
    const result = await commentsApi.toggleLike(commentId);

    setComments(prev => {
      const postComments = prev[postId] || [];
      return {
        ...prev,
        [postId]: postComments.map(comment => {
          // Check if this is the comment being liked
          if (comment.id === commentId) {
            return {
              ...comment,
              is_liked_by_me: result.liked,
              likes_count: result.likes_count
            };
          }
          // Check replies for the comment being liked
          if (comment.replies && comment.replies.length > 0) {
            const updatedReplies = comment.replies.map(reply => {
              if (reply.id === commentId) {
                return {
                  ...reply,
                  is_liked_by_me: result.liked,
                  likes_count: result.likes_count
                };
              }
              return reply;
            });
            return {
              ...comment,
              replies: updatedReplies
            };
          }
          return comment;
        })
      };
    });
  };

  // Delete a comment
  const handleDeleteComment = async (commentId: string, postId: string, parentId?: string | null) => {
    try {
      await commentsApi.deleteComment(commentId);

      setComments(prev => {
        const postComments = prev[postId] || [];

        if (parentId) {
          // It's a reply, remove from parent's replies
          return {
            ...prev,
            [postId]: postComments.map(comment => {
              if (comment.id === parentId) {
                return {
                  ...comment,
                  replies: (comment.replies || []).filter(reply => reply.id !== commentId),
                  replies_count: comment.replies_count - 1
                };
              }
              return comment;
            })
          };
        } else {
          // It's a top-level comment, decrement comment count
          setLocalCommentCounts(prev => ({
            ...prev,
            [postId]: Math.max(0, (prev[postId] ?? posts.find(p => p.id === postId)?.comments_count ?? 1) - 1)
          }));
          return {
            ...prev,
            [postId]: postComments.filter(comment => comment.id !== commentId)
          };
        }
      });
    } catch (error) {
      console.error('Error deleting comment:', error);
    }
  };

  if (posts.length === 0) {
    return (
      <div className="_feed_inner_timeline_post_area _b_radious6 _padd_b24 _padd_t24 _mar_b16">
        <div className="_feed_inner_timeline_content _padd_r24 _padd_l24">
          <p className="_feed_inner_timeline_post_title" style={{ textAlign: 'center' }}>
            No posts yet. Be the first to share something!
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {posts.map((post) => (
        <div key={post.id} className="_feed_inner_timeline_post_area _b_radious6 _padd_b24 _padd_t24 _mar_b16">
          <div className="_feed_inner_timeline_content _padd_r24 _padd_l24">
            <div className="_feed_inner_timeline_post_top">
              <div className="_feed_inner_timeline_post_box">
                <div className="_feed_inner_timeline_post_box_image">
                  <img src="assets/images/post_img.png" alt="User" className="_post_img" />
                </div>
                <div className="_feed_inner_timeline_post_box_txt">
                  <h4 className="_feed_inner_timeline_post_box_title">
                    {post?.user?.first_name} {post?.user?.last_name}
                  </h4>
                  <p className="_feed_inner_timeline_post_box_para">
                    {formatTimeAgo(post.created_at)} .{' '}
                    <span className={`_visibility_tag ${post.visibility === 'private' ? '_visibility_private' : '_visibility_public'}`}>
                      {post.visibility === 'public' ? (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10"/>
                            <line x1="2" y1="12" x2="22" y2="12"/>
                            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                          </svg>
                          Public
                        </>
                      ) : (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                          </svg>
                          Private
                        </>
                      )}
                    </span>
                  </p>
                </div>
              </div>
              <div className="_feed_inner_timeline_post_box_dropdown">
                <div className="_feed_timeline_post_dropdown">
                  <button className="_feed_timeline_post_dropdown_link">
                    <svg xmlns="http://www.w3.org/2000/svg" width={4} height={17} fill="none" viewBox="0 0 4 17">
                      <circle cx={2} cy={2} r={2} fill="#C4C4C4" />
                      <circle cx={2} cy={8} r={2} fill="#C4C4C4" />
                      <circle cx={2} cy={15} r={2} fill="#C4C4C4" />
                    </svg>
                  </button>
                </div>
                <div className="_feed_timeline_dropdown _timeline_dropdown">
                  <ul className="_feed_timeline_dropdown_list">
                    <li className="_feed_timeline_dropdown_item">
                      <a href="#0" className="_feed_timeline_dropdown_link">
                        <span>
                          <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} fill="none" viewBox="0 0 18 18">
                            <path stroke="#1890FF" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" d="M14.25 15.75L9 12l-5.25 3.75v-12a1.5 1.5 0 011.5-1.5h7.5a1.5 1.5 0 011.5 1.5v12z" />
                          </svg>
                        </span>
                        Save Post
                      </a>
                    </li>
                    <li className="_feed_timeline_dropdown_item">
                      <a href="#0" className="_feed_timeline_dropdown_link">
                        <span>
                          <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} fill="none" viewBox="0 0 18 18">
                            <path stroke="#1890FF" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" d="M14.25 2.25H3.75a1.5 1.5 0 00-1.5 1.5v10.5a1.5 1.5 0 001.5 1.5h10.5a1.5 1.5 0 001.5-1.5V3.75a1.5 1.5 0 00-1.5-1.5zM6.75 6.75l4.5 4.5M11.25 6.75l-4.5 4.5" />
                          </svg>
                        </span>
                        Hide
                      </a>
                    </li>
                    <li className="_feed_timeline_dropdown_item">
                      <a href="#0" className="_feed_timeline_dropdown_link">
                        <span>
                          <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} fill="none" viewBox="0 0 18 18">
                            <path stroke="#1890FF" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" d="M2.25 4.5h13.5M6 4.5V3a1.5 1.5 0 011.5-1.5h3A1.5 1.5 0 0112 3v1.5m2.25 0V15a1.5 1.5 0 01-1.5 1.5h-7.5a1.5 1.5 0 01-1.5-1.5V4.5h10.5zM7.5 8.25v4.5M10.5 8.25v4.5" />
                          </svg>
                        </span>
                        Delete Post
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Post Content Text */}
            {post.content_text && (
              <h4 className="_feed_inner_timeline_post_title">{post.content_text}</h4>
            )}

            {/* Post Image */}
            {post.content_image && (
              <div className="_feed_inner_timeline_image">
                <img
                  src={getImageUrl(post.content_image) || ''}
                  alt="Post content"
                  className="_time_img"
                />
              </div>
            )}
          </div>

          {/* Reactions Count */}
          <div className="_feed_inner_timeline_total_reacts _padd_r24 _padd_l24 _mar_b26">
            <div className="_feed_inner_timeline_total_reacts_image">
              {/* Show up to 5 liked user avatars */}
              {post.likes_count > 0 && (
                <div className="_liked_users_avatars">
                  {(likedUsers[post.id] || []).slice(0, 5).map((user, index) => (
                    <div
                      key={user.id}
                      className="_liked_user_avatar"
                      style={{ marginLeft: index > 0 ? '-8px' : '0', zIndex: 5 - index }}
                      title={user.full_name}
                    >
                      <img
                        src="assets/images/react_img1.png"
                        alt={user.full_name}
                        className="_liked_avatar_img"
                      />
                    </div>
                  ))}
                </div>
              )}
                {
                    post.likes_count > 0 && 
                    <p className="_feed_inner_timeline_total_reacts_para">
                        {post.likes_count > 0 ? post.likes_count : ''}
                </p>
                }
            </div>
            <div className="_feed_inner_timeline_total_reacts_txt">
              <p className="_feed_inner_timeline_total_reacts_para1">
                <button
                  type="button"
                  onClick={() => toggleComments(post.id)}
                  className="_comment_count_btn"
                >
                  <span>{localCommentCounts[post.id] ?? post.comments_count}</span> Comment{(localCommentCounts[post.id] ?? post.comments_count) !== 1 ? 's' : ''}
                </button>
              </p>
            </div>
          </div>

          {/* Reaction Buttons */}
          <div className="_feed_inner_timeline_reaction">
            <button
              className={`_feed_inner_timeline_reaction_emoji _feed_reaction ${post.is_liked_by_me ? '_feed_reaction_active' : ''}`}
              onClick={() => handlePostLike(post.id)}
              disabled={likingPost[post.id]}
            >
              <span className="_feed_inner_timeline_reaction_link">
                <span>
                  <svg xmlns="http://www.w3.org/2000/svg" width={19} height={19} fill="none" viewBox="0 0 19 19">
                    <path fill={post.is_liked_by_me ? "#1890FF" : "#FFCC4D"} d="M9.5 19a9.5 9.5 0 100-19 9.5 9.5 0 000 19z" />
                    <path fill="#664500" d="M9.5 11.083c-1.912 0-3.181-.222-4.75-.527-.358-.07-1.056 0-1.056 1.055 0 2.111 2.425 4.75 5.806 4.75 3.38 0 5.805-2.639 5.805-4.75 0-1.055-.697-1.125-1.055-1.055-1.57.305-2.838.527-4.75.527z" />
                    <path fill="#fff" d="M4.75 11.611s1.583.528 4.75.528 4.75-.528 4.75-.528-1.056 2.111-4.75 2.111-4.75-2.11-4.75-2.11z" />
                    <path fill="#664500" d="M6.333 8.972c.729 0 1.32-.827 1.32-1.847s-.591-1.847-1.32-1.847c-.729 0-1.32.827-1.32 1.847s.591 1.847 1.32 1.847zM12.667 8.972c.729 0 1.32-.827 1.32-1.847s-.591-1.847-1.32-1.847c-.729 0-1.32.827-1.32 1.847s.591 1.847 1.32 1.847z" />
                  </svg>
                  {likingPost[post.id] ? '...' : (post.is_liked_by_me ? 'Liked' : 'Like')}
                </span>
              </span>
            </button>
            <button
              className="_feed_inner_timeline_reaction_comment _feed_reaction"
              onClick={() => toggleComments(post.id)}
            >
              <span className="_feed_inner_timeline_reaction_link">
                <span>
                  <svg className="_reaction_svg" xmlns="http://www.w3.org/2000/svg" width={21} height={21} fill="none" viewBox="0 0 21 21">
                    <path stroke="#000" d="M1 10.5c0-.464 0-.696.009-.893A9 9 0 019.607 1.01C9.804 1 10.036 1 10.5 1v0c.464 0 .696 0 .893.009a9 9 0 018.598 8.598c.009.197.009.429.009.893v6.046c0 1.36 0 2.041-.317 2.535a2 2 0 01-.602.602c-.494.317-1.174.317-2.535.317H10.5c-.464 0-.696 0-.893-.009a9 9 0 01-8.598-8.598C1 11.196 1 10.964 1 10.5v0z" />
                    <path stroke="#000" strokeLinecap="round" strokeLinejoin="round" d="M6.938 9.313h7.125M10.5 14.063h3.563" />
                  </svg>
                  Comment
                </span>
              </span>
            </button>
            <button className="_feed_inner_timeline_reaction_share _feed_reaction">
              <span className="_feed_inner_timeline_reaction_link">
                <span>
                  <svg className="_reaction_svg" xmlns="http://www.w3.org/2000/svg" width={24} height={21} fill="none" viewBox="0 0 24 21">
                    <path stroke="#000" strokeLinejoin="round" d="M23 10.5L12.917 1v5.429C3.267 6.429 1 13.258 1 20c2.785-3.52 5.248-5.429 11.917-5.429V20L23 10.5z" />
                  </svg>
                  Share
                </span>
              </span>
            </button>
          </div>

          {/* Comment Input Area */}
          <div className="_feed_inner_timeline_cooment_area">
            <div className="_feed_inner_comment_box">
              <form className="_feed_inner_comment_box_form" onSubmit={(e) => handleCreateComment(post.id, e)}>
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
                      placeholder="Write a comment"
                      value={commentText[post.id] || ''}
                      onChange={(e) => setCommentText(prev => ({ ...prev, [post.id]: e.target.value }))}
                      disabled={submittingComment[post.id]}
                      rows={1}
                    />
                  </div>
                </div>
                <div className="_feed_inner_comment_box_icon">
                  <button type="button" className="_feed_inner_comment_box_icon_btn">
                    <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} fill="none" viewBox="0 0 16 16">
                      <path fill="#000" fillOpacity=".46" fillRule="evenodd" d="M13.167 6.534a.5.5 0 01.5.5c0 3.061-2.35 5.582-5.333 5.837V14.5a.5.5 0 01-1 0v-1.629C4.35 12.616 2 10.096 2 7.034a.5.5 0 011 0c0 2.679 2.168 4.859 4.833 4.859 2.666 0 4.834-2.18 4.834-4.86a.5.5 0 01.5-.5zM7.833.667a3.218 3.218 0 013.208 3.22v3.126c0 1.775-1.439 3.22-3.208 3.22a3.218 3.218 0 01-3.208-3.22V3.887c0-1.776 1.44-3.22 3.208-3.22zm0 1a2.217 2.217 0 00-2.208 2.22v3.126c0 1.223.991 2.22 2.208 2.22a2.217 2.217 0 002.208-2.22V3.887c0-1.224-.99-2.22-2.208-2.22z" clipRule="evenodd" />
                    </svg>
                  </button>
                  <button type="button" className="_feed_inner_comment_box_icon_btn">
                    <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} fill="none" viewBox="0 0 16 16">
                      <path fill="#000" fillOpacity=".46" fillRule="evenodd" d="M10.867 1.333c2.257 0 3.774 1.581 3.774 3.933v5.435c0 2.352-1.517 3.932-3.774 3.932H5.101c-2.254 0-3.767-1.58-3.767-3.932V5.266c0-2.352 1.513-3.933 3.767-3.933h5.766zm0 1H5.101c-1.681 0-2.767 1.152-2.767 2.933v5.435c0 1.782 1.086 2.932 2.767 2.932h5.766c1.685 0 2.774-1.15 2.774-2.932V5.266c0-1.781-1.089-2.933-2.774-2.933zm.426 5.733l.017.015.013.013.009.008.037.037c.12.12.453.46 1.443 1.477a.5.5 0 11-.716.697S10.73 8.91 10.633 8.816a.614.614 0 00-.433-.118.622.622 0 00-.421.225c-1.55 1.88-1.568 1.897-1.594 1.922a1.456 1.456 0 01-2.057-.021s-.62-.63-.63-.642c-.155-.143-.43-.134-.594.04l-1.02 1.076a.498.498 0 01-.707.018.499.499 0 01-.018-.706l1.018-1.075c.54-.573 1.45-.6 2.025-.06l.639.647c.178.18.467.184.646.008l1.519-1.843a1.618 1.618 0 011.098-.584c.433-.038.854.088 1.19.363zM5.706 4.42c.921 0 1.67.75 1.67 1.67 0 .92-.75 1.67-1.67 1.67-.92 0-1.67-.75-1.67-1.67 0-.921.75-1.67 1.67-1.67zm0 1a.67.67 0 10.001 1.34.67.67 0 00-.002-1.34z" clipRule="evenodd" />
                    </svg>
                  </button>
                  <button
                    type="submit"
                    className="_feed_inner_comment_box_icon_btn _post_comment_btn"
                    disabled={submittingComment[post.id] || !commentText[post.id]?.trim()}
                  >
                    {submittingComment[post.id] ? '...' : 'Post'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Comments Section */}
          {expandedComments[post.id] && (
            <div className="_timline_comment_main _padd_l24 _padd_r24">
              {loadingComments[post.id] ? (
                <div className="_loading_comments">
                  Loading comments...
                </div>
              ) : (
                <>
                  {comments[post.id]?.length === 0 && (
                    <div className="_no_comments">
                      No comments yet. Be the first to comment!
                    </div>
                  )}
                  {comments[post.id]?.map(comment => (
                    <Comment
                      key={comment.id}
                      comment={comment}
                      postId={post.id}
                      onLike={(commentId) => handleCommentLike(commentId, post.id)}
                      onReply={(commentId, text) => handleCreateReply(post.id, commentId, text)}
                      onDelete={(commentId) => handleDeleteComment(commentId, post.id)}
                      formatTimeAgo={formatTimeAgo}
                      user={user}
                    />
                  ))}
                </>
              )}
            </div>
          )}
        </div>
      ))}
    </>
  );
}
