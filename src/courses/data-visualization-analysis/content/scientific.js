import { codeBlock, lesson } from './lesson.js';

export const alignment = lesson({
  id: 'align-time-series',
  title: 'Align observations and forecasts in time',
  summary: 'Compare measurements from different clocks, intervals and forecast issue times.',
  outcome: 'Write a temporal matching rule and count unmatched rows without leaking future information.',
  prerequisites: ['exploratory-workflow'],
  figureAfter: 'Choose a clock and a support',
  conceptFigures: {
    'Choose a clock and a support': 'hour-or-instant', 'Match with a stated direction and tolerance': 'nearest-before',
    'Aggregate before comparing when support differs': ['coverage-rule', 'burst-mean'],
  },
  lab: 'time-match',
  labPrompt: 'Find the reading of 12:07. Under Backward with 5 minutes it stays unmatched. Raise Tolerance to 7, then go back to 5 and choose Nearest. With Nearest a new switch appears, Only forecasts that have arrived. Turn it on.',
  labModelNote: 'Forecasts are valid every ten minutes and each arrives one minute before its valid time. If two are equally close, the lab takes the earlier one.',
  intuition: 'You take a cake out at 12:07. The kitchen clock chimed at 12:00 and will chime again at 12:10. Which chime belongs to the cake? “The last one I heard” and “the closest one” give different answers. Here a temperature is read at 12:07. Forecasts describe 12:00 and 12:10, and the second one arrived at 12:09.',
  concepts: [
    ['Choose a clock and a support', 'Every record can carry several times. **Event time** is when a measurement applies. **Arrival time** is when it reaches you. A forecast also has an **issue time**, when it was made, and a **valid time**, the moment it talks about. Keep all of them, and compare readings and forecasts by the time they describe.\n\nUse one shared standard such as Coordinated Universal Time (UTC), and write down any clock corrections.\n\nThen check the support, the stretch of time that one value covers. A mean over the hour that ends at 13:00 and a single reading at 13:00 are different things, even if both are labelled 13:00.'],
    ['Match with a stated direction and tolerance', 'Two files rarely use exactly the same times. An **as-of join** pairs records from the same station by closeness in time. You choose two rules.\n\nThe **direction** says where to look. Backward matching takes the last record at or before the reading. Use it when you want to know what was possible at that moment. Nearest matching may take a later record, which is fine when you study the past.\n\nThe **tolerance** says how far apart two times may be. Anything beyond it stays unmatched.\n\nTo be fair to a live system, also check that the record had been issued and had arrived. If several forecasts describe the same time, fix a rule for choosing one before you look at the scores. Report how many rows stayed unmatched and how large the offsets are.'],
    ['Aggregate before comparing when support differs', '**Resampling** puts values on a new time grid. A common way is to average inside equal bins. State which end of the bin counts, the unit and the minimum number of readings, for example four of six. A **half-open** bin from 12:00 to 12:10 includes 12:00 and leaves 12:10 to the next bin, so nothing is counted twice.\n\nIf readings come at uneven intervals, a plain mean gives a dense burst too much say. A **time-weighted mean** gives every minute the same say. For that you must assume what happens between readings, for example that each value holds until the next one.\n\nLeave a gap where a bin has too little data, unless you can justify filling it.'],
  ],
  examples: [
    ['Align a reading at 12:07', 'With a five-minute tolerance, a backward match to 12:00 is seven minutes away and fails. A retrospective nearest match can use 12:10 at three minutes distance, while an online rule limited to 12:07 cannot use a message arriving at 12:09. Log absence separately from a numeric discrepancy.'],
    ['Keep unmatched station rows', codeBlock('python', `
import pandas as pd

observed = pd.DataFrame({"station": ["R", "R"], "minute": [7, 12]})
available = pd.DataFrame({"station": ["R", "R"], "sample_min": [0, 10],
                          "temperature_c": [22., 23.]})
# This example assumes samples were available immediately.
pairs = pd.merge_asof(observed.sort_values("minute"),
                      available.sort_values("sample_min"),
                      left_on="minute", right_on="sample_min", by="station",
                      direction="backward", tolerance=5)
assert pairs["temperature_c"].isna().tolist() == [True, False]
`)],
  ],
  questions: [
    ['Why might matching on arrival time move the apparent physical peak?', 'Transmissions can arrive late or in batches. The receive clock describes channel delay and cannot substitute for when the physical temperature occurred.'],
    ['Two models were published at different times but predict the same 14:00 reading. What should you compare?', 'Match both to the same observed grain and choose a common forecast lead or issue eligibility rule. Score the common valid cases and publish any differences in coverage separately.'],
  ],
  sourceKeys: ['pandasJoin', 'eda', 'abstraction'],
});

