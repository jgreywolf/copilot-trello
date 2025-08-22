import { mockService } from '$lib/mockService';
import type { PageLoad } from './$types';

export const load: PageLoad = () => {
  const boards = mockService.getBoards();
  return { boards };
};
