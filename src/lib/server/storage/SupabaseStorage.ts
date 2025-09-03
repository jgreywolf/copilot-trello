import type { StorageInterface } from './StorageInterface';
import { supabase } from '../supabaseClient';
import type { Board, List, Card } from '../../models';

// Supabase storage implementation
export class SupabaseStorage implements StorageInterface {
  async findAll<T>(table: string): Promise<T[]> {
    const { data, error } = await supabase.from(table).select('*');
    if (error) throw error;
    return data || [];
  }

  async findById<T>(table: string, id: number): Promise<T | null> {
    const { data, error } = await supabase.from(table).select('*').eq('id', id).single();
    if (error) {
      if (error.code === 'PGRST116') return null; // No rows returned
      throw error;
    }
    return data;
  }

  async findWhere<T>(table: string, field: string, value: any): Promise<T[]> {
    const { data, error } = await supabase.from(table).select('*').eq(field, value);
    if (error) throw error;
    return data || [];
  }

  async insert<T>(table: string, data: Omit<T, 'id'>): Promise<T> {
    const { data: result, error } = await supabase.from(table).insert(data).select().single();
    if (error) throw error;
    return result;
  }

  async update<T>(table: string, id: number, data: Partial<T>): Promise<T> {
    const { data: result, error } = await supabase.from(table)
      .update(data)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return result;
  }

  async delete(table: string, id: number): Promise<void> {
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) throw error;
  }

  async insertMany<T>(table: string, data: Omit<T, 'id'>[]): Promise<T[]> {
    const { data: result, error } = await supabase.from(table).insert(data).select();
    if (error) throw error;
    return result || [];
  }

  async updateMany<T>(table: string, updates: { id: number; data: Partial<T> }[]): Promise<T[]> {
    const results: T[] = [];
    // Supabase doesn't have native bulk update, so we do individual updates
    for (const update of updates) {
      const result = await this.update<T>(table, update.id, update.data);
      results.push(result);
    }
    return results;
  }

  async findWithRelations<T>(table: string, id: number, relations: string[]): Promise<T | null> {
    if (table === 'boards' && relations.includes('lists')) {
      const { data, error } = await supabase
        .from('boards')
        .select(`
          *,
          lists (
            *,
            cards (*)
          )
        `)
        .eq('id', id)
        .single();
      
      if (error) {
        if (error.code === 'PGRST116') return null;
        throw error;
      }
      return data;
    }

    if (table === 'lists' && relations.includes('cards')) {
      const { data, error } = await supabase
        .from('lists')
        .select(`
          *,
          cards (*)
        `)
        .eq('id', id)
        .single();
      
      if (error) {
        if (error.code === 'PGRST116') return null;
        throw error;
      }
      return data;
    }

    // Default to simple find if no specific relations handled
    return this.findById<T>(table, id);
  }

  async query<T>(sql: string, params?: any[]): Promise<T[]> {
    // For complex queries, use Supabase RPC or raw SQL
    const { data, error } = await supabase.rpc('execute_sql', { 
      sql_query: sql, 
      parameters: params 
    });
    if (error) throw error;
    return data || [];
  }
}
