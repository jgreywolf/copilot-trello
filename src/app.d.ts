// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
		namespace App {
			// interface Error {}
				interface Locals {
					boardService: import('$lib/server/boardService').BoardService;
					listService: import('$lib/server/listService').ListService;
					cardService: import('$lib/server/cardService').CardService;
					userService: import('$lib/server/userService').UserService;
				}
			// interface PageData {}
			// interface PageState {}
			// interface Platform {}
		}
}

export {};
