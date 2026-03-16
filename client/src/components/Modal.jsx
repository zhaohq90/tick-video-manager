import React from 'react';
import styled from 'styled-components';
import theme from '../styles/theme';

const Overlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const Content = styled.div`
  background: ${theme.colors.cardBg};
  border-radius: 8px;
  padding: 24px 30px;
  min-width: 350px;
  max-width: 500px;
  color: ${theme.colors.text};
`;

const Title = styled.h3`
  margin: 0 0 16px 0;
  font-size: 18px;
  font-weight: 500;
`;

const Message = styled.p`
  margin: 0 0 8px 0;
  font-size: 15px;
  line-height: 1.6;
`;

const Warning = styled.p`
  margin: 16px 0;
  padding: 12px;
  background: rgba(255, 152, 0, 0.1);
  border-radius: 4px;
  font-size: 14px;
  color: ${theme.colors.warning};
`;

const Highlight = styled.span`
  color: ${theme.colors.textLight};
  font-weight: 500;
`;

const Buttons = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
`;

const Button = styled.button`
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: opacity 0.2s;

  &:hover {
    opacity: 0.9;
  }
`;

const CancelBtn = styled(Button)`
  background: transparent;
  color: ${theme.colors.text};
  border: 1px solid ${theme.colors.border};
`;

const ConfirmBtn = styled(Button)`
  background: ${props => props.$danger ? theme.colors.danger : theme.colors.textLight};
  color: ${props => props.$danger ? '#fff' : theme.colors.background};
`;

function Modal({ type, data, onConfirm, onCancel }) {
  const renderContent = () => {
    if (type === 'delete') {
      return (
        <>
          <Title>确定要删除{data.count > 1 ? '选中的视频' : '这个视频'}吗？</Title>
          {data.count === 1 && data.title && (
            <Message>《{data.title.slice(0, 30)}{data.title.length > 30 ? '...' : ''}》</Message>
          )}
          {data.count > 1 && (
            <Message>本次将删除 <Highlight>{data.count}</Highlight> 个视频</Message>
          )}
          <Message style={{ color: theme.colors.textMuted, fontSize: '13px' }}>
            视频将移入回收站，可随时恢复
          </Message>
        </>
      );
    }

    if (type === 'emptyTrash') {
      return (
        <>
          <Title>确定要清理回收站吗？</Title>
          <Message>将移动 <Highlight>{data.count}</Highlight> 个视频到回收站目录</Message>
          <Message style={{ color: theme.colors.textMuted, fontSize: '13px' }}>
            文件将从原位置移动，但仍可从回收站恢复
          </Message>
        </>
      );
    }

    if (type === 'permanentDelete') {
      return (
        <>
          <Title>⚠️ 警告：此操作不可恢复！</Title>
          <Message>确定要彻底删除{data.count > 1 ? ` ${data.count} 个` : '这个'}视频吗？</Message>
          <Warning>文件将被永久删除，无法恢复！</Warning>
        </>
      );
    }

    return null;
  };

  const isDanger = type === 'permanentDelete';
  const confirmText = type === 'emptyTrash' ? '确定清理' : '确定删除';

  return (
    <Overlay onClick={onCancel}>
      <Content onClick={e => e.stopPropagation()}>
        {renderContent()}
        <Buttons>
          <CancelBtn onClick={onCancel}>取消</CancelBtn>
          <ConfirmBtn $danger={isDanger} onClick={onConfirm}>
            {confirmText}
          </ConfirmBtn>
        </Buttons>
      </Content>
    </Overlay>
  );
}

export default Modal;