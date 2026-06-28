const router = require('express').Router();
const db = require('../db');
const { requireAuth, optionalAuth } = require('../middleware/auth');

// GET /api/posts — list all posts (newest first)
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { rows } = await db.query(`
      SELECT
        p.id, p.title, p.body, p.tags, p.created_at, p.updated_at,
        u.id AS author_id, u.name AS author_name,
        COUNT(c.id)::int AS comment_count
      FROM posts p
      JOIN users u ON u.id = p.author_id
      LEFT JOIN comments c ON c.post_id = p.id
      GROUP BY p.id, u.id
      ORDER BY p.created_at DESC
    `);
    res.json({ posts: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong.' });
  }
});

// GET /api/posts/:id — single post
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const { rows } = await db.query(`
      SELECT
        p.id, p.title, p.body, p.tags, p.created_at, p.updated_at,
        u.id AS author_id, u.name AS author_name
      FROM posts p
      JOIN users u ON u.id = p.author_id
      WHERE p.id = $1
    `, [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Post not found.' });
    res.json({ post: rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong.' });
  }
});

// POST /api/posts — create post
router.post('/', requireAuth, async (req, res) => {
  const { title, body, tags = [] } = req.body;
  if (!title?.trim()) return res.status(400).json({ error: 'Title is required.' });
  if (!body?.trim()) return res.status(400).json({ error: 'Body is required.' });

  try {
    const { rows } = await db.query(
      'INSERT INTO posts (author_id, title, body, tags) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.user.id, title.trim(), body.trim(), tags]
    );
    res.status(201).json({ post: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong.' });
  }
});

// PUT /api/posts/:id — update post (owner only)
router.put('/:id', requireAuth, async (req, res) => {
  const { title, body, tags } = req.body;
  try {
    const { rows: existing } = await db.query('SELECT * FROM posts WHERE id = $1', [req.params.id]);
    if (!existing[0]) return res.status(404).json({ error: 'Post not found.' });
    if (existing[0].author_id !== req.user.id)
      return res.status(403).json({ error: 'You can only edit your own posts.' });

    const { rows } = await db.query(
      `UPDATE posts SET
        title = COALESCE($1, title),
        body  = COALESCE($2, body),
        tags  = COALESCE($3, tags)
       WHERE id = $4 RETURNING *`,
      [title?.trim() || null, body?.trim() || null, tags || null, req.params.id]
    );
    res.json({ post: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong.' });
  }
});

// DELETE /api/posts/:id — delete post (owner only)
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const { rows } = await db.query('SELECT author_id FROM posts WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Post not found.' });
    if (rows[0].author_id !== req.user.id)
      return res.status(403).json({ error: 'You can only delete your own posts.' });

    await db.query('DELETE FROM posts WHERE id = $1', [req.params.id]);
    res.json({ message: 'Post deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong.' });
  }
});

module.exports = router;
