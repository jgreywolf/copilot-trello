import { json } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import type { BoardService } from '$lib/server/boardService';

export async function POST(event: RequestEvent) {
  const board = await event.request.json();
  const boardService = event.locals.boardService as BoardService;
  await boardService.updateBoard(board);
  return json({ success: true });
}
