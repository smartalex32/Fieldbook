// Equations load separately, so one that arrives late moves every position after it.
// Mark each button as it is reached: the check then stays on it, and late ones are still visited.
export async function* eachEquation(page, equations) {
  const waiting = equations.and(page.locator(':not([data-equation-visit])'));
  for (let visit = 0; await waiting.count(); visit++) {
    await waiting.first().evaluate((button, id) => button.setAttribute('data-equation-visit', id), String(visit));
    yield page.locator(`[data-equation-visit="${visit}"]`);
  }
}