export const sampling = lesson({
  id: 'sample-and-read-spectra',
  title: 'Sampling, aliasing and amplitude spectra',
  summary: 'Connect time samples to the frequency content a real-valued instrument can resolve.',
  outcome: 'Predict an alias and verify it against a one-sided spectrum.',
  prerequisites: ['align-time-series'],
  figureAfter: 'A sample clock limits distinguishable frequencies',
  conceptFigures: {
    'A sample clock limits distinguishable frequencies': 'frequency-folding',
    'Read the frequency grid and the units': ['waves-that-fit', 'one-sided-spectrum'],
    'Read peaks with their acquisition context': ['spectral-leakage', 'padding-or-time'],
  },
  lab: 'sampling-spectrum',
  labPrompt: 'Start with a 7 Hz signal sampled at 10 Hz. Compare the sampled points and spectrum peak, then switch the sample rate to 20 Hz.',
  labModelNote: 'The lab uses one ideal cosine, a two-second record cut off sharply at both ends, an even clock and no filter in front of the recorder. The spectrum shows one-sided amplitude in K.',
  intuition: 'In old films the wheels of a coach sometimes seem to turn slowly or even backwards. The camera takes too few pictures per second to follow the spokes. A data logger can be fooled in the same way. Here a test signal swings seven times a second, and the logger reports a calm three.',
  concepts: [
    ['A sample clock limits distinguishable frequencies', '**Frequency** counts how often something repeats per second, in hertz (Hz). **Sampling** records a continuous signal at separate moments. The sample rate $f_s$ is the number of samples per second.\n\nFor an ordinary signal sampled at even steps, the highest frequency you can recognise is half the sample rate, $f_s/2$. This limit is the **Nyquist frequency**. A faster tone does not vanish. It appears at a lower frequency, called an **alias**. At 10 samples per second a 7 Hz cosine gives exactly the same dots as a 3 Hz cosine that starts at the same point of its swing. This starting point is the **phase**. A **zero-phase** cosine starts at its highest point.\n\nNo later calculation can undo this, so remove the fast parts beforehand. A **low-pass filter** lets slow changes through and blocks fast ones. Put one in front of the recorder, and another in software before you drop samples from an existing record. Real filters fade gradually, so keep some distance from the limit. A tone exactly at the Nyquist frequency is a special case, because the result depends on where in the swing the samples fall.'],
    ['Read the frequency grid and the units', 'The **amplitude** of a wave is its height above the middle line. A **spectrum** shows how much of each frequency a record contains. A **discrete Fourier transform (DFT)** finds it by comparing the record with a list of test waves. A **fast Fourier transform (FFT)** gets the same numbers with less work.\n\nEach test wave makes a whole number of turns within the record. The frequencies on this list are called **bins**. With $N$ samples at $f_s$ Hz, the bins are $\\Delta f=f_s/N$ Hz apart. That is one divided by the length of the record in seconds.\n\nThe transform divides a real wave into two mirrored halves, at a positive and a negative frequency. A **one-sided amplitude spectrum** divides by $N$, keeps the positive side and doubles it. Two bins have no mirror partner and are not doubled: the one at 0 Hz, which holds the mean, and the one at the Nyquist frequency when $N$ is even.\n\nFor a tone that lies exactly on a bin, the height is then the real amplitude in kelvins.'],
    ['Read peaks with their acquisition context', 'A tone between two bins does not fit the record a whole number of times. Its energy spreads to the neighbouring bins. This is **spectral leakage**.\n\nA **taper** fades out the ends of the record. It reduces distant leakage, but it also widens each peak and changes the heights, so you have to correct for it.\n\n**Zero-padding** adds zeros to the end of the record. It draws more dots along the same curve. Only a longer measurement can separate two close tones.\n\nKeep the raw samples, their unit, the taper and the sample rate with the plot. The plain transform needs evenly spaced samples. If there are gaps, use a method made for them, or state how you filled the grid.'],
  ],
  examples: [
    ['Check a 7 Hz tone', 'At 10 Hz, 20 samples cover two seconds by the DFT convention and the bins are 0.5 Hz apart. The peak appears at 3 Hz. Sampling at 20 Hz raises Nyquist from 5 Hz to 10 Hz and reveals 7 Hz. The fixed two-second record keeps the bin spacing at 0.5 Hz.'],
    ['Compute the same one-sided amplitude in NumPy', codeBlock('python', `
import numpy as np

rate = 10
time_s = np.arange(2 * rate) / rate
signal_k = np.cos(2 * np.pi * 7 * time_s)
frequency_hz = np.fft.rfftfreq(signal_k.size, d=1 / rate)
amplitude_k = np.abs(np.fft.rfft(signal_k)) / signal_k.size
amplitude_k[1:-1] *= 2  # This record has an even sample count.
assert frequency_hz[np.argmax(amplitude_k)] == 3
assert np.isclose(amplitude_k.max(), 1)
`)],
  ],
  questions: [
    ['The true input is 13 Hz and sampling is 10 Hz. At what frequency does an ideal cosine appear?', 'It appears at 3 Hz, the distance from one multiple of the sample rate. A physical 3 Hz tone and this alias cannot be distinguished from the sample record alone.'],
    ['You append 80 zeros to a 20-sample record at 10 Hz. Is the resolving scale now 0.1 Hz?', 'The displayed bin grid becomes 0.1 Hz. The two-second observed record still has a rectangular-window characteristic resolving scale near 0.5 Hz.'],
  ],
  sourceKeys: ['fft', 'stft', 'eda'],
});

