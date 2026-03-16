import React from 'react';
import styled from 'styled-components';
import theme from '../styles/theme';

const Container = styled.div``;

const Toolbar = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px 0;
  border-bottom: 1px solid ${theme.colors.border};
  margin-bottom: 10px;
`;

const Button = styled.button`
  padding: 8px 16px;
  background: ${props => props.$danger ? theme.colors.danger : props.$primary ? theme.colors.textLight : theme.colors.cardBg};
  color: ${props => props.$danger || props.$primary ? '#fff' : theme.colors.text};
  border: 1px solid ${props => props.$danger ? theme.colors.danger : props.$primary ? theme.colors.textLight : theme.colors.border};
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    opacity: 0.9;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const List = styled.div`
  display: flex;
  flex-direction: column;
`;

const TrashRow = styled.div`
  display: flex;
  align-items: center;
  height: 90px;
  padding: 0 ${theme.sizes.leftPadding};
  border-top: 1px solid ${theme.colors.border};
  gap: 20px;
`;

const Cover = styled.img`
  width: 70px;
  height: 70px;
  object-fit: cover;
  border-radius: 4px;
  background: ${theme.colors.cardBg};
`;

const Info = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 5px;
`;

const Desc = styled.div`
  color: ${theme.colors.text};
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Meta = styled.div`
  display: flex;
  gap: 20px;
  font-size: 13px;
  color: ${theme.colors.textMuted};
`;

const Status = styled.span`
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  background: ${props => props.$trashed ? theme.colors.warning : theme.colors.danger}22;
  color: ${props => props.$trashed ? theme.colors.warning : theme.colors.danger};
`;

const Actions = styled.div`
  display: flex;
  gap: 10px;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: ${theme.colors.textMuted};
  font-size: 16px;
`;

function TrashView({ videos, onRestore, onPermanentDelete, onEmptyTrash, loading }) {
  const toMove = videos.filter(v => v.status === 'deleted');

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '40px' }}>加载中...</div>;
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleString('zh-CN');
  };

  return (
    <>
      <Toolbar>
        <Button
          $primary
          onClick={onEmptyTrash}
          disabled={toMove.length === 0}
        >
          清理回收站 ({toMove.length})
        </Button>
        <span style={{ fontSize: '14px', color: theme.colors.textMuted }}>
          清理后文件将被移动到回收站目录
        </span>
      </Toolbar>

      {videos.length === 0 ? (
        <EmptyState>回收站为空</EmptyState>
      ) : (
        <List>
          {videos.map(video => (
            <TrashRow key={video.id}>
              <Cover
                src={`data/收藏/封面/${video.id}.jpg`}
                alt=""
                onError={(e) => { e.target.style.display = 'none'; }}
              />

              <Info>
                <Desc>{video.desc || '无描述'}</Desc>
                <Meta>
                  <span>作者: {video.authorName}</span>
                  <span>删除时间: {formatDate(video.deletedAt)}</span>
                  <Status $trashed={video.status === 'trashed'}>
                    {video.status === 'trashed' ? '已清理' : '待清理'}
                  </Status>
                </Meta>
              </Info>

              <Actions>
                <Button $primary onClick={() => onRestore(video.id)}>
                  恢复
                </Button>
                <Button $danger onClick={() => onPermanentDelete(video.id)}>
                  彻底删除
                </Button>
              </Actions>
            </TrashRow>
          ))}
        </List>
      )}
    </>
  );
}

export default TrashView;