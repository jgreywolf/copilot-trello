import { json } from '@sveltejs/kit';
import { boardService } from '$lib/server/boardService';

export async function POST({ request }) {
  const board = await request.json();
  await boardService.updateBoard(board);
  return json({ success: true });
}