export const timeFrequency = lesson({
  id: 'time-frequency-views',
  title: 'Spectrograms and changing signals',
  summary: 'Select a window and hop that make changes in frequency visible without overclaiming resolution.',
  outcome: 'Choose a time–frequency representation for a signal whose frequency changes over time.',
  prerequisites: ['sample-and-read-spectra'],
  figureAfter: 'Choose window, hop and colour scale independently',
  conceptFigures: {
    'Read a spectrum as a statement about a window': 'whole-or-slices', 'Choose window, hop and colour scale independently': 'short-or-long-window',
    'Separate grid resolution, detection and power': ['grid-or-detail', 'taper-trade'],
  },
  lab: 'time-window',
  labPrompt: 'The rig changes from 3 Hz to 7 Hz at 1.1 s. Move Selected column and find the first window without any 3 Hz in it. Then set Window length to 0.25 s and to 2 s and compare how clearly you can see when and which frequency.',
  labModelNote: 'The lab uses 40 samples per second and cuts each window off sharply. It uses only windows that lie completely inside the three-second record, so the edges of the picture stay empty.',
  intuition: 'If you mix all the notes of a song into one chord, you know which notes occur but not the tune. Written music lists the notes from left to right in time. A test rig here runs at 3 Hz first and at 7 Hz later. One spectrum of the whole record is the chord. This lesson draws the score.',
  concepts: [
    ['Read a spectrum as a statement about a window', 'A spectrum describes the whole stretch of time that went into it. It cannot say when within that stretch a tone occurred.\n\nA **short-time Fourier transform (STFT)** cuts the record into short pieces, called windows, which may overlap. It computes one spectrum for each. A **spectrogram** sets these spectra side by side, with time across, frequency upwards and strength as colour.\n\nSome spectrograms show amplitude, others its square, which is **power**. Many use **decibels (dB)**, a logarithmic scale that counts from a stated reference. Label which one you show, with its unit.'],
    ['Choose window, hop and colour scale independently', 'The **window length** sets how much signal goes into each spectrum. A long window can separate two close, steady tones, but it blurs a sudden change. A short window does the opposite.\n\nThe **hop** is the step from one window to the next. A smaller hop gives more columns. Each window is still just as long, so the timing does not become sharper.\n\nThe colours form a **heatmap**, a grid in which colour stands for a number. If you compare two runs, use the same colour range for both. Mark the parts where no full window fits.'],
    ['Separate grid resolution, detection and power', 'At 40 samples per second, a window of 40 samples covers one second. Its bins are 1 Hz apart. If you add 40 zeros, the bins are 0.5 Hz apart, but the window still holds one second of signal. The picture gains rows and no new detail.\n\nAround each tone a spectrum shows a main hump, the **main lobe**, and small ripples beside it, the **sidelobes**. A sharp cut at both ends gives a narrow main lobe and strong ripples, which can hide a weak tone. A **Hann taper**, which fades both ends smoothly, lowers the ripples and widens the hump.\n\nNear the start and the end of a record some programs add zeros or use partial windows. Check which rule applies before you compare the timing of events there.'],
  ],
  examples: [['Localise a frequency switch', 'With a one-second window centred at 1.0 s, the view uses data from about 0.5 to 1.5 s. If the source switches at 1.1 s that window can contain both components. A hop of 0.1 s spaces display columns by 0.1 s. It does not establish transition timing with 0.1 s precision.']],
  questions: [
    ['Two runs use separately auto-scaled spectrogram colours. Can the brighter pixel be read as a larger amplitude?', 'Only after reading each legend and the numerical units. Set a common scale and reference for a direct comparison.'],
    ['A 7 Hz band in the spectrogram disappears after a rate change. What else should be checked before concluding it is physical?', 'Check the new Nyquist limit, analogue filtering and effective alias frequencies, as well as window duration, support and colour scaling.'],
  ],
  sourceKeys: ['fft', 'stft', 'eda', 'colour'],
});

