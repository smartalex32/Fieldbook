# Communications Engineering Independent Review

- **Reviewed commit:** `ba6d728cf6a0f8c4843b1ca5e12957bf7c5894e0` (`t3/communications-engineering-course`, 27 files)
- **Review method:** Isolated `git archive` snapshot of `ba6d728cf6a0f8c4843b1ca5e12957bf7c5894e0` (no author edits); full code and prose audit across all 27 files, independent Node.js v26.14.0 and Python 3.15.2 recalculations, focused Node test execution, and direct inspection of primary standards documents.
- **Review date:** 7 December 2026
- **Review status:** AI independent technical, pedagogical, and source-provenance review. Human subject-matter expert approval and integrated browser/Playwright acceptance remain separate gates.

## Summary verdict

The authored course (`3` groups, `7` units, `39` lessons including `14` explanation-only readings/bridges, `7` unit assessments, `1` capstone, `7` interactive labs, `11` static figures, `506` study minutes) is cleanly modular, passes its `7/7` focused Node tests, and has accurate core arithmetic across all `25` scored assessment keys and worked examples.

However, independent audit identified **six material deficiencies** that should be resolved before catalog integration:

1. **Primary-source provenance and standards currency (High):** One cited textbook URL (`elibrary.moys.gov.iq` for Haykin & Moher) is unreachable (`HTTP 000`) and points to an unofficial mirror of a copyrighted Wiley text; `coding.js` pins superseded **CCSDS 131.0-B-5** even though active **CCSDS 131.0-B-6** (Apr 2026, EC1 Jun 2026) is publicly downloadable on the cited CCSDS page and renumbered §§3–9; `IEEE Std 802.11ax-2021` is cited without disclosing its official **Superseded** status under `IEEE Std 802.11-2024`; and three section citations (ITU-R P.525-5 `Annex 1 §2`, Gallager 6.450 `§5.3` and `§2.3`) do not match the published clause headings.
2. **OFDM multipath lab never tests cyclic wrap-around and leaks CP before it is taught (High):** Because `current = [1, 0, 0, 0, 0, 0, 0, 0]` has an all-zero tail (`indices 1..7`), its cyclic prefix is identically zero for every setting, making the model bit-for-bit indistinguishable from a zero-padded guard interval across the entire control grid. The lab also displays `referenceTones` rather than `actualTones` in its tone-magnitude metric cards, and `channel-estimation-and-equalisation` mounts `MultipathLab` (`initialPrefix = 2`) three lessons before OFDM or cyclic prefixes are taught, triggering an unexplained short-CP failure when learners follow its `labPrompt`.
3. **Truncated 21-symbol eye model masks $\alpha \to 0$ timing-jitter closure (High):** Only `13` traces (`indices 4..16` of a `21`-symbol sequence) are evaluated; the traces omit the `+1,+1,+1` triple (`7/8` triples, `11/32` 5-tuples), causing artificial vertical asymmetry and reporting wide-open eyes at $\alpha = 0$ (`+1.4937` at $\tau = 0.10$, `+0.6793` at $\tau = 0.25$) where true worst-case ISI (already `-0.3502` and `-3.5630` over $\pm 200$ symbols, diverging as $N \to \infty$) completely closes the eye.
4. **Constellation lab comparators and cross-lab BPSK sign convention (Medium):** `WaveformsLab` maps BPSK `0 -> +1, 1 -> -1` (opposite both its own dashed `reference = 2*bit - 1` trace and `ConstellationLab`'s `0 -> -1, 1 -> +1`); `ConstellationLab` suppresses the observed BER marker and mode-matched analytic curve for QPSK and 16-QAM; and at the `measuring-error` prompted point (`BPSK, 6 dB`), `0` of the `8` errors across `2,048` trials fall in the `128` plotted scatter points.
5. **Capstone SNR-threshold and physical-regime disclosure (Medium):** Capstone arithmetic and acceptance gates are determinate, but assigning identical `6 dB` SNR thresholds to both uncoded A and rate-1/2 coded B (zero coding gain in the margin ledger) while operating `1 kbit/s` inside a `12.5 kHz` receive bandwidth (implying $E_b/N_0 = +26.30\text{ dB}$ nominal and $+14.30\text{ dB}$ seasonal) needs clearer explanation of non-AWGN loss assumptions and coding-gain boundary; `coded-airtime` also calls the 256-bit block "information bits".
6. **Static SVG diagram geometry/label collisions and mixed math notation (Medium):** Diagonal trellis strokes intersect labels `01` and `11` in `convolutional-and-viterbi`; `constellations` uses a `1.625:1` non-square aspect ratio (`65 px` vs `40 px`) while teaching Euclidean distance; `channel-estimation-and-equalisation` draws the opposed echo arrow colinearly over the direct arrow; and lesson prose mixes KaTeX with literal ASCII underscores (`f_c`, `k_BT B`, `E_b/N₀`, `p_upper`).

---

## Research source inspection status

Source inspection is recorded separately from code and test execution. All checks below were performed on 7 December 2026 against the URLs and citations in `src/courses/communications-engineering/content/sources.js` and `docs/communications-engineering-course-plan.md`.

### Directly inspected primary standards and manuscripts

| Reference | Inspection status (2026-12-07) | Exact inspected evidence | Audit finding |
| --- | --- | --- | --- |
| **3GPP TS 38.212 v18.3.0 / ETSI TS 138 212 (2024-08)** | **Directly inspected PDF** (`ts_138212v180300p.pdf`, HTTP 200, 294 pp.) | Clause 5.3 p. 15: Table 5.3-1 (`UL-SCH`, `DL-SCH`, `PCH` -> LDPC; `BCH` -> Polar code), Table 5.3-2 (`DCI` -> Polar code; `UCI` -> Block code / Polar code). Clauses 6.2 (p. 34, UL-SCH), 7.2 (p. 120, DL-SCH and PCH), 7.3 (p. 121, DCI). | **Confirmed accurate.** Course prose (`systems.js:48`) and `sources.js:66-69` match the normative clauses and scope. |
| **3GPP TS 38.211 v18.3.0 / ETSI TS 138 211 (2024-08)** | **Directly inspected PDF** (`ts_138211v180300p.pdf`, HTTP 200, 171 pp.) | Clause 4 (p. 12, frame structure and physical resources), §5.1 (p. 18, Modulation mapper), §5.3.1 (p. 28, OFDM baseband signal generation for all channels except PRACH). | **Confirmed accurate.** Matches `sources.js:61-64`. |
| **CCSDS 131.0-B-5 (09/2023)** vs **active CCSDS 131.0-B-6 (04/2026 + EC1 06/2026)** | **Directly inspected BOTH PDFs** (`131x0b5.pdf`, 100 pp.; `ccsds.org/view/bluebooks/entry/4803/` and its linked active PDF `131x0b6ec1.pdf`, 99 pp., HTTP 200) | Issue 5: §3 Convolutional, §4 Reed-Solomon, §7 LDPC (Transfer Frame), §8 LDPC (SMTF stream), §9 Frame Sync (ASM). Active Issue 6 inserts §3 Transfer Frame Slicing, shifting Convolutional to **§4**, Reed-Solomon (retaining `(255,223)` $E=16$ and `(255,239)` $E=8$, pp. 35–36) to **§5**, Concatenated to **§6**, Turbo to **§7**, unified LDPC to **§8**, and Codeword Sync (CSM) to **§9**. | **Material deficiency (M1).** Issue 5 is superseded, yet `coding.js` cites only Issue 5 (`§§3–4, 7, 9`), calls `(255,223)` RS "historical Issue 5" despite remaining active in Issue 6 §5, and never links `ccsdsSuccessor`. Also omits Issue 5 §8 if remaining on Issue 5. |
| **ITU-R P.525-5 (11/2024)** | **Directly inspected PDF** (`R-REC-P.525-5-202411-I!!PDF-E.pdf`, HTTP 200, 6 pp.) | Recommendation has a single unnumbered **`Annex`** (p. 1 / PDF p. 3). Point-to-point free-space basic transmission loss $L_{bf} = 20\log_{10}(4\pi d/\lambda)\text{ dB}$ (eq. 5) and $32.4 + 20\log_{10} f + 20\log_{10} d\text{ dB}$ (eq. 6) appear in **Annex, §2.3** (PDF p. 5). | **Minor citation inaccuracy (M1).** `sources.js:32` and `plan:46` cite `Annex 1 §2`; should cite `Annex, §2.3`. |
| **IEEE Std 802.11ax-2021** vs **IEEE Std 802.11-2024** | **Directly inspected official standard page** (`standards.ieee.org/ieee/802.11ax/7180/`, HTTP 200) and `technav.ieee.org` (HTTP 200) | IEEE SA page explicitly marks `IEEE 802.11ax-2021` as **"Superseded Standard"** (incorporated into active consolidated `IEEE Std 802.11-2024`). | **Material deficiency (M1).** `systems.js:49`, `sources.js:71-74`, and `plan:49` omit Superseded status, and `sources.js` links only the secondary TechNav topic summary. |
| **ITU-T G.9807.1 (02/2023)** and **Amd. 1 (05/2025)** | **Official ITU pages inspected** (both HTTP 200; Amd. 1 URL is an SPA stub) + clause contents corroborated via web search | Base edition (approved 2023-02-22) is **In force** with free PDF. Nominal symmetric XGS-PON physical-layer line rate `9.95328 Gbit/s` (Annex B §B.9) and upstream physical-layer overhead (`2,048 bits` in Table B.11.1, §B.11) confirmed. | **Minor citation attribution (M1).** `sources.js:81-89` attaches `Annex B §§B.9, B.11` to the Amd. 1 entry rather than the base recommendation where those clauses reside. |
| **Gallager, MIT 6.450 Fall 2006 manuscript** | **Directly inspected `front_matter.pdf` TOC** (HTTP 200, 10 pp.) | Confirmed §§1.1, 3.2, 6.1–6.7, 7.2.3, 7.7, 8.3.1, 8.3.5, 8.7 (*The noisy-channel coding theorem*, p. 280), Ch. 9. **Mismatches found:** §5.3 is *Orthonormal bases and the projection theorem* (p. 150), while sampling/aliasing are **§4.7** (pp. 117–120) and **§5A.2** (p. 160); §2.3 is *Variable-length codes* (p. 18), while entropy is **§2.5.2** (p. 28), **§2.6** (p. 33), and **§2.8.2** (p. 45). | **Citation errors (M1).** Fix `systems.js:38` (`§5.3` -> `§4.7, §5A.2`) and `information.js:28, 50` (`§2.3, entropy` -> `§§2.5.2, 2.6, 2.8.2`). |

### Reachability and provenance checks on remaining cited sources

| Reference | Inspection status (2026-12-07) | Finding |
| --- | --- | --- |
| **Haykin & Moher (`analog`)** (`elibrary.moys.gov.iq/.../An-Introduction-to-Analog-and-D-Simon-Haykin.pdf#page=192`) | **Failed reachability (`HTTP 000` timeout)** | **Material deficiency (M1).** Unreachable URL and an unauthorized third-party WordPress copy of a copyrighted Wiley textbook (`sources.js:21-24`, `plan:35`). Replace with official publisher record or open-licensed reference. |
| **BIPM SI defining constants** (`bipm.org`) | **HTTP 200 verified** | Exact $c = 299{,}792{,}458\text{ m/s}$ and $k_{\mathrm{B}} = 1.380649 \times 10^{-23}\text{ J/K}$ match `budget-models.js:1-2` and `links.js:78-79`. |
| **LoRa Alliance TS001-1.0.4** (`lora-alliance.org`) | **HTTP 200 verified** (publication page; full spec PDF not inspected clause-by-clause) | Scoped appropriately in `systems.js:88` as link-layer specification without regional physical-layer claims. |
| **MIT 6.02 (2012)**, **Tse & Viswanath (2005)**, **Shannon (1948)**, **Koopman & Chakravarty (2004)**, **RFC 1071 (1988)**, **Gallager (1962)**, **Arıkan (2009)** | **All HTTP 200 verified** (landing/PDF reachability confirmed; full chapter prose not re-audited line-by-line) | Accessible primary/academic URLs; chapter/topic scope consistent with course citations. |

---

## Execution and independent recalculation results

All execution checks ran against the unmodified `git archive` snapshot of `ba6d728cf6a0f8c4843b1ca5e12957bf7c5894e0` (with read-only symlink to repo `node_modules` inside a scratch directory).

### 1. Focused Node test suite & structural checks

- `node --test test/communications-engineering.test.js`: **7/7 tests passed** (`131.6 ms`, Node v26.14.0).
- **Catalog manifest & cross-course link check:** `indexCatalog([course])` passes with zero errors. All 5 cross-course `#course/<course>/<lesson>` links in `links.js`, `coding.js`, `sharing.js`, and `systems.js` resolve to existing lessons in the published catalog (`rf-electromagnetic-engineering/link-budgets`, `applied-cryptography/authenticated-encryption`, `computer-networking/transport-choices`, `digital-signal-processing/dft-and-fft`, `digital-signal-processing/sampling-and-aliasing`).
- **Markdown / KaTeX parser check (`remark-parse` + `remark-gfm` + `remark-math` + `katex`):** Zero KaTeX render errors across all 39 lessons and 6 reference equations; zero unintended CommonMark emphasis (`_..._`) nodes.
- **Study-time check:** `14` readings/bridges (`78` min) + `25` regular lessons (`356` min) = `434` lesson min + `42` min (`7 × 6` reviews) + `30` min capstone = **`506` min**, matching `course.overview.minutes`.
- **Integration boundary note:** Commit `ba6d728` does not register the course in `src/courses.js` (per `docs/communications-engineering-course-plan.md:210`). Full Playwright browser rendering, visual diffing, and 200% text-scale reflow were not executed in this isolated Node review.

### 2. Independent numerical recalculation witnesses

| Domain / Case | Course value / model | Independent recalculation (Python 3.15 / Node 26) | Status |
| --- | --- | --- | --- |
| **Free-space loss** (1 km, 915 MHz) | `91.68 dB` (`budget-models.js`: `91.676205`) | $20\log_{10}(4\pi \cdot 1000 \cdot 915\times 10^6 / 299792458) = \mathbf{91.676205\text{ dB}}$ | Exact match |
| **Thermal noise & margin** (12.5 kHz, 290 K, 6 dB NF, 6 dB req SNR) | $k_{\mathrm{B}}TB = -133.01$, rx noise $-127.01$, sens $-121.01\text{ dBm}$; margin $+9.33 / -2.67\text{ dB}$ | $k_{\mathrm{B}}TB = -133.006087$, rx noise $-127.006087$, sens $-121.006087\text{ dBm}$; nominal $\mathbf{+9.329882\text{ dB}}$, seasonal $\mathbf{-2.670118\text{ dB}}$ | Exact match |
| **Nyquist real low-pass vs AWGN Shannon** (12.5 kHz, 6 dB SNR, $M=2,4$) | Nyquist `25 / 50 kbit/s`; Shannon `28.96 kbit/s`; `0 dB` $\to 12.5\text{ kbit/s}$ | $2B\log_2 M = \mathbf{25, 50\text{ kbit/s}}$; $B\log_2(1+10^{0.6}) = \mathbf{28.955702\text{ kbit/s}}$; both use consistent real low-pass $B$ convention | Exact match |
| **$E_b/N_0$ example** (6 dB SNR, 12.5 kHz, 25 kbit/s) | `1.99` (`~3.0 dB`) | $10^{0.6} \times 12.5/25 = \mathbf{1.990536}$ ($\mathbf{2.9897\text{ dB}}$) | Exact match |
| **BSC($p=0.125$) & Huffman(1/2, 1/4, 1/8, 1/8)** | $H(X|Y) \approx 0.544$, $I(X;Y) \approx 0.456$; $\bar{L} = 1.75$ bit | $H_2(0.125) = \mathbf{0.54356444}$, $I = \mathbf{0.45643556}$; $\bar{L} = H = \mathbf{1.75}$ bit | Exact match |
| **Coherent BPSK `bpskBer` approximation** (`[-4, 10]` dB) | Numerical Recipes `erfc` polynomial (`decision-models.js:27-33`) | Max relative error vs exact $Q(\sqrt{2E_b/N_0}) = \frac{1}{2}\operatorname{erfc}(\sqrt{E_b/N_0})$ is $\mathbf{9.37 \times 10^{-8}}$ (`0 dB`: `7.86496e-2`, `6 dB`: `2.38829e-3`, `10 dB`: `3.87211e-6`) | Exact within $10^{-7}$ |
| **Constellation normalization & noise convention** | $E_s = 1$; $d_{\min} = 2, \sqrt{2}, 2/\sqrt{10}$; $\sigma^2 = N_0/2$ per real axis | Verified unit average energy, Gray adjacency on all nearest neighbors, $\sigma = \sqrt{1/(2\log_2 M \cdot E_b/N_0)}$. Across all 18 `(mode, Eb/N0)` points (`-4,0,4,6,8,10 dB`, `2,048` symbols), observed SER/BER agree with exact BPSK, QPSK ($P_s = 2Q - Q^2$), and exact Gray 16-QAM ($P_b = \frac{3}{4}Q(u) + \frac{1}{2}Q(3u) - \frac{1}{4}Q(5u)$, $u=\sqrt{\frac{4}{5}E_b/N_0}$) with $|z| \le 1.41$. | Noise/normalization exact; UI gaps noted in M4 |
| **Hamming(7,4), burst interleaving, CRC, Viterbi, Polar BEC(0.5)** | `1011 -> 0110011`, `0101 -> 0100101`; burst=2 at bit 1 miscorrects bit 3 (`syn=3`); CRC `1101/1011 -> 001`; trellis dists `2,5,1,2`; BEC(0.5) `0.75, 0.25` | All `112/112` single-bit flips recover exactly; across `startBit = 1..14` with `burstLength = 2`, non-interleaved fails `12/14` positions vs interleaved `0/14`; CRC, trellis (`11 00 00` -> `10`), and BEC polarization ($1-0.5^2=0.75$, $0.5^2=0.25$) all verified. | Exact match |
| **Capstone ledger & 95% upper bound** | Airtimes `0.256 / 0.512 s`; energy `30.72 / 61.44 mJ`; nominal `0/1000` bound `0.299%`; seasonal margins `-2.67 dB` | $256/1000 = 0.256\text{ s}$, $512/1000 = 0.512\text{ s}$; $0.12\text{ W} \times t = 30.72, 61.44\text{ mJ}$; $1 - 0.05^{1/1000} = \mathbf{0.00299125}$ (`0.2991%`). | Arithmetic exact; physical caveats noted in M5 |
| **Other worked examples** | Correlation `[-2, 3, -2]`, CFO `125 / -250 Hz`, Doppler `+10 Hz`, OFDM toy `60 kbit/s`, satellite `6.67 / 13.3 ms`, goodput `2.93 / 25.6 bit/s` | All verified exactly (`6.6713 ms / 13.3426 ms` using exact $c$; `55*192/3600 = 2.9333 bit/s`; `8*192/60 = 25.6 bit/s`). | Exact match |

---

## Material deficiencies with reproducible evidence

### M1. Primary-source provenance, superseded standards, and section mismatches (High)

- **Files:** `src/courses/communications-engineering/content/sources.js` (lines 21–24, 31–34, 56–59, 71–89), `docs/communications-engineering-course-plan.md` (lines 35, 46, 49–53), `src/courses/communications-engineering/content/coding.js` (lines 2, 93, 107, 112, 135), `src/courses/communications-engineering/content/systems.js` (lines 38, 49, 69, 76), `src/courses/communications-engineering/content/information.js` (lines 28, 50).
- **Evidence:**
  1. **Broken / unauthorized Haykin & Moher URL:** `curl -sL -o /dev/null -w "%{http_code}" https://elibrary.moys.gov.iq/wp-content/uploads/2024/05/An-Introduction-to-Analog-and-D-Simon-Haykin.pdf` returned `000` (connection failure), and the URL is an unofficial WordPress shadow copy of a copyrighted Wiley textbook.
  2. **CCSDS Issue 5 vs active Issue 6:** `https://ccsds.org/view/bluebooks/entry/4803/` directly publishes active **CCSDS 131.0-B-6** (April 2026, with Editorial Correction 1 June 2026: `131x0b6ec1.pdf`). Direct PDF inspection shows Issue 6 inserted §3 (*Transfer Frame Synchronization, Slicing, and Validation*), renumbering Convolutional (`§3 -> §4`), Reed–Solomon (`§4 -> §5`), Concatenated (`§5 -> §6`), Turbo (`§6 -> §7`), LDPC (`§§7–8 -> §8`), and Codeword Sync (`§9`). Both `(255,223)` ($E=16$) and `(255,239)` ($E=8$) Reed–Solomon codes remain active in Issue 6 §5 (pp. 35–36), contrary to `coding.js:107` framing `(255,223)` as a "historical CCSDS Issue 5" option. Moreover, `coding.js` never cites `ccsdsSuccessor`, and `sources.js:57` omits Issue 5 §8 if referencing stream-based LDPC.
  3. **Superseded IEEE 802.11ax-2021:** Direct inspection of `https://standards.ieee.org/ieee/802.11ax/7180/` shows the official status **"Superseded Standard"** (rolled into active **IEEE Std 802.11-2024**). Neither `systems.js:49` nor `plan:49` notes that 802.11ax-2021 is superseded, and `sources.js:71-74` links only the secondary `technav.ieee.org` summary rather than `standards.ieee.org`.
  4. **Clause/section mismatches:**
     - `ITU-R P.525-5` PDF has a single unnumbered `Annex`, with point-to-point free-space loss in **Annex, §2.3** (PDF p. 5), not `Annex 1 §2` (`sources.js:32`, `plan:46`).
     - `ITU-T G.9807.1` Annex B §§B.9 and B.11 belong to the base recommendation (`opticalBase`, `sources.js:81-84`), not exclusively to Amd. 1 (`optical`, `sources.js:86-89`).
     - In Gallager's MIT 6.450 Fall 2006 `front_matter.pdf`, **§5.3** is *Orthonormal bases and the projection theorem* (p. 150) — sampling/aliasing are **§4.7** (pp. 117–120) and **§5A.2** (p. 160) (`systems.js:38`); **§2.3** is *Variable-length codes* (p. 18) — entropy is **§2.5.2, §2.6, §2.8.2** (`information.js:28, 50`).
- **Required fix:** Replace the `elibrary.moys.gov.iq` link with an authoritative publisher record or open-licensed reference; update `ccsds` citations to active `CCSDS 131.0-B-6` (`§§4–5, 8–9`) (or explicitly align Issue 5 historical notes across `coding.js` and `systems.js`); mark `802.11ax-2021` as superseded by `IEEE Std 802.11-2024` and link `standards.ieee.org`; and correct the ITU-R P.525-5, ITU-T G.9807.1, and Gallager section numbers.

### M2. OFDM multipath model never exercises cyclic wrap-around and leaks CP before it is taught (High)

- **Files:** `src/courses/communications-engineering/labs/multipath-model.js` (lines 16–28), `src/courses/communications-engineering/labs/MultipathLab.jsx` (lines 8–44), `src/courses/communications-engineering/content/receivers.js` (lines 69–70).
- **Reproducible evidence:**
  1. In `multipath-model.js:18`, `current = [1, 0, 0, 0, 0, 0, 0, 0]` has zero energy in indices `1..7`. Therefore `prefixBlock(current, prefixSamples)` prepends `[0, ..., 0]` for every `prefixSamples ∈ [0..5]`. Independently sweeping all `delaySamples ∈ [0..5]`, `prefixSamples ∈ [0..5]`, and `echoGain ∈ {0, 0.5, 1.0}` (`108` cases) comparing `multipathTrial` against a zero-padded current block (`Array(prefixSamples).fill(0)`) produces **`maxDiff = 0` on every single case**. The model tests inter-block interference (IBI) from `preceding[7] = 1` when `prefixSamples < delaySamples`, but never demonstrates why the guard interval must be a *cyclic copy* rather than silence to turn linear convolution into circular convolution (preventing intra-block ICI).
  2. In `MultipathLab.jsx:13-14, 28`, the two tone-magnitude readouts (`Circular gain magnitude, tone 0` and `tone 2`) read `referenceTones` rather than `actualTones`. Changing `prefixSamples` from `1` to `2` at `delaySamples = 2, echoGain = 0.5` leaves both tone cards frozen at `1.50` and `0.50` while `actualTones[0]` drops from `2.00` to `1.50` on the plot.
  3. `channel-estimation-and-equalisation` (`receivers.js:69-70`) mounts `MultipathLab` with default `initialPrefix = 2` and instructs: *"With two samples of echo delay, raise echo gain from zero to 0.5. Compare the gain on tones 0 and 2, then move the echo delay by one sample."* Moving echo delay from `2` to `3` immediately violates `prefixSamples >= delaySamples`, triggering `Largest sample error: 0.50` (`Index 0`) and exposing "Cyclic prefix length" / "Circular gain magnitude" three lessons before `ofdm-guard-and-overhead` introduces OFDM or cyclic prefixes.
- **Required fix:** Use a `current` block with nonzero tail energy (e.g., an active tail sample or multi-tone block) or add an explicit zero-pad vs cyclic-prefix toggle/note so circular wrap-around is genuinely exercised; display actual vs circular tone magnitudes clearly; and in `channel-estimation-and-equalisation`, either set `initialPrefix: 5` (keeping the channel strictly circular across all delay slider values) or hide/scope the CP control until `ofdm-guard-and-overhead`.

### M3. Truncated 21-symbol eye model masks $\alpha \to 0$ timing-jitter closure and introduces pattern asymmetry (High)

- **Files:** `src/courses/communications-engineering/labs/waveform-models.js` (lines 62–84), `src/courses/communications-engineering/labs/WaveformLabs.jsx` (lines 40–76), `src/courses/communications-engineering/content/modulation.js` (lines 121–132).
- **Reproducible evidence:**
  - `symbols` (`waveform-models.js:62`) has length `21`, with `13` traces evaluated at `indices 4..16`. Those `13` centres contain only **`7/8`** distinct 3-symbol patterns (missing `+1, +1, +1`, while including `-1, -1, -1` twice) and only `11/32` 5-symbol patterns.
  - Comparing `eyeModel({ rolloff, echoGain: 0, samplePhase })` against the true worst-case raised-cosine ISI over $\pm 200$ symbols ($2(p(\tau) - \sum_{k \ne 0, |k|\le 200} |p(\tau - k)|)$):

| $\alpha$ | $\tau$ (`samplePhase`) | `eyeModel` `low+` / `hi-` | `eyeModel` opening | Worst-case ($\pm 200$) opening |
| --- | --- | --- | --- | --- |
| `0.00` | `0.10` | `+0.8189` / `-0.6747` | **`+1.4937`** | **`-0.3502`** (closed; diverges to $-\infty$) |
| `0.00` | `0.25` | `+0.5236` / `-0.1557` | **`+0.6793`** | **`-3.5630`** (closed; diverges to $-\infty$) |
| `0.25` | `0.25` | `+0.5124` / `-0.2972` | **`+0.8096`** | **`+0.2157`** (overstated $3.75\times$) |
| `0.35` | `0.25` | `+0.5194` / `-0.3030` | **`+0.8224`** | **`+0.5077`** (overstated $1.62\times$) |
| `1.00` | `0.25` | `+0.6519` / `-0.6563` | `+1.3082` | `+1.2732` (close agreement) |

  - Because the `21`-symbol truncation makes $\alpha = 0$ appear comfortably open at $\tau = 0.25$ (`0.68` vs `0.82` at $\alpha = 0.35$), learners cannot observe the fundamental engineering trade-off motivating raised-cosine excess bandwidth ($\alpha > 0$): fast $1/t^3$ tail decay versus $1/t$ sinc divergence under timing offset.
- **Required fix:** Use a balanced De Bruijn / PRBS sequence covering all 3- and 5-symbol patterns symmetrically with a wider tail span (e.g., $\ge \pm 16$ symbols) and/or report the analytic worst-case eye opening alongside the finite trace, and add an explicit caption/prose note explaining why $\alpha \to 0$ closes rapidly under timing jitter in long streams.

### M4. Cross-lab BPSK sign inversion, missing QPSK/16-QAM BER comparators, and zero-error scatter at prompted 6 dB (Medium)

- **Files:** `src/courses/communications-engineering/labs/waveform-models.js` (lines 42–48), `src/courses/communications-engineering/labs/decision-models.js` (lines 1–14, 74), `src/courses/communications-engineering/labs/ConstellationLab.jsx` (lines 17–68), `src/courses/communications-engineering/content/modulation.js` (lines 94–97, 151–153).
- **Reproducible evidence:**
  1. **Cross-lab BPSK bit mapping flip:** `waveform-models.js:43` encodes `bit = 0 -> +carrier`, `bit = 1 -> -carrier`, opposite both its own dashed `reference = 2 * bit - 1` (`0 -> -1`, `1 -> +1`) on line 48 and `decision-models.js:1` (`binaryAxis = [[-1, '0'], [1, '1']]`).
  2. **Missing QPSK / 16-QAM analytic and observed markers on BER plot:** In `ConstellationLab.jsx:50-61`, `theory` is computed only for `BPSK`, and the observed marker is gated on `bpsk && bitErrors > 0`. When a learner follows `constellations`'s `labPrompt` (*"change QPSK to 16-QAM"*), the lower BER chart shows no observed marker for either mode and no 16-QAM analytic curve (even though Gray QPSK shares $Q(\sqrt{2E_b/N_0})$ and Gray 16-QAM has exact closed-form $P_b = \frac{3}{4}Q(u) + \frac{1}{2}Q(3u) - \frac{1}{4}Q(5u)$).
  3. **Zero plotted errors at prompted `BPSK, 6 dB`:** At `mode = 'BPSK', ebN0Db = 6` (the exact target in `measuring-error`'s `labPrompt`), `constellationTrial` records `8 / 2048` errors (`BER = 3.906e-3`), yet **`0` of those `8` errors occur in `samples.slice(0, 128)`** (likewise `0/128` plotted errors at `QPSK, 6 dB` with `11/2048` total errors, and `0/128` at `16-QAM, 10 dB` with `17/2048` total errors). At `BPSK, -4 dB`, `7/128` plotted samples clip outside `[-3, 3]`.
- **Required fix:** Align BPSK bit-to-sign mapping (`0 -> -1, 1 -> +1`) across `waveform-models.js` and `decision-models.js`; plot the mode-matched analytic BER curve and nonzero observed marker for all three constellations; and consider ensuring representative errors (or an explicit count of visible vs total errors) when `samples.slice(0, 128)` displays `0` errors despite nonzero total errors.

### M5. Capstone physical-regime caveats and bit-ledger wording (Medium)

- **Files:** `src/courses/communications-engineering/content/assessments.js` (lines 71–92), `docs/communications-engineering-course-plan.md` (line 194).
- **Reproducible evidence:**
  - All capstone calculations are determinate and independently verified: Candidate A `0.256 s` (`30.72 mJ`), Candidate B `0.512 s` (`61.44 mJ`), sensitivity `-121.01 dBm`, margins `+9.33 dB` (nominal) and `-2.67 dB` (seasonal), nominal B 95% upper bound $1 - 0.05^{1/1000} = 0.00299125 \approx 0.299\% \le 1\%$, and no-go under current seasonal loss.
  - However, two physical tensions should be surfaced explicitly to prevent learner misconceptions:
    1. Holding the exact same `6 dB` SNR sensitivity threshold for both uncoded A and rate-1/2 coded B assigns **zero coding gain** in the margin screen while crediting coding with cutting failures from `12 -> 0` (nominal) and `150 -> 65` (seasonal).
    2. At `1,000 bit/s` in a `12.5 kHz` receive noise bandwidth ($10\log_{10}(12.5) = 10.97\text{ dB}$), nominal in-band SNR of `+15.33 dB` implies $E_b/N_0 = +26.30\text{ dB}$ (seasonal `+3.33 dB` implies $E_b/N_0 = +14.30\text{ dB}$), where coherent AWGN BER would be $< 10^{-12}$. Stating that the prescribed report failures reflect non-AWGN field impairments (e.g., intermittent interference, fading, or non-coherent demodulation overhead) rather than pure thermal AWGN reconciles the budget with Unit 3.
  - In `assessments.js:87` (`coded-airtime`), the explanation calls the `256`-bit block (`192` payload + `64` metadata/integrity) `"256 information bits"`, softening the course's own rule (`reference.js:59`, `links.js:28`) to keep payload bits distinct from frame overhead. Replace with `"256 uncoded frame bits"`.

### M6. Static SVG diagram collisions/aspect ratio and mixed prose math notation (Medium)

- **Files:** `src/courses/communications-engineering/Illustration.jsx` (lines 63–65, 89–96, 121–122, 158), `src/courses/communications-engineering/content/*.js`.
- **Reproducible evidence:**
  1. `convolutional-and-viterbi` (`Illustration.jsx:90, 95`): Diagonal `0 -> 1` (`(175,52) -> (377,130)`) passes through `y = 70.1` at `x = 222` where `<Label x={222} y={70}>11</Label>` sits; diagonal `1 -> 0` (`(175,130) -> (377,52)`) passes through `y = 111.5` at `x = 223`, slicing directly through `<Label x={223} y={117}>01</Label>` (baseline `117`, glyphs `~103..117`). Also, styling groups stay-in-state vs change-state without indicating input bit `0` vs `1`.
  2. `constellations` (`Illustration.jsx:64-65`): Places QPSK points at `x = 268 ± 65`, `y = 93 ∓ 40` (`1.625:1` rectangular aspect ratio), visually distorting Euclidean nearest-neighbor distance on a square constellation.
  3. `channel-estimation-and-equalisation` (`Illustration.jsx:121-122`): In the `Opposed` row, the returning amber echo vector `M337 121 H247` is drawn colinearly directly on top of the teal direct vector `M157 121 H337` at `y = 121` instead of slightly offset vertically.
  4. `software-defined-radio` (`Illustration.jsx:158`): `'Digital receiver'` (16 chars) and `'Analogue input'` (14 chars) at `fontSize = 17` have minimal horizontal clearance inside `132 px` boxes.
  5. **Mixed KaTeX / ASCII-underscore notation:** Across all `25` markdown lessons, only two inline formulas use KaTeX (`$N=k_\mathrm{B}TB$` in `links.js:79` and `$C=B\log_2(1+\gamma)$` in `information.js:61`), whereas dozens of subscripted symbols render as raw ASCII underscores (`f_c`, `k_BT B`, `P_r/R_b`, `E_b/N₀`, `R_s`, `T_s`, `E_s`, `P_b`, `Q_G`, `R_c`, `T_u`, `T_CP`, `N_d`, `p_upper`), including both `$k_\mathrm{B}$` and `k_BT B` in the same paragraph (`links.js:79`).

### M7. Minor lab UI readout polish (Low)

- **Files:** `src/courses/communications-engineering/labs/CodingLab.jsx` (lines 13–26), `src/courses/communications-engineering/labs/WaveformLabs.jsx` (lines 46–47).
- **Evidence:**
  - In `CodingLab.jsx`, when `startBit + burstLength - 1 > 14` (e.g., `startBit = 14, burstLength = 6`), only `1` bit is actually flipped at the frame boundary, but no metric reports actual flipped channel bits; `First flipped bit` also omits a unit/prefix format (`format={value => 'Bit ' + value}`).
  - In `WaveformLabs.jsx:47`, `yTicks = [-extent, -1, 0, 1, extent]` produces uneven tick spacing `[-3, -1, 0, 1, 3]` when `extent = 3` (e.g., `echoGain = 0.9`, `rolloff <= 0.35`).

---

## Score keys, pedagogy, and lab keyboard/accessibility summary

- **Score keys (`content/assessments.js`):** Independently recalculated all `25` scored items (`21` unit-review + `4` capstone). **25/25 keys are technically correct**, every `lessonId` resolves inside its owning unit (or course for capstone), and correct-answer positions are evenly balanced (`[8, 9, 8]` across indices `0, 1, 2`). Choice lengths are well balanced overall; only `3` items have a uniquely longest correct choice, with only capstone `decision` (`39` chars vs `19, 26`) notably longer than its distractors.
- **Pedagogy and sequencing:** All `7` units open with an explanation-only `intro: true` reading (`questions: []`), and explicit math/concept bridges precede decibels, probability, I/Q coordinates, sampled pulses, XOR/CRC arithmetic, correlation, and orthogonality. Prerequisites strictly point to earlier lessons in reading order. The only sequencing defect is `channel-estimation-and-equalisation` exposing `MultipathLab`'s cyclic-prefix control before `ofdm-guard-and-overhead` (M2). Also note as a non-blocking curriculum observation that `bandwidth-and-capacity` does not state the Shannon wideband limit $(E_b/N_0)_{\min} = \ln 2 \approx -1.59\text{ dB}$.
- **Lab keyboard, ARIA, reset, and responsive CSS patterns (static code audit):** All `7` labs use native `<input type="range">`, `<select>`, and `<input type="checkbox">` controls (with `.lab-toggle` `min-height: 44px`), label every slider with `aria-label` and `aria-valuetext` via `PlotKit` `Slider`, announce dynamic readouts inside `aria-live="polite"` containers, wrap root views in `.extra-lab` (`min-width: 0`), use `PlotKit` `Axes` (`responsive` or `square`) with `role="img"` and `aria-label`, and reset cleanly via `LabCard`'s `key={revision}` remount. Browser-level visual/focus/200%-text verification remains to be run upon catalog registration in the integration branch.

## Integration disposition

Learner citations use the inspected CCSDS Issue 6 and the IEEE 802.11-2024 publication record. The historical CCSDS Issue 5 reference remains identified by edition. The Haykin link now points to the publisher. The ITU and Gallager citations use the inspected clauses and sections.

The OFDM lab uses a nonzero block tail, compares a cyclic copy with a silent guard, and shows the actual and circular received-to-sent tone ratios. The early multipath lesson shows the steady tone response without guard controls. Independent regressions check +0.5 short-prefix contamination, −0.25 missing wrap on zero padding and zero error with the sufficient cyclic prefix. The eye lab covers all 32 five-symbol neighbourhoods and gives a ±200-symbol worst-case comparison alongside the finite traces. BPSK mapping agrees across labs, the BER chart gives mode-matched theory and observed results, and the scatter shows and identifies extra error samples. The capstone specifies a separate non-AWGN system trial and the uncoded frame-bit boundary. The trellis, QPSK and phasor diagrams use corrected geometry and labels. The eye ticks, clipped burst count and selected subscript notation have also been revised.
