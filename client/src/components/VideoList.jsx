import React from 'react';
import styled from 'styled-components';
import theme from '../styles/theme';
import VideoRow from './VideoRow';

const Toolbar = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px 0;
  border-bottom: 1px solid ${theme.colors.border};
  margin-bottom: 10px;
`;

const Checkbox = styled.input`
  width: 18px;
  height: 18px;
  cursor: pointer;
`;

const Button = styled.button`
  padding: 8px 16px;
  background: ${props => props.$danger ? theme.colors.danger : theme.colors.textLight};
  color: ${props => props.$danger ? '#fff' : theme.colors.background};
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  opacity: ${props => props.disabled ? 0.5 : 1};
  transition: opacity 0.2s;

  &:hover:not(:disabled) {
    opacity: 0.9;
  }

  &:disabled {
    cursor: not-allowed;
  }
`;

const SearchInput = styled.input`
  padding: 8px 12px;
  background: ${theme.colors.cardBg};
  border: 1px solid ${theme.colors.border};
  border-radius: 4px;
  color: ${theme.colors.text};
  font-size: 14px;
  width: 250px;
  margin-left: auto;

  &::placeholder {
    color: ${theme.colors.textMuted};
  }

  &:focus {
    outline: none;
    border-color: ${theme.colors.textLight};
  }
`;

const List = styled.div`
  display: flex;
  flex-direction: column;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: ${theme.colors.textMuted};
  font-size: 16px;
`;

const Loading = styled.div`
  text-align: center;
  padding: 40px;
  color: ${theme.colors.textMuted};
`;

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
    return <Loading>加载中...</Loading>;
  }

  const allSelected = videos.length > 0 && selectedIds.size === videos.length;

  return (
    <>
      <Toolbar>
        <Checkbox
          type="checkbox"
          checked={allSelected}
          onChange={onToggleSelectAll}
        />
        <span style={{ fontSize: '14px' }}>{allSelected ? '取消全选' : '全选'}</span>

        {selectedIds.size > 0 && (
          <Button $danger onClick={onBatchDelete}>
            删除选中 ({selectedIds.size})
          </Button>
        )}

        {selectedIds.size > 0 && (
          <Button onClick={() => onToggleSelectAll()}>
            取消选择
          </Button>
        )}

        <SearchInput
          type="text"
          placeholder="搜索视频或作者..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </Toolbar>

      {videos.length === 0 ? (
        <EmptyState>
          {searchTerm ? `没有找到匹配"${searchTerm}"的视频` : '暂无视频'}
        </EmptyState>
      ) : (
        <List>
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
        </List>
      )}
    </>
  );
}

export default VideoList;