export const colour = lesson({
  id: 'colour-and-accessibility',
  title: 'Colour, contrast and accessible encodings',
  summary: 'Choose a palette that preserves order and sign, then add independent ways to read the result.',
  outcome: 'Set a palette, domain, midpoint and missing treatment consistent with the analytical task.',
  prerequisites: ['marks-and-chart-choice', 'distribution-displays'],
  figureAfter: 'Match the palette to data semantics',
  conceptFigures: {
    'Match the palette to data semantics': 'rainbow-edges', 'Make domains and missingness explicit': ['ends-and-gaps', 'shared-scale'],
    'Colour carries meaning alongside other channels': 'more-than-colour',
  },
  lab: 'colour-encoding',
  labPrompt: 'Start with Signed and move Scale ends at from 6 K to 4 K. Four cells get a corner mark. Then choose Red–green and No green cones, switch off Show numbers, and try to tell a cold cell from a warm one.',
  labModelNote: 'No green cones uses a published model of strong green-cone deficiency (deuteranopia) from 2009. It gives an impression and does not replace a test with real readers. Rainbow and Red–green are included as examples of scales that fail.',
  intuition: 'A tap marked red and blue works because everyone agrees that red is hot. Paint both ends green and brown and nobody knows. Take away the colour, as for a reader who cannot tell red from green, and only the letters H and C still help. Here a map uses blue for cells colder than the forecast and orange for warmer ones, and it has a cell without data.',
  concepts: [
    ['Match the palette to data semantics', 'A **palette** is the set of colours that stands for your values. Choose it by the kind of data.\n\nA **sequential palette** goes steadily from weak to strong and fits values that run from less to more. A **diverging palette** has two colours that meet in a neutral middle. It fits values with a meaningful centre, such as an error of zero.\n\nA **qualitative palette** gives names clearly different colours without suggesting an order. A **cyclic palette** ends where it begins and fits directions or times of day.\n\nA rainbow is a poor choice for amounts. Its hues have no natural order, and some of its steps look much larger than others.'],
    ['Make domains and missingness explicit', 'The **domain** is the range of values that the scale covers. Print both ends with their unit. For errors with a sign, make it equally wide on both sides of zero, so that −3 K and +3 K look equally strong.\n\nA value beyond the end gets the end colour. This is called **clipping**. Mark such cells or write the number.\n\nGive missing cells a pattern or a label of their own. Never use a colour that also stands for a value.\n\nIf you compare several maps, use the same scale for all of them.'],
    ['Colour carries meaning alongside other channels', 'Some readers cannot tell red from green, which is the most common form of colour blindness. Others print in grey or read in bright sun. So never let colour be the only sign of a difference. Add a label, a shape, a dash or a position.\n\nCheck the **contrast**, the difference in brightness between a mark and what surrounds it. Look at the chart on a narrow phone, in the light and dark theme and in grey.\n\nDescribe the main point in words, offer the numbers, and make every selection work with the keyboard. A palette that is called colour-blind safe is a good start. A test with real readers tells you more.'],
  ],
  examples: [['Choose a signed error scale', 'Use a fixed −4 to +4 K scale with the neutral centre at 0 K and signed labels. A +6 K cell saturates at the +4 K colour and needs a clipping indicator. Missing cells carry “No data”, so the neutral colour keeps its numeric meaning.']],
  questions: [
    ['A map shows categories 1, 2 and 3 for instrument types. Should their colour lightness imply order?', 'Use a qualitative palette or distinct symbols. These numbers are identifiers, so ordered lightness would imply an unsupported ranking.'],
    ['How can a keyboard user read two series whose lines differ only by hue?', 'Give the lines different dash patterns or adjacent labels, and provide a keyboard-accessible view of underlying values with a chart description.'],
  ],
  sourceKeys: ['colour', 'colormaps', 'wcagColour', 'wcagContrast', 'keyboard'],
});

