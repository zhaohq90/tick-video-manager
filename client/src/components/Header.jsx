import React from 'react';
import styled from 'styled-components';
import theme from '../styles/theme';

const HeaderContainer = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  height: ${theme.sizes.headerHeight};
  background: ${theme.colors.cardBg};
  border-bottom: 1px solid ${theme.colors.border};
`;

const Tabs = styled.nav`
  display: flex;
  gap: 5px;
`;

const Tab = styled.button`
  padding: 10px 20px;
  background: ${props => props.$active ? theme.colors.textLight : 'transparent'};
  color: ${props => props.$active ? theme.colors.background : theme.colors.text};
  border: none;
  border-radius: 4px;
  font-size: 15px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: ${props => props.$active ? theme.colors.textLight : 'rgba(255,255,255,0.1)'};
  }
`;

const StorageInfo = styled.div`
  font-size: 14px;
  color: ${theme.colors.textMuted};
`;

function Header({ tabs, activeTab, onTabChange, storageStats }) {
  return (
    <HeaderContainer>
      <Tabs>
        {tabs.map(tab => (
          <Tab
            key={tab.key}
            $active={activeTab === tab.key}
            onClick={() => onTabChange(tab.key)}
          >
            {tab.label}
          </Tab>
        ))}
      </Tabs>

      <StorageInfo>
        {storageStats ? `存储: ${storageStats.total.formatted}` : '计算中...'}
      </StorageInfo>
    </HeaderContainer>
  );
}

export default Header;