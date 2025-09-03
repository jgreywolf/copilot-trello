<script lang="ts">
import type { Board, Card, List } from '$lib/client/models/models';
import ListComponent from '$lib/client/components/List.svelte';

let { data } = $props<{ data: { board: Board } }>();
// Create a mutable reactive copy of the board data
let board = $state(structuredClone(data.board));
// Add a counter to force reactivity
let updateCounter = $state(0);
let showAddList = $state(false);
let newListTitle = $state('');

// Update board when data changes
$effect(() => {
  board = structuredClone(data.board);
});

async function addList() {
  if (!newListTitle.trim()) return;
  
  const newList: Partial<List> = {
    name: newListTitle.trim(),
    boardId: board.id,
    position: board.lists.length,
    cards: []
  };
  
  const response = await fetch(`/api/boards/${board.id}/lists`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newList)
  });
  
  if (response.ok) {
    const createdList = await response.json();
    board.lists.push(createdList);
    showAddList = false;
    newListTitle = '';
  }
}

function cancelAddList() {
  showAddList = false;
  newListTitle = '';
}

function handleCardUpdate(updatedCard: Card) {
  // Find and update the card in the board data
  for (const list of board.lists) {
  const cardIndex = list.cards.findIndex((c: any) => c.id === updatedCard.id);
    if (cardIndex !== -1) {
      list.cards[cardIndex] = updatedCard;
      break;
    }
  }
}

function handleCardMove(card: Card, targetListId: number, newPosition: number) {
  console.log('Moving card:', card.title, 'to list:', targetListId, 'position:', newPosition);
  
  // Create new board state with updated lists
  const newLists = board.lists.map((list: any) => {
    // If moving within the same list
    if (list.id === targetListId && list.cards.some((c: any) => c.id === card.id)) {
      const currentIndex = list.cards.findIndex((c: any) => c.id === card.id);
      if (currentIndex === -1) return list;
      const newCards = [...list.cards];
      // Remove the card from its current position
      newCards.splice(currentIndex, 1);
      // If moving down, adjust newPosition
      const insertIndex = newPosition > currentIndex ? newPosition - 1 : newPosition;
      newCards.splice(insertIndex, 0, card);
      // Update positions
      newCards.forEach((c: any, index: number) => {
        c.position = index;
      });
      return {
        ...list,
        cards: newCards
      };
    }
    // Remove card from source list (if not target)
    if (list.cards.some((c: any) => c.id === card.id)) {
      return {
        ...list,
        cards: list.cards.filter((c: any) => c.id !== card.id)
      };
    }
    // Add card to target list (if not source)
    if (list.id === targetListId) {
      const newCards = [...list.cards];
      card.position = newPosition;
      newCards.splice(newPosition, 0, card);
      // Update positions
      newCards.forEach((c: any, index: number) => {
        c.position = index;
      });
      return {
        ...list,
        cards: newCards
      };
    }
    return list;
  });
  
  // Update the board with new lists
  board = {
    ...board,
    lists: newLists
  };
  
  console.log('Card moved successfully!');
  
  // Persist the card move to the backend
  console.log('Sending API call to move card:', card.id, 'to list:', targetListId, 'position:', newPosition);
  fetch(`/api/cards/${card.id}/move`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      targetListId: targetListId,
      targetPosition: newPosition
    })
  }).then(response => {
    if (!response.ok) {
      console.error('Failed to persist card move, status:', response.status);
      return response.text().then(text => console.error('Response:', text));
    } else {
      console.log('Card move persisted successfully');
    }
  }).catch(error => {
    console.error('Error persisting card move:', error);
  });
  
  // Force reactivity update
  updateCounter++;
}

function isOverdue(dueDate: Date | undefined): boolean {
  if (!dueDate) return false;
  return dueDate < new Date();
}
</script>

{#if board}
  <h1>{board.title}</h1>
  <div style="display: flex; gap: 2em; overflow-x: auto; padding: 1em;">
    {#each board.lists as list, index}
      <ListComponent 
        list={board.lists[index]}
        onCardUpdate={handleCardUpdate}
        onCardMove={handleCardMove}
      />
    {/each}
    
    {#if showAddList}
      <div style="min-width: 250px; background: #f0f8ff; padding: 1em; border-radius: 8px; border: 1px solid #ddd;">
        <h3>Add List</h3>
        <input 
          bind:value={newListTitle}
          data-testid="list-title"
          placeholder="Enter list title"
          style="width: 100%; margin-bottom: 1em; padding: 0.5em; border: 1px solid #ccc; border-radius: 4px;"
        />
        <div>
          <button 
            data-testid="save-list"
            onclick={addList}
            style="margin-right: 0.5em; padding: 0.5em 1em; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;"
          >
            Add List
          </button>
          <button 
            onclick={cancelAddList}
            style="padding: 0.5em 1em; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer;"
          >
            Cancel
          </button>
        </div>
      </div>
    {:else}
      <div style="min-width: 250px;">
        <button 
          data-testid="add-list"
          onclick={() => showAddList = true}
          style="width: 100%; padding: 1em; background: #e9ecef; color: #6c757d; border: 1px dashed #ccc; border-radius: 8px; cursor: pointer; font-size: 1em;"
        >
          + Add a list
        </button>
      </div>
    {/if}
  </div>
{:else}
  <p>Board not found.</p>
{/if}