export const fields = lesson({
  id: 'scalar-and-vector-fields',
  title: 'Scalar fields, contours and wind vectors',
  summary: 'Compare grid values, equal-level contours and vector glyphs without confusing them with observations.',
  outcome: 'Select field encodings that make a station-model comparison interpretable.',
  prerequisites: ['colour-and-accessibility', 'align-time-series'],
  figureAfter: 'Use different marks for level and direction',
  conceptFigures: {
    'Start with grid support and coordinates': 'grid-support', 'Use different marks for level and direction': ['wind-parts', 'opposite-winds', 'streamline-or-path'],
    'Inspect grid and display choices independently': ['contour-gap', 'stretched-axes'],
  },
  lab: 'field-and-wind',
  labPrompt: 'The contour breaks at the lake. Switch on Guess the missing part and see what would be invented. Then raise Contour level to 23 °C, where the line needs no guess. Next set East part to −3 m/s and watch the arrows. Does the contour move?',
  labModelNote: 'The temperatures are made up. The contour assumes that the temperature changes evenly between cell centres, and it is drawn only where the neighbouring cells have values. The wind is the same in every cell.',
  intuition: 'A hiking map shows height with contour lines and a river’s flow with small arrows. Nobody confuses the two, because each has its own mark. The Cedar Basin simulation also gives two kinds of values for every cell: one temperature, and a wind made of two parts.',
  concepts: [
    ['Start with grid support and coordinates', 'A **scalar field** gives one number to each position. A **vector field** gives several numbers that together describe a size and a direction.\n\nFirst find out what each number in the file belongs to. It may be the mean of a cell, the value at a grid node, or a reading at the exact place of a station.\n\nA **raster** draws one colour per cell and shows the grid honestly. **Interpolation** estimates values between known ones. The result depends on the rule you choose. Mark missing cells, and draw stations as a separate layer on top.'],
    ['Use different marks for level and direction', 'A **contour** joins places with the same value. Lines close together mean that the value changes quickly over a short distance.\n\nWind is often stored as a part towards the east and a part towards the north. An arrow joins them. Its length can show the speed, if you add a key arrow of known speed. Too many arrows hide the picture, so draw every second or third one, or average the parts of neighbouring cells first. Averaging the parts and averaging the speeds are different things. Two equal winds in opposite directions have a mean vector of zero, although the air never stood still.\n\nA **streamline** follows the arrows of one single moment. If the wind changes with time, the path of a drifting balloon looks different.'],
    ['Inspect grid and display choices independently', 'For directions and distances, one metre must have the same length on both axes. Otherwise the arrows turn.\n\nState the contour levels and the interpolation rule. A smooth line looks precise even where nobody measured. Show the cells below it when their borders matter.\n\nIf you compare two times, keep the colours and the grid the same. If you must move data to another grid and the total matters, such as the total rainfall, use a **conservative** method, which keeps that total unchanged.'],
  ],
  examples: [['Interpret a reference arrow', 'For local east and north components of 3 and 4 m/s, speed is $\\sqrt{3^2+4^2}=5$ m/s. A 2 m/s reference arrow should be 40% as long on a linearly scaled glyph display. A 22 °C contour crossing nearby says nothing by itself about the wind direction.']],
  questions: [
    ['A contour connects values across a masked water cell. What do you need to verify?', 'Inspect source cell coverage and interpolation behaviour. Mask unsupported regions in the contour computation or mark the estimate and its interpolation path explicitly.'],
    ['Two equal winds point east and west. Why average components before drawing a mean arrow?', 'Their east components cancel, producing zero mean vector even though mean speed is positive. These summaries answer different questions.'],
  ],
  sourceKeys: ['spatial', 'colour', 'eda'],
});

export const maps = lesson({
  id: 'maps-and-three-dimensions',
  title: 'Geospatial maps, slices and three-dimensional views',
  summary: 'Choose a map projection and a volume or surface view by what needs to stay comparable.',
  outcome: 'Explain the trade-offs between a projected map, a slice, a height surface and a volume view.',
  prerequisites: ['scalar-and-vector-fields'],
  figureAfter: 'Choose the spatial transformation by task',
  conceptFigures: { 'Compare values at compatible spatial units': 'counts-or-rates', 'Use a three-dimensional view when depth is evidence': ['hidden-behind', 'volume-slice'] },
  lab: 'surface-view',
  labPrompt: 'The cold spot is hidden behind the hill. Move Turn until it appears. Then set Slice position to 8 cells north and read its temperature. Finally change Height stretch and check which drawings stay the same.',
  labModelNote: 'The surface is a made-up temperature field with one warm hill and one cold pocket. The view looks down at 30 degrees, and all lines keep their length however far away they are.',
  intuition: 'Try to flatten the peel of an orange. It tears or stretches, whatever you do. Every flat map of the round Earth has the same problem. A picture of a mountain has another one: the front hides the back. The team now has station positions, a temperature surface and a simulation with several heights, and must choose a view for each.',
  concepts: [
    ['Choose the spatial transformation by task', 'A **map projection** turns the curved Earth into a flat map. Each one distorts something: area, shape, direction or distance. Choose by your question. To compare areas, use an **equal-area projection**. For distances, use a local projection made for the region or calculate along the curved surface.\n\nCoordinates only make sense together with their **coordinate reference system**. It says which model of the Earth they use, called the **datum**, and which projection.\n\nPut all data into one system before you combine them. Then check the order of the axes, the area covered, the cell size and the missing cells.'],
    ['Compare values at compatible spatial units', 'A symbol at a point shows a reading where it was taken. A **choropleth** fills whole regions with a colour.\n\nLarge or busy regions have more of nearly everything. A map of counts therefore often shows only size. For filled regions use a rate, such as alarms per station. For counts, use symbols that grow with the number.\n\nWhen you compare simulations, use the same colour scale and draw the stations on top. A station still measures a point and a cell a mean, whatever the projection.'],
    ['Use a three-dimensional view when depth is evidence', 'A **height surface** draws a value as height above a map. It gives a quick impression, but the front can hide the back. This is called **occlusion**. The viewing angle and stretched heights also change how steep a slope looks.\n\nA **slice** shows the values on one flat cut through a volume. An **isosurface** is the three-dimensional version of a contour, a sheet through all points of one value. **Volume rendering** adds up colour and light along each line of sight, like looking into fog.\n\nTo compare numbers, put slices or profiles beside the 3D picture. Give their units and keep the view fixed.'],
  ],
  examples: [['Choose a view for each question', 'To compare the area above 24 °C, use an area-suitable projection and compare cells with their area weights. To compare temperature at 2 m and 10 m above terrain, show aligned slices using the same bounds, support and colour domain. A rotated surface can supplement the slices when depth context helps.']],
  questions: [
    ['A surface doubles its vertical scale and appears to have a sharper front. What changed?', 'The display’s vertical exaggeration changed. Compare gradients using quantitative axes or aligned profiles in common units.'],
    ['Why use a distinct symbol for point observations on a gridded simulation map?', 'A symbol preserves the observation location and keeps support differences visible. The simulated cell and the station can disagree because of the scale of the measurement.'],
  ],
  sourceKeys: ['spatial', 'maps', 'colour'],
});

