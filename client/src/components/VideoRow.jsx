import React, { useState } from 'react';

function VideoRow({ 
  video, 
  category, 
  selected, 
  onToggleSelect, 
  onDelete, 
  onPlay,
  manageMode 
}) {
  const [coverError, setCoverError] = useState(false);

  const formatDate = (timestamp) => {
    if (!timestamp) return '-';
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('zh-CN');
  };

  const formatCount = (count) => {
    if (!count) return '0';
    if (count >= 10000) {
      return (count / 10000).toFixed(1) + 'w';
    }
    return count.toString();
  };

  const getCoverPath = () => {
    if (category === 'following') {
      return `/data/关注/${video.authorId}/封面/${video.id}.jpg`;
    } else if (category === 'bookmarked') {
      return `/data/收藏/封面/${video.id}.jpg`;
    } else {
      return `/data/点赞/封面/${video.id}.jpg`;
    }
  };

  const handleRowClick = () => {
    onPlay(video);
  };

  return (
    <div className="video-row" onClick={handleRowClick}>
      <div className="cover-container">
        {coverError ? (
          <div className="placeholder">无封面</div>
        ) : (
          <img
            className="cover"
            src={getCoverPath()}
            alt=""
            onError={() => setCoverError(true)}
          />
        )}
        <div className="play-overlay">
          <svg viewBox="0 0 24 24">
            <path d="M8,5.14V19.14L19,12.14L8,5.14Z" />
          </svg>
        </div>
      </div>

      <div className="description" title={video.desc}>
        {video.desc || '无描述'}
      </div>

      <div className="meta">
        <span className="author" title={video.authorName}>{video.authorName}</span>
        <span className="heart-count">❤️{formatCount(video.diggCount)}</span>
        <span className="date">{formatDate(video.createTime)}</span>
      </div>

      {manageMode && (
        <div className="manage-controls" onClick={(e) => e.stopPropagation()}>
          <input
            type="checkbox"
            checked={selected}
            onChange={(e) => {
              e.stopPropagation();
              onToggleSelect();
            }}
            onClick={(e) => e.stopPropagation()}
          />
          <button className="delete-btn" onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}>
            删除
          </button>
        </div>
      )}
    </div>
  );
}

export default VideoRow;