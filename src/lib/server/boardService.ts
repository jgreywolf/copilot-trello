import { supabase } from './supabaseClient';
import type { Board } from '../client/models/models';

export const boardService = {
  async getBoards(): Promise<Board[]> {
    const { data, error } = await supabase.from('boards').select('*');
    if (error) throw error;
    return data || [];
  },
  async getBoard(id: number): Promise<Board | null> {
    const { data, error } = await supabase.from('boards').select('*').eq('id', id).single();
    if (error) throw error;
    return data || null;
  },
  async updateBoard(board: Board): Promise<void> {
    const { error } = await supabase.from('boards').upsert(board);
    if (error) throw error;
  },
  async deleteBoard(id: number): Promise<void> {
    const { error } = await supabase.from('boards').delete().eq('id', id);
    if (error) throw error;
  },
};
