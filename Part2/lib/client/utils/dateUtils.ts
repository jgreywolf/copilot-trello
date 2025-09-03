// Utility function to convert date strings back to Date objects for cards
export function parseCardDates(card: any) {
  return {
    ...card,
    createdAt: card.createdAt ? new Date(card.createdAt) : new Date(),
    dueDate: card.dueDate ? new Date(card.dueDate) : undefined,
    archivedOn: card.archivedOn ? new Date(card.archivedOn) : undefined,
    comments: card.comments ? card.comments.map((comment: any) => ({
      ...comment,
      createdAt: new Date(comment.createdAt)
    })) : []
  };
}

// Utility function to safely serialize card dates for drag and drop
export function serializeCardDates(card: any) {
  return {
    ...card,
    createdAt: card.createdAt ? (typeof card.createdAt === 'string' ? card.createdAt : card.createdAt.toISOString()) : new Date().toISOString(),
    dueDate: card.dueDate ? (typeof card.dueDate === 'string' ? card.dueDate : card.dueDate.toISOString()) : undefined,
    archivedOn: card.archivedOn ? (typeof card.archivedOn === 'string' ? card.archivedOn : card.archivedOn.toISOString()) : undefined,
    comments: card.comments ? card.comments.map((comment: any) => ({
      ...comment,
      createdAt: comment.createdAt ? (typeof comment.createdAt === 'string' ? comment.createdAt : comment.createdAt.toISOString()) : new Date().toISOString()
    })) : []
  };
}
