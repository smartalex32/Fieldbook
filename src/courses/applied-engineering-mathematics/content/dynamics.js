import { check, item } from './checks.js';
import { differentialEquations, orifices, storage } from './sources.js';

const math = String.raw;

export const dynamics = [
  {
    id: 'first-order-balances',
    title: 'First-order balances',
    summary: 'Write an ordinary differential equation from a storage balance and solve it through a step change.',
    outcome: 'Calculate a basin depth trajectory from an initial condition, a constant area and a linear outlet law.',
    minutes: 20,
    prerequisites: ['accumulation-and-balance', 'exponentials-and-logarithms'],
    lab: 'storage-pulse',
    labPrompt: 'Compare outlet coefficients of 0.50 and 0.25 m²/s at 0.50 m³/s inflow. Check how the peak and the drawdown change when the outlet is weaker.',
    labModelNote: 'The inflow is constant for 300 s and zero afterward. At the switch, the flow input changes immediately and the depth remains continuous.',
    intuition: 'Why does a nearly full tank rise more slowly under the same tap? In this tank the deeper the water, the faster it drains.',
    mainFigure: 'basin-slice',
    figureAfter: 'Write a balance and choose the state',
    conceptFigures: {
      'Find equilibrium and the time constant': 'basin-gap',
      'Some nonlinear balances separate': 'emptying-time',
    },
    concepts: [
      {
        title: 'Write a balance and choose the state',
        text: math`If 500 litres enter in one second and about 100 leave, the tank gains about 400 litres. To predict the next second you need to know how deep the water is now. A **state** is a quantity whose current value helps determine what happens next. Use water depth $h$ in metres as the state of a single storage compartment with a level water surface and horizontal area $A_s$ in $\mathrm{m^2}$ that stays constant with depth. Storage is $V=A_s h$ in $\mathrm{m^3}$. Conservation of volume for incompressible water gives

$$A_s\frac{dh}{dt}=Q_{\mathrm{in}}(t)-k_q h.$$

Both right-hand terms are in $\mathrm{m^3/s}$. $Q_{\mathrm{in}}$ is the inflow, $k_q$ is a positive outlet coefficient in $\mathrm{m^2/s}$, and $t$ is in seconds. An **ordinary differential equation** (ODE) relates a function to its derivatives in one independent variable. This equation is first order because the highest derivative is $dh/dt$. An **initial condition** supplies $h_0=h(0)$ in metres. Here the linear outlet law is an assumed characteristic, and the balance has no overflow, infiltration or downstream backwater.`,
      },
      {
        title: 'Find equilibrium and the time constant',
        text: math`For constant input, **equilibrium** occurs at zero depth rate, so $h_{\mathrm{eq}}=Q_{\mathrm{in}}/k_q$ in metres. Subtract the equilibrium depth and the remaining gap decays exponentially.

$$h(t)=h_{\mathrm{eq}}+(h_0-h_{\mathrm{eq}})e^{-t/\tau},\qquad \tau=A_s/k_q.$$

The time constant $\tau$ is in seconds. If the inflow changes to a new constant value, use the depth at the switch as the new initial condition and measure elapsed time from that switch. Depth is continuous for finite flows. A positive $k_q$ drives the depth toward the equilibrium from above or below. A cooling body approaching a steady ambient temperature can follow this same first-order pattern when its temperature is spatially uniform and its heat loss is proportional to the temperature gap.`,
        derivation: math`An **integrating factor** makes the linear equation a product derivative. Divide by $A_s$ and multiply by $e^{t/\tau}$. The left-hand side is $d(e^{t/\tau}h)/dt$. Integrate from 0 to $t$ to get $h(t)=e^{-t/\tau}[h_0+(1/A_s)\int_0^t e^{s/\tau}Q_{\mathrm{in}}(s)\,ds]$, where $s$ is a dummy time in seconds. Each term inside the brackets has units of metres. Evaluating for constant input gives the stated result. In dimensionless variables $\eta=h/h_{\mathrm{ref}}$ and $\xi=t/\tau$ with a positive reference depth, the constant-input equation is $d\eta/d\xi=h_{\mathrm{eq}}/h_{\mathrm{ref}}-\eta$.`,
      },
      {
        title: 'Some nonlinear balances separate',
        text: math`In a **separable equation**, you can put the depth terms on one side and the time terms on the other. Then integrate both sides. The same idea works for states other than depth. During drawdown with zero inflow, an ideal bottom outlet discharging freely to air can follow the square-root law $Q_{\mathrm{out}}=C_q\sqrt h$. Separating the balance for $h>0$ gives $dh/\sqrt h=-(C_q/A_s)dt$. $C_q$ has units $\mathrm{m^{5/2}/s}$, so the square-root depth falls linearly at rate $C_q/(2A_s)$ in $\mathrm{m^{1/2}/s}$. This idealisation reaches zero in finite time. Stop applying the separated positive-depth branch at zero. A linear outlet instead approaches zero asymptotically. For a real opening, approach flow, geometry and downstream water levels can change the relation.`,
      },
    ],
    examples: [
      { title: 'Follow a 300-second inflow pulse', text: math`With $A_s=100\ \mathrm{m^2}$, $k_q=0.50\ \mathrm{m^2/s}$, $h_0=0.20\ \mathrm m$, and $Q_{\mathrm{in}}=0.50\ \mathrm{m^3/s}$, $\tau=200\ \mathrm s$ and $h_{\mathrm{eq}}=1.0\ \mathrm m$. At $300\ \mathrm s$, $h=1-0.8e^{-1.5}\approx0.8215\ \mathrm m$. When inflow stops the same outlet gives $h\approx0.8215e^{-1}=0.3022\ \mathrm m$ after another $200\ \mathrm s$. Peak outlet flow is about $0.411\ \mathrm{m^3/s}$ at the switch because flow increases with depth.` },
    ],
    questions: [
      { prompt: 'If a 100 m² basin starts at 0.25 m and has zero inflow and an outlet coefficient Cq of 0.50 m^(5/2)/s in the square-root law, when does the positive-depth branch reach zero?', answer: math`Integrating $dh/\sqrt h=-(C_q/A_s)dt$ gives $2\sqrt h=2\sqrt{h_0}-(C_q/A_s)t$. The emptying time is $2(100\ \mathrm{m^2})\sqrt{0.25\ \mathrm m}/(0.50\ \mathrm{m^{5/2}/s})=200\ \mathrm s$ under that law.` },
      { prompt: 'A basin begins at 0.20 m depth, with inlet flow 0.50 m³/s and a linear outlet coefficient 0.50 m²/s. What is its initial net inflow?', answer: math`The initial outlet flow is $(0.50\ \mathrm{m^2/s})(0.20\ \mathrm m)=0.10\ \mathrm{m^3/s}$. The net inflow is $0.50-0.10=0.40\ \mathrm{m^3/s}$.` },
      { prompt: 'At the start of a pulse, a 100 m² basin has a positive net inflow of 0.40 m³/s. Which way does the water level move?', answer: math`The inflow adds water, so the level rises. The surface area gives an initial rise rate of $0.40/100=0.0040\ \mathrm{m/s}$.` },
    ],
    knowledgeCheck: check('first-order-check', 'Check the basin balance',
      item('time-constant', 'If the basin area doubles with the same outlet law and constant input, what changes?',
        ['The equilibrium depth doubles and the time constant stays fixed.', 'The time constant doubles and the equilibrium depth stays fixed.', 'Both the equilibrium depth and time constant double.'],
        1, 'Equilibrium depends on input and outlet coefficient. The time constant is area divided by outlet coefficient.')),
    sources: [differentialEquations('lectures 3–4, first-order models and integrating factors'), storage, orifices],
  },
  {
    id: 'second-order-response',
    title: 'Second-order vibration and damping',
    summary: 'Connect inertia, damping and stiffness to a structure’s transient and steady vibration.',
    outcome: 'Classify a free response and estimate amplitude and phase for a harmonic load in a single-mode model.',
    minutes: 17,
    prerequisites: ['first-order-balances', 'phasors-and-phase', 'eigenvectors-and-modes', 'rates-and-derivatives'],
    intuition: 'A bridge rings after a footstep. What changes if people keep walking in time?',
    mainFigure: 'second-order-response',
    figureAfter: 'The roots classify free motion',
    conceptFigures: {
      'A harmonic force leaves a steady response': 'driven-lag',
    },
    lab: 'drive-frequency',
    labOptions: { mode: 'drive-frequency' },
    labPrompt: 'Raise the drive from 4 to 6 rad/s, then return to zero. Where on the way does the bridge move most?',
    labModelNote: 'One linear mode responds to a 100 N peak force after the initial ringing dies away. At zero frequency the load is constant.',
    concepts: [
      {
        title: 'Balance forces in one response direction',
        text: math`For small displacements in a single structural mode, a linear mass–spring–damper model balances three forces against the applied load.

$$m \ddot u+c \dot u+k_s u=F(t).$$

One dot over $u$ gives velocity and two dots give acceleration. Displacement $u$ is in metres, time $t$ in seconds, effective mass $m>0$ in kilograms, viscous damping coefficient $c\ge0$ in $\mathrm{N\,s/m}$, stiffness $k_s>0$ in $\mathrm{N/m}$, and applied force $F$ in newtons. Each term has units of force. A **second-order** equation needs two initial conditions, here displacement and velocity. The mode approximation holds where one response shape dominates and the structure remains approximately linear. The same equation form can describe an electrical charge with coefficients set by inductance, resistance and inverse capacitance and a voltage input.`,
      },
      {
        title: 'The roots classify free motion',
        text: math`A root tells us how a free movement changes. Its real part sets growth or decay and its imaginary part sets the rate of oscillation. Set the driving force to zero to find the **free response**. Try a displacement proportional to $e^{rt}$. The first derivative multiplies it by $r$ and the second by $r^2$. Taking the common exponential out of the force balance leaves

$$mr^2+cr+k_s=0.$$

Each solution $r$, in inverse seconds, is a **root** of this polynomial. A negative real part describes decay. An imaginary part describes rotation, which appears as an oscillation in the real displacement.

Define the undamped natural angular frequency $\omega_n=\sqrt{k_s/m}$ in rad/s and the dimensionless **damping ratio** $\zeta=c/(2\sqrt{k_s m})$. When $0<\zeta<1$, the motion oscillates at $\omega_d=\omega_n\sqrt{1-\zeta^2}$ in rad/s under an exponentially decaying envelope. With $\zeta=0$ the model oscillates indefinitely. At $\zeta=1$ it is critically damped, and for $\zeta>1$ it is overdamped. These last two cases have no oscillatory term.

For the plotted bridge, all three traces start at the same displacement with zero velocity. Only the damper changes.

| Damping | Roots ($\mathrm{s^{-1}}$) | What the free trace does |
| --- | --- | --- |
| Underdamped, $c=4000\ \mathrm{N\,s/m}$ | $-2\pm6i$ | Swings across zero while its amplitude shrinks |
| Critical, $c=2m\omega_n$ | Repeated $-\sqrt{40}$ | Returns without oscillating |
| Overdamped, $c=14{,}000\ \mathrm{N\,s/m}$ | $-4$ and $-10$ | Returns without oscillating. The slower decay dominates late. |`,
        derivation: math`Distinct real roots give two decaying exponentials for $\zeta>1$. The repeated root $r=-\omega_n$ at critical damping gives $(C_1+C_2t)e^{-\omega_n t}$. For a conjugate pair $r=-\zeta\omega_n\pm i\omega_d$, Euler's formula gives $e^{-\zeta\omega_n t}(C_1\cos\omega_d t+C_2\sin\omega_d t)$. Choose the coefficients to match $u(0)$ and $\dot u(0)$. $C_1$ is a displacement, and $C_2$ has units of velocity in the critical case and displacement in the oscillatory case.`,
      },
      {
        title: 'A harmonic force leaves a steady response',
        text: math`A **transient** is the part of the motion that comes from how the system started. If the bridge is initially still when the periodic force begins, the steady response alone can miss that starting condition. Add the free motion needed to match it. Positive damping makes this extra motion fade. For force $\operatorname{Re}(F_p e^{i\omega t})$, the steady displacement phasor is

$$Z=\frac{F_p}{k_s-m\omega^2+ic\omega}.$$

Here $F_p$ is a force phasor in newtons, $\omega$ is the forcing angular frequency in rad/s, and $Z$ is a displacement phasor in metres. The denominator is a complex stiffness in $\mathrm{N/m}$, obtained because differentiating the rotating term contributes $i\omega$ each time. Near the natural frequency, weak damping can permit a large response. As the drive gets faster, the damping term grows. The smallest denominator and the largest displacement therefore occur below the undamped natural frequency. For $0<\zeta<1/\sqrt{2}$ the peak occurs at $\omega_n\sqrt{1-2\zeta^2}$. For this bridge that gives √(40 − 8) ≈ 5.66 rad/s, compared with 6.0 rad/s for free ringing and 6.32 rad/s without damping. At or above that damping threshold the largest deflection is at zero frequency. At exactly $\omega_n$ with $c=0$, the denominator vanishes and this bounded steady sinusoidal formula fails. The ideal undamped response at that frequency grows with time.`,
      },
    ],
    examples: [
      { title: 'Compare ringing and a steady pedestrian load', text: math`With $m=1000\ \mathrm{kg}$, $k_s=40{,}000\ \mathrm{N/m}$ and $c=4000\ \mathrm{N\,s/m}$, $\omega_n=\sqrt{40}\approx6.32\ \mathrm{rad/s}$ and $\zeta\approx0.316$. Then $\omega_d=6.0\ \mathrm{rad/s}$ and the free amplitude falls by a factor of $e^{-(2\ \mathrm{s^{-1}})t}$ over time $t$. A zero-phase $100\ \mathrm N$ load at $4.0\ \mathrm{rad/s}$ gives denominator $(24{,}000+16{,}000i)\ \mathrm{N/m}$. Its magnitude is about $28{,}844\ \mathrm{N/m}$, so the steady peak is $3.47\ \mathrm{mm}$ and the displacement lags the load by about $33.7^\circ$. Right after the force is switched on, the motion can contain both the 6.0 rad/s free component and the 4.0 rad/s driven component. Once the free component decays, only the motion at 4.0 rad/s persists.` },
    ],
    questions: [
      { prompt: 'For the example, what fraction of the free-response envelope remains after another 0.50 s?', answer: math`The envelope ratio is $e^{-(2\ \mathrm{s^{-1}})(0.50\ \mathrm s)}=e^{-1}\approx0.368$. This compares envelopes, so the instantaneous displacements can also differ because of the oscillation phase.` },
      { prompt: 'A 1,000 kg oscillator has stiffness 40,000 N/m and damping 4,000 N·s/m. A 100 N force drives it at 6 rad/s. What is the steady displacement amplitude?', answer: math`The complex stiffness is $(4000+24{,}000i)\ \mathrm{N/m}$ and has magnitude about $24{,}331\ \mathrm{N/m}$. Divide the 100 N force amplitude by the stiffness magnitude to get about $4.11\ \mathrm{mm}$. This drive happens to equal the damped free frequency, which need not maximize the forced response.` },
      { prompt: 'A driven oscillator has complex stiffness \\((4000+24{,}000i)\\) N/m at 6 rad/s. What is the phase of its steady displacement relative to the force?', answer: math`The stiffness angle is $\arctan(24/4)\approx80.5^\circ$. The displacement is the force divided by that complex stiffness, so it lags the force by about $80.5^\circ$.` },
      { prompt: 'Under a constant 100 N load, what displacement remains after the transient dies?', answer: math`Set $\dot u$ and $\ddot u$ to zero. The equilibrium is $u=100/(40{,}000)=0.0025\ \mathrm m=2.5\ \mathrm{mm}$ for the stated linear stiffness.` },
    ],
    knowledgeCheck: check('second-order-check', 'Check free and forced response',
      item('forcing-frequency', 'After transients fade in a positively damped linear bridge model, what sets the frequency of motion under a continuing single-tone load?',
        ['The applied load frequency.', 'The damped free frequency.', 'The undamped natural frequency.'],
        0, 'The continuing harmonic load sets the steady frequency. The structure sets the resulting amplitude and phase.')),
    sources: [differentialEquations('lectures 11–16, free and forced oscillations')],
  },
  {
    id: 'choosing-a-model',
    title: 'Model assumptions and trade-offs',
    summary: 'Compare simplified models against a decision and test whether a plausible change reverses it.',
    outcome: 'State where a basin estimate applies, calculate margins and identify the evidence needed to distinguish outlet laws.',
    minutes: 15,
    prerequisites: ['first-order-balances', 'sensitivity-and-optima', 'least-squares-fit'],
    lab: 'storage-pulse',
    labOptions: { compareCap: true },
    labPrompt: 'Keep the outlet coefficient at 0.50 m²/s. Raise inflow from 0.50 to 0.65 m³/s and compare the capped and linear outlet peaks with both limits.',
    labModelNote: 'The fixed cap represents a hypothetical perfect controller. A numerical pass depends on whether that cap and the inflow and storage assumptions can be supported by evidence.',
    intuition: 'Can the tank protect the pipe without overflowing? Holding water back reduces the flow to the pipe but leaves less room in the tank.',
    mainFigure: 'twin-limits',
    figureAfter: 'Start with criteria and pick a useful model',
    conceptFigures: {
      'Check an alternate outlet law and input': 'switch-detail',
    },
    concepts: [
      {
        title: 'Start with criteria and pick a useful model',
        text: math`Zero margin means exactly at the allowed maximum, with no spare capacity. For an early basin screen, compare the maximum depth and the maximum discharge over the event. Define a **margin** as allowed maximum minus predicted maximum. Positive margin passes that criterion in the model. With constant surface area, $V=A_s h$. A basin whose sides widen uses $V(h)=\int_0^h A_s(\upsilon)d\upsilon$, where $\upsilon$ is a dummy depth in metres. A single area can be adequate over a narrow range when geometry confirms that assumption. Across several regimes, a piecewise law may matter more than extra precision in one fitted coefficient.`,
      },
      {
        title: 'Check an alternate outlet law and input',
        text: math`A linear outlet $Q_{\mathrm{out}}=k_q h$ predicts ever larger discharge with depth. A capped outlet $Q_{\mathrm{out}}=\min(k_q h,Q_{\mathrm{cap}})$ is a simple model of a regulator. When the cap binds and the inflow stays constant, use the linear depth rate $dh/dt=(Q_{\mathrm{in}}-Q_{\mathrm{cap}})/A_s$ in $\mathrm{m/s}$ from the transition depth. A capped outlet can protect downstream capacity while increasing storage. Compare depth and discharge for the same storm and initial depth. Test a plausible higher inflow as a separate scenario. This **sensitivity check** asks which assumption changes a decision for the stated scenarios.`,
      },
      {
        title: 'Check conservation and seek evidence where models differ',
        text: math`Compute $V_{\mathrm{in}}-V_{\mathrm{out}}-[V(t_1)-V(t_0)]$ in cubic metres over an event. The balance should close within rounding or the stated tolerance. For two analytic branches, check the state matches at their switch. A more complex model may need numerical time steps because the rate varies with time and state. The chosen step and approximation then need their own verification.

To distinguish outlet laws, measure depth and outlet flow below and above the proposed cap threshold. Low-depth readings alone cannot establish high-depth performance. Also check storm timing, starting depth, surveyed storage area and downstream water levels if they plausibly dominate a small margin.`,
      },
    ],
    examples: [
      { title: 'Check a limit at the transition', text: math`With $k_q=0.50\ \mathrm{m^2/s}$ and cap $0.40\ \mathrm{m^3/s}$, regulation starts at $0.80\ \mathrm m$. With the first-order lesson's nominal pulse, solve $0.80=1.00-0.80e^{-t/(200\,\mathrm s)}$ for $t=200\ln4\approx277.3\ \mathrm s$. For the remaining $22.7\ \mathrm s$ the depth rises at $(0.50-0.40)/100=0.0010\ \mathrm{m/s}$. The peak is about $0.8227\ \mathrm m$, versus $0.8215\ \mathrm m$ uncapped. The small depth difference accompanies a change from about $0.411\ \mathrm{m^3/s}$ to $0.400\ \mathrm{m^3/s}$. At a flow limit of $0.400\ \mathrm{m^3/s}$ the capped case has zero remaining flow margin.` },
    ],
    questions: [
      { prompt: 'For the nominal capped case, initial storage is 20 m³ and the depth after 300 s is about 0.823 m. How much volume has left by then?', answer: math`The inlet delivered $(0.50\ \mathrm{m^3/s})(300\ \mathrm s)=150\ \mathrm{m^3}$. Storage increased by roughly $(100\ \mathrm{m^2})(0.823-0.200)\ \mathrm m=62.3\ \mathrm{m^3}$. Outflow is therefore about $150-62.3=87.7\ \mathrm{m^3}$. Compare this with the separately accumulated outlet volumes to check the balance.` },
      { prompt: 'A low-head test never exceeds 0.6 m. Can it distinguish the example’s outlet laws?', answer: 'Both laws give the same discharge below 0.8 m. Sample around and above that threshold under a known downstream condition to see whether a plateau exists.' },
    ],
    knowledgeCheck: check('model-choice-check', 'Check a model-based decision',
      item('cap-tradeoff', 'Compared with the linear outlet, what does an active flow cap do under the same rising inflow event?',
        ['Reduces peak discharge and can raise peak depth.', 'Reduces both peak discharge and peak depth.', 'Raises peak discharge and can lower peak depth.'],
        0, 'Limiting discharge leaves more water in storage when the cap is active.')),
    sources: [storage, differentialEquations('lectures 3–4, first-order modelling and linear equations')],
  },
];
