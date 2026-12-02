const DAY = 86400000
export const threshold = 60
export const subjects = [
  'Operating Systems',
  'Database Systems',
  'Computer Networks',
  'Rust Programming',
]

export function dateOffset(days, base = new Date()) {
  const date = new Date(base)
  date.setDate(date.getDate() + days)
  return date
}

export function daysSince(value, now = new Date()) {
  const serial = (date) =>
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  return Math.max(0, (serial(now) - serial(new Date(value))) / DAY)
}

export function stability(topic) {
  return (
    (topic.difficulty === 'Advanced'
      ? 10
      : topic.difficulty === 'Intermediate'
        ? 15
        : 21) +
    topic.timesReviewed * 0.85
  )
}

export function predicted(topic, day) {
  return topic.peakRecall * Math.exp(-day / stability(topic))
}

export function retention(topic) {
  return Math.round(predicted(topic, daysSince(topic.lastReviewedDate)))
}

export function daysUntilReview(topic) {
  if (!topic.timesReviewed || topic.peakRecall <= threshold) return 0
  const crossing = Math.ceil(
    stability(topic) * Math.log(topic.peakRecall / threshold),
  )
  return Math.max(0, crossing - daysSince(topic.lastReviewedDate))
}

const seeds = [
  ['virtual-memory', 'Virtual memory', 0, 'Advanced', 11, 4],
  ['normalization', 'Relational normalization', 1, 'Advanced', 9, 3],
  ['tcp', 'TCP congestion control', 2, 'Intermediate', 10, 4],
  ['scheduling', 'Process scheduling', 0, 'Intermediate', 4, 5],
  ['deadlocks', 'Deadlock prevention', 0, 'Intermediate', 1, 6],
  ['transactions', 'ACID transactions', 1, 'Foundational', 2, 4],
  ['indexes', 'B-tree indexing', 1, 'Intermediate', 5, 4],
  ['routing', 'Distance-vector routing', 2, 'Intermediate', 6, 5],
  ['subnets', 'IP subnetting', 2, 'Foundational', 1, 3],
  ['ownership', 'Ownership and borrowing', 3, 'Intermediate', 2, 5],
  ['lifetimes', 'Lifetime annotations', 3, 'Advanced', 4, 4],
  ['traits', 'Traits and generics', 3, 'Intermediate', 0, 3],
]

export const mockTopics = seeds.map(
  ([id, name, subject, difficulty, age, timesReviewed]) => {
    const topic = {
      id,
      name,
      subject: subjects[subject],
      difficulty,
      timesReviewed,
      peakRecall: 98,
      lastReviewedDate: dateOffset(-age).toISOString(),
    }
    return { ...topic, retentionScore: retention(topic) }
  },
)

export const mockSessions = mockTopics.flatMap((topic, index) =>
  Array.from({ length: topic.timesReviewed }, (_, i) => ({
    id: topic.id + '-' + i,
    topicId: topic.id,
    timestamp: dateOffset(
      -(i * (8 + (index % 5)) + (i ? index % 3 : 0)),
      topic.lastReviewedDate,
    ).toISOString(),
    performanceRating: 3 + ((index + i) % 3),
    note: '',
  })),
)

export function afterReview(topic, rating, timestamp) {
  const peakRecall = [10, 30, 50, 70, 85, 100][rating]
  return {
    ...topic,
    lastReviewedDate: timestamp,
    timesReviewed: topic.timesReviewed + 1,
    peakRecall,
    retentionScore: peakRecall,
  }
}

export function reviewedLabel(topic) {
  if (!topic.timesReviewed) return 'Ready for first review'
  const days = daysSince(topic.lastReviewedDate)
  return days === 0
    ? 'Reviewed today'
    : 'Reviewed ' + days + (days === 1 ? ' day ago' : ' days ago')
}
