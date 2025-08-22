import { boardService } from '$lib/server/boardService';
import type { Board } from '$lib/client/models/models';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
  const id = Number(params.id);
  const board = await boardService.getBoard(id);
  return { board };
};
