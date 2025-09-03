<script lang="ts">
  import type { Card, User, Label } from '../../models';
  import Modal from './Modal.svelte';
  // import { userService } from '../../server/userService';
  // import { cardService } from '../../server/cardService';

  let { 
    card = $bindable(), 
    onCardUpdate,
    isDragging = $bindable(false)
  } = $props<{
    card: Card;
    onCardUpdate: (updatedCard: Card) => void;
    isDragging?: boolean;
  }>();

  let isEditModalOpen = $state(false);
  let editedCard = $state<Card>({ ...card });
  let users = $state<User[]>([]);
  let labels = $state<Label[]>([]);


  $effect(() => {
    (async () => {
      // Fetch users from REST API
      try {
        const res = await fetch('/api/users');
        if (res.ok) {
          users = await res.json();
        }
      } catch {}

      // Fetch labels from REST API
      try {
        const res = await fetch('/api/labels');
        if (res.ok) {
          labels = await res.json();
        }
      } catch {}
    })();
  });

  function isOverdue(dueDate?: Date): boolean {
    if (!dueDate) return false;
    return new Date() > dueDate;
  }

  function openEditModal() {
    editedCard = { ...card };
    isEditModalOpen = true;
  }

  function closeEditModal() {
    isEditModalOpen = false;
  }

  function saveCard() {
    onCardUpdate(editedCard);
    card = { ...editedCard };
    closeEditModal();
  }

  function toggleLabel(label: Label) {
    const hasLabel = editedCard.labels.some(l => l.id === label.id);
    if (hasLabel) {
      editedCard.labels = editedCard.labels.filter(l => l.id !== label.id);
    } else {
      editedCard.labels = [...editedCard.labels, label];
    }
  }

  async function addComment() {
    const commentText = (document.getElementById('new-comment') as HTMLInputElement)?.value;
    if (commentText?.trim()) {
      try {
        const res = await fetch(`/api/cards/${card.id}/comments`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: commentText.trim() })
        });
        if (res.ok) {
          const newComment = await res.json();
          editedCard.comments = [...editedCard.comments, newComment];
          (document.getElementById('new-comment') as HTMLInputElement).value = '';
        }
      } catch {}
    }
  }
</script>

<div 
  class="card"
  class:overdue={isOverdue(card.dueDate)}
  class:dragging={isDragging}
  data-testid="card"
  draggable="true"
