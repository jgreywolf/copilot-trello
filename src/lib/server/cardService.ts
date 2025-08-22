import { supabase } from './supabaseClient';
import type { Card } from '../client/models/models';

export const cardService = {
  async getCards(listId: number): Promise<Card[]> {
    const { data, error } = await supabase.from('cards').select('*').eq('list_id', listId);
    if (error) throw error;
    return data || [];
  },
  async updateCard(card: Card): Promise<void> {
    const { error } = await supabase.from('cards').upsert(card);
    if (error) throw error;
  },
};
