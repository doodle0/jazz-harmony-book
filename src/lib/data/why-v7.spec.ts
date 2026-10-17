// Why V7 Pulls is about the tritone resolving: in every example and key, the V7's 3rd
// must step up to the root and its 7th down to the 3rd, as the widget's arrows show.
import { it, expect } from 'vitest';
import data from '#lib/data/examples/why-v7.json';
import { arrange, type Example } from '#lib/music/example.ts';
import { allKeys } from '#lib/theory/progression.ts';

it.each(data.examples.map((e) => [e.id, e] as const))('%s resolves the tritone in every key', (_, ex) => {
	for (const key of allKeys(false)) {
		// the widget's voice window (E3–E5 keyboard)
		const a = arrange(ex as Example, { key, variant: 'V7', voiceOptions: { low: 53, high: 64 } });
		const i = a.chords.findIndex((c) => c.symbol !== a.chords[0].symbol);
		const v = a.voicings[i - 1].notes;
		const t = a.voicings[i].notes.map((n) => n.midi);
		expect(t).toContain(v.find((n) => n.degree === '3')!.midi + 1);
		expect(t).toContain(v.find((n) => n.degree === 'b7')!.midi - 1);
	}
});
