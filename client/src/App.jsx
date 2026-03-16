import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import VideoList from './components/VideoList';
import FollowingView from './components/FollowingView';
import TrashView from './components/TrashView';
import Modal from './components/Modal';
import './styles.css';

function App() {
  const [activeTab, setActiveTab] = useState('bookmarked');
  const [videos, setVideos] = useState([]);
  const [trashVideos, setTrashVideos] = useState([]);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [storageStats, setStorageStats] = useState(null);
  const [deletedCount, setDeletedCount] = useState(0);
  const [modal, setModal] = useState({ show: false, type: '', data: null });

  const tabs = [
    { key: 'following', label: '关注' },
    { key: 'bookmarked', label: '收藏' },
    { key: 'likes', label: '点赞' },
    { key: 'trash', label: `回收站 (${deletedCount})` }
  ];

  const fetchVideos = async (category) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/videos?category=${category}&search=${searchTerm}`);
      const data = await res.json();
      setVideos(data.videos || []);
    } catch (e) {
      console.error('获取视频列表失败:', e);
    }
    setLoading(false);
  };

  const fetchTrashVideos = async () => {
    try {
      const res = await fetch('/api/trash');
      const data = await res.json();
      setTrashVideos(data.videos || []);
      setDeletedCount(data.total || 0);
    } catch (e) {
      console.error('获取回收站列表失败:', e);
    }
  };

  const fetchStorageStats = async () => {
    try {
      const res = await fetch('/api/sync/storage');
      const data = await res.json();
      setStorageStats(data);
    } catch (e) {
      console.error('获取存储统计失败:', e);
    }
  };

  useEffect(() => {
    fetchTrashVideos();
    fetchStorageStats();
  }, []);

  useEffect(() => {
    if (activeTab !== 'trash' && activeTab !== 'following') {
      setSelectedIds(new Set());
      fetchVideos(activeTab);
    }
  }, [activeTab, searchTerm]);

  const handleDelete = (videoId) => {
    const video = videos.find(v => v.id === videoId);
    setModal({
      show: true,
      type: 'delete',
      data: { videoIds: [videoId], count: 1, title: video?.desc?.slice(0, 50) || '这个视频' }
    });
  };

  const handleBatchDelete = () => {
    if (selectedIds.size === 0) return;
    setModal({ show: true, type: 'delete', data: { videoIds: [...selectedIds], count: selectedIds.size } });
  };

  const confirmDelete = async (videoIds) => {
    try {
      if (videoIds.length === 1) {
        await fetch(`/api/videos/${videoIds[0]}`, { method: 'DELETE' });
      } else {
        await fetch('/api/videos/batch-delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ videoIds })
        });
      }
      setSelectedIds(new Set());
      if (activeTab !== 'following') {
        fetchVideos(activeTab);
      }
      fetchTrashVideos();
      setModal({ show: false, type: '', data: null });
    } catch (e) {
      console.error('删除失败:', e);
    }
  };

  const handleRestore = async (videoId) => {
    try {
      await fetch(`/api/trash/${videoId}/restore`, { method: 'POST' });
      fetchTrashVideos();
      fetchStorageStats();
    } catch (e) {
      console.error('恢复失败:', e);
    }
  };

  const handlePermanentDelete = (videoId) => {
    setModal({ show: true, type: 'permanentDelete', data: { videoIds: [videoId], count: 1 } });
  };

  const handleEmptyTrash = () => {
    const toMove = trashVideos.filter(v => v.status === 'deleted');
    if (toMove.length === 0) return;
    setModal({ show: true, type: 'emptyTrash', data: { count: toMove.length } });
  };

  const confirmEmptyTrash = async () => {
    try {
      await fetch('/api/trash/empty', { method: 'POST' });
      fetchTrashVideos();
      fetchStorageStats();
      setModal({ show: false, type: '', data: null });
    } catch (e) {
      console.error('清理回收站失败:', e);
    }
  };

  const confirmPermanentDelete = async (videoIds) => {
    try {
      if (videoIds.length === 1) {
        await fetch(`/api/trash/${videoIds[0]}`, { method: 'DELETE' });
      } else {
        await fetch('/api/trash/batch-delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ videoIds })
        });
      }
      fetchTrashVideos();
      setModal({ show: false, type: '', data: null });
    } catch (e) {
      console.error('彻底删除失败:', e);
    }
  };

  const toggleSelect = (videoId) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(videoId)) {
      newSelected.delete(videoId);
    } else {
      newSelected.add(videoId);
    }
    setSelectedIds(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === videos.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(videos.map(v => v.id)));
    }
  };

  return (
    <>
      <Header tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} storageStats={storageStats} />
      <main>
        {activeTab === 'trash' ? (
          <TrashView
            videos={trashVideos}
            onRestore={handleRestore}
            onPermanentDelete={handlePermanentDelete}
            onEmptyTrash={handleEmptyTrash}
            loading={loading}
          />
        ) : activeTab === 'following' ? (
          <FollowingView
            onDelete={(videoId) => setModal({ show: true, type: 'delete', data: { videoIds: [videoId], count: 1 } })}
            onBatchDelete={(videoIds) => setModal({ show: true, type: 'delete', data: { videoIds, count: videoIds.length } })}
          />
        ) : (
          <VideoList
            videos={videos}
            category={activeTab}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelect}
            onToggleSelectAll={toggleSelectAll}
            onDelete={handleDelete}
            onBatchDelete={handleBatchDelete}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            loading={loading}
          />
        )}
      </main>
      {modal.show && (
        <Modal
          type={modal.type}
          data={modal.data}
          onConfirm={() => {
            if (modal.type === 'delete') confirmDelete(modal.data.videoIds);
            else if (modal.type === 'permanentDelete') confirmPermanentDelete(modal.data.videoIds);
            else if (modal.type === 'emptyTrash') confirmEmptyTrash();
          }}
          onCancel={() => setModal({ show: false, type: '', data: null })}
        />
      )}
    </>
  );
}

export default App;