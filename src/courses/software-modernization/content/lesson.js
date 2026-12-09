export const lesson = fields => ({ markdown: true, illustration: false, ...fields });
export const reading = fields => lesson({ intro: true, questions: [], ...fields });
export const explanation = (title, text) => ({ title, text });
export const practice = (prompt, answer) => ({ prompt, answer });
