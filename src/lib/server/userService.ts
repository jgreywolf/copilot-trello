import { supabase } from './supabaseClient';
import type { User } from '../client/models/models';

export const userService = {
  async getUsers(): Promise<User[]> {
    const { data, error } = await supabase.from('users').select('*');
    if (error) throw error;
    return data || [];
  },
};
