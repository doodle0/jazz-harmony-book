<script lang="ts">
	// ★ ii-V-I Voicing Explorer (guide §1): major/minor, for either root-position shells
	// (A = 1-3-7, B = 1-7-3; single forms or A·B·A / B·A·B) or four-note rootless voicings
	// (A·B·A / B·A·B only: the shell card already shows why to alternate). The rootless card
	// can play just its 3rd and 7th under the same progression, so the upper notes (9, 13, 5)
	// are heard being added. This stands in for the plan's separate guide-tone line widget.
	// The ladder shows every voice moving by step; the ø7 ninth toggle plays the
	// textbook ♭9 (which rubs against the root) against the ♮9. The basic meaning of a
	// tension is a prerequisite, so 9 and 13 are called 텐션; ch.1 hasn't taught avoid notes yet,
	// so the clashing ♭9 is "부딪치는 음", not 기피음.
	import data from '#lib/data/examples/ii-v-i.json';
	import WidgetCard from '#lib/components/WidgetCard.svelte';
	import PianoKeys, { type KeyMark } from '#lib/components/PianoKeys.svelte';
	import VoiceLadder from '#lib/components/VoiceLadder.svelte';
	import Segmented from '#lib/components/Segmented.svelte';
	import HearButton from '#lib/components/HearButton.svelte';
	import ShuffleButton from '#lib/components/ShuffleButton.svelte';
	import { Deck, exampleSource } from '#lib/music/deck.svelte.ts';
	import { arrange, type Example } from '#lib/music/example.ts';
	import { player } from '#lib/stores/player.svelte.ts';
	import { settings } from '#lib/stores/settings.svelte.ts';
	import { parseKey, type Key } from '#lib/theory/progression.ts';
	import { noteLabel } from '#lib/theory/labels.ts';
	import type { Voicing, VoicingStyle } from '#lib/theory/voicing.ts';

	let { mode: initialMode = 'major', kind = 'rootless' }: { mode?: 'major' | 'minor'; kind?: 'rootless' | 'shell' } = $props();

	const id = $props.id();
	const deck = new Deck(data.examples as Example[]);
	// svelte-ignore state_referenced_locally
	const shell = kind === 'shell';

	// svelte-ignore state_referenced_locally
	let mode = $state<'major' | 'minor'>(initialMode);
	// the guide alternates A·B·A in major and B·A·B in minor (rootless)
	const guideForm = (m: 'major' | 'minor') => (m === 'minor' && !shell ? 'BAB' : 'ABA');
	// svelte-ignore state_referenced_locally
	let form = $state<'A' | 'B' | 'ABA' | 'BAB'>(guideForm(initialMode));
	let ninth = $state<'none' | 'b9' | '9'>('none');
	/** rootless card: the full four-note voicing, or only its 3rd and 7th */
	let layer = $state<'full' | 'guide'>('full');
	const isGuide = (degree: string) => /^(b?3|b{0,2}7|6)$/.test(degree);
	const guideOnly = (vs: Voicing[]): Voicing[] => vs.map((v) => ({ ...v, notes: v.notes.filter((n) => isGuide(n.degree)) }));

	let ex = $derived(deck.current);
	let usual = $derived.by(() => {
		const k = parseKey(ex.key);
		return { tonic: k.tonic, minor: mode === 'minor' } satisfies Key;
	});
	let key = $derived(player.keyFor(id, usual, ex.id));
	let opts = $derived({
		variant: mode,
		voicing: (form === 'A' || form === 'B' ? form : 'alternate') as VoicingStyle,
		voiceOptions: {
			startForm: form === 'BAB' ? ('B' as const) : ('A' as const),
			// both kinds place by the 3rd or 7th (G3–A4 by default, as low as fits), so the root of a shell follows
			...(shell ? { family: 'shell' as const } : { halfDimNinth: ninth })
		}
	});
	let guide = $derived(!shell && layer === 'guide');
	let full = $derived(arrange(ex, { ...opts, key }));
	let arranged = $derived(guide ? { ...full, voicings: guideOnly(full.voicings) } : full);
	let playing = $derived(player.isPlaying(id));
	let shown = $derived(playing && player.mark >= 0 ? player.mark : 0);
	let shownForm = $derived(arranged.voicings[shown].form);
	// the voicings move register with the key, so the keyboard follows them (from a C or F up to an E or B);
	// on the rootless card it spans the full voicing, so "3·7만" doesn't move the keys
	let range = $derived.by(() => {
		const all = full.voicings.flatMap((v) => v.notes.map((n) => n.midi));
		let low = Math.min(...all) - 1;
		let high = Math.max(...all) + 1;
		// the ladder keeps the same scale too, so the 3rd and 7th stay put across layers
		const ladder = shell ? undefined : { lo: low, hi: high };
		while (![0, 5].includes(low % 12)) low--;
		while (![4, 11].includes(high % 12)) high++;
		return { low, high, ladder };
	});

	let marks = $derived.by(() => {
		const out: Record<number, KeyMark> = {};
		for (const n of arranged.voicings[shown].notes) {
			const guide = /^(b?3|b{0,2}7|6)$/.test(n.degree);
			const avoid = n.degree === 'b9' && arranged.chords[shown].chord.quality === 'halfDim7';
			out[n.midi] = {
				// the 5th on top of a rootless -7 / Δ7 / ø7 is a chord tone, not a tension
				kind: avoid ? 'avoid' : n.degree === '1' ? 'root' : guide ? 'chord' : /^[b#]?5$/.test(n.degree) ? 'character' : 'tension',
				label: noteLabel(settings.labels, n.pitch, n.degree, key.tonic)
			};
		}
		return out;
	});

	function source() {
		const src = { ...exampleSource(id, ex, opts), usualKey: usual };
		if (!guide) return src;
		// voiced in each key the player asks for, then thinned to the 3rd and 7th
		const o = opts;
		const e = ex;
		return { ...src, build: (k: Key) => arrange(e, { ...o, key: k, voicings: guideOnly(arrange(e, { ...o, key: k }).voicings) }).seq };
	}

	function refresh() {
		player.update(source());
	}

	function shuffle() {
		const was = playing;
		deck.next();
		if (was) player.play(source());
	}
</script>

<WidgetCard
	title={shell ? '셸 보이싱 ii-V-I' : 'ii-V-I 보이싱 탐험기'}
	kicker={shell ? '근음 + 3도 + 7도' : '근음 없는 4음 보이싱'}
	color={shell ? 'var(--sky)' : 'var(--teal)'}
	example={ex}
	summary={shell
		? '1-3-7과 1-7-3을 번갈아 쓰면 3도와 7도가 제자리에 머물거나 반음 내려가며 다음 코드로 이어집니다. 3도와 7도가 위아래로 자리를 바꾸는 이 움직임이 가이드톤 라인입니다.'
		: 'A·B·A로 번갈아 쓰면 네 성부가 모두 반음이나 온음으로만 움직입니다. "3·7만"과 바꿔 들으며 텐션이 더하는 색을 들어 보세요.'}
>
	<div class="flex flex-wrap gap-2">
		<Segmented
			label="장조/단조"
			size="sm"
			bind:value={mode}
			onchange={() => {
				if (form === 'ABA' || form === 'BAB') form = guideForm(mode);
				refresh();
			}}
			options={[
				{ value: 'major', label: '메이저 ii-V-I' },
				{ value: 'minor', label: '마이너 ii-V-i', color: 'var(--plum)' }
			]}
		/>
		<Segmented
			label="보이싱"
			size="sm"
			bind:value={form}
			onchange={refresh}
			options={[
				...(shell
					? [
							{ value: 'A' as const, label: 'A 폼 (1-3-7)' },
							{ value: 'B' as const, label: 'B 폼 (1-7-3)' }
						]
					: []),
				{ value: 'ABA', label: 'A·B·A 교대' },
				{ value: 'BAB', label: 'B·A·B 교대' }
			]}
		/>
		{#if !shell}
			<Segmented
				label="치는 음"
				size="sm"
				bind:value={layer}
				onchange={refresh}
				options={[
					{ value: 'guide', label: '3·7만', color: 'var(--sky)' },
					{ value: 'full', label: '4음 (+위쪽 음)' }
				]}
			/>
		{/if}
		{#if mode === 'minor' && !shell && layer === 'full'}
			<Segmented
				label="iiø7의 9도"
				size="sm"
				bind:value={ninth}
				onchange={refresh}
				options={[
					{ value: 'none', label: '9 없음 (정석)' },
					{ value: 'b9', label: '♭9 (근음과 부딪침)', color: 'var(--tomato)' },
					{ value: '9', label: '♮9 (모던)', color: 'var(--sky)' }
				]}
			/>
		{/if}
	</div>

	<div class="mt-3 rounded-2xl border-2 border-ink bg-paper-2 p-2">
		<VoiceLadder
			chords={arranged.chords}
			voicings={arranged.voicings}
			active={playing ? player.mark : -1}
			span={range.ladder}
			labelOf={(c, j) => {
				const n = arranged.voicings[c].notes[j];
				return noteLabel(settings.labels, n.pitch, n.degree, key.tonic);
			}}
		/>
	</div>

	<div class="mt-3 flex items-center gap-2 text-sm font-bold" aria-live="polite">
		<span class="font-display text-lg">{arranged.chords[shown].symbol}</span>
		{#if shownForm}
			<span class="rounded-full border-2 border-ink px-2.5 py-0.5" style:background={shownForm === 'A' ? 'var(--mustard)' : 'var(--sky)'} style:color="var(--on-color)">
				{shownForm} 폼
			</span>
			<span class="text-ink-soft">{shownForm === 'A' ? '3도가 7도보다 아래' : '7도가 3도보다 아래'}</span>
		{/if}
	</div>
	<div class="mt-2">
		<PianoKeys low={range.low} high={range.high} {marks} names={{ chord: '3도·7도', tension: '텐션 (9·13)', character: '5도', avoid: '부딪치는 음' }} onTap={(m) => player.tap('piano', [m])} />
	</div>

	{#snippet controls()}
		<HearButton {playing} loading={player.loading && player.isActive(id)} onclick={() => (playing ? player.stop() : player.play(source()))} />
		<ShuffleButton onclick={shuffle} count={deck.label} />
	{/snippet}
</WidgetCard>
