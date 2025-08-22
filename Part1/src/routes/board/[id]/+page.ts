import { mockService } from '$lib/mockService';
import type { Board } from '$lib/models';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
  const id = Number(params.id);
  const board = mockService.getBoard(id);
  return { board };
};
