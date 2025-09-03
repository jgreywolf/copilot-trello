import type { Board } from '$lib/models';
import type { PageServerLoad } from './$types';
import type { RequestEvent } from '@sveltejs/kit';
import type { BoardService } from '$lib/server/boardService';

export const load: PageServerLoad = async (event: RequestEvent) => {
  const id = Number(event.params.id);
  const boardService = event.locals.boardService as BoardService;
  const board = await boardService.getBoard(id);
  return { board };
};
