
<script lang="ts" runes>
import { mockService } from '$lib/mockService';
import type { Board, List } from '$lib/models';

export const load = ({ params }) => {
  const id = Number(params.id);
  const board = mockService.getBoard(id);
  return { board };
};
</script>


{#if board}
  <h1>{board.title}</h1>
  <div style="display: flex; gap: 2em;">
    {#each board.lists as list}
      <div style="min-width: 250px; background: #f8f8f8; padding: 1em; border-radius: 8px;">
        <h2>{list.name}</h2>
        <ul>
          {#each list.cards as card}
            <li style="margin-bottom: 1em; border: 1px solid #ccc; padding: 0.5em; border-radius: 4px;">
              <strong>{card.title}</strong>
              <div>{card.description}</div>
              <div style="font-size: 0.9em; color: #888;">Created by: {card.createdBy.username}</div>
              {#if card.dueDate}
                <div style="font-size: 0.9em; color: #d00;">Due: {card.dueDate.toLocaleDateString()}</div>
              {/if}
              {#if card.labels.length}
                <div style="margin-top: 0.5em;">
                  {#each card.labels as label}
                    <span style="background: {label.color}; color: #fff; padding: 0.2em 0.5em; border-radius: 4px; margin-right: 0.3em; font-size: 0.85em;">
                      {label.name}
                    </span>
                  {/each}
                </div>
              {/if}
            </li>
          {/each}
        </ul>
      </div>
    {/each}
  </div>
{:else}
  <p>Board not found.</p>
{/if}
