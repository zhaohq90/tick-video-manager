import React from 'react';
import VideoRow from './VideoRow';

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
  loading
}) {
  if (loading) {
    return <div className="loading">加载中...</div>;
  }

  const allSelected = videos.length > 0 && selectedIds.size === videos.length;

  return (
    <>
      <div className="toolbar">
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

        <input
          type="text"
          placeholder="搜索视频或作者..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
        />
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
            />
          ))}
        </div>
      )}
    </>
  );
}

export default VideoList;