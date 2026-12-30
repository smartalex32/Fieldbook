import { check, item } from './checks.js';
import { calculus, linearAlgebra } from './sources.js';

const math = String.raw;

export const linearModels = [
  {
    id: 'vectors-and-projections',
    title: 'Vectors, projections and moments',
    summary: 'Resolve loads and motion into directions that have physical meaning.',
    outcome: 'Compute a signed component and a moment using a declared coordinate frame.',
    minutes: 14,
    prerequisites: ['engineering-functions'],
    intuition: 'How much of a sideways pull acts along a sloping brace? The rest pulls across it. Where you attach the rope also changes how hard it turns the bracket.',
    mainFigure: 'vectors-and-projections',
    figureAfter: 'A dot product extracts a signed component',
    conceptFigures: {
      'A moment measures the turning effect of a force': 'bracket-turn',
    },
    concepts: [
      {
        title: 'Coordinates depend on a frame',
        text: math`A **scalar** has one numerical value with a unit. A geometric **vector** has direction and magnitude. Choose an origin and mutually perpendicular axes before assigning components. A position vector points from the origin to a point. Subtraction of two positions gives the displacement from the second point to the first. Add forces component by component when they use the same frame and unit.

The magnitude of $\mathbf r=(r_x,r_y,r_z)$ is $\sqrt{r_x^2+r_y^2+r_z^2}$. A **unit vector** $\widehat{\mathbf r}=\mathbf r/\|\mathbf r\|$ specifies the direction with length one and no physical unit. The zero vector cannot define a direction.`,
      },
      {
        title: 'A dot product extracts a signed component',
        text: math`A brace runs 3 m across and 4 m up, so its length is 5 m. Divide both steps by five to get a direction arrow one unit long. A negative component points back along the brace. The **dot product** multiplies matching components and adds. With perpendicular axes that use the same scale, $\mathbf F\cdot\widehat{\mathbf r}$ is the signed component of a force $\mathbf F$ along the unit direction $\widehat{\mathbf r}$. Its unit is the unit of force. A negative component means the load acts partly opposite the chosen direction. Multiply that scalar by $\widehat{\mathbf r}$ to get the vector projection.

More generally $\mathbf F\cdot\mathbf r=\|\mathbf F\|\,\|\mathbf r\|\cos\theta$, where $\theta$ is the angle between nonzero vectors. For force and displacement this gives work in joules when force is in newtons and displacement in metres and the force stays constant.`,
      },
      {
        title: 'A moment measures the turning effect of a force',
        text: math`The **cross product** of two three-dimensional vectors gives a vector perpendicular to both. For an applied force the **moment**, or turning effect, about the origin is $\mathbf M=\mathbf r\times\mathbf F$. Here $\mathbf r$ points from the origin to the force application point, and its unit is metres. The magnitude $\|\mathbf r\|\,\|\mathbf F\|\sin\theta$ has units of newton metres if the force is in newtons. If the force acts along a line through the origin, the moment is zero and has no direction. For a non-zero moment in a right-handed frame, curl your fingers from $\mathbf r$ toward $\mathbf F$ and your thumb shows the direction of the moment. Swapping the two vectors reverses the moment. How the bracket actually moves depends on its supports.`,
        details: math`For vectors $\mathbf r$ and $\mathbf F$, compute the components as $(r_y F_z-r_z F_y,\ r_z F_x-r_x F_z,\ r_x F_y-r_y F_x)$.`,
      },
    ],
    examples: [
      { title: 'Resolve a bracket load', text: math`Use horizontal $x$, vertical $z$ and a right-handed third axis $y$. A brace goes up 4 m over a horizontal 3 m, giving its unit direction $(3,0,4)/5$. A pull $\mathbf F=(6,0,-8)\ \mathrm{kN}$ gives $(18-32)/5=-2.8\ \mathrm{kN}$ along the brace. If applied at $\mathbf r=(2,0,0)\ \mathrm m$, the moment about the base is $(0,16,0)\ \mathrm{kN\,m}$. Changing the point of application can change the moment while leaving the force projection fixed.` },
    ],
    questions: [
      { prompt: 'A cable pulls with components (3, 4, 0) kN. How large is the pull?', answer: math`The magnitude is $\sqrt{3^2+4^2}=5\ \mathrm{kN}$.` },
      { prompt: 'A cable pulls with components (3, 4, 0) kN. What is its signed component along negative y?', answer: math`Dot the force with $(0,-1,0)$ to get $-4\ \mathrm{kN}$.` },
      { prompt: 'A 12 kN force acts in negative z at a point 0.5 m along positive x from the origin. Find its moment about the origin.', answer: math`The lever arm and force are perpendicular. The moment has magnitude $(0.5\ \mathrm m)(12\ \mathrm{kN})=6\ \mathrm{kN\,m}$. The right-hand rule for $\mathbf r\times\mathbf F$ points in positive $y$.` },
    ],
    knowledgeCheck: check('vectors-check', 'Check force resolution',
      item('perpendicular-force', 'A force is perpendicular to a brace and does not act at its base. What can you conclude immediately?',
        ['Its projection on the brace is zero.', 'Its moment about the base is zero.', 'Its magnitude is zero.'],
        0, 'Perpendicular vectors have zero dot product. The moment also depends on the line of action.')),
    sources: [calculus(3, '§§2.1–2.4 Vectors, dot product and cross product', '2-key-concepts')],
  },
  {
    id: 'matrix-models',
    title: 'Matrices and coupled equations',
    summary: 'Represent coupled measurements or balances as a matrix and test whether the equations determine the unknowns.',
    outcome: 'Solve a small coupled system by elimination and use the residual and rank to interpret the result.',
    minutes: 16,
    prerequisites: ['vectors-and-projections'],
    intuition: 'Push one of two linked decks and both move. How hard would you have to hold the second one to keep it still?',
    mainFigure: 'deck-stiffness',
    figureAfter: 'Rows are equations and columns are effects',
    conceptFigures: {
      'Eliminate variables while preserving solutions': 'deck-intersection',
    },
    concepts: [
      {
        title: 'Rows are equations and columns are effects',
        text: math`Move one deck a millimetre and hold the other still. Record the two forces you need. Repeat with the other deck. Stand each pair upright to make a column. A **matrix** is an ordered table of coefficients. In $\mathbf A\mathbf x=\mathbf b$ each row of $\mathbf A$ gives one equation for the unknowns in the column vector $\mathbf x$. Each column gives the pattern in outputs $\mathbf b$ produced by one unit of the corresponding input.

An $m\times n$ matrix maps $n$ input components to $m$ output components. Each product in a row must have that row's output units. The **transpose** $\mathbf A^T$ swaps rows and columns. A superscript T on a row therefore turns it into a column.

A product of two matrices represents doing the right-hand mapping first, then the left-hand mapping. Order matters. Start with a pair of readings, 3 mm and 1 mm. Double the first, then swap them, and you get 1 mm and 6 mm. Swap first, then double the new first reading, and you get 2 mm and 3 mm.`,
      },
      {
        title: 'Eliminate variables while preserving solutions',
        text: math`**Gaussian elimination** uses row exchanges, multiplication by a nonzero scalar, and addition of multiples of rows to eliminate unknowns. Apply every operation to the right-hand side as well. A **pivot** is the nonzero coefficient you use to remove a variable from the other rows. The **rank** counts the independent equations left after elimination, one per pivot. Copying an equation with every term doubled gives no new information and adds no pivot. In an eliminated system a zero coefficient row with a nonzero right-hand side means the equations disagree. A consistent system with fewer pivots than unknowns leaves free variables.

For a square matrix, the **determinant** is zero exactly when the mapping is **singular**, meaning it has no inverse. For a $2\times2$ matrix with rows $(a,b)$ and $(c,d)$ the determinant is $ad-bc$. An **inverse matrix** $\mathbf A^{-1}$ undoes the mapping, with $\mathbf A^{-1}\mathbf A=\mathbf I$, where $\mathbf I$ leaves a vector unchanged. For a small hand calculation, elimination can solve directly for the unknowns.`,
      },
      {
        title: 'Check in the original equations',
        text: math`The **residual** $\mathbf b-\mathbf A\mathbf x$ is the part of the measured or requested output left after subtracting the model prediction. Its entries inherit the output units. Near-zero residuals verify the algebra against those equations. Physical checks ask separately whether the chosen equations, loads and boundaries describe the structure. Two readings of the same combination, such as x + y twice, can agree exactly and still leave x and y unknown separately.`,
      },
    ],
    examples: [
      { title: 'Displacements of two linked platforms', text: math`Each ground spring has stiffness 2 kN/mm. The link between the decks has stiffness 1 kN/mm. Moving deck 1 by 1 mm works against its ground spring and the link, so the required force is 2 + 1 = 3 kN. The link pushes deck 2, so −1 kN holds it still. Swap the roles of the decks to get the second column. Use $\mathbf K\mathbf u=\mathbf F$ with stiffness rows $(3,-1)$ and $(-1,3)$ in $\mathrm{kN/mm}$, displacement $\mathbf u=(u_1,u_2)^T$ in millimetres, and load $\mathbf F=(8,0)^T\ \mathrm{kN}$. The second row gives $u_1=3u_2$. Substitution into the first gives $8u_2=8$ with coefficient $8\ \mathrm{kN/mm}$ and right-hand side $8\ \mathrm{kN}$, hence $u_2=1\ \mathrm{mm}$ and $u_1=3\ \mathrm{mm}$. The predicted forces are $(9-1,-3+3)=(8,0)\ \mathrm{kN}$. This idealised stiffness is linear in displacement within the exercise's operating range.` },
    ],
    questions: [
      { prompt: 'The two platforms in the stiffness example each receive 4 kN. What displacement vector follows?', answer: math`Symmetry gives $u_1=u_2$. Either row then gives $(3-1)u_1=4$ in consistent $\mathrm{kN/mm}$ and $\mathrm{kN}$, so both move $2\ \mathrm{mm}$. Substitution returns $4\ \mathrm{kN}$ in each row.` },
      { prompt: 'Two load readings imply x + y = 4 kN and 2x + 2y = 9 kN. What can elimination tell you?', answer: math`Subtract twice the first equation from the second to obtain $0=1\ \mathrm{kN}$. The equations are inconsistent under this model. The repeated coefficient pattern cannot determine the two loads individually.` },
    ],
    knowledgeCheck: check('matrices-check', 'Check coupled systems',
      item('matrix-column', 'In the platform example, what does the first column predict?',
        ['The displacements for a 1 kN force on platform 1.', 'The forces for a 1 mm displacement of platform 1 with platform 2 held fixed.', 'The forces for a 1 mm displacement of both platforms.'],
        1, 'Multiplication by the input (1, 0) mm selects the first stiffness column.')),
    sources: [linearAlgebra('Unit I, geometry, elimination and multiplication', 'ax-b-and-the-four-subspaces'), linearAlgebra('Unit II, determinants and inverse matrices', 'least-squares-determinants-and-eigenvalues')],
  },
  {
    id: 'least-squares-fit',
    title: 'Least squares as projection',
    summary: 'Fit a calibration line by squaring the prediction errors and making their sum as small as possible.',
    outcome: 'Interpret a fitted slope, intercept and residuals in their measurement units.',
    minutes: 16,
    prerequisites: ['matrix-models'],
    lab: 'sensor-fit',
    labPrompt: 'Set the high-depth reading offset to 0 mm, then to +30 mm. Watch how one reading changes all three residuals. Add the residuals, then multiply each by its reference depth and add again. Both sums should be zero to rounding.',
    labModelNote: 'The plot subtracts the ideal reading (1000 mm per metre of depth) from both observations and predictions so the errors are visible. The fit is computed in the original millimetre readings.',
    intuition: 'One depth reading looks high. Should you shift the whole calibration line, tilt it or leave it alone?',
    mainFigure: 'depth-line',
    figureAfter: 'A fitted line is a family of possible readings',
    conceptFigures: {
      'Find the closest achievable reading vector': ['residual-squares', 'reading-plane'],
    },
    concepts: [
      {
        title: 'A fitted line is a family of possible readings',
        text: math`At 2 metres a perfect sensor reads 2000 millimetres. Compare each reading with the line you want to test. A hat over a symbol marks a fitted value. Use $y=\beta_0+\beta_1 h$ for indicated depth $y$ in millimetres and reference depth $h$ in metres. Offset $\beta_0$ is in millimetres and gain $\beta_1$ is in millimetres per metre. Put a 1 and the reference depth in each row of a **design matrix** $\mathbf A$. Its two columns describe the reading patterns caused by offset and gain. With more observations than adjustable coefficients, there are more equations than unknowns. Such a system is **overdetermined**.`,
      },
      {
        title: 'Find the closest achievable reading vector',
        text: math`Before choosing a line, subtract its predictions from the readings to get **residuals**. For the three depths in the worked example, compare two candidate lines. Each prediction and residual has units of millimetres.

| Reference depth (m) | Reading (mm) | Ideal prediction (mm) | Ideal residual (mm) | Adjusted prediction (mm) | Adjusted residual (mm) |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 0 | 0 | 0 | −5 | 5 |
| 1 | 1000 | 1000 | 0 | 1010 | −10 |
| 2 | 2030 | 2000 | 30 | 2025 | 5 |

The ideal line has squared error $0^2+0^2+30^2=900\ \mathrm{mm^2}$. The adjusted line gives $5^2+(-10)^2+5^2=150\ \mathrm{mm^2}$, so it fits these readings better. The squared error measures the size of the misses without allowing opposite signs to cancel.

Treat the three readings as one point. Changing the offset and gain moves the prediction over a flat sheet of possible points, called the space spanned by the columns. The closest point is where a line at right angles to the sheet reaches the readings.

In **least squares** choose $\widehat{\boldsymbol\beta}$ to minimise $\|\mathbf y-\mathbf A\boldsymbol\beta\|^2$, the sum of squared reading residuals in $\mathrm{mm^2}$. The predicted vector $\mathbf A\widehat{\boldsymbol\beta}$ is the projection onto the space spanned by the columns of $\mathbf A$. The leftover $\mathbf e=\mathbf y-\mathbf A\widehat{\boldsymbol\beta}$ is perpendicular to every column, so $\mathbf A^T\mathbf e=0$. For this straight-line fit, let $\bar h$ and $\bar y$ be sample means. Compute $\widehat\beta_1=\sum(h_i-\bar h)(y_i-\bar y)/\sum(h_i-\bar h)^2$, then $\widehat\beta_0=\bar y-\widehat\beta_1\bar h$. The numerator is in metre-millimetres and the denominator in square metres, giving gain in millimetres per metre. The two columns are independent when the reference depths include at least two distinct values. If every depth is the same, the model can fit an indicated value there, but offset and gain cannot be determined separately.`,
        derivation: math`For any coefficient change $\delta\boldsymbol\beta$, the residual becomes $\mathbf e-\mathbf A\delta\boldsymbol\beta$. When $\mathbf e$ is perpendicular to the columns, the squared length splits into $\|\mathbf e\|^2+\|\mathbf A\delta\boldsymbol\beta\|^2$. Every change can only add squared error. The condition also yields $\mathbf A^T\mathbf A\widehat{\boldsymbol\beta}=\mathbf A^T\mathbf y$, called the normal equations.`,
      },
      {
        title: 'Use the residual pattern to test the fit',
        text: 'Residuals can reveal a misread point or a curve that a straight line misses. If every reading increases by 30 mm, the fitted intercept also increases by 30 mm. The residuals stay the same. To check for a common offset, compare the intercept with the expected reading at zero depth. Ordinary least squares in this lesson treats reference depths as fixed and reading residuals as equally important. A good fit at the measured depths leaves open how the sensor behaves outside them, and the geometric fit alone gives no uncertainty interval.',
      },
    ],
    examples: [
      { title: 'Calibrate at three known depths', text: math`At reference depths $0,1,2\ \mathrm m$, the readings are $0,1000,2030\ \mathrm{mm}$. The mean depth is $1\ \mathrm m$, so the centred depths are $-1,0,1\ \mathrm m$. The slope numerator is $2030\ \mathrm{m\,mm}$ and the denominator $2\ \mathrm{m^2}$. The reading mean is $1010\ \mathrm{mm}$. With fitted coefficients $\beta_0=-5\ \mathrm{mm}$ and $\beta_1=1015\ \mathrm{mm/m}$, the predicted readings are $-5,1010,2025\ \mathrm{mm}$, giving residuals $5,-10,5\ \mathrm{mm}$. The offset column $(1,1,1)^T$ dotted with the residuals gives $1(5)+1(-10)+1(5)=0\ \mathrm{mm}$. The depth column $(0,1,2)^T$ gives $0(5)+1(-10)+2(5)=0\ \mathrm{m\,mm}$. Neither changing the offset nor changing the gain alone can reduce the squared residuals. These are the two rows of $\mathbf A^T\mathbf e=0$. The negative fitted reading at zero is the estimated calibration offset for an empty basin.` },
    ],
    questions: [
      { prompt: 'At reference depths 0, 1 and 2 m, a gauge reads 0, 1000 and 1970 mm. What is the fitted gain of the least-squares calibration line?', answer: math`With centred depths −1, 0 and 1 m, the slope numerator is $1970\ \mathrm{m\,mm}$ and the denominator is $2\ \mathrm{m^2}$. The gain is $985\ \mathrm{mm/m}$.` },
      { prompt: 'At reference depths 0, 1 and 2 m, a gauge reads 0, 1000 and 1970 mm. The least-squares calibration gain is 985 mm/m. What is the fitted offset?', answer: math`The line passes through the mean reference depth $1\ \mathrm m$ at the mean indicated reading $(0+1000+1970)/3=990\ \mathrm{mm}$. The offset is $990-985(1)=5\ \mathrm{mm}$.` },
      { prompt: 'Would six repeat readings at 1 m establish gain separately from offset?', answer: 'No. Every equation still has the same offset and gain coefficient pattern. Take readings at distinct reference depths to constrain the two coefficients separately.' },
    ],
    knowledgeCheck: check('fit-check', 'Check the fitted model',
      item('test-residual', 'For depths 0, 1 and 2 m, which set can be the least-squares residuals of a line with a free intercept?',
        ['(3, 0, −3) mm', '(−2, −2, −2) mm', '(−2, 4, −2) mm'],
        2, 'The residuals must sum to zero, and the product sum with the depths must also vanish. Only (−2, 4, −2) satisfies both.')),
    sources: [linearAlgebra('Unit II, lecture 16, Projection Matrices and Least Squares', 'least-squares-determinants-and-eigenvalues/projection-matrices-and-least-squares')],
  },
  {
    id: 'eigenvectors-and-modes',
    title: 'Eigenvectors and coupled modes',
    summary: 'Identify load patterns that a coupled stiffness matrix scales without mixing their shapes.',
    outcome: 'Use eigenvectors to predict how a symmetric two-platform system responds to loads acting together or in opposite directions.',
    minutes: 14,
    prerequisites: ['matrix-models'],
    intuition: 'Why do linked platforms move together more easily? Look at the spring between them as their spacing changes.',
    mainFigure: 'same-line',
    figureAfter: 'A matrix can leave a direction intact',
    conceptFigures: {
      'Two shapes describe a symmetric pair': 'eigenvectors-and-modes',
      'Read zero stiffness in context': 'free-pair',
    },
    concepts: [
      {
        title: 'A matrix can leave a direction intact',
        text: math`Try a movement pattern and calculate the forces. If the pair of numbers comes back simply scaled, the pattern is an eigenvector. The factor is its eigenvalue. An **eigenvector** is a nonzero direction that a matrix can scale without mixing it with other directions. The platform pair moving together is one such direction. In symbols, its vector $\mathbf v$ satisfies $\mathbf K\mathbf v=\lambda\mathbf v$. The **eigenvalue** $\lambda$ measures how much the matrix scales the direction. If $\mathbf K$ is stiffness in $\mathrm{kN/mm}$, $\lambda$ has the same unit. An eigenvector can be represented as a dimensionless shape. Multiplying it by a displacement gives physical motion. To find eigenvalues, look for singular $\mathbf K-\lambda\mathbf I$, which allows a nonzero vector in its null space, the set of vectors mapped to zero.

For the linked decks, measure stiffness in kN/mm. The determinant is (3 − λ)² − 1. It vanishes when 3 − λ is 1 or −1, so λ is 2 or 4 kN/mm. Putting λ = 2 into the first row gives equal displacements, u₁ = u₂. Putting λ = 4 gives opposite displacements, u₁ = −u₂.`,
      },
      {
        title: 'Two shapes describe a symmetric pair',
        text: math`For the platform stiffness with rows $(3,-1)$ and $(-1,3)$ in $\mathrm{kN/mm}$, the shape $(1,1)^T$ has eigenvalue $2\ \mathrm{kN/mm}$. Both platforms move together. The link stays the same length, so only the ground springs contribute, giving 2 kN/mm. The shape $(1,-1)^T$ has eigenvalue $4\ \mathrm{kN/mm}$. Moving 1 mm each in opposite directions changes the length of the link by 2 mm. The link adds 2 kN to the 2 kN from each ground spring, giving 4 kN/mm. These **modes** are independent response shapes. For a symmetric real stiffness matrix one can choose mutually perpendicular eigenvectors spanning the space. A load resolved into those shapes gives a displacement along each shape by dividing its load coefficient by the corresponding stiffness.`,
      },
      {
        title: 'Read zero stiffness in context',
        text: math`A stiffness matrix is **positive definite** when $\mathbf u^T\mathbf K\mathbf u>0$ for every nonzero displacement $\mathbf u$. For a real symmetric matrix this is equivalent to all eigenvalues being positive. The product has units of force times length and equals twice the stored elastic energy in the linear spring model. A zero eigenvalue can flag rigid motion, an unrestrained direction in which the assembly stores no elastic energy. Remove both ground springs. Only the link remains, with stiffness rows (1, −1) and (−1, 1) in kN/mm. The movement (1, 1) mm gives (0, 0) kN, so its eigenvalue is zero. To predict vibration frequencies, the stiffness must be paired with inertia. A stiffness eigenvalue measures force per length.`,
      },
    ],
    examples: [
      { title: 'Split a one-sided push into mode loads', text: math`The load $(8,0)^T\ \mathrm{kN}$ decomposes as $4(1,1)^T+4(1,-1)^T$ in kilonewtons. Divide each coefficient by its eigenvalue to get $2(1,1)^T+1(1,-1)^T=(3,1)^T\ \mathrm{mm}$. This reproduces the elimination result with the same assumed linear stiffness.` },
    ],
    questions: [
      { prompt: 'What displacement gives a load of (4, −4) kN on the linked platforms?', answer: math`The load is $4\ \mathrm{kN}$ times the opposing shape $(1,-1)^T$. Its eigenvalue is $4\ \mathrm{kN/mm}$, so the displacement is $(1,-1)^T\ \mathrm{mm}$.` },
      { prompt: 'What does a zero stiffness eigenvalue do to a load with a nonzero component along that mode in this symmetric model?', answer: 'No finite displacement in the linear model can balance a load component in that direction. Check the supports and whether additional physics is needed.' },
    ],
    knowledgeCheck: check('modes-check', 'Check stiffness modes',
      item('same-load', 'Two modal load coefficients have equal magnitude. Which mode has the larger displacement coefficient?',
        ['The mode with greater stiffness.', 'The mode with lower positive stiffness.', 'Both always have equal displacement coefficients.'],
        1, 'Divide each load coefficient by its stiffness. Lower positive stiffness gives a larger displacement.')),
    sources: [linearAlgebra('Unit II, lecture 21, Eigenvalues and Eigenvectors', 'least-squares-determinants-and-eigenvalues/eigenvalues-and-eigenvectors'), linearAlgebra('Unit III, lecture 25, Symmetric Matrices and Positive Definiteness', 'positive-definite-matrices-and-applications/symmetric-matrices-and-positive-definiteness')],
  },
];
