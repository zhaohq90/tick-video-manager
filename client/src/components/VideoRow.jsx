import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import theme from '../styles/theme';

const Row = styled.div`
  display: flex;
  align-items: center;
  height: ${theme.sizes.thumbnailHeight};
  padding-left: ${theme.sizes.leftPadding};
  border-top: 1px solid ${theme.colors.border};
  cursor: pointer;
  transition: background 0.15s;

  &:hover {
    background: ${theme.colors.hover};
  }
`;

const Checkbox = styled.input`
  width: 18px;
  height: 18px;
  margin-right: 15px;
  cursor: pointer;
  flex-shrink: 0;
`;

const CoverContainer = styled.div`
  width: ${theme.sizes.thumbnailHeight};
  height: ${theme.sizes.thumbnailHeight};
  position: relative;
  flex-shrink: 0;
`;

const Cover = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
  background: ${theme.colors.cardBg};
`;

const Placeholder = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${theme.colors.cardBg};
  border-radius: 4px;
  color: ${theme.colors.textMuted};
  font-size: 12px;
`;

const Description = styled.div`
  flex: 1;
  padding: 0 20px;
  color: ${theme.colors.text};
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  font-size: 14px;
`;

const Meta = styled.div`
  display: flex;
  align-items: center;
  gap: 30px;
  flex-shrink: 0;
  padding-right: 20px;
  font-size: 14px;
  color: ${theme.colors.textMuted};
`;

const Author = styled.span`
  min-width: 100px;
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: ${theme.colors.text};
`;

const HeartCount = styled.span`
  min-width: 70px;
  text-align: right;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 5px;

  &::before {
    content: '❤️';
    font-size: 12px;
  }
`;

const Date = styled.span`
  min-width: 90px;
`;

const DeleteBtn = styled.button`
  padding: 6px 12px;
  background: transparent;
  color: ${theme.colors.danger};
  border: 1px solid ${theme.colors.danger};
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
  flex-shrink: 0;
  margin-right: 10px;

  &:hover {
    background: ${theme.colors.danger};
    color: #fff;
  }
`;

function VideoRow({ video, category, selected, onToggleSelect, onDelete }) {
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
      return `data/关注/${video.authorId}/封面/${video.id}.jpg`;
    } else if (category === 'bookmarked') {
      return `data/收藏/封面/${video.id}.jpg`;
    } else {
      return `data/点赞/封面/${video.id}.jpg`;
    }
  };

  return (
    <Row onClick={(e) => {
      if (e.target.type !== 'checkbox' && e.target.tagName !== 'BUTTON') {
        onToggleSelect();
      }
    }}>
      <Checkbox
        type="checkbox"
        checked={selected}
        onChange={(e) => {
          e.stopPropagation();
          onToggleSelect();
        }}
        onClick={(e) => e.stopPropagation()}
      />

      <CoverContainer>
        {coverError ? (
          <Placeholder>无封面</Placeholder>
        ) : (
          <Cover
            src={getCoverPath()}
            alt=""
            onError={() => setCoverError(true)}
          />
        )}
      </CoverContainer>

      <Description title={video.desc}>
        {video.desc || '无描述'}
      </Description>

      <Meta>
        <Author title={video.authorName}>{video.authorName}</Author>
        <HeartCount>{formatCount(video.diggCount)}</HeartCount>
        <Date>{formatDate(video.createTime)}</Date>
      </Meta>

      <DeleteBtn onClick={(e) => {
        e.stopPropagation();
        onDelete();
      }}>
        删除
      </DeleteBtn>
    </Row>
  );
}

export default VideoRow;