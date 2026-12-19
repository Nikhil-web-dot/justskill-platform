import { Router } from 'express'
import { listArticles, getArticle, createArticle } from '../controllers/articleController.js'
import { protect, adminOnly, optionalAuth } from '../middleware/auth.js'

const router = Router()
router.get('/', optionalAuth, listArticles)
router.get('/:id', optionalAuth, getArticle)
router.post('/', protect, adminOnly, createArticle)

export default router
