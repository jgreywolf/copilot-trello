<script lang="ts">
  import type { List, Card } from '../models/models';
  import CardComponent from './Card.svelte';

  let { 
    list, 
    onCardUpdate,
    onCardMove
  } = $props<{
    list: List;
    onCardUpdate: (card: Card) => void;
    onCardMove: (card: Card, targetListId: number, newPosition: number) => void;
  }>();

  let draggedCard = $state<Card | null>(null);
  let dragOverIndex = $state<number | null>(null);
  let isDropZone = $state(false);

  function handleDragStart(event: DragEvent, card: Card) {
    if (event.dataTransfer) {
      draggedCard = card;
      event.dataTransfer.effectAllowed = 'move';
      
      // Serialize card with proper Date handling
      const cardData = {
        ...card,
        createdAt: card.createdAt.toISOString(),
        dueDate: card.dueDate?.toISOString(),
        comments: card.comments.map(comment => ({
          ...comment,
          createdAt: comment.createdAt.toISOString()
        })),
        archivedOn: card.archivedOn?.toISOString()
      };
      
      event.dataTransfer.setData('text/plain', JSON.stringify({
        cardId: card.id,
        sourceListId: list.id,
        card: cardData
      }));
    }
  }

  function handleDragEnd() {
    draggedCard = null;
    dragOverIndex = null;
    isDropZone = false;
  }

  function handleDragOver(event: DragEvent) {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    isDropZone = true;
  }

  function handleDragLeave(event: DragEvent) {
    // Only hide drop zone if leaving the list container, not child elements
    const target = event.currentTarget as HTMLElement;
    const relatedTarget = event.relatedTarget as HTMLElement;
    if (!target?.contains(relatedTarget)) {
      isDropZone = false;
      dragOverIndex = null;
    }
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    isDropZone = false;
    
    if (event.dataTransfer) {
      const data = JSON.parse(event.dataTransfer.getData('text/plain'));
      const { cardId, sourceListId, card: serializedCard } = data;
      
      console.log('Drop event - cardId:', cardId, 'sourceListId:', sourceListId, 'targetListId:', list.id);
      console.log('Serialized card data:', serializedCard);
      console.log('dragOverIndex:', dragOverIndex);
      
      // Deserialize card with proper Date objects
      let cardToMove = null;
      if (serializedCard) {
        cardToMove = {
          ...serializedCard,
          createdAt: new Date(serializedCard.createdAt),
          dueDate: serializedCard.dueDate ? new Date(serializedCard.dueDate) : undefined,
          comments: serializedCard.comments.map((comment: any) => ({
            ...comment,
            createdAt: new Date(comment.createdAt)
          })),
          archivedOn: serializedCard.archivedOn ? new Date(serializedCard.archivedOn) : undefined
        };
      } else {
        cardToMove = draggedCard;
      }
      
      // Calculate drop position based on dragOverIndex
      let dropIndex = dragOverIndex !== null ? dragOverIndex : list.cards.length;
      
      // If dropping after the dragged item in the same list, adjust index
      if (sourceListId === list.id) {
  const currentIndex = list.cards.findIndex((c: any) => c.id === cardId);
        if (currentIndex !== -1 && dropIndex > currentIndex) {
          dropIndex--;
        }
      }

      if (cardToMove) {
        console.log('Calling onCardMove with card:', cardToMove.title, 'to list:', list.id, 'position:', dropIndex);
        onCardMove(cardToMove, list.id, dropIndex);
      } else {
        console.error('No card to move!');
      }
    }
    
    dragOverIndex = null;
    draggedCard = null;
  }

  function handleCardDragOver(event: DragEvent, index: number) {
    event.preventDefault();
    dragOverIndex = index;
  }
</script>

<div class="list" class:drop-zone={isDropZone} data-testid="list">
  <div class="list-header">
    <h2>{list.name}</h2>
    <span class="card-count">{list.cards.length} cards</span>
  </div>
  
  <div 
    class="list-content"
    ondragover={handleDragOver}
    ondragleave={handleDragLeave}
    ondrop={handleDrop}
    role="application"
    aria-label="Drag and drop area for cards"
  >
    {#each list.cards as card, index (card.id)}
      <div
        ondragstart={(e) => handleDragStart(e, card)}
        ondragend={handleDragEnd}
        ondragover={(e) => handleCardDragOver(e, index)}
        class:drag-over={dragOverIndex === index}
        role="listitem"
        aria-label={`Card: ${card.title}`}
      >
        <CardComponent 
          card={list.cards[index]}
          onCardUpdate={(updatedCard) => {
            list.cards[index] = updatedCard;
            onCardUpdate(updatedCard);
          }}
          isDragging={draggedCard?.id === card.id}
        />
      </div>
    {/each}
    
    {#if list.cards.length === 0}
      <div class="empty-list">Drop cards here</div>
    {/if}
  </div>
  
  <div class="list-footer">
    <button class="add-card-btn" onclick={() => console.log('Add card to', list.name)}>
      + Add a card
    </button>
  </div>
</div>

<style>
  .list {
    min-width: 250px;
    background: #f8f8f8;
    padding: 1em;
    border-radius: 8px;
    border: 2px solid transparent;
    transition: border-color 0.2s;
  }

  .list.drop-zone {
    border-color: #007bff;
    background: #f0f8ff;
    box-shadow: 0 0 10px rgba(0, 123, 255, 0.3);
  }

  .list-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1em;
  }

  .list-header h2 {
    margin: 0;
    font-size: 1.2em;
  }

  .card-count {
    font-size: 0.9em;
    color: #666;
    background: #e0e0e0;
    padding: 0.2em 0.5em;
    border-radius: 12px;
  }

  .list-content {
    min-height: 100px;
    padding: 0.5em;
    border-radius: 4px;
  }

  .drag-over {
    border-top: 2px solid #007bff;
    margin-top: 4px;
    padding-top: 4px;
  }

  .empty-list {
    text-align: center;
    color: #888;
    font-style: italic;
    padding: 2em 1em;
    border: 2px dashed #ccc;
    border-radius: 4px;
  }

  .list-footer {
    margin-top: 1em;
  }

  .add-card-btn {
    width: 100%;
    padding: 0.5em;
    background: none;
    border: 1px dashed #ccc;
    border-radius: 4px;
    color: #666;
    cursor: pointer;
    transition: all 0.2s;
  }

  .add-card-btn:hover {
    background: #e0e0e0;
    border-style: solid;
  }
</style>
