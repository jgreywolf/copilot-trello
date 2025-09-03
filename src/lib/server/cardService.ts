import type { Card, Comment } from '../models';
import type { StorageInterface } from './storage/StorageInterface';

export class CardService {
  constructor(private storage: StorageInterface) {}

  async getCards(listId: number): Promise<Card[]> {
    return this.storage.findWhere<Card>('cards', 'listId', listId);
  }

  async getCard(id: number): Promise<Card | null> {
    return this.storage.findById<Card>('cards', id);
  }

  async addCard(listId: number, cardData: Partial<Card>): Promise<Card> {
    const newCardData = {
      title: cardData.title || 'New Card',
      description: cardData.description || '',
      listId,
      position: cardData.position || 0,
      dueDate: cardData.dueDate || undefined,
      comments: [],
      labels: [],
      assignedTo: cardData.assignedTo || undefined,
      createdBy: cardData.createdBy || { id: 1, username: 'system', email: 'system@example.com' },
      createdAt: new Date()
    };
    return this.storage.insert<Card>('cards', newCardData);
  }

  async updateCard(card: Card): Promise<void> {
    await this.storage.update<Card>('cards', card.id, card);
  }

  async deleteCard(id: number): Promise<void> {
    await this.storage.delete('cards', id);
  }

  async moveCard(cardId: number, targetListId: number, targetPosition: number): Promise<void> {
    console.log(`CardService.moveCard: Moving card ${cardId} to list ${targetListId} at position ${targetPosition}`);
    
    const card = await this.storage.findById<Card>('cards', cardId);
    if (!card) throw new Error(`Card with id ${cardId} not found`);
    
    console.log(`Found card: ${card.title}, current list: ${card.listId}, current position: ${card.position}`);
    
    const sourceListId = card.listId;
    
    // If moving to a different list, update the card's listId
    if (sourceListId !== targetListId) {
      console.log(`Moving card between lists: ${sourceListId} -> ${targetListId}`);
      // Get all cards in the target list
      const targetListCards = await this.storage.findWhere<Card>('cards', 'listId', targetListId);
      
      // Update positions of cards in target list that will be shifted down
      for (const targetCard of targetListCards) {
        if (targetCard.position >= targetPosition) {
          await this.storage.update<Card>('cards', targetCard.id, {
            ...targetCard,
            position: targetCard.position + 1
          });
        }
      }
      
      // Get all cards in the source list
      const sourceListCards = await this.storage.findWhere<Card>('cards', 'listId', sourceListId);
      
      // Update positions of cards in source list that will be shifted up
      for (const sourceCard of sourceListCards) {
        if (sourceCard.id !== cardId && sourceCard.position > card.position) {
          await this.storage.update<Card>('cards', sourceCard.id, {
            ...sourceCard,
            position: sourceCard.position - 1
          });
        }
      }
      
      // Update the moved card
      await this.storage.update<Card>('cards', cardId, {
        ...card,
        listId: targetListId,
        position: targetPosition
      });
    } else {
      console.log(`Moving card within same list: ${sourceListId}, from position ${card.position} to ${targetPosition}`);
      // Moving within the same list
      const listCards = await this.storage.findWhere<Card>('cards', 'listId', sourceListId);
      console.log(`List has ${listCards.length} cards`);
      
      if (targetPosition > card.position) {
        console.log('Moving down - shifting cards up');
        // Moving down - shift cards up
        for (const listCard of listCards) {
          if (listCard.id !== cardId && 
              listCard.position > card.position && 
              listCard.position <= targetPosition) {
            console.log(`Shifting card ${listCard.title} from position ${listCard.position} to ${listCard.position - 1}`);
            await this.storage.update<Card>('cards', listCard.id, {
              ...listCard,
              position: listCard.position - 1
            });
          }
        }
      } else if (targetPosition < card.position) {
        console.log('Moving up - shifting cards down');
        // Moving up - shift cards down
        for (const listCard of listCards) {
          if (listCard.id !== cardId && 
              listCard.position >= targetPosition && 
              listCard.position < card.position) {
            console.log(`Shifting card ${listCard.title} from position ${listCard.position} to ${listCard.position + 1}`);
            await this.storage.update<Card>('cards', listCard.id, {
              ...listCard,
              position: listCard.position + 1
            });
          }
        }
      }
      
      // Update the moved card
      console.log(`Updating moved card ${card.title} to position ${targetPosition}`);
      await this.storage.update<Card>('cards', cardId, {
        ...card,
        position: targetPosition
      });
    }
    
    console.log(`Card ${cardId} move completed`);
  }

  async addComment(cardId: string | number, text: string): Promise<any> {
    const commentData = {
      text,
      createdAt: new Date(),
      createdBy: { id: 1, username: 'system', email: 'system@example.com' }
    };
    
    // Note: We need to extend the Comment interface to include cardId or use a different approach
    // For now, we'll store comments with a reference to the card
    const comment = await this.storage.insert<any>('comments', { 
      ...commentData, 
      cardId: typeof cardId === 'string' ? parseInt(cardId) : cardId 
    });
    return comment;
  }

  async reset(): Promise<void> {
    if ('reset' in this.storage && typeof this.storage.reset === 'function') {
      await this.storage.reset();
    }
  }
}
