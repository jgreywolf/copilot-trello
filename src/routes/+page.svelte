<script lang="ts">
import type { Board } from '$lib/client/models/models';
import { goto } from '$app/navigation';

let { data } = $props<{ data: { boards: Board[] } }>();
let boards = $derived(data.boards);

function openBoard(id: number) {
	goto(`/board/${id}`);
}
</script>

<h1>Boards</h1>
<ul style="list-style: none; padding: 0;">
	{#each boards as board}
		<li style="margin-bottom: 1em; padding: 1em; border: 1px solid #ddd; border-radius: 8px; background: #f9f9f9;">
			<button 
				onclick={() => openBoard(board.id)} 
				style="
					background: none; 
					border: none; 
					font-size: 1.2em; 
					color: #007bff; 
					cursor: pointer; 
					text-decoration: underline;
					padding: 0;
					font-weight: bold;
				"
			>
				{board.title}
			</button>
			<span style="margin-left: 1em; color: #888; font-size: 0.9em;">{board.lists.reduce((sum: number, list: any) => sum + list.cards.length, 0)} cards</span>
		</li>
	{/each}
</ul>
