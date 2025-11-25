'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { postsApi } from '@/lib/api';
import { Post } from '@/types';
import DarkModeToggle from '@/components/ui/DarkModeToggle';
import LeftSideBar from '@/components/leftSidebar/LeftSideBar';
import RightSideBar from '@/components/rightSidebar/RightSideBar';
import Feeds from '@/components/feed/feeds';
import CreatePost from '@/components/feed/CreatePost';

// Props interface for SSR data
interface FeedClientProps {
  initialPosts?: Post[];
  initialCursor?: string | null;
}

// Extended user type for session
interface ExtendedUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  first_name?: string;
  last_name?: string;
  profile_image?: string;
  avatar?: string;
}

// Helper function to get user initials
const getUserInitials = (user: ExtendedUser | null | undefined): string => {
  if (!user) return 'U';

  const firstName = user.first_name || user.name?.split(' ')[0] || '';
  const lastName = user.last_name || user.name?.split(' ')[1] || '';

  if (firstName && lastName) {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
  }
  if (firstName) {
    return firstName.substring(0, 2).toUpperCase();
  }
  if (user.email) {
    return user.email.substring(0, 2).toUpperCase();
  }
  return 'U';
};

export default function FeedClient({ initialPosts = [], initialCursor = null }: FeedClientProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [loading, setLoading] = useState(initialPosts.length === 0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(initialCursor);
  const [hasMore, setHasMore] = useState(!!initialCursor || initialPosts.length >= 10);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement | null>(null);

  // Use refs to track current values for callbacks
  const cursorRef = useRef<string | null>(initialCursor);
  const loadingMoreRef = useRef(false);
  const hasMoreRef = useRef(!!initialCursor || initialPosts.length >= 10);

  // Keep refs in sync with state
  useEffect(() => {
    cursorRef.current = nextCursor;
  }, [nextCursor]);

  useEffect(() => {
    loadingMoreRef.current = loadingMore;
  }, [loadingMore]);

  useEffect(() => {
    hasMoreRef.current = hasMore;
  }, [hasMore]);

  // Get user info from session
  const user = session?.user as ExtendedUser | undefined;
  const userName = user?.name || `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || 'User';
  const userImage = user?.image || user?.profile_image || user?.avatar;
  const userInitials = getUserInitials(user);

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  // Fetch initial feed on mount
  useEffect(() => {
    const fetchFeed = async () => {
      if (status !== 'authenticated') return;

      // If we have SSR data, just set cursor from it
      if (initialPosts.length > 0 && initialCursor) {
        console.log('Using SSR data with cursor:', initialCursor);
        cursorRef.current = initialCursor;
        hasMoreRef.current = true;
        setLoading(false);
        return;
      }

      // Fetch from client if no SSR data
      if (initialPosts.length === 0) {
        setLoading(true);
        try {
          const response = await postsApi.getFeed(null);
          console.log('Initial feed response:', response);
          console.log('Initial next_cursor:', response.meta?.next_cursor);
          if (response.data) {
            setPosts(response.data);
            const cursor = response.meta?.next_cursor || null;
            cursorRef.current = cursor;
            setNextCursor(cursor);
            const more = !!cursor;
            hasMoreRef.current = more;
            setHasMore(more);
            console.log('Set initial cursor:', cursor, 'hasMore:', more);
          }
        } catch (error) {
          console.error('Error fetching feed:', error);
        } finally {
          setLoading(false);
        }
      } else {
        // SSR data exists but no cursor - fetch to get cursor
        setLoading(false);
      }
    };

    fetchFeed();
  }, [status, initialPosts.length, initialCursor]);

  // Load more posts function - uses refs to avoid stale closures
  const loadMorePosts = useCallback(async () => {
    // Use refs to check current state
    if (loadingMoreRef.current) {
      console.log('Skipping - already loading');
      return;
    }

    if (!hasMoreRef.current) {
      console.log('Skipping - no more posts');
      return;
    }

    // Get current cursor from ref
    const currentCursor = cursorRef.current;
    console.log('Loading more with cursor:', currentCursor);

    setLoadingMore(true);
    loadingMoreRef.current = true;

    try {
      const response = await postsApi.getFeed(currentCursor);
      console.log('Load more response:', response);
      console.log('next_cursor from response:', response.meta?.next_cursor);

      if (response.data && response.data.length > 0) {
        // Add new posts
        setPosts(prev => {
          const existingIds = new Set(prev.map(p => p.id));
          const newPosts = response.data.filter(p => !existingIds.has(p.id));
          console.log('Adding', newPosts.length, 'new posts. Total will be:', prev.length + newPosts.length);
          return [...prev, ...newPosts];
        });

        // Update cursor - update both state and ref immediately
        const newCursor = response.meta?.next_cursor || null;
        cursorRef.current = newCursor;
        setNextCursor(newCursor);

        // hasMore is true only if we have next_cursor
        const moreAvailable = !!newCursor;
        hasMoreRef.current = moreAvailable;
        setHasMore(moreAvailable);
        console.log('Updated - nextCursor:', newCursor, 'hasMore:', moreAvailable);
      } else {
        console.log('No more data');
        hasMoreRef.current = false;
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error loading more posts:', error);
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }, []);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loading) {
          console.log('Observer triggered - calling loadMorePosts');
          loadMorePosts();
        }
      },
      { threshold: 0.1, rootMargin: '200px' }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [loading, loadMorePosts]);

  // Scroll event as backup for infinite scroll
  useEffect(() => {
    const handleScroll = () => {
      if (loading) return;

      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;

      // If near bottom (within 500px)
      if (documentHeight - (scrollTop + windowHeight) < 500) {
        console.log('Scroll triggered - calling loadMorePosts');
        loadMorePosts();
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loading, loadMorePosts]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLike = async (postId: string): Promise<{ liked: boolean; likes_count: number }> => {
    try {
      const result = await postsApi.toggleLike(postId);
      setPosts(posts.map(post =>
        post.id === postId
          ? { ...post, is_liked_by_me: result.liked, likes_count: result.likes_count }
          : post
      ));
      return result;
    } catch (error) {
      console.error('Error toggling like:', error);
      throw error;
    }
  };

  const handlePostCreated = (newPost: Post) => {
    setPosts(prevPosts => [newPost, ...prevPosts]);
  };

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/login' });
  };

  // Show loading while checking auth
  if (status === 'loading') {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div className="_spinner" style={{
          width: '50px',
          height: '50px',
          border: '4px solid #f3f3f3',
          borderTop: '4px solid #1890ff',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
      </div>
    );
  }

  return (
    <div className="_layout _layout_main_wrapper">
      <DarkModeToggle />
      <div className="_main_layout">
        {/* Desktop Menu */}
        <nav className="navbar navbar-expand-lg navbar-light _header_nav _padd_t10">
          <div className="container _custom_container">
            <div className="_logo_wrap">
              <Link className="navbar-brand" href="/feed">
                <img src="assets/images/logo.svg" alt="Social Feed Logo" className="_nav_logo" />
              </Link>
            </div>
            <button className="navbar-toggler bg-light" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">
              <span className="navbar-toggler-icon" />
            </button>
            <div className="collapse navbar-collapse" id="navbarSupportedContent">
              <div className="_header_form ms-auto">
                <form className="_header_form_grp" role="search">
                  <label htmlFor="searchInput" className="visually-hidden">Search</label>
                  <svg className="_header_form_svg" xmlns="http://www.w3.org/2000/svg" width={17} height={17} fill="none" viewBox="0 0 17 17" aria-hidden="true">
                    <circle cx={7} cy={7} r={6} stroke="#666" />
                    <path stroke="#666" strokeLinecap="round" d="M16 16l-3-3" />
                  </svg>
                  <input id="searchInput" className="form-control me-2 _inpt1" type="search" placeholder="Search posts, people..." aria-label="Search" />
                </form>
              </div>
              <ul className="navbar-nav mb-2 mb-lg-0 _header_nav_list ms-auto _mar_r8">
                <li className="nav-item _header_nav_item">
                  <Link className="nav-link _header_nav_link_active _header_nav_link" aria-current="page" href="/feed" aria-label="Home">
                    <svg xmlns="http://www.w3.org/2000/svg" width={18} height={21} fill="none" viewBox="0 0 18 21" aria-hidden="true">
                      <path className="_home_active" stroke="#000" strokeWidth="1.5" strokeOpacity=".6" d="M1 9.924c0-1.552 0-2.328.314-3.01.313-.682.902-1.187 2.08-2.196l1.143-.98C6.667 1.913 7.732 1 9 1c1.268 0 2.333.913 4.463 2.738l1.142.98c1.179 1.01 1.768 1.514 2.081 2.196.314.682.314 1.458.314 3.01v4.846c0 2.155 0 3.233-.67 3.902-.669.67-1.746.67-3.901.67H5.57c-2.155 0-3.232 0-3.902-.67C1 18.002 1 16.925 1 14.77V9.924z" />
                      <path className="_home_active" stroke="#000" strokeOpacity=".6" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M11.857 19.341v-5.857a1 1 0 00-1-1H7.143a1 1 0 00-1 1v5.857" />
                    </svg>
                  </Link>
                </li>
                <li className="nav-item _header_nav_item">
                  <Link className="nav-link _header_nav_link" href="/friends" aria-label="Friends">
                    <svg xmlns="http://www.w3.org/2000/svg" width={26} height={20} fill="none" viewBox="0 0 26 20" aria-hidden="true">
                      <path fill="#000" fillOpacity=".6" fillRule="evenodd" d="M12.79 12.15h.429c2.268.015 7.45.243 7.45 3.732 0 3.466-5.002 3.692-7.415 3.707h-.894c-2.268-.015-7.452-.243-7.452-3.727 0-3.47 5.184-3.697 7.452-3.711l.297-.001h.132zm0 1.75c-2.792 0-6.12.34-6.12 1.962 0 1.585 3.13 1.955 5.864 1.976l.255.002c2.792 0 6.118-.34 6.118-1.958 0-1.638-3.326-1.982-6.118-1.982zm9.343-2.224c2.846.424 3.444 1.751 3.444 2.79 0 .636-.251 1.794-1.931 2.43a.882.882 0 01-1.137-.506.873.873 0 01.51-1.13c.796-.3.796-.633.796-.793 0-.511-.654-.868-1.944-1.06a.878.878 0 01-.741-.996.886.886 0 011.003-.735zm-17.685.735a.878.878 0 01-.742.997c-1.29.19-1.944.548-1.944 1.059 0 .16 0 .491.798.793a.873.873 0 01-.314 1.693.897.897 0 01-.313-.057C.25 16.259 0 15.1 0 14.466c0-1.037.598-2.366 3.446-2.79.485-.06.929.257 1.002.735zM12.789 0c2.96 0 5.368 2.392 5.368 5.33 0 2.94-2.407 5.331-5.368 5.331h-.031a5.329 5.329 0 01-3.782-1.57 5.253 5.253 0 01-1.553-3.764C7.423 2.392 9.83 0 12.789 0zm0 1.75c-1.987 0-3.604 1.607-3.604 3.58a3.526 3.526 0 001.04 2.527 3.58 3.58 0 002.535 1.054l.03.875v-.875c1.987 0 3.605-1.605 3.605-3.58S14.777 1.75 12.789 1.75z" clipRule="evenodd" />
                    </svg>
                  </Link>
                </li>
                <li className="nav-item _header_nav_item">
                  <button type="button" className="nav-link _header_nav_link _header_notify_btn" aria-label="Notifications">
                    <svg xmlns="http://www.w3.org/2000/svg" width={20} height={22} fill="none" viewBox="0 0 20 22" aria-hidden="true">
                      <path fill="#000" fillOpacity=".6" fillRule="evenodd" d="M7.547 19.55c.533.59 1.218.915 1.93.915.714 0 1.403-.324 1.938-.916a.777.777 0 011.09-.056c.318.284.344.77.058 1.084-.832.917-1.927 1.423-3.086 1.423h-.002c-1.155-.001-2.248-.506-3.077-1.424a.762.762 0 01.057-1.083.774.774 0 011.092.057zM9.527 0c4.58 0 7.657 3.543 7.657 6.85 0 1.702.436 2.424.899 3.19.457.754.976 1.612.976 3.233-.36 4.14-4.713 4.478-9.531 4.478-4.818 0-9.172-.337-9.528-4.413-.003-1.686.515-2.544.973-3.299l.161-.27c.398-.679.737-1.417.737-2.918C1.871 3.543 4.948 0 9.528 0z" clipRule="evenodd" />
                    </svg>
                    <span className="_counting">6</span>
                  </button>
                </li>
                <li className="nav-item _header_nav_item">
                  <Link className="nav-link _header_nav_link" href="/messages" aria-label="Messages">
                    <svg xmlns="http://www.w3.org/2000/svg" width={22} height={21} fill="none" viewBox="0 0 22 21" aria-hidden="true">
                      <path fill="#000" fillOpacity=".6" fillRule="evenodd" d="M10.989 0C17.035 0 22 4.725 22 10.489c0 5.764-4.965 10.49-11.011 10.49-1.665 0-3.32-.39-4.83-1.102a1.267 1.267 0 00-.594-.12c-.132.01-.373.087-.604.16l-.152.05-2.42.76c-.341.109-.704.01-.946-.249a.98.98 0 01-.253-.943l.708-2.527a2.043 2.043 0 00.044-.823 1.254 1.254 0 00-.165-.463C.673 13.933 0 12.228 0 10.51 0 4.734 4.955 0 10.989 0zm0 1.595c-4.965 0-9.033 3.99-9.033 8.895 0 1.361.53 2.751 1.474 4.269.275.437.44.97.462 1.5a3.67 3.67 0 01-.11 1.203l-.374 1.33 1.244-.39c.44-.14.924-.21 1.232-.186.396.033.781.15 1.144.315a9.518 9.518 0 004.004.868c4.956 0 9.023-3.988 9.023-8.894 0-4.904-4.067-8.894-9.023-8.894l-.043-.016z" clipRule="evenodd" />
                    </svg>
                    <span className="_counting">2</span>
                  </Link>
                </li>
              </ul>

              {/* Profile Dropdown */}
              <div className="_user_dropdown_wrap" ref={profileDropdownRef}>
                <div className="_nav_drop_btn">
                  <button
                    type="button"
                    className="_nav_profile_btn"
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    aria-expanded={profileDropdownOpen}
                    aria-haspopup="true"
                  >
                    <div className="_nav_profile_image">
                      {userImage ? (
                        <img
                          src={userImage}
                          alt={`${userName}'s profile`}
                          className="_nav_profile_img"
                        />
                      ) : (
                        <div className="_user_avatar_initials _nav_profile_img" style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {userInitials}
                        </div>
                      )}
                    </div>
                  </button>
                  <button
                    type="button"
                    className="_nav_profile_arrow_btn"
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    aria-label="Toggle profile menu"
                    style={{ transform: profileDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width={10} height={6} fill="none" viewBox="0 0 10 6" aria-hidden="true">
                      <path fill="#666" d="M.833.5L5 4.667 9.167.5H.833z" />
                    </svg>
                  </button>
                </div>
                {profileDropdownOpen && (
                  <div className="_nav_dropdown">
                    <div className="_nav_dropdown_profile">
                      <div className="_nav_dropdown_profile_image">
                        {userImage ? (
                          <img
                            src={userImage}
                            alt={`${userName}'s profile`}
                            className="_nav_drop_img"
                          />
                        ) : (
                          <div className="_user_avatar_initials _nav_drop_img" style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>
                            {userInitials}
                          </div>
                        )}
                      </div>
                      <div className="_nav_dropdown_profile_txt">
                        <h4 className="_nav_dropdown_profile_title">{userName}</h4>
                        <p className="_nav_dropdown_profile_para">View your profile</p>
                      </div>
                    </div>
                    <ul className="_nav_dropdown_list">
                      <li className="_nav_dropdown_list_item">
                        <Link href="/settings" className="_nav_dropdown_link">
                          <div className="_nav_drop_info">
                            <span>
                              <svg xmlns="http://www.w3.org/2000/svg" width={19} height={20} fill="none" viewBox="0 0 19 20" aria-hidden="true">
                                <path fill="#377DFF" d="M9.498 7.087c-1.59 0-2.884 1.294-2.884 2.884 0 1.59 1.294 2.882 2.884 2.882s2.883-1.292 2.883-2.882a2.886 2.886 0 00-2.883-2.884zm0 4.51a1.628 1.628 0 01-1.627-1.626c0-.897.73-1.628 1.627-1.628.897 0 1.627.73 1.627 1.628 0 .897-.73 1.627-1.627 1.627z" />
                                <path fill="#377DFF" d="M17.028 7.717l-1.035-.276a6.69 6.69 0 00-.395-.954l.556-.92a1.601 1.601 0 00-.238-1.945l-.567-.567a1.602 1.602 0 00-1.945-.238l-.919.556a6.761 6.761 0 00-.96-.398l-.276-1.032A1.6 1.6 0 009.706.5h-.802a1.6 1.6 0 00-1.543 1.176l-.276 1.032c-.33.11-.65.244-.96.398l-.919-.556a1.601 1.601 0 00-1.945.238l-.567.567a1.601 1.601 0 00-.238 1.945l.556.92a6.69 6.69 0 00-.395.954l-1.035.276A1.6 1.6 0 00.405 9.26v.802c0 .723.484 1.354 1.181 1.543l1.035.276c.111.33.244.65.398.96l-.556.92a1.601 1.601 0 00.238 1.944l.567.567c.53.53 1.378.627 1.945.238l.919-.556c.31.154.63.287.96.398l.276 1.032a1.6 1.6 0 001.543 1.176h.802a1.6 1.6 0 001.543-1.176l.276-1.032a6.76 6.76 0 00.96-.398l.919.556c.567.39 1.415.292 1.945-.238l.567-.567a1.601 1.601 0 00.238-1.945l-.556-.919c.154-.31.287-.63.398-.96l1.035-.276a1.6 1.6 0 001.176-1.543v-.802a1.6 1.6 0 00-1.181-1.543z" />
                              </svg>
                            </span>
                            Settings
                          </div>
                        </Link>
                      </li>
                      <li className="_nav_dropdown_list_item">
                        <button
                          type="button"
                          className="_nav_dropdown_link _logout_btn"
                          onClick={handleLogout}
                        >
                          <div className="_nav_drop_info">
                            <span>
                              <svg xmlns="http://www.w3.org/2000/svg" width={19} height={19} fill="none" viewBox="0 0 19 19" aria-hidden="true">
                                <path stroke="#377DFF" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6.667 18H2.889A1.889 1.889 0 011 16.111V2.89A1.889 1.889 0 012.889 1h3.778M13.277 14.222L18 9.5l-4.723-4.722M18 9.5H6.667" />
                              </svg>
                            </span>
                            Log Out
                          </div>
                        </button>
                      </li>
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <div className="container _custom_container">
          <div className="row">
            <div className="col-xl-3 col-lg-3 col-md-12 col-sm-12">
              <div className="_sidebar_sticky">
                <LeftSideBar />
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-12 col-sm-12">
              <div className="_feed_inner_content _padd_t24 _padd_b100">
                <CreatePost onPostCreated={handlePostCreated} user={user} />

                {loading ? (
                  <div className="_feed_inner_timeline_post_area _b_radious6 _padd_b24 _padd_t24 _mar_b16">
                    <div className="_feed_inner_timeline_content _padd_r24 _padd_l24" style={{ textAlign: 'center' }}>
                      <div className="_spinner" style={{
                        width: '40px',
                        height: '40px',
                        border: '4px solid #f3f3f3',
                        borderTop: '4px solid #1890ff',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite',
                        margin: '20px auto'
                      }} />
                      <p>Loading feed...</p>
                    </div>
                  </div>
                ) : posts.length === 0 ? (
                  <div className="_feed_inner_timeline_post_area _b_radious6 _padd_b24 _padd_t24 _mar_b16">
                    <div className="_feed_inner_timeline_content _padd_r24 _padd_l24" style={{ textAlign: 'center' }}>
                      <p>No posts yet. Be the first to share something!</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <Feeds posts={posts} onLike={handleLike} user={user} />

                    {/* Infinite scroll trigger */}
                    <div ref={loadMoreRef} className="_load_more_trigger">
                      {loadingMore ? (
                        <div className="_loading_more" style={{ textAlign: 'center', padding: '20px' }}>
                          <div className="_spinner" style={{
                            width: '30px',
                            height: '30px',
                            border: '3px solid #f3f3f3',
                            borderTop: '3px solid #1890ff',
                            borderRadius: '50%',
                            animation: 'spin 1s linear infinite',
                            margin: '0 auto 10px'
                          }} />
                          <p>Loading more posts...</p>
                        </div>
                      ) : hasMore ? (
                        <div style={{ textAlign: 'center', padding: '20px' }}>
                          <button
                            onClick={loadMorePosts}
                            style={{
                              padding: '12px 24px',
                              background: '#1890ff',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '8px',
                              cursor: 'pointer',
                              fontSize: '14px',
                              fontWeight: '500'
                            }}
                          >
                            Load More Posts
                          </button>
                        </div>
                      ) : posts.length > 0 ? (
                        <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                          <p>You&apos;ve reached the end</p>
                        </div>
                      ) : null}
                    </div>
                  </>
                )}
              </div>
            </div>
            <div className="col-xl-3 col-lg-3 col-md-12 col-sm-12">
              <div className="_sidebar_sticky">
                <RightSideBar />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
