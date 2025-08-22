import { boardService } from '$lib/server/boardService';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
  const boards = await boardService.getBoards();
  return { boards };
};
