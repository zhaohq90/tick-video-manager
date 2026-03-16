import React, { useState, useEffect } from 'react';
import VideoRow from './VideoRow';
import VideoPlayer from './VideoPlayer';

function VideoList({
  videos,
  category,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onDelete,
  onBatchDelete,
  searchTerm,
  onSearchChange,
  loading,
  authorId
}) {
  const [manageMode, setManageMode] = useState(false);
  const [playingVideo, setPlayingVideo] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(-1);

  useEffect(() => {
    setManageMode(false);
    setPlayingVideo(null);
  }, [category]);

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

  if (loading) {
    return <div className="loading">加载中...</div>;
  }

  const allSelected = videos.length > 0 && selectedIds.size === videos.length;

  return (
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
              checked={allSelected}
              onChange={onToggleSelectAll}
            />
            <span style={{ fontSize: '14px' }}>{allSelected ? '取消全选' : '全选'}</span>

            {selectedIds.size > 0 && (
              <button className="danger" onClick={onBatchDelete}>
                删除选中 ({selectedIds.size})
              </button>
            )}

            {selectedIds.size > 0 && (
              <button className="primary" onClick={() => onToggleSelectAll()}>
                取消选择
              </button>
            )}
          </>
        )}

        <input
          type="text"
          placeholder="搜索视频或作者..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          style={{ marginLeft: manageMode ? 'auto' : '0' }}
        />

        <span style={{ marginLeft: 'auto', fontSize: '14px', color: 'var(--text-muted)' }}>
          共 {videos.length} 个视频
        </span>
      </div>

      {videos.length === 0 ? (
        <div className="empty-state">
          {searchTerm ? `没有找到匹配"${searchTerm}"的视频` : '暂无视频'}
        </div>
      ) : (
        <div className="video-list">
          {videos.map(video => (
            <VideoRow
              key={video.id}
              video={video}
              category={category}
              selected={selectedIds.has(video.id)}
              onToggleSelect={() => onToggleSelect(video.id)}
              onDelete={() => onDelete(video.id)}
              onPlay={handlePlay}
              manageMode={manageMode}
            />
          ))}
        </div>
      )}

      {playingVideo && (
        <VideoPlayer
          video={playingVideo}
          videos={videos}
          currentIndex={currentIndex}
          onClose={handleClosePlayer}
          onPrev={handlePrev}
          onNext={handleNext}
          category={category}
          authorId={authorId}
        />
      )}
    </>
  );
}

export default VideoList;