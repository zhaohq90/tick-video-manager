import React, { useState, useEffect } from 'react';
import VideoRow from './VideoRow';
import VideoPlayer from './VideoPlayer';

function FollowingView({ onDelete, onBatchDelete, refreshKey }) {
  const [authors, setAuthors] = useState([]);
  const [selectedAuthorId, setSelectedAuthorId] = useState(null);
  const [videos, setVideos] = useState([]);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [manageMode, setManageMode] = useState(false);
  const [playingVideo, setPlayingVideo] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(-1);

  useEffect(() => {
    fetchAuthors();
  }, []);

  useEffect(() => {
    if (refreshKey > 0 && selectedAuthorId) {
      fetchAuthorVideos(selectedAuthorId);
      const res = fetch('/api/following/authors');
      res.then(r => r.json()).then(data => setAuthors(data.authors || []));
    }
  }, [refreshKey]);

  useEffect(() => {
    if (selectedAuthorId) {
      fetchAuthorVideos(selectedAuthorId);
    }
  }, [selectedAuthorId]);

  useEffect(() => {
    setManageMode(false);
    setPlayingVideo(null);
  }, [selectedAuthorId]);

  const fetchAuthors = async () => {
    try {
      const res = await fetch('/api/following/authors');
      const data = await res.json();
      setAuthors(data.authors || []);
      if (data.authors && data.authors.length > 0) {
        setSelectedAuthorId(data.authors[0].id);
      }
    } catch (e) {
      console.error('获取作者列表失败:', e);
    }
  };

  const fetchAuthorVideos = async (authorId) => {
    setLoading(true);
    setSelectedIds(new Set());
    try {
      const res = await fetch(`/api/following/authors/${authorId}/videos`);
      const data = await res.json();
      setVideos(data.videos || []);
    } catch (e) {
      console.error('获取视频列表失败:', e);
    }
    setLoading(false);
  };

  const toggleSelect = (videoId) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(videoId)) {
      newSelected.delete(videoId);
    } else {
      newSelected.add(videoId);
    }
    setSelectedIds(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === videos.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(videos.map(v => v.id)));
    }
  };

  const handleBatchDelete = () => {
    if (selectedIds.size > 0) {
      onBatchDelete([...selectedIds]);
      setSelectedIds(new Set());
    }
  };

  const handlePlay = (video) => {
    const index = videos.findIndex(v => v.id === video.id);
    setCurrentIndex(index);
    setPlayingVideo(video);
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      const newIndex = currentIndex - 1;
      setCurrentIndex(newIndex);
      setPlayingVideo(videos[newIndex]);
    }
  };

  const handleNext = () => {
    if (currentIndex < videos.length - 1) {
      const newIndex = currentIndex + 1;
      setCurrentIndex(newIndex);
      setPlayingVideo(videos[newIndex]);
    }
  };

  const handleClosePlayer = () => {
    setPlayingVideo(null);
  };

  return (
    <div className="following-view">
      <div className="author-list">
        <div className="author-list-header">
          <span>关注列表 ({authors.length})</span>
        </div>
        <div className="author-list-content">
          {authors.map(author => (
            <div
              key={author.id}
              className={`author-item ${selectedAuthorId === author.id ? 'active' : ''}`}
              onClick={() => setSelectedAuthorId(author.id)}
            >
              <img
                className="author-avatar"
                src={`/data/关注/头像/small_${author.id}.jpg`}
                alt=""
                onError={(e) => { e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="%23555"/></svg>'; }}
              />
              <span className="author-name">{author.nickname}</span>
              <span className="author-count">{author.videoCount || 0}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="author-content">
        {selectedAuthorId ? (
          <>
            <div className="toolbar">
              <button 
                className={`manage-btn ${manageMode ? 'active' : ''}`}
                onClick={() => setManageMode(!manageMode)}
              >
                {manageMode ? '完成管理' : '管理'}
              </button>

              {manageMode && (
                <>
                  <input
                    type="checkbox"
                    checked={videos.length > 0 && selectedIds.size === videos.length}
                    onChange={toggleSelectAll}
                  />
                  <span style={{ fontSize: '14px' }}>
                    {selectedIds.size === videos.length && videos.length > 0 ? '取消全选' : '全选'}
                  </span>
                  {selectedIds.size > 0 && (
                    <button className="danger" onClick={handleBatchDelete}>
                      删除选中 ({selectedIds.size})
                    </button>
                  )}
                  {selectedIds.size > 0 && (
                    <button className="primary" onClick={() => setSelectedIds(new Set())}>
                      取消选择
                    </button>
                  )}
                </>
              )}

              <span style={{ marginLeft: 'auto', fontSize: '14px', color: 'var(--text-muted)' }}>
                共 {videos.length} 个视频
              </span>
            </div>

            {loading ? (
              <div className="loading">加载中...</div>
            ) : videos.length === 0 ? (
              <div className="empty-state">该作者暂无视频</div>
            ) : (
              <div className="video-list">
                {videos.map(video => (
                  <VideoRow
                    key={video.id}
                    video={video}
                    category="following"
                    selected={selectedIds.has(video.id)}
                    onToggleSelect={() => toggleSelect(video.id)}
                    onDelete={() => onDelete(video.id)}
                    onPlay={handlePlay}
                    manageMode={manageMode}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">请从左侧选择一位作者</div>
        )}
      </div>

      {playingVideo && (
        <VideoPlayer
          video={playingVideo}
          videos={videos}
          currentIndex={currentIndex}
          onClose={handleClosePlayer}
          onPrev={handlePrev}
          onNext={handleNext}
          category="following"
          authorId={selectedAuthorId}
        />
      )}
    </div>
  );
}

export default FollowingView;