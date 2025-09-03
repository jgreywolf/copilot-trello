// Storage abstraction interface for data persistence
export interface StorageInterface {
  // Generic CRUD operations
  findAll<T>(table: string): Promise<T[]>;
  findById<T>(table: string, id: number): Promise<T | null>;
  findWhere<T>(table: string, field: string, value: any): Promise<T[]>;
  insert<T>(table: string, data: Omit<T, 'id'>): Promise<T>;
  update<T>(table: string, id: number, data: Partial<T>): Promise<T>;
  delete(table: string, id: number): Promise<void>;
  
  // Batch operations
  insertMany<T>(table: string, data: Omit<T, 'id'>[]): Promise<T[]>;
  updateMany<T>(table: string, updates: { id: number; data: Partial<T> }[]): Promise<T[]>;
  
  // Complex queries
  findWithRelations<T>(table: string, id: number, relations: string[]): Promise<T | null>;
  query<T>(sql: string, params?: any[]): Promise<T[]>;
  
  // Optional utility methods
  reset?(): Promise<void>;
}
