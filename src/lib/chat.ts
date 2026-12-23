/** Sends the visitor's questions so far, oldest first, and resolves to the reply as HTML. Never throws. */
export async function ask(questions: string[]): Promise<string> {
	try {
		const res = await fetch('/api/chat', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				messages: questions.map((content) => ({ role: 'user', content }))
			})
		});
		return (await res.json()).reply || 'no response';
	} catch {
		return 'connection error';
	}
}
