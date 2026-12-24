export default {
  "id": "rl-production",
  "title": "Reinforcement Learning & Production Engineering",
  "description": "Learn sequential decision-making and evaluate how models behave in production.",
  "units": [
    {
      "id": "reinforcement-learning",
      "title": "Sequential Decision Making",
      "lessons": [
        {
          "id": "rlprod-rl-mdp",
          "title": "Markov Decision Processes, Bellman Equations, and Q-Learning",
          "summary": "Model a sequence of decisions, connect current actions to later rewards and see how Q-learning updates an action estimate.",
          "outcome": "Describe a chain of decisions with states, actions and rewards, calculate a discounted return, explain how values pass back from later rewards, and carry out one Q-learning update.",
          "markdown": true,
          "concepts": [
            {
              "title": "Follow one decision into the next",
              "text": "Some choices pay off only later. Charging a battery now costs money, but it lets you sell energy this evening. **Reinforcement learning** is a way to learn such choices by trying them and collecting rewards.\n\nFour words come up all the time. In the battery example:\n* The **state** is what the controller can see, here how full the battery is.\n* An **action** is a choice, such as hold or release energy.\n* The **reward** is a number that says how good the last step was.\n* The **policy** is the rule for choosing. It gives each possible action a chance in each state.\n\nOne run of three steps earns the rewards 2, 1 and 4. A reward that comes later usually counts for less. With a **discount factor** of 0.5, each step of waiting halves it. The **return** of the run is 2 + 0.5 × 1 + 0.25 × 4 = 3.5.\n\nThe same policy will not earn the same return every time. The **value** of a state is the average return when you start there and follow the policy. The later formulas use averages with chances as weights. [The lesson on probability](#course/ai-ml/foundations-math-prob) covers them."
            },
            {
              "title": "Markov Decision Processes (MDPs) and Discounted Return",
              "text": "A chess player who walks up to a game does not need its history. The position on the board is enough to choose a move. A state with this property is called **Markov**: together with the action, it tells you all that the past could tell you about what comes next.\n\nMany real sensors do not give such a state. A battery’s charge alone does not say whether it is warming up. Adding the temperature or a few recent readings can help.\n\nA **Markov decision process** (MDP) writes the whole problem down in five parts:\n* $\\mathcal{S}$, the possible states, and $\\mathcal{A}$, the possible actions.\n* $P(s' \\mid s, a)$, the chance of reaching state $s'$ after action $a$ in state $s$.\n* $R(s, a, s')$, the reward for that step.\n* $\\gamma$, the discount factor, from $0$ up to but not including $1$ for tasks that never end.\n\nThe agent chooses with its policy $\\pi(a \\mid s)$, the chance of action $a$ in state $s$. It tries to make the average **discounted return** $G_t$ as large as possible. After step $t$, the rewards are $R_{t+1}, R_{t+2}, \\dots$:\n\n$$\nG_t = \\sum_{k=0}^\\infty \\gamma^k R_{t+k+1} = R_{t+1} + \\gamma G_{t+1}\n$$\n\nThe second form says the same thing in fewer words: the return is the next reward plus the discounted return from there on. For the rewards 2, 1 and 4 with $\\gamma = 0.5$, the last step has a return of $4$, the one before $1 + 0.5 \\times 4 = 3$, and the first $2 + 0.5 \\times 3 = 3.5$."
            },
            {
              "title": "Value Functions and Bellman Equations",
              "text": "Suppose you know that a town is two hours from the coast. A village one hour further out must be three hours away. You did not have to measure the whole trip again. Values work in the same way: the value of a state follows from the next reward and the value of the next state. This link is called a **Bellman equation**.\n\n**Worked example.** With a low charge, the controller chooses “charge”. The discount factor is $0.9$.\n* With a chance of $80\\%$ the price is low. The reward is $1$ and the next state is worth $10$, so this case is worth $1 + 0.9 \\times 10 = 10$.\n* With a chance of $20\\%$ the price jumps. The reward is $-1$ and the next state is worth $5$, so this case is worth $-1 + 0.9 \\times 5 = 3.5$.\n\nThe value of charging here is the weighted average, $0.8 \\times 10 + 0.2 \\times 3.5 = 8.7$.\n\n**The value of a state.** $V^\\pi(s)$ is the average return when you start in state $s$ and follow policy $\\pi$. The formula averages over the actions that the policy may choose and then over the states that may follow:\n\n$$\nV^\\pi(s) = \\mathbb{E}_\\pi[G_t \\mid S_t = s] = \\sum_{a \\in \\mathcal{A}} \\pi(a \\mid s) \\sum_{s' \\in \\mathcal{S}} P(s' \\mid s, a) \\left[ R(s, a, s') + \\gamma V^\\pi(s') \\right]\n$$\n\n**The value of an action.** $Q^\\pi(s, a)$ fixes the first action and follows the policy afterwards. The $8.7$ above is such a value:\n\n$$\nQ^\\pi(s, a) = \\mathbb{E}_\\pi[G_t \\mid S_t = s, A_t = a] = \\sum_{s' \\in \\mathcal{S}} P(s' \\mid s, a) \\left[ R(s, a, s') + \\gamma \\sum_{a' \\in \\mathcal{A}} \\pi(a' \\mid s') Q^\\pi(s', a') \\right]\n$$\n\n**The best policy.** The best policy $\\pi^*$ always takes an action with the highest value. In its equation, the average over actions becomes a maximum:\n\n$$\nQ^*(s, a) = \\sum_{s' \\in \\mathcal{S}} P(s' \\mid s, a) \\left[ R(s, a, s') + \\gamma \\max_{a' \\in \\mathcal{A}} Q^*(s', a') \\right], \\qquad \\pi^*(s) = \\arg\\max_{a \\in \\mathcal{A}} Q^*(s, a)\n$$\n\nYou can solve this by repetition. Begin with zeros everywhere and apply the equation again and again. The value of a goal then spreads back, one step in each round."
            },
            {
              "title": "Model-Free Temporal-Difference Control: Q-Learning",
              "text": "The Bellman equation needs the chance of every next state. Often nobody knows those chances. You can still try an action and see what happens. Learning in this way is called **model-free**.\n\n**Q-learning** (Watkins, 1989) keeps a table with one number for each state and action, its current guess of the value. After every step it compares the old guess with a better one, the **target**. The target is the reward just received plus the discounted best value of the new state.\n\n**Worked example.** The old guess is $4.0$. The action earns $-1$ and leads to a state whose best action is worth $8.0$ and whose other action is worth $3.0$. The discount factor is $0.9$ and the learning rate is $0.5$:\n* Target: $-1 + 0.9 \\times 8.0 = 6.2$.\n* Surprise: $6.2 - 4.0 = 2.2$. This is the **temporal-difference error**.\n* New guess: $4.0 + 0.5 \\times 2.2 = 5.1$.\n\nIn symbols, with learning rate $\\alpha$ between $0$ and $1$:\n\n$$\nQ(s_t, a_t) \\leftarrow Q(s_t, a_t) + \\alpha \\Big[ \\underbrace{r_{t+1} + \\gamma \\max_{a'} Q(s_{t+1}, a')}_{\\text{TD Target } y_t} - Q(s_t, a_t) \\Big]\n$$\n\nIf the new state ends the run, there is no future, and the target is just the reward.\n\n**Try or trust?** An agent that always takes its best guess may never find something better. The **ε-greedy** rule takes a random action with a small chance $\\epsilon$, such as $10\\%$, and the best-looking action otherwise.\n\nThe target always uses the best next action, even when the agent then tries another one. Q-learning therefore learns about the best policy while it follows a more adventurous one. This is called **off-policy** learning.\n\n**Too many states for a table.** A **deep Q-network** (DQN; Mnih et al., 2015) replaces the table with a neural network, $Q_{\\boldsymbol{\\theta}}(s, a)$. Two additions keep the training steadier. It learns from a random mix of stored past steps, and it calculates targets with an older copy of the network that changes only now and then."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* For a task that never ends, $\\gamma = 1$ is best because the agent then cares about the whole future.\n  * *Correction:* With a reward of 1 at every step, the total grows without end, so two policies can both have an infinite return and cannot be compared. With $\\gamma = 0.9$ the total can never pass $1/(1 - 0.9) = 10$. In general, bounded rewards and a discount below 1 give a finite return, and repeated Bellman updates settle on one answer. Another choice for endless tasks is to maximise the average reward per step."
            }
          ],
          "lab": "lab-gridworld-qlearning",
          "labPrompt": "After 25 runs, only the squares near the goal look good. Press “Next run” or play, and watch the values move back towards the start. Then slide to 300 runs and compare exploration rates of 0% and 50%. Which one learns a good table but collects less?",
          "questions": [
            {
              "prompt": "A battery controller uses discount 0.90. Action A yields immediate reward 2.0 and leads to a state of optimal value 15.0. What is Action A's optimal Q-value?",
              "answer": "The Bellman expression gives $2.0+0.90(15.0)=15.5$."
            },
            {
              "prompt": "A battery controller discounts future value by 0.90. Action A gives reward 2.0 then value 15.0, and B gives reward 5.0 then value 11.0. Which action is optimal?",
              "answer": "A gives $2.0+0.90(15.0)=15.5$ and B gives $5.0+0.90(11.0)=14.9$. Choose A because its total discounted value is higher."
            },
            {
              "prompt": "Calculation (Single Q-Learning Step) · In an episodic navigation task (\\(\\gamma = 0.95\\), learning rate \\(\\alpha = 0.25\\)), an agent transitions from state \\(s_3\\) via action \\(a_{\\text{north}}\\) into a terminal goal state \\(s_{\\text{goal}}\\) (where future value is identically \\(0\\)). If the current estimate is \\(Q(s_3, a_{\\text{north}}) = 0.40\\) and the goal reward upon entering \\(s_{\\text{goal}}\\) is \\(r = +1.0\\), compute the updated Q-value \\(Q_{\\text{new}}(s_3, a_{\\text{north}})\\).",
              "answer": "* Because $s_{\\text{goal}}$ is terminal, $\\max_{a'} Q(s_{\\text{goal}}, a') = 0$, so the TD target is simply $y_t = r_{t+1} = 1.0$.\n* TD error: $\\delta_t = 1.0 - 0.40 = +0.60$.\n* Q-Learning update:\n\n  $$\n  Q_{\\text{new}}(s_3, a_{\\text{north}}) = 0.40 + 0.25(0.60) = 0.40 + 0.15 = 0.55\n  $$\n\n* *Interpretation:* The target for this terminal transition is the observed reward. The update moves the current estimate partway toward that target."
            }
          ],
          "sources": [
            {
              "label": "Sutton, R. S., & Barto, A. G. (2018). Reinforcement Learning: An Introduction (2nd ed.). MIT Press, Chapter 3 (Finite Markov Decision Processes) & Chapter 6.5 (Q-Learning).",
              "url": "https://mitpress.mit.edu/9780262039246/reinforcement-learning/"
            },
            {
              "label": "Mnih, V., Kavukcuoglu, K., Silver, D., et al. (2015). Human-Level Control through Deep Reinforcement Learning. Nature, 518, 529–533.",
              "url": "https://doi.org/10.1038/nature14236"
            }
          ]
        },
        {
          "id": "rlprod-rl-pg",
          "title": "Policy Gradients, Actor-Critic, and Proximal Policy Optimization (PPO)",
          "summary": "Train the probabilities of actions directly. See how a critic checks whether an action helped and why an update should stay small.",
          "outcome": "Explain how a reward raises or lowers the chance of an action, why a baseline steadies the learning, how a critic estimates the advantage, and how the clipped PPO objective limits each update.",
          "markdown": true,
          "concepts": [
            {
              "title": "Improve an action probability in small steps",
              "text": "The last lesson learned the value of every action and then took the best one. This lesson takes a more direct route. It adjusts the chances of the actions themselves: more of what worked, less of what did not.\n\nGo back to the battery. In one state, the policy chooses “hold” with a chance of 0.50. This time it holds, and the return is 4. A second model, the **critic**, had predicted 3 for this state. The difference, +1, is the **advantage**. The result was better than expected, so “hold” should become more likely.\n\n**Not too fast.** One good result may be luck. Suppose the update raises the chance to 0.65. The new chance divided by the old one is 0.65 ÷ 0.50 = 1.3. The method called **PPO** stops counting gains above a ratio of 1.2, a common setting. The credit for this sample is therefore 1.2 × 1 instead of 1.3 × 1.\n\nThis limit removes the reason to go further. It does not forbid it, because other samples move the same weights.\n\nRewards can come from a measurement, as here, or from a model of human preferences, as in [the lesson on alignment](#course/ai-ml/genai-aa-rlhf)."
            },
            {
              "title": "Policy Gradient Theorem and REINFORCE",
              "text": "A **policy gradient** says how to change the policy’s weights $\\boldsymbol{\\theta}$ so that the average return rises. Working with the chances directly is useful when there are very many actions, or when an action is a quantity such as a valve position. Finding the best entry in a table would then be slow or impossible.\n\n**One sample, one push.** Suppose the chances of three actions are $0.5$, $0.3$ and $0.2$. They come from three scores through softmax. The policy tries the first action, and it goes better than expected by $1$. The push on the scores is one for the action tried, minus all the chances:\n\n$$\n1 \\times \\left([1, 0, 0] - [0.5, 0.3, 0.2]\\right) = [0.5, -0.3, -0.2]\n$$\n\nThe tried action gains and the others lose. If the result had been worse than expected by $1$, every sign would be reversed. Multiply the push by the learning rate to get the update.\n\n**The general rule.** In a whole run, each action gets a push that depends on what came after it. Averaged over many runs, this gives the direction in which the expected return $J$ rises:\n\n$$\n\\nabla_{\\boldsymbol{\\theta}} J(\\boldsymbol{\\theta}) = \\mathbb{E}_{\\tau \\sim \\pi_{\\boldsymbol{\\theta}}} \\left[ \\sum_{t=0}^{T-1} \\nabla_{\\boldsymbol{\\theta}} \\ln \\pi_{\\boldsymbol{\\theta}}(a_t \\mid s_t) \\left( G_t - b(s_t) \\right) \\right]\n$$\n\n* $\\nabla_{\\boldsymbol{\\theta}} \\ln \\pi_{\\boldsymbol{\\theta}}(a_t \\mid s_t)$ is the direction that makes the chosen action more likely.\n* $G_t = \\sum_{k=t}^{T-1} \\gamma^{k-t} r_{k+1}$ is the discounted return from step $t$ on.\n* $b(s_t)$ is the **baseline**, the usual return from this state.\n\nThe method that uses sampled runs in this formula is called **REINFORCE**. It never needs to know how the environment works. The chances of the next states do not depend on $\\boldsymbol{\\theta}$, so they drop out when the logarithm is differentiated. As in most practical versions, this form leaves out an extra factor $\\gamma^t$ that the exact gradient of the discounted return would have.\n\n**Why subtract a baseline?** Say the same action returned 9, 10 and 11 in three tries. Without a baseline, all three push hard in the same direction, and luck decides which action is tried and pushed. After subtracting the usual 10, the pushes are −1, 0 and +1. The size of the random swings falls.\n\nThe average push does not change, as long as the baseline does not depend on the action. The chances always add up to 1, so the pushes caused by the baseline cancel: $b(s_t) \\nabla_{\\boldsymbol{\\theta}} \\sum_a \\pi_{\\boldsymbol{\\theta}}(a \\mid s_t) = b(s_t) \\nabla_{\\boldsymbol{\\theta}} 1 = \\mathbf{0}$."
            },
            {
              "title": "Actor-Critic and Generalized Advantage Estimation (GAE)",
              "text": "A tennis player improves faster with a coach who says “that was better than your usual shot”. Many methods train two models side by side. The **actor** is the policy and chooses actions. The **critic**, $V_{\\boldsymbol{\\psi}}(s)$, predicts the usual return from a state.\n\nThe **advantage** of an action is how much better it is than the policy’s average choice in the same state:\n\n$$\nA^\\pi(s_t, a_t) = Q^\\pi(s_t, a_t) - V^\\pi(s_t)\n$$\n\nIf the critic expects 3 and the run returns 4, the estimated advantage is $+1$. The actor makes the action more likely, and the critic raises its prediction.\n\n**When should you ask the critic?** You can look one step ahead and trust the critic for the rest. That estimate is steady, but wrong if the critic is wrong. Or you can wait for the whole run. That uses what really happened, but includes a lot of luck.\n\n**Generalised advantage estimation** (GAE; Schulman et al., 2016) blends the two. At each step it calculates the surprise $\\delta_t = r_{t+1} + \\gamma V_{\\boldsymbol{\\psi}}(s_{t+1}) - V_{\\boldsymbol{\\psi}}(s_t)$, and then adds the later surprises with shrinking weights:\n\n$$\n\\hat{A}_t^{\\text{GAE}(\\gamma, \\lambda)} = \\sum_{l=0}^{T-t-1} (\\gamma \\lambda)^l \\delta_{t+l}\n$$\n\nThe setting $\\lambda$ lies between $0$ and $1$. With $\\lambda = 0$ only the first surprise counts. With $\\lambda = 1$ all of them count, up to the discount. As an example, take $\\gamma = 1$, $\\lambda = 0.5$ and surprises of $2$, $-1$ and $4$. The estimate is $2 + 0.5 \\times (-1) + 0.25 \\times 4 = 2.5$."
            },
            {
              "title": "Proximal Policy Optimization (PPO)",
              "text": "A bad update does double damage here. The policy gets worse, and the next runs are collected with that worse policy. **Proximal policy optimisation** (PPO; Schulman et al., 2017) therefore takes away the reason for large changes.\n\nIt compares the new chance of an action with the chance when the run was collected: $r_t(\\boldsymbol{\\theta}) = \\frac{\\pi_{\\boldsymbol{\\theta}}(a_t \\mid s_t)}{\\pi_{\\boldsymbol{\\theta}_{\\text{old}}}(a_t \\mid s_t)}$. A ratio of $1$ means no change. Be careful with the letter: this $r_t$ is a ratio, not a reward.\n\nPPO calculates the gain twice, once with the real ratio and once with the ratio limited to between $1 - \\epsilon$ and $1 + \\epsilon$. It keeps the smaller one. A common setting is $\\epsilon = 0.2$, so the limits are $0.8$ and $1.2$. This $\\epsilon$ has nothing to do with the exploration rate of the last lesson:\n\n$$\n\\mathcal{L}^{\\text{CLIP}}(\\boldsymbol{\\theta}) = \\mathbb{E}_t \\left[ \\min\\left( r_t(\\boldsymbol{\\theta}) \\hat{A}_t,\\; \\operatorname{clip}\\left(r_t(\\boldsymbol{\\theta}), 1 - \\epsilon, 1 + \\epsilon\\right) \\hat{A}_t \\right) \\right]\n$$\n\n**Worked example, a good action.** The advantage is $+2$ and the ratio has reached $1.35$.\n* Without a limit: $1.35 \\times 2 = 2.70$. With the limit: $1.20 \\times 2 = 2.40$.\n* The smaller is $2.40$. Raising the ratio further would not change it, so this sample stops pushing.\n\n**Worked example, a bad action.** The advantage is $-2$ and the ratio has fallen to $0.65$.\n* Without a limit: $0.65 \\times (-2) = -1.30$. With the limit: $0.80 \\times (-2) = -1.60$.\n* The smaller is $-1.60$. Lowering the ratio further would not change it either.\n\nTaking the smaller value has a second use. If a good action has become much less likely by mistake, the unlimited gain is the smaller one, so the push to correct it remains."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* PPO can keep learning from runs that it collected long ago, as a deep Q-network (DQN) does.\n  * *Correction:* PPO is an **on-policy** method. A run shows what the policy of that moment did. PPO passes over it a few times, often 3 to 10, while the ratios are still near 1. Then it discards the runs and collects new ones with the updated policy."
            }
          ],
          "lab": "lab-policy-gradient-bandit",
          "labPrompt": "Press “Next try” a few times. When the pay is above the usual pay, the chance of that action rises. Then compare with zero instead. Why does even a poor action now gain? Finally, set the luck to zero and compare the two variances.",
          "questions": [
            {
              "prompt": "Calculation (GAE Advantage Calculation) · In a trajectory with \\(\\gamma = 0.99\\) and GAE parameter \\(\\lambda = 0.95\\), a critic computes one-step TD errors \\(\\delta_0 = +1.0\\) and \\(\\delta_1 = -0.5\\) (and \\(\\delta_t = 0\\) for \\(t \\ge 2\\)). Calculate the Generalized Advantage Estimate \\(\\hat{A}_0^{\\text{GAE}}\\) at \\(t = 0\\).",
              "answer": "* Expanding $\\hat{A}_0^{\\text{GAE}} = \\delta_0 + (\\gamma \\lambda)\\delta_1$:\n\n  $$\n  \\gamma \\lambda = 0.99 \\times 0.95 = 0.9405\n  $$\n\n\n  $$\n  \\hat{A}_0^{\\text{GAE}} = 1.0 + (0.9405)(-0.5) = 1.0 - 0.47025 = +0.52975\n  $$\n\n* *Interpretation:* GAE smoothly blends the immediate positive surprise ($\\delta_0 = +1.0$) with the discounted next-step negative surprise ($\\delta_1 = -0.5$)."
            },
            {
              "prompt": "Calculation (Softmax Policy Gradient Vector) · At state \\(s\\), a 3-action policy outputs probabilities \\(\\boldsymbol{\\pi} = [0.20, 0.50, 0.30]^\\top\\). The agent samples action \\(a = 2\\) (the second action) and observes advantage \\(\\hat{A} = +1.5\\). Using \\(\\nabla_{\\boldsymbol{\\theta}} \\ln \\pi_{\\boldsymbol{\\theta}}(a \\mid s) = \\mathbf{e}_a - \\boldsymbol{\\pi}\\), compute the policy gradient vector \\(\\mathbf{g} = \\hat{A} \\nabla_{\\boldsymbol{\\theta}} \\ln \\pi_{\\boldsymbol{\\theta}}(a=2 \\mid s)\\) with respect to the 3 logits \\(\\boldsymbol{\\theta}\\).",
              "answer": "* One-hot indicator $\\mathbf{e}_2 = [0, 1, 0]^\\top$:\n\n  $$\n  \\nabla_{\\boldsymbol{\\theta}} \\ln \\pi_{\\boldsymbol{\\theta}}(a=2 \\mid s) = \\begin{bmatrix} 0 \\\\ 1 \\\\ 0 \\end{bmatrix} - \\begin{bmatrix} 0.20 \\\\ 0.50 \\\\ 0.30 \\end{bmatrix} = \\begin{bmatrix} -0.20 \\\\ +0.50 \\\\ -0.30 \\end{bmatrix}\n  $$\n\n* Multiply by advantage $\\hat{A} = +1.5$:\n\n  $$\n  \\mathbf{g} = 1.5 \\begin{bmatrix} -0.20 \\\\ +0.50 \\\\ -0.30 \\end{bmatrix} = \\begin{bmatrix} -0.30 \\\\ +0.75 \\\\ -0.45 \\end{bmatrix}\n  $$\n\n* *Interpretation:* Gradient ascent increases the logit of chosen action $2$ by $+0.75\\eta$ while decreasing logits of actions $1$ and $3$ proportionally to their current probabilities so total probability stays normalized to $1$."
            }
          ],
          "sources": [
            {
              "label": "Sutton, R. S., & Barto, A. G. (2018). Reinforcement Learning: An Introduction (2nd ed.). MIT Press, Chapter 13 (Policy Gradient Methods), pp. 321–338.",
              "url": "https://mitpress.mit.edu/9780262039246/reinforcement-learning/"
            },
            {
              "label": "Schulman, J., Wolski, F., Dhariwal, P., Radford, A., & Klimov, O. (2017). Proximal Policy Optimization Algorithms. arXiv:1707.06347.",
              "url": "https://arxiv.org/abs/1707.06347"
            }
          ]
        }
      ]
    },
    {
      "id": "mlops-governance",
      "title": "Production ML Systems & Governance",
      "lessons": [
        {
          "id": "rlprod-ops-deploy",
          "intuition": "A model meets the quality target in the notebook but takes too long to answer several users at once. Measure how much time it spends calculating and how much it spends moving data.",
          "title": "Inference Optimization: Quantization, Distillation, and Serving Systems",
          "summary": "Budget how quickly a model can answer and what it costs to serve. Compare smaller number formats, training a smaller model and grouping requests.",
          "outcome": "Decide whether reading memory or arithmetic limits a model, round weights to a smaller number format and find the error, and explain how flexible batches and memory pages let one processor serve more requests.",
          "markdown": true,
          "concepts": [
            {
              "title": "Roofline Analysis: Compute-Bound vs. Memory-Bandwidth-Bound",
              "text": "A cook can chop only as fast as someone brings vegetables from the store. If the store is slow, a sharper knife does not help. A processor has the same two limits: how fast it can fetch numbers from memory, and how fast it can calculate with them.\n\nThe **roofline** model shows which limit counts. It asks how many calculations the job does for each byte it reads. Few calculations per byte means that the processor mostly waits for data. Many means that the arithmetic is the limit.\n\n**The corner between the two.** The lesson uses the published peak rates of one accelerator, the NVIDIA H100, as an example. It can do about $989 \\times 10^{12}$ calculations a second in a 16-bit format, $\\Pi_{\\text{peak}}$, and read $3.35 \\times 10^{12}$ bytes a second, $\\beta_{\\text{mem}}$. Divide one by the other:\n\n$$\nI_{\\text{ridge}} = \\frac{\\Pi_{\\text{peak}}}{\\beta_{\\text{mem}}} = \\frac{989 \\times 10^{12}}{3.35 \\times 10^{12}} \\approx 295\\,\\text{FLOPs/byte}\n$$\n\nA job needs about 295 calculations for every byte it reads to keep this processor busy.\n\n**Writing one answer.** A model writes one token at a time. For each token, it reads all its weights and does about two calculations with each, a multiplication and an addition. A 16-bit weight takes 2 bytes, so that is only $1$ calculation per byte. The processor waits for data.\n\nTake a model with 7 billion weights of 2 bytes each. Reading 14 GB takes $14 / 3{,}350 \\approx 0.0042$ seconds, or $4.2$ ms per token. The arithmetic would take $0.014$ ms.\n\n**Reading a prompt, or training.** Here many tokens are processed together. The weights are read once and used for all of them, so there are many calculations per byte. These jobs can reach the flat part of the roof.\n\nThe roofline gives a best case. Measure the real time as well, and compare it with your target. If an answer must arrive within $50$ ms and a test takes $60$ ms, you need to save $10$ ms."
            },
            {
              "title": "Post-Training Quantization (PTQ) and Knowledge Distillation",
              "text": "If reading the weights takes most of the time, make them smaller. There are two main ways. **Quantisation** stores each number less exactly. **Distillation** trains a smaller model to copy a larger one.\n\n**Round to a grid.** Prices rounded to whole euros are easier to note down and nearly as useful. Quantisation rounds weights to a small set of evenly spaced levels and stores only the number of the level. An 8-bit integer (INT8) has 256 levels and a 4-bit one (INT4) has 16. Going from 16 bits to 4 makes the weights a quarter of the size.\n\n**Symmetric rounding** puts the levels on both sides of zero. The largest absolute value decides the **scale** $s$, the size of one step:\n\n$$\ns = \\frac{\\max(|\\mathbf{X}|)}{127}, \\qquad \\mathbf{X}_{\\text{int8}} = \\operatorname{round}\\left( \\frac{\\mathbf{X}}{s} \\right), \\qquad \\hat{\\mathbf{X}} = s \\cdot \\mathbf{X}_{\\text{int8}}\n$$\n\n**Worked example.** Round $[-2.54, 0, 1.15, 3.81]$ to INT8:\n* Scale: $s = 3.81 / 127 = 0.03$.\n* Divide and round: $[-84.67, 0, 38.33, 127]$ becomes $[-85, 0, 38, 127]$. These integers are stored.\n* Multiply back: $[-2.55, 0, 1.14, 3.81]$. The largest error is $0.01$, less than half a step, $0.015$.\n\n**Affine rounding** suits values that are not centred on zero. It maps the range from $x_{\\min}$ to $x_{\\max}$ onto the integers $0$ to $255$. The scale is $s = \\frac{x_{\\max} - x_{\\min}}{255}$, and a **zero-point** $z = \\operatorname{round}(-x_{\\min} / s)$ marks the integer that stands for zero.\n\n**The trouble with large values.** One very large number stretches the scale, and all the ordinary numbers then share a few levels. This happens in language models, where a few channels have much larger activations than the rest (Dettmers et al., 2022). Methods such as **AWQ** (activation-aware weight quantisation) and **GPTQ** (a rounding method first made for generative pretrained transformers) choose the rounding with the help of sample inputs to protect the weights that matter most. Using a separate scale for each small group of weights also helps. Always test the quality after rounding.\n\n**Learn from a larger model.** A label says only “bearing fault”. A large model, the **teacher**, may say $86.7\\%$ bearing, $11.7\\%$ seal and $1.6\\%$ fan. Those extra numbers show which faults look alike. In **knowledge distillation** (Hinton et al., 2015), a small model, the **student**, learns from both:\n\n$$\n\\mathcal{L}_{\\text{KD}} = (1 - \\alpha)\\mathcal{L}_{\\text{CE}}\\left(\\mathbf{y}, \\operatorname{softmax}(\\mathbf{z}_S)\\right) + \\alpha \\tau^2 D_{\\text{KL}}\\left( \\operatorname{softmax}(\\mathbf{z}_T / \\tau) \\,\\|\\, \\operatorname{softmax}(\\mathbf{z}_S / \\tau) \\right)\n$$\n\nThe first part compares the student with the real label. The second compares it with the teacher, using the **Kullback–Leibler (KL) divergence**, a measure of how different two sets of probabilities are. The share $\\alpha$ sets the balance. The scores $\\mathbf{z}_S$ and $\\mathbf{z}_T$ are divided by a **temperature** $\\tau$ above $1$, which makes the smaller chances easier to see. The factor $\\tau^2$ makes up for the weaker gradients that this causes."
            },
            {
              "title": "Serving Systems: Continuous Batching & PagedAttention",
              "text": "One request uses the processor badly, as the roofline shows. Serving several together shares the cost of reading the weights. But answers differ in length, and that causes two kinds of waste.\n\n**Waiting for the slowest.** Imagine a lift that waits until everyone inside has finished their business before it takes new passengers. With **static batching**, a group of requests starts together, and new ones wait until the longest answer is done. **Continuous batching** looks for free places after every token. A finished answer leaves, and a waiting request takes its place. The gain depends on how much the lengths differ.\n\n**Reserving too much memory.** Each request needs a key/value cache that grows with its text. Nobody knows in advance how long the answer will be. If you reserve room for the longest possible answer, most of it stays empty.\n\n**PagedAttention** (Kwon et al., 2023) hands out the cache in small pages, for example of 16 tokens. A table records which pages belong to which text, so they need not lie next to each other. Only the last page of a text can be partly empty. In the authors’ tests, earlier systems wasted a large part of the cache memory, and theirs wasted less than $4\\%$.\n\nPages also allow sharing. If many requests begin with the same instructions, they can use the same pages for that part."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Storing the weights in 4 bits makes everything four times faster, including training.\n  * *Correction:* Smaller weights shorten the reading. That helps when a model writes a few answers at a time, because reading is the slow part. Training and long prompts are usually limited by arithmetic. The 4-bit weights are normally turned back into 16-bit numbers before the calculation, so that part does not get faster."
            }
          ],
          "lab": "lab-quantization-roofline",
          "labPrompt": "One request spends almost all its time reading weights. Switch to 4-bit weights and watch the time fall. Then answer more and more requests together. At which batch size does the arithmetic become the slower part, and do 4-bit weights still help there?",
          "questions": [
            {
              "prompt": "An activation tensor spans −1.20 to +3.90. What scale should an affine UINT8 quantizer use for the integer range 0 to 255?",
              "answer": "The real range has width 5.10, so the scale is $5.10/255=0.0200$."
            },
            {
              "prompt": "An affine UINT8 quantizer has a minimum of −1.20 and a scale of 0.0200. What integer zero-point does it use?",
              "answer": "$z=\\operatorname{round}(-(-1.20)/0.0200)=60$."
            },
            {
              "prompt": "An affine UINT8 quantizer has scale 0.0200 and zero-point 60. What integer represents the real value +1.50?",
              "answer": "Compute $\\operatorname{round}(1.50/0.0200)+60=135$. It lies in the UINT8 range, so no clipping is needed."
            },
            {
              "prompt": "A 13-billion-parameter model stores 0.5 bytes per parameter and reads all weights per token at 960 GB/s. What is the batch-one transfer time lower bound per token, ignoring cache reads?",
              "answer": "The weights occupy 6.5 GB. Reading them takes at least $6.5/960$ seconds, or about 6.77 ms per token."
            },
            {
              "prompt": "A batch-one decoder has a memory-transfer lower bound of 6.77 ms per token. What maximum token rate follows from this bound?",
              "answer": "The reciprocal is approximately $1000/6.77=147.7$ tokens per second. Other overhead can reduce the observed rate."
            }
          ],
          "sources": [
            {
              "label": "Hinton, G., Vinyals, O., & Dean, J. (2015). Distilling the Knowledge in a Neural Network. arXiv:1503.02531.",
              "url": "https://arxiv.org/abs/1503.02531"
            },
            {
              "label": "Kwon, W., Li, Z., Zhuang, S., et al. (2023). Efficient Memory Management for Large Language Model Serving with PagedAttention. Proceedings of the 29th Symposium on Operating Systems Principles (SOSP), 611–626.",
              "url": "https://arxiv.org/abs/2309.06180"
            },
            {
              "label": "Dettmers, T., Lewis, M., Belkada, Y., & Zettlemoyer, L. (2022). LLM.int8(): 8-bit Matrix Multiplication for Transformers at Scale. Advances in Neural Information Processing Systems (NeurIPS), 35, 30318–30332."
            }
          ]
        },
        {
          "id": "rlprod-ops-risk",
          "intuition": "A replacement vibration sensor changes the scale of the live readings. The model now sees inputs that differ from training. Before retraining, check whether those changes affected its predictions or decisions.",
          "title": "Distribution Shift, Monitoring, and NIST AI RMF Governance",
          "summary": "Recognise when live data differs from training data and plan which evidence to collect before changing the model.",
          "outcome": "Tell apart a change in the inputs, in how common an outcome is, and in the rule that links them. Calculate a population stability index, and use the four functions of the NIST AI Risk Management Framework to plan a response.",
          "markdown": true,
          "concepts": [
            {
              "title": "Taxonomy of Dataset Shift",
              "text": "A model learns from the past and is used in the present. If the world has changed in between, it may give poor answers without any error message. This is called **distribution shift**. The first question is always: what has changed?\n\nThink of a model that turns a vibration reading $\\mathbf{X}$ into a warning about a fault $Y$. Three things can change:\n\n1. **The readings change (covariate shift).** A new sensor or a hot summer gives other values, but a given true vibration still means the same risk. In symbols, $P(\\mathbf{X})$ changes and $P(Y \\mid \\mathbf{X})$ does not.\n2. **Faults become more or less common (label shift).** After a poor delivery of bearings, faults rise from $2\\%$ to $25\\%$. Faulty machines still look the way they always did. $P(Y)$ changes and $P(\\mathbf{X} \\mid Y)$ does not.\n3. **The rule changes (concept drift).** After a change of oil, the same reading means a higher risk than before. $P(Y \\mid \\mathbf{X})$ changes.\n\nBe careful with sensors. If a replacement reports in another unit, the same number now stands for a different vibration. The rule from number to fault has changed as well, and the right repair is to fix the unit.\n\n**Different causes, different repairs:**\n* For changed readings, count training rows that look like live use more heavily. If hot days are $50\\%$ of training and $80\\%$ of live use, each hot row counts $80/50 = 1.6$ times. In general the weight is $w(\\mathbf{x}) = \\frac{p_{\\text{live}}(\\mathbf{x})}{p_{\\text{train}}(\\mathbf{x})}$. It cannot help with conditions that never occurred in training.\n* For a changed fault rate, adjust the predicted odds by the change in the rate. Retraining may not be necessary.\n* For a changed rule, collect new outcomes and train again.\n\nIn practice, several of these can happen together (Quiñonero-Candela et al., 2009). The labels help you to ask the right questions. They do not replace the checks."
            },
            {
              "title": "Quantitative Drift Detection: PSI and KS Test",
              "text": "You often learn only weeks later whether a prediction was right. The inputs, however, arrive at once. Comparing live inputs with training inputs gives an early warning. It says that something is different, not that the model is wrong.\n\n**Widest gap between two curves.** For each possible reading, ask what share of the training values lies at or below it, and what share of the live values. The **Kolmogorov–Smirnov (KS) statistic** is the largest difference between the two shares: $D_{\\text{KS}} = \\sup_x |F_{\\text{train}}(x) - F_{\\text{live}}(x)|$. A statistical test then asks how surprising such a gap would be if nothing had changed.\n\n**Add up the change bin by bin.** The **population stability index** (PSI) cuts the training values into bins, often ten with equal shares. For each bin, it compares the training share $p_b$ with the live share $q_b$:\n\n$$\n\\text{PSI} = \\sum_{b=1}^B (q_b - p_b) \\ln\\left( \\frac{q_b}{p_b} \\right) = D_{\\text{KL}}(Q \\,\\|\\, P) + D_{\\text{KL}}(P \\,\\|\\, Q)\n$$\n\n**Worked example.** Four bins each held $25\\%$ of the training scores. In live use they hold $10\\%$, $20\\%$, $30\\%$ and $40\\%$:\n\n| Bin | Change in share | $\\ln(q_b / p_b)$ | Product |\n| :---: | :---: | :---: | :---: |\n| 1 | $-0.15$ | $-0.9163$ | $0.1374$ |\n| 2 | $-0.05$ | $-0.2231$ | $0.0112$ |\n| 3 | $+0.05$ | $+0.1823$ | $0.0091$ |\n| 4 | $+0.15$ | $+0.4700$ | $0.0705$ |\n\nThe sum is $0.2282$. Both factors always have the same sign, so no bin can lower the total. The formula adds the Kullback–Leibler (KL) divergence in both directions, so training and live data can swap places without changing the result.\n\n**Reading the number.** These limits are common rules of thumb, not laws:\n* Below $0.10$: a small change.\n* From $0.10$ to below $0.25$: a moderate change. Look into it.\n* $0.25$ or more: a large change. Find the cause and check the model’s results before you decide what to do.\n\nThe value depends on the number of bins. An empty bin would make it infinite, so a small minimum share is normally used. PSI also looks at one input at a time and can miss a change in how two inputs move together."
            },
            {
              "title": "NIST AI Risk Management Framework (NIST AI 100-1)",
              "text": "A drift alarm is useful only if someone is responsible for acting on it. The **NIST AI Risk Management Framework** (AI RMF 1.0, January 2023) helps an organisation to arrange this. It comes from the US National Institute of Standards and Technology, and using it is voluntary.\n\nIt describes what a trustworthy system should be: valid and reliable, safe, secure and resilient, accountable and transparent, explainable and interpretable, protective of privacy, and fair, with harmful bias managed.\n\nThe work is divided into **four functions**. For a model that warns of pump failures they could look like this:\n\n1. **Govern.** Decide who owns the model, how much risk is acceptable and who may switch it off. This supports the other three.\n2. **Map.** Write down what the model is for, who is affected, where the data came from and what could go wrong. Do this before release.\n3. **Measure.** Test error rates, calibration, behaviour under changed conditions and differences between groups of pumps. Use data that was not used in training.\n4. **Manage.** Act on what you found: watch for drift, prepare a fallback, respond to incidents, and retrain or retire the model when needed.\n\nThe functions are not a list to finish once. What you learn from an incident goes back into the map."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* A KS test on a million live rows gives $p < 0.01$, so the model is broken and must be retrained at once.\n  * *Correction:* A small p-value says that a difference is unlikely to be chance. It does not say that the difference is large. With a million rows in each group, a gap of only $0.003$ is enough. Look at the size of the change, for example the gap itself or the PSI, and at whether errors, calibration or costs have become worse."
            }
          ],
          "lab": "lab-drift-psi-monitor",
          "labPrompt": "Press the reset arrow and then “Next bin” to build the total one bin at a time. Next, move the average live reading to 2. The change is large, but does the model make more mistakes? Now set it back to 0 and move the reading at which faults start. What does the PSI show?",
          "questions": [
            {
              "prompt": "A sensor feature has baseline bin proportions [0.20, 0.50, 0.30] and production proportions [0.10, 0.45, 0.45]. What is the population stability index to four decimal places?",
              "answer": "Add the terms $(q_i-p_i)\\ln(q_i/p_i)$. The three contributions are about 0.06931, 0.00527 and 0.06082, giving 0.1354."
            },
            {
              "prompt": "A monitoring pipeline uses population stability index bands below 0.10 for stable, 0.10 to below 0.25 for moderate and 0.25 or above for severe. What level does a score of 0.1354 indicate?",
              "answer": "The score is in the moderate band. It can trigger an inspection of upstream sensor calibration or model behavior."
            },
            {
              "prompt": "A hypothetical emergency-room model was validated on adults. A new pediatric wing observes frequent alerts, and typical heart rates differ by age. What distribution change does the scenario support?",
              "answer": "The deployment population differs from the validated population, making an input distribution change plausible. Alert counts alone cannot establish that the relationship between inputs and outcomes stays the same."
            },
            {
              "prompt": "A hypothetical adult-validated early-warning model is being considered for a new pediatric setting. What should the team capture in the NIST AI RMF MAP activity?",
              "answer": "Document the original scope, the changed population and setting, and who is accountable for evaluating the proposed extension."
            },
            {
              "prompt": "A hypothetical adult-validated early-warning model shows frequent pediatric alerts. What evidence fits the NIST AI RMF MEASURE activity?",
              "answer": "With appropriate oversight, collect representative outcomes and examine subgroup error, calibration, sample sizes and uncertainty. Alert counts alone lack the observed outcomes needed to measure accuracy."
            },
            {
              "prompt": "A hypothetical hospital considers applying an adult-validated early-warning model in a pediatric unit. What response fits the NIST AI RMF MANAGE activity while evidence is gathered?",
              "answer": "Refer the issue to the accountable clinical and governance teams and keep model use within validated scope. Continue established review and care workflows while the proposed extension is assessed."
            }
          ],
          "sources": [
            {
              "label": "Storkey, A. (2009). When Training and Test Sets Are Different: Characterising Learning Transfer. In Dataset Shift in Machine Learning, Chapter 1. MIT Press."
            },
            {
              "label": "National Institute of Standards and Technology (NIST). (2023). Artificial Intelligence Risk Management Framework (AI RMF 1.0), NIST AI 100-1. U.S. Department of Commerce.",
              "url": "https://doi.org/10.6028/NIST.AI.100-1"
            }
          ]
        }
      ]
    }
  ]
};
