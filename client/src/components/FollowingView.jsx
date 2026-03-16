import React, { useState, useEffect } from 'react';
import VideoRow from './VideoRow';

function FollowingView({ onDelete, onBatchDelete }) {
  const [authors, setAuthors] = useState([]);
  const [selectedAuthorId, setSelectedAuthorId] = useState(null);
  const [videos, setVideos] = useState([]);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAuthors();
  }, []);

  useEffect(() => {
    if (selectedAuthorId) {
      fetchAuthorVideos(selectedAuthorId);
    }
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

  return (
    <div className="following-view">
      <div className="author-list">
        <div className="author-list-header">关注列表 ({authors.length})</div>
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
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">请从左侧选择一位作者</div>
        )}
      </div>
    </div>
  );
}

export default FollowingView;