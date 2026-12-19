import Notification from '../models/Notification.js'

function timeAgo(date) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000))
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

function present(notification) {
  return {
    id: notification._id,
    title: notification.title,
    desc: notification.message,
    time: timeAgo(notification.createdAt),
    read: Boolean(notification.readAt),
    link: notification.link,
    createdAt: notification.createdAt,
  }
}

export async function listNotifications(req, res) {
  try {
    const records = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50)
    res.json({ notifications: records.map(present) })
  } catch (err) {
    console.error('[notifications] Could not load notifications:', err)
    res.status(500).json({ message: 'Could not load notifications' })
  }
}

export async function markNotificationRead(req, res) {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id, readAt: null },
      { $set: { readAt: new Date() } },
      { new: true }
    )
    if (!notification) {
      const existing = await Notification.exists({ _id: req.params.id, user: req.user._id })
      if (!existing) return res.status(404).json({ message: 'Notification not found' })
    }
    res.json({ message: 'Notification marked as read' })
  } catch (err) {
    console.error('[notifications] Could not mark notification read:', err)
    res.status(500).json({ message: 'Could not update the notification' })
  }
}
