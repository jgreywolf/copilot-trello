import { json } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import type { CardService } from '$lib/server/cardService';

export async function POST(event: RequestEvent) {
  try {
    const cardId = Number(event.params.id);
    const { targetListId, targetPosition } = await event.request.json();
    
    console.log(`Moving card ${cardId} to list ${targetListId} at position ${targetPosition}`);
    
    const cardService = event.locals.cardService as CardService;
    await cardService.moveCard(cardId, targetListId, targetPosition);
    
    console.log(`Card ${cardId} moved successfully`);
    return json({ success: true });
  } catch (error) {
    console.error('Error moving card:', error);
    return json({ error: 'Failed to move card' }, { status: 500 });
  }
}
