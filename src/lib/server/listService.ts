import { supabase } from './supabaseClient';
import type { List } from '../client/models/models';

export const listService = {
  async getLists(boardId: number): Promise<List[]> {
    const { data, error } = await supabase.from('lists').select('*').eq('board_id', boardId);
    if (error) throw error;
    return data || [];
  },
  async updateList(list: List): Promise<void> {
    const { error } = await supabase.from('lists').upsert(list);
    if (error) throw error;
  },
};
