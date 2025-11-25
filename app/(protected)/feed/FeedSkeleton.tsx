'use client';

export default function FeedSkeleton() {
  return (
    <div className="_layout _layout_main_wrapper">
      <div className="_main_layout">
        {/* Header Skeleton */}
        <nav className="navbar navbar-expand-lg navbar-light _header_nav _padd_t10">
          <div className="container _custom_container">
            <div className="_logo_wrap">
              <div className="_skeleton_box" style={{ width: 120, height: 32, borderRadius: 4 }} />
            </div>
            <div className="d-flex align-items-center gap-3 ms-auto">
              <div className="_skeleton_box" style={{ width: 200, height: 40, borderRadius: 20 }} />
              <div className="d-flex gap-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="_skeleton_box" style={{ width: 40, height: 40, borderRadius: '50%' }} />
                ))}
              </div>
              <div className="_skeleton_box" style={{ width: 40, height: 40, borderRadius: '50%' }} />
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <div className="container _custom_container">
          <div className="row">
            {/* Left Sidebar Skeleton */}
            <div className="col-xl-3 col-lg-3 col-md-12 col-sm-12">
              <div className="_padd_t24">
                <div className="_skeleton_box" style={{ width: '100%', height: 300, borderRadius: 6, marginBottom: 16 }} />
                <div className="_skeleton_box" style={{ width: '100%', height: 200, borderRadius: 6 }} />
              </div>
            </div>

            {/* Main Feed Skeleton */}
            <div className="col-xl-6 col-lg-6 col-md-12 col-sm-12">
              <div className="_feed_inner_content _padd_t24 _padd_b100">
                {/* Create Post Skeleton */}
                <div className="_feed_inner_text_area _b_radious6 _padd_b24 _padd_t24 _padd_r24 _padd_l24 _mar_b16">
                  <div className="d-flex align-items-start gap-3">
                    <div className="_skeleton_box" style={{ width: 40, height: 40, borderRadius: '50%', flexShrink: 0 }} />
                    <div className="_skeleton_box" style={{ width: '100%', height: 80, borderRadius: 6 }} />
                  </div>
                  <div className="d-flex justify-content-between align-items-center mt-3">
                    <div className="d-flex gap-2">
                      {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="_skeleton_box" style={{ width: 60, height: 30, borderRadius: 4 }} />
                      ))}
                    </div>
                    <div className="_skeleton_box" style={{ width: 80, height: 36, borderRadius: 6 }} />
                  </div>
                </div>

                {/* Post Skeletons */}
                {[1, 2, 3].map((i) => (
                  <div key={i} className="_feed_inner_timeline_post_area _b_radious6 _padd_b24 _padd_t24 _mar_b16">
                    <div className="_padd_r24 _padd_l24">
                      {/* Post Header */}
                      <div className="d-flex align-items-center gap-3 mb-3">
                        <div className="_skeleton_box" style={{ width: 44, height: 44, borderRadius: '50%' }} />
                        <div>
                          <div className="_skeleton_box" style={{ width: 120, height: 16, borderRadius: 4, marginBottom: 6 }} />
                          <div className="_skeleton_box" style={{ width: 80, height: 12, borderRadius: 4 }} />
                        </div>
                      </div>

                      {/* Post Content */}
                      <div className="_skeleton_box" style={{ width: '100%', height: 16, borderRadius: 4, marginBottom: 8 }} />
                      <div className="_skeleton_box" style={{ width: '80%', height: 16, borderRadius: 4, marginBottom: 8 }} />
                      <div className="_skeleton_box" style={{ width: '60%', height: 16, borderRadius: 4, marginBottom: 16 }} />

                      {/* Post Image Skeleton (for some posts) */}
                      {i === 1 && (
                        <div className="_skeleton_box" style={{ width: '100%', height: 300, borderRadius: 6, marginBottom: 16 }} />
                      )}

                      {/* Post Actions */}
                      <div className="d-flex justify-content-between align-items-center pt-3" style={{ borderTop: '1px solid #eee' }}>
                        <div className="d-flex gap-3">
                          <div className="_skeleton_box" style={{ width: 60, height: 24, borderRadius: 4 }} />
                          <div className="_skeleton_box" style={{ width: 80, height: 24, borderRadius: 4 }} />
                          <div className="_skeleton_box" style={{ width: 60, height: 24, borderRadius: 4 }} />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Sidebar Skeleton */}
            <div className="col-xl-3 col-lg-3 col-md-12 col-sm-12">
              <div className="_padd_t24">
                <div className="_skeleton_box" style={{ width: '100%', height: 250, borderRadius: 6, marginBottom: 16 }} />
                <div className="_skeleton_box" style={{ width: '100%', height: 180, borderRadius: 6 }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        ._skeleton_box {
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: skeleton-loading 1.5s infinite;
        }

        @keyframes skeleton-loading {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }

        :global(._dark_wrapper) ._skeleton_box {
          background: linear-gradient(90deg, #2a2a2a 25%, #3a3a3a 50%, #2a2a2a 75%);
          background-size: 200% 100%;
        }
      `}</style>
    </div>
  );
}