>
  <div class="card-header">
    <strong>{card.title}</strong>
    <button class="edit-btn" onclick={openEditModal} aria-label="Edit card">✏️</button>
  </div>
  
  <div class="card-body">
    <div>{card.description}</div>
    <div class="card-meta">Created by: {card.createdBy.username}</div>
    
    {#if card.assignedTo}
      <div class="card-meta">Assigned to: {card.assignedTo.username}</div>
    {/if}
    
    {#if card.dueDate}
      <div class="card-meta due-date" class:overdue={isOverdue(card.dueDate)}>
        Due: {card.dueDate.toLocaleDateString()}
      </div>
    {/if}
    
    {#if card.labels.length}
      <div class="labels">
        {#each card.labels as label}
          <span class="label" style="background-color: {label.color};">
            {label.name}
          </span>
        {/each}
      </div>
    {/if}
  </div>
</div>

<Modal bind:isOpen={isEditModalOpen} onClose={closeEditModal}>
  <h2>Edit Card</h2>
  
  <form onsubmit={(e) => { e.preventDefault(); saveCard(); }}>
    <div class="form-group">
      <label for="title">Title:</label>
      <input 
        id="title" 
        type="text" 
        bind:value={editedCard.title} 
        required 
      />
    </div>

    <div class="form-group">
      <label for="description">Description:</label>
      <textarea 
        id="description" 
        bind:value={editedCard.description}
        rows="4"
      ></textarea>
    </div>

    <div class="form-group">
      <label for="assigned-to">Assigned to:</label>
      <select id="assigned-to" bind:value={editedCard.assignedTo}>
        <option value={undefined}>Unassigned</option>
        {#each users as user}
          <option value={user}>{user.username}</option>
        {/each}
      </select>
    </div>

    <div class="form-group">
      <label for="due-date">Due Date:</label>
      <input 
        id="due-date" 
        type="date" 
        value={editedCard.dueDate ? editedCard.dueDate.toISOString().split('T')[0] : ''}
        onchange={(e) => {
          const value = (e.target as HTMLInputElement).value;
          editedCard.dueDate = value ? new Date(value) : undefined;
        }}
      />
    </div>

    <div class="form-group">
      <div class="form-label">Labels:</div>
      <div class="label-selector">
        {#each labels as label}
          <button 
            type="button"
            class="label-option"
            class:selected={editedCard.labels.some(l => l.id === label.id)}
            style="background-color: {label.color};"
            onclick={() => toggleLabel(label)}
          >
            {label.name}
          </button>
        {/each}
      </div>
    </div>

    <div class="form-group">
      <div class="form-label">Comments:</div>
      <div class="comments">
        {#each editedCard.comments as comment}
          <div class="comment">
            <strong>{comment.createdBy.username}</strong>
            <span class="comment-date">{comment.createdAt.toLocaleDateString()}</span>
            <p>{comment.text}</p>
          </div>
        {/each}
        
        <div class="add-comment">
          <input id="new-comment" type="text" placeholder="Add a comment..." />
          <button type="button" onclick={addComment}>Add</button>
        </div>
      </div>
    </div>

    <div class="form-actions">
      <button type="submit">Save Changes</button>
      <button type="button" onclick={closeEditModal}>Cancel</button>
    </div>
  </form>
</Modal>

<style>
  .card {
    margin-bottom: 1em;
    border: 1px solid #ccc;
    padding: 0.5em;
    border-radius: 4px;
    background: white;
    cursor: grab;
    transition: transform 0.2s, box-shadow 0.2s;
  }

  .card:hover {
    transform: translateY(-2px);
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  }

  .card.overdue {
    border-color: #ff0000;
    border-width: 2px;
  }

  .card.dragging {
    opacity: 0.5;
    transform: rotate(5deg);
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.5em;
  }

  .edit-btn {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 14px;
    opacity: 0.7;
  }

  .edit-btn:hover {
    opacity: 1;
  }

  .card-meta {
    font-size: 0.9em;
    color: #888;
    margin-top: 0.25em;
  }

  .due-date.overdue {
    color: #d00;
    font-weight: bold;
  }

  .labels {
    margin-top: 0.5em;
    display: flex;
    flex-wrap: wrap;
    gap: 0.25em;
  }

  .label {
    color: white;
    padding: 0.2em 0.5em;
    border-radius: 4px;
    font-size: 0.85em;
  }

  .form-group {
    margin-bottom: 1em;
  }

  .form-group label,
  .form-label {
    display: block;
    margin-bottom: 0.5em;
    font-weight: bold;
  }

  .form-group input,
  .form-group textarea,
  .form-group select {
    width: 100%;
    padding: 0.5em;
    border: 1px solid #ccc;
    border-radius: 4px;
  }

  .label-selector {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5em;
  }

  .label-option {
    color: white;
    border: none;
    padding: 0.3em 0.6em;
    border-radius: 4px;
    cursor: pointer;
    opacity: 0.7;
  }

  .label-option.selected {
    opacity: 1;
    box-shadow: 0 0 0 2px #333;
  }

  .comments {
    max-height: 200px;
    overflow-y: auto;
  }

  .comment {
    border: 1px solid #eee;
    padding: 0.5em;
    margin-bottom: 0.5em;
    border-radius: 4px;
  }

  .comment-date {
    font-size: 0.8em;
    color: #888;
    margin-left: 1em;
  }

  .add-comment {
    display: flex;
    gap: 0.5em;
  }

  .add-comment input {
    flex: 1;
  }

  .form-actions {
    display: flex;
    gap: 1em;
    justify-content: flex-end;
    margin-top: 1.5em;
  }

  .form-actions button {
    padding: 0.5em 1em;
    border: 1px solid #ccc;
    border-radius: 4px;
    cursor: pointer;
  }

  .form-actions button[type="submit"] {
    background: #007bff;
    color: white;
    border-color: #007bff;
  }
</style>
