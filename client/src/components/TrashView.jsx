import React from 'react';

function formatDate(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleString('zh-CN');
}

function getCoverPath(video) {
  if (video.category === 'following') {
    return `/data/关注/${video.authorId}/封面/${video.id}.jpg`;
  } else if (video.category === 'bookmarked') {
    return `/data/收藏/封面/${video.id}.jpg`;
  } else {
    return `/data/点赞/封面/${video.id}.jpg`;
  }
}

function TrashView({ videos, onRestore, onPermanentDelete, onEmptyTrash, loading }) {
  const toMove = videos.filter(v => v.status === 'deleted');

  if (loading) {
    return <div className="loading">加载中...</div>;
  }

  return (
    <>
      <div className="toolbar">
        <button className="primary" onClick={onEmptyTrash} disabled={toMove.length === 0}>
          清理回收站 ({toMove.length})
        </button>
        <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
          清理后文件将被移动到回收站目录
        </span>
      </div>

      {videos.length === 0 ? (
        <div className="empty-state">回收站为空</div>
      ) : (
        <div className="video-list">
          {videos.map(video => (
            <div key={video.id} className="trash-row">
              <img
                className="cover"
                src={getCoverPath(video)}
                alt=""
                onError={(e) => { e.target.style.display = 'none'; }}
              />
              <div className="info">
                <div className="desc">{video.desc || '无描述'}</div>
                <div className="meta">
                  <span>作者: {video.authorName}</span>
                  <span>删除时间: {formatDate(video.deletedAt)}</span>
                  <span className={`status ${video.status === 'trashed' ? 'trashed' : 'deleted'}`}>
                    {video.status === 'trashed' ? '已清理' : '待清理'}
                  </span>
                </div>
              </div>
              <div className="actions">
                <button className="primary" onClick={() => onRestore(video.id)}>恢复</button>
                <button className="danger" onClick={() => onPermanentDelete(video.id)}>彻底删除</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export default TrashView;