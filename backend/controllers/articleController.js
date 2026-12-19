import Article from '../models/Article.js'
import { hasPremiumAccess } from '../utils.js'

export async function listArticles(req, res) {
  const isPremiumUser = hasPremiumAccess(req.user)
  const query = isPremiumUser ? {} : { isPremium: false }
  const articles = await Article.find(query).sort({ publishDate: -1 })
  res.json(articles)
}

export async function getArticle(req, res) {
  const article = await Article.findById(req.params.id)
  if (!article) return res.status(404).json({ message: 'Article not found' })
  if (article.isPremium && !hasPremiumAccess(req.user)) {
    return res.status(403).json({ message: 'Premium subscription required' })
  }
  res.json(article)
}

export async function createArticle(req, res) {
  try {
    const article = await Article.create(req.body)
    res.status(201).json(article)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}
