import type { PageServerLoad } from './$types';
import type { RequestEvent } from '@sveltejs/kit';
import type { BoardService } from '$lib/server/boardService';

export const load: PageServerLoad = async (event: RequestEvent) => {
  const boardService = event.locals.boardService as BoardService;
  const boards = await boardService.getBoards();
  return { boards };
};
