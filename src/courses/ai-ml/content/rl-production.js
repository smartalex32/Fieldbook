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
          "summary": "Unlike supervised learning—where labeled datasets provide immediate ground-truth targets for independent inputs—reinforcement learning optimizes sequential actions in interactive environments (robotics, grid energy dispatch, chemical process control) where actions alter future states and rewards arrive after long delays.",
          "outcome": "Formulate sequential control problems as Markov Decision Processes (MDPs), write the Bellman Expectation and Bellman Optimality equations, and execute Temporal-Difference (TD) Q-Learning updates.",
          "markdown": true,
          "concepts": [
            {
              "title": "Follow one decision into the next",
              "text": "A battery controller observes charge (state) and chooses to hold or release energy (action). It receives an operating score (reward), then observes the new charge. A policy maps a state to probabilities over the available actions. One three-step run earns rewards 2, 1 and 4. With discount factor 0.5, the return is 2 + 0.5 × 1 + 0.5² × 4 = 3.5. A value averages such returns across runs under a policy. For the mathematical track be ready to use conditional expectations and the chain rule. Start with these short rollouts before computing updates in the lab."
            },
            {
              "title": "Markov Decision Processes (MDPs) and Discounted Return",
              "text": "A discrete-time **Markov Decision Process (MDP)** is defined by the 5-tuple $(\\mathcal{S}, \\mathcal{A}, P, R, \\gamma)$:\n* $\\mathcal{S}$: State space; $\\mathcal{A}$: Action space.\n* $P(s' \\mid s, a) = \\mathbb{P}(S_{t+1} = s' \\mid S_t = s, A_t = a)$: Transition probability kernel satisfying the **Markov property** (future state depends only on current $(s, a)$, not earlier history).\n* $R(s, a, s')$: Scalar reward function; $\\gamma \\in [0, 1)$: **Discount factor** weighting immediate vs. future rewards.\n\nAn agent selects actions according to a policy $\\pi(a \\mid s) = \\mathbb{P}(A_t = a \\mid S_t = s)$ to maximize expected cumulative **discounted return** $G_t$:\n\n$$\nG_t = \\sum_{k=0}^\\infty \\gamma^k R_{t+k+1} = R_{t+1} + \\gamma G_{t+1}\n$$"
            },
            {
              "title": "Value Functions and Bellman Equations",
              "text": "1. **State-Value Function $V^\\pi(s)$:** Expected return starting in state $s$ and following $\\pi$:\n   \n   $$\n   V^\\pi(s) = \\mathbb{E}_\\pi[G_t \\mid S_t = s] = \\sum_{a \\in \\mathcal{A}} \\pi(a \\mid s) \\sum_{s' \\in \\mathcal{S}} P(s' \\mid s, a) \\left[ R(s, a, s') + \\gamma V^\\pi(s') \\right]\n   $$\n   \n2. **Action-Value Function $Q^\\pi(s, a)$:** Expected return starting in $s$, taking action $a$, and then following $\\pi$:\n   \n   $$\n   Q^\\pi(s, a) = \\mathbb{E}_\\pi[G_t \\mid S_t = s, A_t = a] = \\sum_{s' \\in \\mathcal{S}} P(s' \\mid s, a) \\left[ R(s, a, s') + \\gamma \\sum_{a' \\in \\mathcal{A}} \\pi(a' \\mid s') Q^\\pi(s', a') \\right]\n   $$\n   \n\nFor an optimal policy $\\pi^*$, the **Bellman Optimality Equation** replaces the policy expectation with a maximization over actions:\n\n$$\nQ^*(s, a) = \\sum_{s' \\in \\mathcal{S}} P(s' \\mid s, a) \\left[ R(s, a, s') + \\gamma \\max_{a' \\in \\mathcal{A}} Q^*(s', a') \\right], \\qquad \\pi^*(s) = \\arg\\max_{a \\in \\mathcal{A}} Q^*(s, a)\n$$"
            },
            {
              "title": "Model-Free Temporal-Difference Control: Q-Learning",
              "text": "When transition dynamics $P(s' \\mid s, a)$ are unknown (**model-free RL**), **Q-Learning** (Watkins, 1989) estimates $Q^*(s, a)$ directly from sampled environment transitions $(s_t, a_t, r_{t+1}, s_{t+1})$ using one-step **Temporal-Difference (TD)** bootstrapping with learning rate $\\alpha \\in (0, 1]$:\n\n$$\nQ(s_t, a_t) \\leftarrow Q(s_t, a_t) + \\alpha \\Big[ \\underbrace{r_{t+1} + \\gamma \\max_{a'} Q(s_{t+1}, a')}_{\\text{TD Target } y_t} - Q(s_t, a_t) \\Big]\n$$\n\nBecause the TD target uses $\\max_{a'} Q(s_{t+1}, a')$ regardless of what exploratory action $a_{t+1}$ the agent actually takes (e.g., $\\epsilon$-greedy exploration: random action with probability $\\epsilon$, greedy $\\arg\\max_a Q(s, a)$ with probability $1 - \\epsilon$), Q-Learning is an **off-policy** algorithm. Replacing the tabular $Q(s, a)$ lookup with a neural network $Q_{\\boldsymbol{\\theta}}(s, a)$ plus experience replay buffer and frozen target network $Q_{\\boldsymbol{\\theta}^-}$ yields **Deep Q-Networks (DQN)** (Mnih et al., 2015).\n\n**Numerical Example (Tabular Q-Learning Update):** Suppose an agent in state $s_1$ takes action $a_{\\text{right}}$, receives immediate reward $r = -1.0$, and transitions to state $s_2$. Current Q-values are $Q(s_1, a_{\\text{right}}) = 4.0$, $Q(s_2, a_{\\text{up}}) = 8.0$, and $Q(s_2, a_{\\text{down}}) = 3.0$. With discount $\\gamma = 0.9$ and learning rate $\\alpha = 0.5$:\n* Optimal next-state value: $\\max_{a'} Q(s_2, a') = \\max(8.0, 3.0) = 8.0$.\n* TD Target: $y_t = -1.0 + 0.9(8.0) = -1.0 + 7.2 = 6.2$.\n* TD Error: $\\delta_t = y_t - Q(s_1, a_{\\text{right}}) = 6.2 - 4.0 = +2.2$.\n* Updated Q-value: $Q_{\\text{new}}(s_1, a_{\\text{right}}) = 4.0 + 0.5(2.2) = 5.1$."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Setting $\\gamma = 1.0$ in a continuing (non-episodic) MDP makes the agent maximally far-sighted and works cleanly.\n  * *Correction:* For continuing tasks with bounded rewards, a discount below one guarantees a finite discounted return and gives a contraction for the discounted Bellman operator. A discount of one loses that guarantee, although some undiscounted sums converge. Average-reward methods use a different objective."
            }
          ],
          "lab": "lab-gridworld-qlearning",
          "labPrompt": "Train a tabular Q-Learning agent on a \\(4 \\times 4\\) GridWorld with a step penalty (\\(-0.04\\)), a hazard pit (\\(-1.0\\), terminal), and a goal (\\(+1.0\\), terminal). Adjust the discount factor \\(\\gamma\\) and exploration rate \\(\\epsilon\\) to observe how optimal value contours \\(V^*(s) = \\max_a Q^*(s, a)\\) propagate backward from the goal and how high \\(\\epsilon\\) degrades online episode return near the hazard pit.",
          "questions": [
            {
              "prompt": "Calculation (Discounted Return & Bellman Consistency) · An industrial battery controller operates with discount factor \\(\\gamma = 0.90\\). From state \\(s_A\\), taking action \\(a_1\\) deterministically yields an immediate reward of \\(r = +2.0\\) and transitions to state \\(s_B\\), whose optimal state-value is \\(V^*(s_B) = 15.0\\). Compute \\(Q^*(s_A, a_1)\\). If another action \\(a_2\\) from \\(s_A\\) yields immediate reward \\(r = +5.0\\) and transitions to state \\(s_C\\) with \\(V^*(s_C) = 11.0\\), which action is optimal at \\(s_A\\)?",
              "answer": "* For action $a_1$:\n\n  $$\n  Q^*(s_A, a_1) = 2.0 + 0.90(15.0) = 2.0 + 13.5 = 15.5\n  $$\n\n* For action $a_2$:\n\n  $$\n  Q^*(s_A, a_2) = 5.0 + 0.90(11.0) = 5.0 + 9.9 = 14.9\n  $$\n\n* *Decision:* Action **$a_1$** is optimal ($V^*(s_A) = \\max(15.5, 14.9) = 15.5$); even though $a_2$ yields $+3.0$ more immediate reward, $a_1$ leads to a higher-value long-term state."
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
          "summary": "Value-based Q-Learning struggles in continuous high-dimensional action spaces (such as multi-joint robotic torque control or sampling from a 128,000-token LLM vocabulary) because computing \\(\\max_a Q(s, a)\\) is intractable. Policy gradient methods parameterize the stochastic policy \\(\\pi_{\\boldsymbol{\\theta}}(a \\mid s)\\) directly and ascend expected return via gradient estimation.",
          "outcome": "Derive the REINFORCE policy gradient theorem with baseline variance reduction, formulate Advantage Actor-Critic (A2C), and write the clipped surrogate objective of Proximal Policy Optimization (PPO).",
          "markdown": true,
          "concepts": [
            {
              "title": "Improve an action probability in small steps",
              "text": "Continue with the battery example. A policy sampled hold with probability 0.5 at a given state. Its return estimate after that choice is 4, while the critic (a predictor of typical return from this state) gives 3. The advantage is +1. This outcome supports increasing the probability of hold. If a candidate policy gives hold probability 0.65, the new-to-old ratio is 0.65/0.50 = 1.3. With a PPO clip width of 0.2, a positive advantage gives surrogate gain min(1.3 × 1, 1.2 × 1) = 1.2. The surrogate clips the incentive for this sample. It does not impose a hard probability bound. Review [the preference example](#course/ai-ml/genai-aa-rlhf) for where a reward signal can come from and [the rollout example](#course/ai-ml/rlprod-rl-mdp) for how it is accumulated."
            },
            {
              "title": "Policy Gradient Theorem and REINFORCE",
              "text": "Let $\\tau = (s_0, a_0, r_1, \\dots, s_T)$ denote a trajectory sampled under parameterized policy $\\pi_{\\boldsymbol{\\theta}}$ with total return $R(\\tau) = \\sum_{t=0}^{T-1} \\gamma^t r_{t+1}$. Using the log-derivative identity $\\nabla_{\\boldsymbol{\\theta}} \\pi_{\\boldsymbol{\\theta}}(\\tau) = \\pi_{\\boldsymbol{\\theta}}(\\tau) \\nabla_{\\boldsymbol{\\theta}} \\ln \\pi_{\\boldsymbol{\\theta}}(\\tau)$, the **Policy Gradient Theorem** (Sutton et al., 1999) expresses the gradient of expected return $J(\\boldsymbol{\\theta}) = \\mathbb{E}_{\\tau \\sim \\pi_{\\boldsymbol{\\theta}}}[R(\\tau)]$ without differentiating through unknown environment dynamics $P(s' \\mid s, a)$:\n\n$$\n\\nabla_{\\boldsymbol{\\theta}} J(\\boldsymbol{\\theta}) = \\mathbb{E}_{\\tau \\sim \\pi_{\\boldsymbol{\\theta}}} \\left[ \\sum_{t=0}^{T-1} \\nabla_{\\boldsymbol{\\theta}} \\ln \\pi_{\\boldsymbol{\\theta}}(a_t \\mid s_t) \\left( G_t - b(s_t) \\right) \\right]\n$$\n\nwhere $G_t = \\sum_{k=t}^{T-1} \\gamma^{k-t} r_{k+1}$ is the reward-to-go and $b(s_t)$ is any state-dependent **baseline**. Subtracting $b(s_t)$ introduces **zero bias** ($\\mathbb{E}_{a_t \\sim \\pi_{\\boldsymbol{\\theta}}}[\\nabla_{\\boldsymbol{\\theta}} \\ln \\pi_{\\boldsymbol{\\theta}}(a_t \\mid s_t) b(s_t)] = b(s_t) \\nabla_{\\boldsymbol{\\theta}} \\sum_a \\pi_{\\boldsymbol{\\theta}}(a \\mid s_t) = \\mathbf{0}$) while drastically reducing Monte Carlo gradient variance."
            },
            {
              "title": "Actor-Critic and Generalized Advantage Estimation (GAE)",
              "text": "Setting the baseline to a learned state-value network (**Critic**) $b(s_t) = V_{\\boldsymbol{\\psi}}(s_t)$ defines the **Advantage Function**:\n\n$$\nA^\\pi(s_t, a_t) = Q^\\pi(s_t, a_t) - V^\\pi(s_t)\n$$\n\nwhich measures how much better action $a_t$ performed compared to the average action in state $s_t$. **Generalized Advantage Estimation (GAE)** (Schulman et al., 2016) computes low-variance, low-bias advantage estimates by taking an exponentially weighted average ($\\lambda \\in [0, 1]$) of $k$-step TD residuals $\\delta_t = r_{t+1} + \\gamma V_{\\boldsymbol{\\psi}}(s_{t+1}) - V_{\\boldsymbol{\\psi}}(s_t)$:\n\n$$\n\\hat{A}_t^{\\text{GAE}(\\gamma, \\lambda)} = \\sum_{l=0}^{T-t-1} (\\gamma \\lambda)^l \\delta_{t+l}\n$$"
            },
            {
              "title": "Proximal Policy Optimization (PPO)",
              "text": "Vanilla policy gradients suffer from catastrophic performance collapse if a single noisy gradient step changes $\\pi_{\\boldsymbol{\\theta}}$ too aggressively, because future training data is collected by that degraded policy. **PPO-Clip** (Schulman et al., 2017) prevents destructive updates by constraining the probability ratio $r_t(\\boldsymbol{\\theta}) = \\frac{\\pi_{\\boldsymbol{\\theta}}(a_t \\mid s_t)}{\\pi_{\\boldsymbol{\\theta}_{\\text{old}}}(a_t \\mid s_t)}$ within $[1 - \\epsilon, 1 + \\epsilon]$ (typically $\\epsilon = 0.2$):\n\n$$\n\\mathcal{L}^{\\text{CLIP}}(\\boldsymbol{\\theta}) = \\mathbb{E}_t \\left[ \\min\\left( r_t(\\boldsymbol{\\theta}) \\hat{A}_t,\\; \\operatorname{clip}\\left(r_t(\\boldsymbol{\\theta}), 1 - \\epsilon, 1 + \\epsilon\\right) \\hat{A}_t \\right) \\right]\n$$\n\n* When $\\hat{A}_t > 0$ (good action), the objective increases as $r_t(\\boldsymbol{\\theta})$ grows, but plateaus flat once $r_t(\\boldsymbol{\\theta}) > 1 + \\epsilon$, removing any incentive to push action probability excessively high.\n* When $\\hat{A}_t < 0$ (bad action), the objective plateaus once $r_t(\\boldsymbol{\\theta}) < 1 - \\epsilon$, preventing complete probability collapse.\n\n**Numerical Example (PPO Clipped Surrogate Evaluation):** With clip parameter $\\epsilon = 0.2$ ($[0.8, 1.2]$):\n* *Case 1 (Positive Advantage $\\hat{A}_t = +2.0$, policy increases probability to $r_t(\\boldsymbol{\\theta}) = 1.35$):*\n  * Unclipped term: $1.35 \\times 2.0 = 2.70$.\n  * Clipped term: $\\operatorname{clip}(1.35, 0.8, 1.2) \\times 2.0 = 1.20 \\times 2.0 = 2.40$.\n  * $\\min(2.70, 2.40) = 2.40$ (zero gradient with respect to $\\boldsymbol{\\theta}$ beyond $r_t = 1.20$).\n* *Case 2 (Negative Advantage $\\hat{A}_t = -2.0$, policy decreases probability to $r_t(\\boldsymbol{\\theta}) = 0.65$):*\n  * Unclipped term: $0.65 \\times (-2.0) = -1.30$.\n  * Clipped term: $\\operatorname{clip}(0.65, 0.8, 1.2) \\times (-2.0) = 0.80 \\times (-2.0) = -1.60$.\n  * $\\min(-1.30, -1.60) = -1.60$ (clipped flat below $r_t = 0.80$)."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* PPO is an off-policy algorithm that can reuse trajectories collected millions of steps ago from a replay buffer like DQN.\n  * *Correction:* PPO is fundamentally an **on-policy** algorithm: trajectories collected under $\\pi_{\\boldsymbol{\\theta}_{\\text{old}}}$ are used for a small number of mini-batch epochs (typically $3\\text{--}10$ epochs) while $r_t(\\boldsymbol{\\theta})$ remains close to $1.0$, and must then be discarded so fresh trajectories can be sampled from the updated policy."
            }
          ],
          "lab": "lab-policy-gradient-bandit",
          "labPrompt": "Train a three-action policy with the same seed using REINFORCE with and without a value baseline. Vary reward noise and compare the gradient variance and policy outcomes shown by the two estimators.",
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
          "title": "Inference Optimization: Quantization, Distillation, and Serving Systems",
          "summary": "A model that achieves state-of-the-art accuracy in a research notebook fails in production if it violates a \\(50\\,\\text{ms}\\) latency SLA or requires four 30,000 USD GPUs per concurrent user. Production ML engineering compresses models and optimizes GPU memory bandwidth to maximize throughput per dollar.",
          "outcome": "Analyze compute-bound vs. memory-bandwidth-bound inference regimes using roofline arithmetic intensity, compute affine `INT8`/`INT4` quantization parameters, formulate knowledge distillation loss, and explain continuous batching and PagedAttention.",
          "markdown": true,
          "concepts": [
            {
              "title": "Roofline Analysis: Compute-Bound vs. Memory-Bandwidth-Bound",
              "text": "Every GPU has two hardware ceilings: peak arithmetic compute $\\Pi_{\\text{peak}}$ ($\\text{FLOP/s}$, e.g., $989\\,\\text{TFLOP/s}$ FP16 on NVIDIA H100) and peak High-Bandwidth Memory (HBM) bandwidth $\\beta_{\\text{mem}}$ ($\\text{bytes/s}$, e.g., $3.35\\,\\text{TB/s}$ on H100). The **ridge point** (critical arithmetic intensity) is:\n\n$$\nI_{\\text{ridge}} = \\frac{\\Pi_{\\text{peak}}}{\\beta_{\\text{mem}}} = \\frac{989 \\times 10^{12}}{3.35 \\times 10^{12}} \\approx 295\\,\\text{FLOPs/byte}\n$$\n\n* **Prefill / Training ($B \\cdot S \\gg 295$):** Matrix-matrix multiplications (`GEMM`) perform hundreds of FLOPs per weight byte loaded from HBM (**compute-bound**).\n* **Autoregressive Decode ($B = 1$):** Generating 1 token requires loading *all* $N$ model weights from HBM to perform just $2N$ FLOPs (`GEMV`), giving arithmetic intensity $\\frac{2N}{2N} = 1\\,\\text{FLOP/byte} \\ll 295$ (**memory-bandwidth-bound**). In decode, latency is dictated almost entirely by how fast weights and KV cache bytes move from HBM to SRAM!"
            },
            {
              "title": "Post-Training Quantization (PTQ) and Knowledge Distillation",
              "text": "1. **Quantization:** Compresses weights (and/or activations) from `FP16`/`BF16` ($16\\,\\text{bits}$) to `INT8` ($8\\,\\text{bits}$) or `INT4` ($4\\,\\text{bits}$), shrinking memory footprint and accelerating HBM-bound decode by $2\\text{--}4\\times$.\n   * **Symmetric Quantization:** Maps floating-point range $[-x_{\\max}, +x_{\\max}]$ to signed integers $[-127, +127]$ (`INT8`):\n     \n     $$\n     s = \\frac{\\max(|\\mathbf{X}|)}{127}, \\qquad \\mathbf{X}_{\\text{int8}} = \\operatorname{round}\\left( \\frac{\\mathbf{X}}{s} \\right), \\qquad \\hat{\\mathbf{X}} = s \\cdot \\mathbf{X}_{\\text{int8}}\n     $$\n     \n   * **Asymmetric Affine Quantization:** Maps $[x_{\\min}, x_{\\max}]$ to unsigned $[0, 255]$ (`UINT8`) using scale $s = \\frac{x_{\\max} - x_{\\min}}{255}$ and integer zero-point $z = \\operatorname{round}(-x_{\\min} / s)$ so real zero maps cleanly without bias.\n   * **Outlier-Aware LLM Quantization (AWQ / GPTQ):** LLM activations exhibit rare large-magnitude outlier channels (Dettmers et al., 2022); **AWQ** protects the top $\\sim 1\\%$ salient weight channels via per-channel scaling before `INT4` group quantization.\n2. **Knowledge Distillation (Hinton et al., 2015):** Trains a compact **Student** model $S$ to mimic both hard ground-truth labels $y$ and the soft probability distribution (\"dark knowledge\" revealing inter-class similarities) of a large **Teacher** model $T$ at elevated softmax temperature $\\tau > 1$:\n   \n   $$\n   \\mathcal{L}_{\\text{KD}} = (1 - \\alpha)\\mathcal{L}_{\\text{CE}}\\left(\\mathbf{y}, \\operatorname{softmax}(\\mathbf{z}_S)\\right) + \\alpha \\tau^2 D_{\\text{KL}}\\left( \\operatorname{softmax}(\\mathbf{z}_T / \\tau) \\,\\|\\, \\operatorname{softmax}(\\mathbf{z}_S / \\tau) \\right)\n   $$\n   \n   (multiplying by $\\tau^2$ keeps soft-target gradient magnitudes comparable to hard-label gradients since softmax derivatives scale as $1/\\tau^2$)."
            },
            {
              "title": "Serving Systems: Continuous Batching & PagedAttention",
              "text": "Static batching waits until the longest sequence in a batch finishes before admitting new requests, wasting GPU cycles on padded tokens. **Continuous (Iteration-Level) Batching** schedules requests at every single token step, immediately evicting finished sequences and inserting new arrivals. **PagedAttention** (vLLM, Kwon et al., 2023) eliminates external KV cache fragmentation by partitioning each sequence's KV cache into non-contiguous fixed-size virtual memory blocks (e.g., $16$ tokens/block) mapped via a block table—cutting wasted KV memory from $>60\\%$ down to $<4\\%$ and enabling prefix caching across shared system prompts.\n\n**Numerical Example (Symmetric INT8 Quantization & Error):** Quantize vector $\\mathbf{x} = [-2.54, 0.00, 1.15, 3.81]^\\top$ to `INT8` ($[-127, 127]$):\n* $x_{\\max} = \\max(|-2.54|, 0, 1.15, 3.81) = 3.81$.\n* Scale factor: $s = \\frac{3.81}{127} = 0.0300$.\n* Quantized integers: $\\mathbf{x}_{\\text{int8}} = \\operatorname{round}(\\mathbf{x} / 0.03) = \\operatorname{round}([-84.67, 0.0, 38.33, 127.0]) = [-85, 0, 38, 127]^\\top$.\n* Dequantized reconstruction: $\\hat{\\mathbf{x}} = 0.03 \\times [-85, 0, 38, 127]^\\top = [-2.55, 0.00, 1.14, 3.81]^\\top$ (max quantization error $0.01 \\le s/2 = 0.015$)."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Quantizing a model to `INT4` automatically makes training $4\\times$ faster.\n  * *Correction:* Weight-only `INT4` quantization (`W4A16`) accelerates **memory-bandwidth-bound inference** (small-batch autoregressive decoding) by reducing HBM reads. During training or large-batch prefill, operations are compute-bound and require `FP8` or `BF16` tensor cores."
            }
          ],
          "lab": "lab-quantization-roofline",
          "labPrompt": "Configure model parameter count \\(N\\), quantization bit-width (FP16 (16-bit), INT8 (8-bit), INT4 (4-bit)), and serving batch size \\(B \\in [1, 256]\\) on an H100-class GPU (\\(989\\,\\text{TFLOP/s}\\), \\(3.35\\,\\text{TB/s}\\) HBM bandwidth). Observe the arithmetic intensity transition from memory-bound to compute-bound and calculate theoretical minimum time-per-output-token (TPOT) latency and total system throughput (tokens/sec).",
          "questions": [
            {
              "prompt": "Calculation (Asymmetric UINT8 Quantization Parameters) · A neural activation tensor has observed range \\(x_{\\min} = -1.20\\) and \\(x_{\\max} = +3.90\\). Compute the exact asymmetric UINT8 (\\([0, 255]\\)) scale factor \\(s\\), integer zero-point \\(z = \\operatorname{round}(-x_{\\min} / s)\\), and the quantized integer representation \\(q\\) of the floating-point value \\(x = +1.50\\).",
              "answer": "* *Scale factor $s$:*\n\n  $$\n  s = \\frac{x_{\\max} - x_{\\min}}{255} = \\frac{3.90 - (-1.20)}{255} = \\frac{5.10}{255} = 0.0200\n  $$\n\n* *Zero-point $z$:*\n\n  $$\n  z = \\operatorname{round}\\left( \\frac{-(-1.20)}{0.0200} \\right) = \\operatorname{round}(60.0) = 60\n  $$\n\n* *Quantize $x = +1.50$:*\n\n  $$\n  q = \\operatorname{clamp}\\left(\\operatorname{round}\\left(\\frac{1.50}{0.0200}\\right) + 60,\\; 0,\\; 255\\right) = \\operatorname{round}(75.0) + 60 = 135\n  $$\n\n* *Verification:* Dequantizing gives $\\hat{x} = s(q - z) = 0.0200(135 - 60) = 0.0200(75) = 1.5000$ (zero error!)."
            },
            {
              "prompt": "Calculation (Bandwidth-Bound Decode Latency Estimation) · A \\(13\\text{B}\\)-parameter model quantized to INT4 (\\(0.5\\,\\text{bytes/param}\\)) is deployed on a workstation GPU with \\(960\\,\\text{GB/s}\\) (\\(0.96 \\times 10^{12}\\,\\text{bytes/s}\\)) memory bandwidth. Ignoring KV cache reads, calculate the hardware lower-bound latency per generated token (\\(\\text{ms/token}\\)) and maximum generation speed (\\(\\text{tokens/sec}\\)) at batch size \\(B = 1\\).",
              "answer": "* *Total weight bytes transferred per token:*\n\n  $$\n  \\text{Bytes} = 13 \\times 10^9 \\times 0.5\\,\\text{bytes} = 6.5 \\times 10^9\\,\\text{bytes} \\quad (6.5\\,\\text{GB})\n  $$\n\n* *Minimum transfer time per token:*\n\n  $$\n  t_{\\text{token}} = \\frac{6.5 \\times 10^9\\,\\text{bytes}}{0.96 \\times 10^{12}\\,\\text{bytes/s}} \\approx 0.006771\\,\\text{s} = 6.77\\,\\text{ms/token}\n  $$\n\n* *Maximum throughput:*\n\n  $$\n  \\text{Throughput} = \\frac{1}{0.006771\\,\\text{s}} \\approx 147.7\\,\\text{tokens/sec}\n  $$\n\n* *Interpretation:* Even with infinitely fast arithmetic cores, physics limits batch-1 generation on this GPU to $\\le 147.7\\,\\text{tokens/sec}$ due to HBM bandwidth."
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
          "title": "Distribution Shift, Monitoring, and NIST AI RMF Governance",
          "summary": "Deploying a trained model into production violates the i.i.d. stationarity assumption: sensors age, customer demographics evolve, and adversarial patterns emerge. Sustaining safe, reliable AI systems requires mathematical drift detection paired with structured risk governance aligned with federal and industry standards.",
          "outcome": "Classify Covariate Shift, Label (Prior) Shift, and Concept Drift via joint distribution factorization $P(\\mathbf{X}, Y)$, compute Population Stability Index (PSI) to detect feature drift, and map lifecycle controls to the four functions of the NIST AI Risk Management Framework (AI RMF 1.0).",
          "markdown": true,
          "concepts": [
            {
              "title": "Taxonomy of Dataset Shift",
              "text": "Let $P_{\\text{tr}}(\\mathbf{X}, Y)$ and $P_{\\text{te}}(\\mathbf{X}, Y)$ denote the joint feature-label distributions during training and production deployment. Factorizing $P(\\mathbf{X}, Y) = P(Y \\mid \\mathbf{X}) P(\\mathbf{X})$ (discriminative) or $P(\\mathbf{X} \\mid Y) P(Y)$ (generative) distinguishes three core failure modes (Quiñonero-Candela et al., 2009):\n1. **Covariate Shift:** Input distribution changes ($P_{\\text{tr}}(\\mathbf{X}) \\ne P_{\\text{te}}(\\mathbf{X})$), while the true conditional relationship remains invariant ($P_{\\text{tr}}(Y \\mid \\mathbf{X}) = P_{\\text{te}}(Y \\mid \\mathbf{X})$). *Example:* Training a medical imaging classifier on Scanner A and deploying it on Scanner B with higher contrast gain. Mitigated via **importance weighting** $w(\\mathbf{x}) = \\frac{p_{\\text{te}}(\\mathbf{x})}{p_{\\text{tr}}(\\mathbf{x})}$.\n2. **Label (Prior) Shift:** Class base rates change ($P_{\\text{tr}}(Y) \\ne P_{\\text{te}}(Y)$), while class-conditional feature distributions stay constant ($P_{\\text{tr}}(\\mathbf{X} \\mid Y) = P_{\\text{te}}(\\mathbf{X} \\mid Y)$). *Example:* Seasonal flu prevalence surging from $2\\%$ to $25\\%$ while symptom presentation per infected patient stays constant. Mitigated via Bayes prior-odds adjustment without retraining.\n3. **Concept Drift:** The underlying input-output mapping itself shifts ($P_{\\text{tr}}(Y \\mid \\mathbf{X}) \\ne P_{\\text{te}}(Y \\mid \\mathbf{X})$). *Example:* Inflation or supply-chain shocks changing what credit or inventory features signify default risk. Requires **retraining on fresh labeled data** or sliding-window adaptation."
            },
            {
              "title": "Quantitative Drift Detection: PSI and KS Test",
              "text": "When ground-truth labels $Y$ arrive with weeks of delay (or never), monitoring systems track input feature drift $P_{\\text{tr}}(X_j)$ vs. $P_{\\text{te}}(X_j)$:\n* **Two-Sample Kolmogorov–Smirnov (KS) Test:** Measures the maximum vertical distance $D_{\\text{KS}} = \\sup_x |F_{\\text{tr}}(x) - F_{\\text{te}}(x)|$ between empirical cumulative distribution functions for continuous 1D features.\n* **Population Stability Index (PSI):** Discretizes a continuous feature or model score into $B$ quantile bins ($b = 1 \\dots B$) defined on the training baseline, comparing baseline bin proportions $p_b$ against production bin proportions $q_b$:\n  \n  $$\n  \\text{PSI} = \\sum_{b=1}^B (q_b - p_b) \\ln\\left( \\frac{q_b}{p_b} \\right) = D_{\\text{KL}}(Q \\,\\|\\, P) + D_{\\text{KL}}(P \\,\\|\\, Q)\n  $$\n  \n  (symmetric Jeffreys divergence!). Industry operational thresholds:\n  * $\\text{PSI} < 0.10$: Insignificant shift (stable).\n  * $0.10 \\le \\text{PSI} < 0.25$: Moderate shift (investigate / trigger warning alert).\n  * $\\text{PSI} \\ge 0.25$: Large shift (investigate the cause and evaluate model performance before choosing a response)."
            },
            {
              "title": "NIST AI Risk Management Framework (NIST AI 100-1)",
              "text": "Published by the U.S. National Institute of Standards and Technology (**NIST AI RMF 1.0**, January 2023), the voluntary standard structures trustworthy AI engineering around seven socio-technical characteristics (*Valid & Reliable, Safe, Secure & Resilient, Accountable & Transparent, Explainable & Interpretable, Privacy-Enhanced, Fair with Harmful Bias Managed*) operationalized through **four core functions**:\n1. **GOVERN:** Establish organizational policies, accountability structures, risk tolerances, and human-in-the-loop escalation authorities across the AI lifecycle.\n2. **MAP:** Contextualize intended use cases, identify affected stakeholders, document data provenance, and surface potential failure modes *before* deployment.\n3. **MEASURE:** Quantify system performance, calibration, robustness to distribution shift, subgroup fairness disparities, and red-team vulnerability metrics using independent test benchmarks.\n4. **MANAGE:** Allocate resources to mitigate identified risks in production via automated drift monitors, circuit-breaker fallbacks, incident response plans, and scheduled decommissioning/retraining.\n\n**Numerical Example (Population Stability Index Calculation):** A credit/risk score is partitioned into $B = 4$ baseline quartile bins ($p_b = 0.25$ each). In production, observed bin proportions shift to $q = [0.10, 0.20, 0.30, 0.40]$:\n* Bin 1: $(0.10 - 0.25)\\ln(0.10 / 0.25) = (-0.15)(-0.9163) = +0.1374$\n* Bin 2: $(0.20 - 0.25)\\ln(0.20 / 0.25) = (-0.05)(-0.2231) = +0.0112$\n* Bin 3: $(0.30 - 0.25)\\ln(0.30 / 0.25) = (+0.05)(+0.1823) = +0.0091$\n* Bin 4: $(0.40 - 0.25)\\ln(0.40 / 0.25) = (+0.15)(+0.4700) = +0.0705$\n* Total $\\text{PSI} = 0.1374 + 0.0112 + 0.0091 + 0.0705 = 0.2282$ (falls in $[0.10, 0.25)$ $\\implies$ moderate drift alert)."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Passing a two-sample KS test with $p < 0.01$ on a production stream of $n = 1,000,000$ rows means the model is broken and must be retrained immediately.\n  * *Correction:* With $n = 10^6$ samples, hypothesis tests like KS have extreme statistical power and flag microscopic, operationally meaningless shifts ($D_{\\text{KS}} = 0.003$) as \"statistically significant.\" Use **effect-size metrics** like PSI ($\\ge 0.25$) or Wasserstein distance combined with downstream business/calibration KPIs rather than raw $p$-values on massive streams."
            }
          ],
          "lab": "lab-drift-psi-monitor",
          "labPrompt": "Shift the production mean or change its scale relative to the training baseline. Compare the decile histograms, PSI heuristic bands, and modeled accuracy.",
          "questions": [
            {
              "prompt": "Calculation (Population Stability Index) · A monitoring pipeline tracks a sensor feature divided into \\(B = 3\\) baseline bins with training proportions \\(p = [0.20, 0.50, 0.30]\\). Over the last 24 hours, production proportions shifted to \\(q = [0.10, 0.45, 0.45]\\). Calculate the exact PSI (to 4 decimal places) and classify the drift severity using standard operational thresholds (\\(< 0.10\\) stable, \\(0.10\\text{--}0.25\\) moderate, \\(\\ge 0.25\\) severe).",
              "answer": "* *Bin 1:* $(0.10 - 0.20)\\ln(0.10 / 0.20) = (-0.10)\\ln(0.50) = (-0.10)(-0.69315) = +0.06931$\n* *Bin 2:* $(0.45 - 0.50)\\ln(0.45 / 0.50) = (-0.05)\\ln(0.90) = (-0.05)(-0.10536) = +0.00527$\n* *Bin 3:* $(0.45 - 0.30)\\ln(0.45 / 0.30) = (+0.15)\\ln(1.50) = (+0.15)(+0.40547) = +0.06082$\n* *Total PSI:*\n\n  $$\n  \\text{PSI} = 0.06931 + 0.00527 + 0.06082 = 0.1354\n  $$\n\n* *Classification:* Since $0.10 \\le 0.1354 < 0.25$, this indicates **moderate shift**—trigger an engineering warning to inspect upstream sensor calibration and verify model confidence scores."
            },
            {
              "prompt": "Governance & Diagnosis (Applying NIST AI RMF 1.0) · In a hypothetical case, a hospital deploys an emergency-room sepsis early-warning model that was trained on adult patients aged \\(18\\text{--}85\\) at an urban hospital. Six months later, the hospital opens a new pediatric wing, and clinicians notice excessive false alarms on pediatric patients whose resting heart rates are naturally higher than adults'. Explain what shift the evidence supports, what remains unknown, and map concrete remediation actions to MAP, MEASURE, and MANAGE under NIST AI RMF 1.0.",
              "answer": "* **Diagnose the change.** The model is encountering a population outside its training scope. A change in the input distribution is plausible. The case gives no evidence that the input–outcome relationship transfers, so pure covariate shift has not been established.\n* **MAP.** Document the validated adult population, the changed deployment setting, and who is accountable for evaluating any proposed extension.\n* **MEASURE.** With appropriate oversight, collect representative outcomes and compare error rates, calibration, sample sizes, and uncertainty for the intended groups. Alert counts alone do not measure clinical accuracy.\n* **MANAGE.** Route the issue to the accountable clinical and governance teams. Keep use within the validated scope and use the established review and care workflows while any extension is independently assessed."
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
