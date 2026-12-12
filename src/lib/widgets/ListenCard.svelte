<script lang="ts">
	// Listen card: progressions shown as chord strips, each with its own ▶, the sounding
	// chord lit. For hearing forms side by side when the point is not an A/B change
	// (that is DeviceAB). Each example's `variants` are the rows; 🎲 moves to the next
	// example. All rows share the key, so they transpose together.
	import { untrack } from 'svelte';
	import { Play, Square, LoaderCircle } from '@lucide/svelte';
	import WidgetCard from '#lib/components/WidgetCard.svelte';
	import ChordStrip from '#lib/components/ChordStrip.svelte';
	import ShuffleButton from '#lib/components/ShuffleButton.svelte';
	import { Deck, exampleSource } from '#lib/music/deck.svelte.ts';
	import { arrange, type ExampleSet } from '#lib/music/example.ts';
	import { player } from '#lib/stores/player.svelte.ts';
	import { settings } from '#lib/stores/settings.svelte.ts';
	import { parseKey } from '#lib/theory/progression.ts';
	import { t } from '#lib/messages/index.ts';

	const sets = import.meta.glob<ExampleSet>('../data/examples/*.json', { eager: true, import: 'default' });

	let { set: setId, color = 'var(--teal)', kicker = '들어 보기' }: { set: string; color?: string; kicker?: string } = $props();

	const id = $props.id();
	// the set is fixed for the widget's lifetime
	const wanted = untrack(() => setId);
	const data = Object.values(sets).find((s) => s.concept === wanted);
	if (!data) throw new Error(`No example set "${wanted}"`);
	const deck = new Deck(data.examples);

	const COLORS = ['var(--sky)', 'var(--tomato)', 'var(--plum)', 'var(--leaf)'];

	let ex = $derived(deck.current);
	let key = $derived(player.keyFor(id, parseKey(ex.key), ex.id));
	let rows = $derived(
		Object.entries(ex.variants ?? {}).map(([k, variant]) => ({
			k,
			label: variant.label,
			chords: arrange(ex, { key, variant: k, voicing: settings.voicing }).chords
		}))
	);
	/** the row last started here; it sounds while the player is on this widget */
	let row = $state('');
	let playing = $derived(player.isPlaying(id));

	function source(k: string) {
		return exampleSource(id, ex, { variant: k, voicing: settings.voicing }, `${data!.title} · ${ex.variants?.[k]?.label ?? ''}`);
	}

	function toggle(k: string) {
		if (playing && row === k) return player.stop();
		row = k;
		player.play(source(k));
	}

	function shuffle() {
		const was = playing;
		deck.next();
		if (was && ex.variants?.[row]) player.play(source(row));
	}
</script>

<WidgetCard title={data.title} {kicker} {color} example={ex} summary={data.summary}>
	<div class="grid gap-3">
		{#each rows as r, i (r.k)}
			{@const on = playing && row === r.k}
			<div class="rounded-2xl border-2 border-ink bg-paper-2 p-2.5">
				<button
					type="button"
					class="mb-2 inline-flex items-center gap-2 rounded-full border-2 border-ink py-0.5 pr-3 pl-0.5 text-sm font-bold shadow-[2px_2px_0_var(--shadow)] transition-transform active:translate-x-px active:translate-y-px"
					style:background={on ? 'var(--mustard)' : 'var(--card)'}
					aria-pressed={on}
					aria-label="{r.label} {on ? t('play.stop') : t('play.hear')}"
					onclick={() => toggle(r.k)}
				>
					<span class="grid size-7 place-items-center rounded-full border-2 border-ink text-on-color" style:background={COLORS[i % COLORS.length]}>
						{#if on && player.loading}
							<LoaderCircle size={14} class="animate-[spin_0.9s_linear_infinite]" />
						{:else if on}
							<Square size={11} fill="currentColor" />
						{:else}
							<Play size={13} fill="currentColor" />
						{/if}
					</span>
					{r.label}
				</button>
				<ChordStrip chords={r.chords} active={on ? player.mark : -1} />
			</div>
		{/each}
	</div>
	{#if ex.note}<p class="mt-2 text-sm text-ink-soft">💬 {ex.note}</p>{/if}

	{#snippet controls()}
		<ShuffleButton onclick={shuffle} count={deck.label} />
	{/snippet}
</WidgetCard>
