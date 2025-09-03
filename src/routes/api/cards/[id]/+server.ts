import { json } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import type { CardService } from '$lib/server/cardService';

export async function PUT(event: RequestEvent) {
  try {
    const cardId = Number(event.params.id);
    const updates = await event.request.json();
    const cardService = event.locals.cardService as CardService;
    
    // Check if this is a move operation
    if (updates.listId !== undefined && updates.position !== undefined) {
      await cardService.moveCard(cardId, updates.listId, updates.position);
    } else {
      // For other updates, get the current card and update it
      const card = await cardService.getCard(cardId);
      if (!card) {
        return json({ error: 'Card not found' }, { status: 404 });
      }
      const updatedCard = { ...card, ...updates };
      await cardService.updateCard(updatedCard);
    }
    
    return json({ success: true });
  } catch (error) {
    console.error('Error updating card:', error);
    return json({ error: 'Failed to update card' }, { status: 500 });
  }
}