export const dimensions = lesson({
  id: 'high-dimensional-views',
  title: 'Explore high-dimensional observations',
  summary: 'Compare facets, matrices, parallel coordinates and projections without losing track of original variables.',
  outcome: 'Select a multivariate view and show which structures depend on scaling or projection.',
  prerequisites: ['maps-and-three-dimensions', 'regression-and-confounding'],
  figureAfter: 'Every projection discards information',
  conceptFigures: {
    'Start with interpretable variables and a task': ['pair-panels', 'same-correlation'], 'Keep scales and axis order visible': 'axis-order',
    'Every projection discards information': ['units-turn-it', 'cluster-layout'],
  },
  lab: 'projection-direction',
  labPrompt: 'At 0° the line keeps only the wind. Turn it to find the direction that keeps the most spread, then check with Show the first component. Choose Wind in km/h. Where did the best direction go?',
  labModelNote: 'The cloud holds the 21 accepted Cedar Basin readings. Each variable has its mean subtracted first. With only two variables you can see everything that is lost. Real cases have many more.',
  intuition: 'Hold your hand in front of a lamp. From one side the shadow shows five fingers, from the other a thin bar. The hand did not change. A chart of many variables is such a shadow. One station-hour here has a temperature, wind, humidity, elevation, calibration age and a forecast error, and no flat picture shows them all.',
  concepts: [
    ['Start with interpretable variables and a task', 'A **scatterplot matrix** gives every pair of variables its own small panel. It works for a handful. With 10 variables there are already 45 pairs.\n\n**Facets** repeat one chart for each group, such as each terrain, with the same axes.\n\nA heatmap of correlations squeezes each pair into one coloured number. That saves space, but the number describes only straight-line patterns. A curve, a small sample or groups that disagree stay hidden. Look at the original pairs before you trust it, and use the same rows for every pair if you can.'],
    ['Keep scales and axis order visible', 'In **parallel coordinates** every variable gets an upright axis, and every record becomes a line that crosses all of them.\n\nYou can only compare axes that stand side by side, so the order matters. Move an axis and other crossings appear. Try more than one order.\n\nWrite the real units at both ends of each axis, and say so if you turned one upside down. When hundreds of lines overlap, highlight one group or draw a summary.'],
    ['Every projection discards information', 'A **projection** replaces many variables by a few new ones.\n\n**Principal component analysis (PCA)** first subtracts each variable’s mean. Then it finds the direction in which the points spread out most. That is the first component. The next one points along the largest spread left at a right angle to it, and so on.\n\nPCA measures spread by the **variance**, the average squared distance from the mean. The **covariance** tells how strongly two variables rise and fall together, and PCA works from the table of all variances and covariances. If the numbers of one variable become 3.6 times larger, its variance becomes 3.6² ≈ 13 times larger.\n\nSo the result depends on the units. Say whether and how you rescaled. Report the share of the variance that you show, and the **loadings**, which tell how strongly each variable takes part in a component.\n\nOther methods bend space to keep close neighbours together. In such pictures the distance between two groups may mean nothing. Check any group you find in the original variables or in new records.'],
  ],
  examples: [['Check retained variance', 'Suppose the first two components explain 55% and 20% of sample variance under one documented scaling. The plane shows 75%. The remaining 25% can include weak but operationally important effects. Refit with justified scaling and inspect the variable pairs behind any apparent grouping.']],
  questions: [
    ['Why does changing wind from m/s to km/h affect a PCA based on unscaled covariance?', 'The wind numeric values multiply by 3.6 and its variance by 3.6². The relative contribution of wind to the covariance changes even though the underlying observations are identical.'],
    ['Two stations overlap in the first two components. Can they be treated as identical?', 'They are close in the retained projection. Inspect omitted components and original variables before asserting similarity for the intended task.'],
  ],
  sourceKeys: ['interaction', 'encoding', 'pca', 'eda'],
});

