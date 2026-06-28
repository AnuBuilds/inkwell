import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import { timeAgo } from '../utils';

export default function Home() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('all');

  useEffect(() => {
    api.getPosts()
      .then(({ posts }) => setPosts(posts))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const displayed = tab === 'mine' && user
    ? posts.filter((p) => p.author_id === user.id)
    : posts;

  if (loading) return <div className="centered">Loading posts…</div>;
  if (error)   return <div className="centered error">{error}</div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Latest posts</h1>
          <p className="muted">{posts.length} post{posts.length !== 1 ? 's' : ''} published</p>
        </div>
        {user && <Link to="/write" className="btn btn-primary">+ Write</Link>}
      </div>

      {user && (
        <div className="tabs">
          <button className={`tab ${tab === 'all' ? 'active' : ''}`} onClick={() => setTab('all')}>All posts</button>
          <button className={`tab ${tab === 'mine' ? 'active' : ''}`} onClick={() => setTab('mine')}>My posts</button>
        </div>
      )}

      {displayed.length === 0 ? (
        <div className="empty">
          <p>{tab === 'mine' ? 'No posts yet. Write your first one!' : 'No posts yet.'}</p>
          {user && <Link to="/write" className="btn btn-primary" style={{ marginTop: '1rem' }}>Write a post</Link>}
        </div>
      ) : (
        <div className="post-list">
          {displayed.map((post) => (
            <Link key={post.id} to={`/posts/${post.id}`} className="post-card">
              <h2>{post.title}</h2>
              <p className="excerpt">{post.body.slice(0, 140)}{post.body.length > 140 ? '…' : ''}</p>
              <div className="post-meta">
                <span>{post.author_name}</span>
                <span className="sep">·</span>
                <span>{timeAgo(post.created_at)}</span>
                <span className="sep">·</span>
                <span>💬 {post.comment_count}</span>
                {post.tags?.map((t) => <span key={t} className="tag">{t}</span>)}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
