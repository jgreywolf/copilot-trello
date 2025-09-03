<script lang="ts">
import type { Board } from '$lib/client/models/models';
import { goto } from '$app/navigation';

let { data } = $props<{ data: { boards: Board[] } }>();
let boards = $derived(data.boards);
let showCreateBoard = $state(false);
let newBoardTitle = $state('');

function openBoard(id: number) {
	goto(`/board/${id}`);
}

async function createBoard() {
	if (!newBoardTitle.trim()) return;
	
	const response = await fetch('/api/boards', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ title: newBoardTitle.trim() })
	});
	
	if (response.ok) {
		const newBoard = await response.json();
		// Redirect to the new board
		goto(`/board/${newBoard.id}`);
	}
}

function cancelCreate() {
	showCreateBoard = false;
	newBoardTitle = '';
}

function handleCreateClick() {
	showCreateBoard = true;
}
</script>

<h1>Boards</h1>

{#if showCreateBoard}
	<div style="margin-bottom: 2em; padding: 1em; border: 1px solid #ddd; border-radius: 8px; background: #f0f8ff;">
		<h3>Create New Board</h3>
		<input 
			bind:value={newBoardTitle}
			data-testid="board-title"
			placeholder="Enter board title"
			style="width: 100%; margin-bottom: 1em; padding: 0.5em; border: 1px solid #ccc; border-radius: 4px;"
		/>
		<div>
			<button 
				data-testid="save-board"
				onclick={createBoard}
				style="margin-right: 1em; padding: 0.5em 1em; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;"
			>
				Create Board
			</button>
			<button 
				onclick={cancelCreate}
				style="padding: 0.5em 1em; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer;"
			>
				Cancel
			</button>
		</div>
	</div>
{:else}
	<button 
		data-testid="create-board"
		onclick={handleCreateClick}
		style="margin-bottom: 2em; padding: 0.75em 1.5em; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 1em;"
	>
		Create New Board
	</button>
{/if}
<ul style="list-style: none; padding: 0;">
	{#each boards as board}
		<li style="margin-bottom: 1em; padding: 1em; border: 1px solid #ddd; border-radius: 8px; background: #f9f9f9;">
			<a 
				href="/board/{board.id}"
				style="
					background: none; 
					border: none; 
					font-size: 1.2em; 
					color: #007bff; 
					cursor: pointer; 
					text-decoration: underline;
					padding: 0;
					font-weight: bold;
					display: inline;
				"
			>
				{board.title}
			</a>
			<span style="margin-left: 1em; color: #888; font-size: 0.9em;">{board.lists.reduce((sum: number, list: any) => sum + list.cards.length, 0)} cards</span>
		</li>
	{/each}
</ul>
