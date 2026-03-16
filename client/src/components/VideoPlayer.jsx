import React, { useEffect, useRef, useCallback } from 'react';

function VideoPlayer({ 
  video, 
  videos, 
  currentIndex, 
  onClose, 
  onPrev, 
  onNext,
  category,
  authorId 
}) {
  const videoRef = useRef(null);

  const getVideoPath = useCallback(() => {
    if (!video) return '';
    if (category === 'following') {
      return `/data/关注/${authorId}/视频/${video.id}.mp4`;
    } else if (category === 'bookmarked') {
      return `/data/收藏/视频/${video.id}.mp4`;
    } else {
      return `/data/点赞/视频/${video.id}.mp4`;
    }
  }, [video, category, authorId]);

  const getNextVideoPath = useCallback(() => {
    if (!videos || currentIndex >= videos.length - 1) return '';
    const nextVideo = videos[currentIndex + 1];
    if (category === 'following') {
      return `/data/关注/${authorId}/视频/${nextVideo.id}.mp4`;
    } else if (category === 'bookmarked') {
      return `/data/收藏/视频/${nextVideo.id}.mp4`;
    } else {
      return `/data/点赞/视频/${nextVideo.id}.mp4`;
    }
  }, [videos, currentIndex, category, authorId]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.isComposing) return;
      
      switch (e.code) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowUp':
          e.preventDefault();
          onPrev();
          break;
        case 'ArrowDown':
          e.preventDefault();
          onNext();
          break;
        default:
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onPrev, onNext]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  }, [video]);

  useEffect(() => {
    const preloadVideo = document.createElement('video');
    const nextPath = getNextVideoPath();
    if (nextPath) {
      preloadVideo.src = nextPath;
      preloadVideo.load();
    }
    return () => {
      preloadVideo.src = '';
    };
  }, [getNextVideoPath]);

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '-';
    return new Date(timestamp * 1000).toLocaleDateString('zh-CN');
  };

  const formatCount = (count) => {
    if (!count) return '0';
    if (count >= 10000) {
      return (count / 10000).toFixed(1) + 'w';
    }
    return count.toString();
  };

  const isFirst = currentIndex === 0;
  const isLast = !videos || currentIndex === videos.length - 1;

  if (!video) return null;

  return (
    <div className="player-overlay" onClick={handleBackdropClick}>
      <div className="player-left">
        <button 
          className={`nav-btn prev ${isFirst ? 'disabled' : ''}`}
          onClick={(e) => { e.stopPropagation(); onPrev(); }}
          disabled={isFirst}
        >
          <svg viewBox="0 0 10.65 19.2">
            <path d="M2.53,9.6l8,7.94a.53.53,0,0,1,0,.75l-.75.76a.56.56,0,0,1-.76,0L.34,10.43a1.18,1.18,0,0,1,0-1.66L9,.16a.54.54,0,0,1,.76,0l.75.75a.54.54,0,0,1,0,.76Z"/>
          </svg>
        </button>
        <button 
          className={`nav-btn next ${isLast ? 'disabled' : ''}`}
          onClick={(e) => { e.stopPropagation(); onNext(); }}
          disabled={isLast}
        >
          <svg viewBox="0 0 10.65 19.2">
            <path d="M2.53,9.6l8,7.94a.53.53,0,0,1,0,.75l-.75.76a.56.56,0,0,1-.76,0L.34,10.43a1.18,1.18,0,0,1,0-1.66L9,.16a.54.54,0,0,1,.76,0l.75.75a.54.54,0,0,1,0,.76Z"/>
          </svg>
        </button>
      </div>

      <video
        ref={videoRef}
        className="player-video"
        controls
        autoPlay
        loop
        src={getVideoPath()}
        onClick={(e) => e.stopPropagation()}
      />

      <div className="player-right" onClick={handleBackdropClick}>
        <div className="player-info">
          <div className="info-item">
            <span className="info-label">文件大小:</span>
            <span className="info-value">{video.size || '稍后结算'}</span>
          </div>
          <div className="info-item">
            <span className="info-label">点赞数:</span>
            <span className="info-value">❤️ {formatCount(video.diggCount)}</span>
          </div>
          <div className="info-item">
            <span className="info-label">文案:</span>
            <span className="info-value desc">{video.desc || '无描述'}</span>
          </div>
          <div className="info-item">
            <span className="info-label">发表日期:</span>
            <span className="info-value">{formatDate(video.createTime)}</span>
          </div>
          <div className="info-item">
            <span className="info-label">作者:</span>
            <span className="info-value">{video.authorName}</span>
          </div>
          <div className="info-item">
            <span className="info-label">链接:</span>
            <a 
              href={`https://www.douyin.com/video/${video.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="info-link"
              onClick={(e) => e.stopPropagation()}
            >
              打开抖音
            </a>
          </div>
        </div>
      </div>

      <button className="player-close" onClick={onClose}>×</button>
    </div>
  );
}

export default VideoPlayer;