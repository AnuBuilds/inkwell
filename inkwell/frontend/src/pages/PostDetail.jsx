import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import { timeAgo } from '../utils';

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [post, setPost]         = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting]   = useState(false);

  useEffect(() => {
    Promise.all([api.getPost(id), api.getComments(id)])
      .then(([{ post }, { comments }]) => { setPost(post); setComments(comments); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    if (!window.confirm('Delete this post?')) return;
    await api.deletePost(id);
    navigate('/');
  }

  async function handleComment(e) {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmitting(true);
    try {
      const { comment } = await api.createComment(id, { text: commentText });
      setComments((prev) => [...prev, comment]);
      setCommentText('');
    } catch (e) {
      alert(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteComment(commentId) {
    await api.deleteComment(id, commentId);
    setComments((prev) => prev.filter((c) => c.id !== commentId));
  }

  if (loading) return <div className="centered">Loading…</div>;
  if (error)   return <div className="centered error">{error}</div>;
  if (!post)   return null;

  const isOwner = user?.id === post.author_id;

  return (
    <div className="page page-narrow">
      <Link to="/" className="back-link">← All posts</Link>

      <article>
        <div className="post-header">
          <h1>{post.title}</h1>
          <div className="post-meta">
            <span>{post.author_name}</span>
            <span className="sep">·</span>
            <span>{timeAgo(post.created_at)}</span>
            {post.tags?.map((t) => <span key={t} className="tag">{t}</span>)}
          </div>
          {isOwner && (
            <div className="post-actions">
              <Link to={`/posts/${id}/edit`} className="btn btn-sm">Edit</Link>
              <button className="btn btn-sm btn-danger" onClick={handleDelete}>Delete</button>
            </div>
          )}
        </div>
        <div className="post-body">{post.body}</div>
      </article>

      <section className="comments-section">
        <h2>Comments ({comments.length})</h2>

        {user ? (
          <form className="comment-form" onSubmit={handleComment}>
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Share your thoughts…"
              rows={3}
            />
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Posting…' : 'Post comment'}
            </button>
          </form>
        ) : (
          <div className="login-prompt">
            <Link to="/login" className="btn btn-primary">Log in to comment</Link>
          </div>
        )}

        <div className="comment-list">
          {comments.length === 0 && <p className="muted">No comments yet. Be the first!</p>}
          {comments.map((c) => (
            <div key={c.id} className="comment">
              <div className="comment-avatar">{c.author_name.slice(0, 2).toUpperCase()}</div>
              <div className="comment-content">
                <div className="comment-meta">
                  <strong>{c.author_name}</strong>
                  <span className="muted">{timeAgo(c.created_at)}</span>
                  {user?.id === c.author_id && (
                    <button className="btn-link danger" onClick={() => handleDeleteComment(c.id)}>Delete</button>
                  )}
                </div>
                <p>{c.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
