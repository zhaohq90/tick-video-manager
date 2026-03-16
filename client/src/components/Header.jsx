import React, { useState } from 'react';

function Header({ tabs, activeTab, onTabChange, storageStats, onRefresh, refreshing }) {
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
      <div className="header-right">
        <div className="storage-info">
          {storageStats ? `存储: ${storageStats.total.formatted}` : '计算中...'}
        </div>
        <button 
          className={`refresh-btn ${refreshing ? 'loading' : ''}`}
          onClick={onRefresh}
          disabled={refreshing}
          title="从源数据刷新"
        >
          {refreshing ? (
            <span className="spinner"></span>
          ) : (
            <svg viewBox="0 0 24 24" width="18" height="18">
              <path fill="currentColor" d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
            </svg>
          )}
        </button>
      </div>
    </header>
  );
}

export default Header;