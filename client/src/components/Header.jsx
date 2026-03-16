import React from 'react';

function Header({ tabs, activeTab, onTabChange, storageStats }) {
  return (
    <header>
      <nav>
        {tabs.map(tab => (
          <button
            key={tab.key}
            className={activeTab === tab.key ? 'active' : ''}
            onClick={() => onTabChange(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
      <div className="storage-info">
        {storageStats ? `存储: ${storageStats.total.formatted}` : '计算中...'}
      </div>
    </header>
  );
}

export default Header;