export const uncertainty = lesson({
  id: 'show-uncertainty',
  title: 'Show what an uncertainty interval covers',
  summary: 'Distinguish uncertainty about a mean, a new observation, an instrument and a model scenario.',
  outcome: 'Choose an interval suitable for the decision and compare it with a practical threshold.',
  prerequisites: ['regression-and-confounding'],
  figureAfter: 'Name the quantity before drawing the band',
  conceptFigures: { 'Name the quantity before drawing the band': 'whole-curve-band', 'Build a simple interval with explicit assumptions': 'width-and-count', 'Put effect, uncertainty and criterion together': 'effect-and-threshold' },
  lab: 'model-uncertainty',
  labOptions: { focus: 'interval' },
  labPrompt: 'Under Mean interval several dots lie outside. Change Interval target to Prediction interval and count again. Then lower Assumed noise step by step until dots fall outside, and try zero.',
  labModelNote: 'Only one offset is estimated, from four independent errors that follow a bell curve (Gaussian) with the noise you set. The shape of the forecast is taken as known. With other assumptions the widths would differ.',
  intuition: 'A shop owner knows that a customer spends 20 euros on average, give or take 1. The next customer may still spend 3 or 60. Both ranges are honest, and they answer different questions. In the same way, the mean error of a forecast can be known well while a single reading lands far away.',
  concepts: [
    ['Name the quantity before drawing the band', 'A **confidence interval** shows how well an estimate, such as a mean, is known. A 95% method hits the true value in 95% of many repeated studies, as long as its assumptions hold. It does not give a 95% chance for the one interval in front of you.\n\nA **prediction interval** is made for one new reading. It includes the scatter of single readings as well.\n\nA band may also show the accuracy of an instrument, or the range of several model runs. So write beside it what it covers, the level such as 95%, the method and the assumptions.\n\nSay also whether the band is **pointwise**, which means it holds for each time separately, or **simultaneous**, which means it is made to hold the whole curve at once. A simultaneous band has to be wider.'],
    ['Build a simple interval with explicit assumptions', 'Suppose a forecast has the right shape and is off by one constant amount, the offset. You estimate the offset from $n$ independent errors. They follow a bell curve, also called a **Gaussian** or normal distribution, and their standard deviation $\\sigma$ is known, in kelvins.\n\nThe 95% interval for the mean response then reaches $1.96\\sigma/\\sqrt{n}$ to each side. This distance is the **half-width**. More errors make it smaller.\n\nFor one new reading, the half-width is $1.96\\sigma\\sqrt{1+1/n}$. The 1 under the root is the scatter of the new reading itself. It stays, however large $n$ becomes.\n\nIf $\\sigma$ is unknown or a slope is fitted too, you need another formula. Errors that follow each other in time often resemble each other, so do not count them as independent.'],
    ['Put effect, uncertainty and criterion together', 'Draw three things on one scale: the estimate with its interval, a line at zero and the practical threshold.\n\nAn interval that lies wholly above zero but below the threshold shows an improvement too small to act on. A wide interval that covers both useful and harmful values tells you to measure more.\n\nA **p-value** says how unusual your data would be if a stated starting point, such as “no difference”, were true. It does not tell you how large the effect is, whether it matters, or how likely a hypothesis is.'],
  ],
  examples: [['Compare two band widths', 'With four independent calibration errors and a known spread of 1.5 K, the pointwise mean half-width is 1.96 × 1.5/2 ≈ 1.47 K. The prediction half-width is 1.96 × 1.5 × √1.25 ≈ 3.29 K. A future reading can lie outside the mean interval under the model.']],
  questions: [
    ['An estimated improvement is 0.3 K with an interval from 0.1 to 0.5 K. The pilot criterion is 0.8 K. What does the interval support?', 'The interval lies above zero and below the practical criterion. The data and method support some improvement, while values in the reported range would not justify the pilot on that criterion.'],
    ['Is a displayed 95% pointwise band a promise that an entire new trace falls within it 95% of the time?', 'No. Pointwise intervals concern each target separately. A simultaneous claim needs a construction for the entire set of times and its dependence.'],
  ],
  sourceKeys: ['mean', 'prediction', 'asa'],
});

