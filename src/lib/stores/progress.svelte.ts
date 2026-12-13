import { load, save } from './storage';

const QUIZ_KEY = 'jhb:quiz';

class Progress {
	/** self-check answers: question id → whether the first try was right */
	quiz = $state<Record<string, boolean>>({});

	init() {
		this.quiz = load<Record<string, boolean>>(QUIZ_KEY, {});
	}

	answer(id: string, right: boolean) {
		if (id in this.quiz) return;
		this.quiz = { ...this.quiz, [id]: right };
		save(QUIZ_KEY, this.quiz);
	}

	resetQuiz(prefix: string) {
		this.quiz = Object.fromEntries(Object.entries(this.quiz).filter(([k]) => !k.startsWith(prefix)));
		save(QUIZ_KEY, this.quiz);
	}
}

export const progress = new Progress();
