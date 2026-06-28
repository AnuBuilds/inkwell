import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../hooks/useAuth';

export default function WritePost() {
  const { id } = useParams();          // present when editing
  const navigate = useNavigate();
  const { user } = useAuth();

  const [title, setTitle]   = useState('');
  const [body, setBody]     = useState('');
  const [tags, setTags]     = useState('');
  const [error, setError]   = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    if (id) {
      api.getPost(id).then(({ post }) => {
        setTitle(post.title);
        setBody(post.body);
        setTags(post.tags?.join(', ') || '');
      });
    }
  }, [id, user]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!title.trim()) return setError('Add a title.');
    if (!body.trim())  return setError('Write something in the body.');

    const payload = {
      title: title.trim(),
      body: body.trim(),
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
    };

    setSaving(true);
    try {
      if (id) {
        await api.updatePost(id, payload);
        navigate(`/posts/${id}`);
      } else {
        const { post } = await api.createPost(payload);
        navigate(`/posts/${post.id}`);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page page-narrow">
      <h1>{id ? 'Edit post' : 'New post'}</h1>

      <form onSubmit={handleSubmit} className="post-form">
        <div className="form-group">
          <label>Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give your post a title"
          />
        </div>
        <div className="form-group">
          <label>Body</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write your post…"
            rows={14}
          />
        </div>
        <div className="form-group">
          <label>Tags <span className="muted">(comma-separated)</span></label>
          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="webdev, tutorial, javascript"
          />
        </div>

        {error && <p className="error">{error}</p>}

        <div className="form-actions">
          <button type="button" className="btn" onClick={() => navigate(id ? `/posts/${id}` : '/')}>
            Discard
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : id ? 'Save changes' : 'Publish post'}
          </button>
        </div>
      </form>
    </div>
  );
}
