import React, { useState } from 'react';

export default function DishCard({ dish, onToggle }) {
  const [loading, setLoading] = useState(false);

  const handleToggle = async () => {
    setLoading(true);
    await onToggle(dish.dishId);
    setLoading(false);
  };

  return (
    <div className={`dish-card ${dish.isPublished ? 'published' : 'unpublished'}`}>
      <div className="dish-image-wrap">
        <img src={dish.imageUrl} alt={dish.dishName} className="dish-image" />
        <span className={`status-badge ${dish.isPublished ? 'badge-live' : 'badge-draft'}`}>
          {dish.isPublished ? '● Live' : '○ Draft'}
        </span>
      </div>
      <div className="dish-info">
        <h3 className="dish-name">{dish.dishName}</h3>
        <p className="dish-id">ID: {dish.dishId}</p>
        <button
          className={`toggle-btn ${dish.isPublished ? 'btn-unpublish' : 'btn-publish'}`}
          onClick={handleToggle}
          disabled={loading}
        >
          {loading ? 'Updating…' : dish.isPublished ? 'Unpublish' : 'Publish'}
        </button>
      </div>
    </div>
  );
}
