<script lang="ts">
	/** A word on keyboard keys, typed in one by one. Decorative: the heading around it carries the aria-label. */
	let { text }: { text: string } = $props();
</script>

<span class="cut" aria-hidden="true">
	{#each text as letter, i (i)}<i style="--n: {i}">{letter}</i>{/each}
</span>
