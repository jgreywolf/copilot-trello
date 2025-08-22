<script lang="ts">
import type { Board, Card } from '$lib/client/models/models';
import ListComponent from '$lib/client/components/List.svelte';

let { data } = $props<{ data: { board: Board } }>();
// Create a mutable reactive copy of the board data
let board = $state(structuredClone(data.board));
// Add a counter to force reactivity
let updateCounter = $state(0);

// Update board when data changes
$effect(() => {
  board = structuredClone(data.board);
});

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
  // Persist changes to Supabase via endpoint
  fetch(`/board/${board.id}/updateBoard`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(board)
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
  </div>
{:else}
  <p>Board not found.</p>
{/if}