export const comparison = lesson({
  id: 'compare-models-and-experiments',
  title: 'Compare experiments and models on paired evidence',
  summary: 'Use held-out residuals, subgroup performance and sensitivity checks to qualify a recommendation.',
  outcome: 'Compare candidates on the same cases and identify one result that changes under a plausible sensitivity scenario.',
  prerequisites: ['show-uncertainty', 'align-time-series'],
  figureAfter: 'Pair cases and keep fit separate from evaluation',
  conceptFigures: {
    'Pair cases and keep fit separate from evaluation': 'hold-out-stations', 'Read residual structure and more than one score': ['residual-patterns', 'mean-or-root-mean'],
    'Run a sensitivity comparison with a decision rule': ['one-change-at-a-time', 'bootstrap-stations'],
  },
  lab: 'model-uncertainty',
  labOptions: { focus: 'compare' },
  labPrompt: 'Compare Baseline and Candidate, first for All, then for Calm and Windy. Next move Calm cases in future until the candidate no longer saves 0.5 K, and on until it has no advantage at all.',
  labModelNote: 'The eight cases are the same for both forecasts and were not used to fit them. The mix chart assumes that each kind of weather keeps the errors seen here. Eight cases are far too few to prove that.',
  intuition: 'Two runners race on the same track, on the same day, in the same wind. That is fair. If one had run uphill, the times would say little. Even a fair race can mislead: the winner on dry ground may slip in the rain. Here a new simulation has the better overall score, but it does worse when there is little wind.',
  concepts: [
    ['Pair cases and keep fit separate from evaluation', 'Let both forecasts predict the same station at the same time, and compare both with the same reading. Subtract the two errors for each case first and average afterwards. This is a **paired difference**.\n\nTest on data that played no part in building the model. These are the **held-out** cases. If the model will later be used at new stations, hold out whole stations. If it will be used in future weeks, hold out whole weeks. A random selection of rows is too easy, because neighbouring hours resemble each other.\n\nIn an experiment, assign the treatment at random where you can. Analyse the units that received it, and list everything you left out.'],
    ['Read residual structure and more than one score', 'The **residual** $e=y-\\hat y$ is the observed value $y$ minus the predicted value $\\hat y$, in the same unit. A positive residual means that the reading was higher than predicted.\n\nThe mean residual shows whether a forecast is too high or too low overall. Positive and negative misses cancel, so it can be zero for a bad forecast.\n\n**Mean absolute error (MAE)** averages the sizes $|e|$. **Root-mean-square error (RMSE)** averages $e^2$ and takes the square root, which gives large misses more weight.\n\nThen plot the residuals against time, the predicted value and the station. A good score can hide a drift, a growing spread or missed extremes.'],
    ['Run a sensitivity comparison with a decision rule', '**Sensitivity analysis** asks whether the conclusion survives if you change a reasonable choice. Vary the quality rule, the time tolerance, the threshold or the mix of weather. Change one thing at a time first. Report every change that turns the decision round.\n\nThe **bootstrap** shows how much a result depends on the particular units you happened to observe. It draws units from your data at random, puts each one back before the next draw, and repeats the calculation many times.\n\nIf readings belong together, because they come from one station or one day, draw the whole group. Keep the two forecasts of each case together. With only a few groups the bootstrap is unreliable, so show their individual differences instead.'],
  ],
  examples: [['Verify the Cedar Basin comparator', 'In four calm cases the baseline absolute errors are 1, 1, 1 and 1 K and candidate errors are 2, 2, 2 and 2 K. In four windy cases baseline errors are 4 K each and candidate errors 1 K each. Over all eight, baseline mean absolute error is 2.5 K and candidate mean absolute error is 1.5 K, an improvement of 1.0 K. A calm-only deployment reverses the recommendation and a mixture with 75% calm cases yields no improvement.']],
  questions: [
    ['One model is missing a prediction during a hard case. How would you report a fair comparison?', 'Score the common verified cases for paired accuracy, report coverage over the eligible set for each candidate, and investigate the missing hard case separately.'],
    ['Residuals average zero and are all positive in Valley and negative on Ridge. What does the overall mean hide?', 'It hides a conditional bias. Predictions are low in Valley and high on Ridge. Plot the terrain groups using a shared zero line.'],
  ],
  sourceKeys: ['residuals', 'prediction', 'asa', 'eda'],
});
