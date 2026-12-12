// Widget plumbing: a deck of examples with 🎲 다른 예시 (the next example, in order),
// and a helper that turns an example into something the player can play.

import type { PlaySource } from '#lib/stores/player.svelte.ts';
import { parseKey, type Key } from '#lib/theory/progression.ts';
import { arrange, visible, type ArrangeOptions, type Example } from './example';

export class Deck {
	i = $state(0);
	readonly examples: Example[];

	constructor(examples: Example[]) {
		this.examples = visible(examples);
	}

	get current(): Example {
		return this.examples[this.i];
	}

	get label() {
		return `${this.i + 1}/${this.examples.length}`;
	}

	/** The next example in the set's order, back to the first after the last. */
	next() {
		this.i = (this.i + 1) % this.examples.length;
	}
}

export function exampleSource(id: string, ex: Example, opts: Omit<ArrangeOptions, 'key'> = {}, title?: string): PlaySource {
	return {
		id,
		content: ex.id,
		title: title ?? ex.tune?.title ?? ex.title,
		style: opts.style ?? ex.style,
		usualKey: parseKey(ex.key),
		tempo: ex.tempo,
		build: (key: Key) => arrange(ex, { ...opts, key }).seq
	};
}
