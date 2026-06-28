const router = require('express').Router({ mergeParams: true });
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

// GET /api/posts/:postId/comments
router.get('/', async (req, res) => {
  try {
    const { rows } = await db.query(`
      SELECT c.id, c.text, c.created_at, u.id AS author_id, u.name AS author_name
      FROM comments c
      JOIN users u ON u.id = c.author_id
      WHERE c.post_id = $1
      ORDER BY c.created_at ASC
    `, [req.params.postId]);
    res.json({ comments: rows });
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong.' });
  }
});

// POST /api/posts/:postId/comments
router.post('/', requireAuth, async (req, res) => {
  const { text } = req.body;
  if (!text?.trim()) return res.status(400).json({ error: 'Comment text is required.' });

  try {
    const postCheck = await db.query('SELECT id FROM posts WHERE id = $1', [req.params.postId]);
    if (!postCheck.rows[0]) return res.status(404).json({ error: 'Post not found.' });

    const { rows } = await db.query(
      'INSERT INTO comments (post_id, author_id, text) VALUES ($1, $2, $3) RETURNING *',
      [req.params.postId, req.user.id, text.trim()]
    );
    const { rows: withAuthor } = await db.query(`
      SELECT c.id, c.text, c.created_at, u.id AS author_id, u.name AS author_name
      FROM comments c JOIN users u ON u.id = c.author_id WHERE c.id = $1
    `, [rows[0].id]);
    res.status(201).json({ comment: withAuthor[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong.' });
  }
});

// DELETE /api/posts/:postId/comments/:id
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const { rows } = await db.query('SELECT author_id FROM comments WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Comment not found.' });
    if (rows[0].author_id !== req.user.id)
      return res.status(403).json({ error: 'You can only delete your own comments.' });

    await db.query('DELETE FROM comments WHERE id = $1', [req.params.id]);
    res.json({ message: 'Comment deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong.' });
  }
});

module.exports = router;
