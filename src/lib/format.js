export function formatUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: { id: user.role.id, name: user.role.name },
    created_at: user.createdAt,
  };
}

export function formatTicket(ticket) {
  return {
    id: ticket.id,
    title: ticket.title,
    description: ticket.description,
    status: ticket.status,
    priority: ticket.priority,
    created_by: ticket.createdBy ? formatUser(ticket.createdBy) : null,
    assigned_to: ticket.assignedTo ? formatUser(ticket.assignedTo) : null,
    created_at: ticket.createdAt,
  };
}

export function formatComment(comment) {
  return {
    id: comment.id,
    comment: comment.comment,
    user: comment.user ? formatUser(comment.user) : null,
    created_at: comment.createdAt,
  };
}
