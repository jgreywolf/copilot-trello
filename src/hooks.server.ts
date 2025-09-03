import 'dotenv/config';
import type { Handle } from '@sveltejs/kit';
import { InMemoryStorage } from '$lib/server/storage/InMemoryStorage';
import { SupabaseStorage } from '$lib/server/storage/SupabaseStorage';
import { BoardService } from '$lib/server/boardService';
import { ListService } from '$lib/server/listService';
import { CardService } from '$lib/server/cardService';
import { UserService } from '$lib/server/userService';

// Create persistent storage instances (singleton pattern)
let persistentInMemoryStorage: InMemoryStorage | null = null;
let persistentSupabaseStorage: SupabaseStorage | null = null;

export const handle: Handle = async ({ event, resolve }) => {
  const useMock = process.env.VITE_USE_MOCK === 'true' || process.env.NODE_ENV === 'test';

  // Create or reuse storage instance based on environment
  let storage;
  if (useMock) {
    if (!persistentInMemoryStorage) {
      persistentInMemoryStorage = new InMemoryStorage();
    }
    storage = persistentInMemoryStorage;
  } else {
    if (!persistentSupabaseStorage) {
      persistentSupabaseStorage = new SupabaseStorage();
    }
    storage = persistentSupabaseStorage;
  }

  // Create services using the chosen storage
  event.locals.boardService = new BoardService(storage);
  event.locals.listService = new ListService(storage);
  event.locals.cardService = new CardService(storage);
  event.locals.userService = new UserService(storage);

  return resolve(event);
};
