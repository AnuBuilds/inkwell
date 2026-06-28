import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import { timeAgo } from '../utils';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    api.getPosts().then(({ posts }) => setPosts(posts.filter((p) => p.author_id === user.id)));
  }, [user]);

  function handleLogout() {
    logout();
    navigate('/');
  }

  if (!user) return null;

  return (
    <div className="page page-narrow">
      <div className="profile-card">
        <div className="profile-avatar">{user.name.slice(0, 2).toUpperCase()}</div>
        <div>
          <h2>{user.name}</h2>
          <p className="muted">{user.email}</p>
        </div>
      </div>
      <div className="profile-stats">
        <div className="stat"><span className="stat-num">{posts.length}</span> post{posts.length !== 1 ? 's' : ''}</div>
        <div className="stat"><span className="stat-num">{posts.reduce((s, p) => s + Number(p.comment_count), 0)}</span> comments received</div>
      </div>
      <button className="btn btn-sm btn-danger" onClick={handleLogout}>Log out</button>

      <h2 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Your posts</h2>
      {posts.length === 0 ? (
        <p className="muted">No posts yet. <Link to="/write">Write your first one</Link>.</p>
      ) : (
        posts.map((p) => (
          <Link key={p.id} to={`/posts/${p.id}`} className="post-card">
            <h3>{p.title}</h3>
            <div className="post-meta">
              <span>{timeAgo(p.created_at)}</span>
              <span className="sep">·</span>
              <span>💬 {p.comment_count}</span>
            </div>
          </Link>
        ))
      )}
    </div>
  );
}
