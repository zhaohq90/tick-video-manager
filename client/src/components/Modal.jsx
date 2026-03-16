import React from 'react';

function Modal({ type, data, onConfirm, onCancel }) {
  const renderContent = () => {
    if (type === 'delete') {
      return (
        <>
          <h3 className="modal-title">确定要删除{data.count > 1 ? '选中的视频' : '这个视频'}吗？</h3>
          {data.count === 1 && data.title && (
            <p className="modal-message">《{data.title.slice(0, 30)}{data.title.length > 30 ? '...' : ''}》</p>
          )}
          {data.count > 1 && (
            <p className="modal-message">本次将删除 <span className="modal-highlight">{data.count}</span> 个视频</p>
          )}
          <p className="modal-message" style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
            视频将移入回收站，可随时恢复
          </p>
        </>
      );
    }

    if (type === 'emptyTrash') {
      return (
        <>
          <h3 className="modal-title">确定要清理回收站吗？</h3>
          <p className="modal-message">将移动 <span className="modal-highlight">{data.count}</span> 个视频到回收站目录</p>
          <p className="modal-message" style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
            文件将从原位置移动，但仍可从回收站恢复
          </p>
        </>
      );
    }

    if (type === 'permanentDelete') {
      return (
        <>
          <h3 className="modal-title">⚠️ 警告：此操作不可恢复！</h3>
          <p className="modal-message">确定要彻底删除{data.count > 1 ? ` ${data.count} 个` : '这个'}视频吗？</p>
          <p className="modal-warning">文件将被永久删除，无法恢复！</p>
        </>
      );
    }

    if (type === 'refresh') {
      return (
        <>
          <h3 className="modal-title">刷新数据</h3>
          <p className="modal-message">将从源数据重新读取并构建服务数据。</p>
          <p className="modal-message" style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
            已删除的视频将被跳过，不会重新出现。
          </p>
          <p className="modal-warning">确定要执行刷新吗？</p>
        </>
      );
    }

    if (type === 'refreshSuccess') {
      return (
        <>
          <h3 className="modal-title">✅ 刷新完成</h3>
          <p className="modal-message">
            写入: <span className="modal-highlight">{data.stats.totalWritten}</span> 条
          </p>
          <p className="modal-message">
            跳过(已删除): <span className="modal-highlight">{data.stats.totalSkipped}</span> 条
          </p>
          <p className="modal-message" style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '10px' }}>
            日志文件: {data.logFile}
          </p>
        </>
      );
    }

    return null;
  };

  const getConfirmText = () => {
    switch (type) {
      case 'emptyTrash': return '确定清理';
      case 'refresh': return '确定刷新';
      case 'refreshSuccess': return '确定';
      default: return '确定删除';
    }
  };

  const isDanger = type === 'permanentDelete';

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        {renderContent()}
        <div className="modal-buttons">
          {type !== 'refreshSuccess' && (
            <button className="cancel-btn" onClick={onCancel}>取消</button>
          )}
          <button className={`confirm-btn ${isDanger ? 'danger' : ''}`} onClick={onConfirm}>
            {getConfirmText()}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Modal;