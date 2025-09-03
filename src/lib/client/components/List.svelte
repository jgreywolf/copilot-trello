<script lang="ts">
  import type { List, Card } from '../../models';
  import CardComponent from './Card.svelte';
  import { parseCardDates, serializeCardDates } from '../utils/dateUtils';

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
  let showAddCard = $state(false);
  let newCardTitle = $state('');
  let showListOptions = $state(false);
  let isEditingList = $state(false);
  let editedListName = $state('');

  function handleDragStart(event: DragEvent, card: Card) {
    if (event.dataTransfer) {
      draggedCard = card;
      event.dataTransfer.effectAllowed = 'move';
      
      // Safely serialize card with proper Date handling
      const cardData = serializeCardDates(card);
      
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
        cardToMove = parseCardDates(serializedCard);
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

  async function addCard() {
    if (!newCardTitle.trim()) return;
    
    const newCard = {
      title: newCardTitle.trim(),
      description: '',
      listId: list.id,
      position: list.cards.length,
      createdAt: new Date(),
      labels: [],
      assignedTo: null,
      dueDate: null,
      comments: [],
      archivedOn: null
    };
    
    const response = await fetch(`/api/lists/${list.id}/cards`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newCard)
    });
    
    if (response.ok) {
      const createdCard = await response.json();
      
      // Convert date strings back to Date objects
      const parsedCard = parseCardDates(createdCard);
      
      list.cards.push(parsedCard);
      showAddCard = false;
      newCardTitle = '';
    }
  }

  function cancelAddCard() {
    showAddCard = false;
    newCardTitle = '';
  }

  function showOptions() {
    showListOptions = true;
  }

  function editList() {
    isEditingList = true;
    editedListName = list.name;
    showListOptions = false;
  }

  async function saveListName() {
    if (!editedListName.trim()) return;
    
    const updatedList = { ...list, name: editedListName.trim() };
    const response = await fetch(`/api/lists/${list.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedList)
    });
    
    if (response.ok) {
      list.name = editedListName.trim();
      isEditingList = false;
    }
  }

  function cancelEditList() {
    isEditingList = false;
    editedListName = '';
  }

  async function deleteList() {
    const response = await fetch(`/api/lists/${list.id}`, {
      method: 'DELETE'
    });
    
    if (response.ok) {
      // The parent component should handle removing the list from the UI
      // For now, we'll just hide the options
      showListOptions = false;
    }
  }
</script>

<div class="list" class:drop-zone={isDropZone} data-testid="list">
  <div class="list-header">
    {#if isEditingList}
      <input 
        bind:value={editedListName}
        data-testid="list-title"
        style="width: 100%; margin-bottom: 0.5em; padding: 0.5em; border: 1px solid #ccc; border-radius: 4px;"
      />
      <div>
        <button 
          data-testid="save-list"
          onclick={saveListName}
          style="margin-right: 0.5em; padding: 0.3em 0.8em; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.8em;"
        >
          Save
        </button>
        <button 
          onclick={cancelEditList}
          style="padding: 0.3em 0.8em; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.8em;"
        >
          Cancel
        </button>
      </div>
    {:else}
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <h2>{list.name}</h2>
          <span class="card-count">{list.cards.length} cards</span>
        </div>
        {#if showListOptions}
          <div class="list-options-menu" style="position: relative;">
            <button onclick={editList} style="display: block; width: 100%; margin-bottom: 0.5em; padding: 0.5em; background: #f8f9fa; border: 1px solid #ddd; cursor: pointer;">Rename</button>
            <button data-testid="delete-list" onclick={deleteList} style="display: block; width: 100%; padding: 0.5em; background: #dc3545; color: white; border: none; cursor: pointer;">Delete</button>
          </div>
        {:else}
          <button data-testid="list-options" onclick={showOptions} style="background: none; border: none; cursor: pointer; font-size: 1.2em;">⋯</button>
        {/if}
      </div>
    {/if}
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
    {#if showAddCard}
      <div class="add-card-form">
        <input 
          bind:value={newCardTitle}
          data-testid="card-title"
          placeholder="Enter card title"
          style="width: 100%; margin-bottom: 0.5em; padding: 0.5em; border: 1px solid #ccc; border-radius: 4px;"
        />
        <div>
          <button 
            data-testid="save-card"
            onclick={addCard}
            style="margin-right: 0.5em; padding: 0.5em 1em; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;"
          >
            Add Card
          </button>
          <button 
            onclick={cancelAddCard}
            style="padding: 0.5em 1em; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;"
          >
            Cancel
          </button>
        </div>
      </div>
    {:else}
      <button class="add-card-btn" data-testid="add-card" onclick={() => showAddCard = true}>
        + Add a card
      </button>
    {/if}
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
