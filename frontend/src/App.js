import React, { useState, useEffect, useCallback } from 'react';
import DishCard from './components/DishCard';
import { useSSE } from './hooks/useSSE';
import './App.css';

const API_BASE = 'http://localhost:3001';

export default function App() {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [filter, setFilter] = useState('all');
  const [sseConnected, setSseConnected] = useState(false);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchDishes = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/dishes`);
      const json = await res.json();
      if (json.success) setDishes(json.data);
      else throw new Error(json.error);
    } catch (err) {
      setError('Failed to load dishes. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDishes(); }, [fetchDishes]);

  // Real-time update handler
  const handleSSEUpdate = useCallback((updatedDish) => {
    setSseConnected(true);
    setDishes(prev =>
      prev.map(d => d.dishId === updatedDish.dishId ? updatedDish : d)
    );
    showToast(`"${updatedDish.dishName}" ${updatedDish.isPublished ? 'published' : 'unpublished'} via backend`, 'info');
  }, []);

  useSSE(handleSSEUpdate);

  useEffect(() => {
    // Mark SSE as connected once the hook mounts
    const t = setTimeout(() => setSseConnected(true), 1000);
    return () => clearTimeout(t);
  }, []);

  const toggleDish = async (dishId) => {
    try {
      const res = await fetch(`${API_BASE}/api/dishes/${dishId}/toggle`, { method: 'PATCH' });
      const json = await res.json();
      if (json.success) {
        setDishes(prev => prev.map(d => d.dishId === dishId ? json.data : d));
        showToast(`"${json.data.dishName}" ${json.data.isPublished ? 'published' : 'unpublished'}`);
      }
    } catch (err) {
      showToast('Toggle failed. Check backend connection.', 'error');
    }
  };

  const filtered = dishes.filter(d =>
    filter === 'all' ? true : filter === 'published' ? d.isPublished : !d.isPublished
  );

  const publishedCount = dishes.filter(d => d.isPublished).length;

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="header-left">
            <div className="logo">🍽</div>
            <div>
              <h1 className="site-title">Dish Dashboard</h1>
              <p className="site-subtitle">Manage your menu in real-time</p>
            </div>
          </div>
          <div className="header-right">
            <div className="stats">
              <div className="stat">
                <span className="stat-val">{dishes.length}</span>
                <span className="stat-label">Total</span>
              </div>
              <div className="stat">
                <span className="stat-val live">{publishedCount}</span>
                <span className="stat-label">Live</span>
              </div>
              <div className="stat">
                <span className="stat-val draft">{dishes.length - publishedCount}</span>
                <span className="stat-label">Draft</span>
              </div>
            </div>
            <div className={`sse-indicator ${sseConnected ? 'sse-on' : 'sse-off'}`}>
              <span className="sse-dot"></span>
              {sseConnected ? 'Real-time ON' : 'Connecting…'}
            </div>
          </div>
        </div>
      </header>

      <main className="main">
        <div className="controls">
          <div className="filter-group">
            {['all', 'published', 'draft'].map(f => (
              <button
                key={f}
                className={`filter-btn ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          <button className="refresh-btn" onClick={fetchDishes}>↺ Refresh</button>
        </div>

        {loading && (
          <div className="state-box">
            <div className="spinner"></div>
            <p>Loading dishes…</p>
          </div>
        )}

        {error && (
          <div className="state-box error-box">
            <p>⚠️ {error}</p>
            <button onClick={fetchDishes} className="retry-btn">Retry</button>
          </div>
        )}

        {!loading && !error && (
          <>
            <p className="results-count">{filtered.length} dish{filtered.length !== 1 ? 'es' : ''} shown</p>
            <div className="grid">
              {filtered.map(dish => (
                <DishCard key={dish.dishId} dish={dish} onToggle={toggleDish} />
              ))}
            </div>
          </>
        )}
      </main>

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}
