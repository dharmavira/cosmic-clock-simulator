# The Cosmic Clock of Kāla | Volume II • 1.0

Open Kala_Volume_II.html in a modern browser with JavaScript and BigInt. It works offline. Select Mars and Watch reversal. The graph follows apparent ecliptic longitude through both stationary points. Geometry shows the observer and the selected orbit. Dial tracks separate labels and have no metric significance. Epoch resets the common model phases to day zero. The opening date is 0.137 model years. Neither date is an observed alignment.

## What the construction assumes

The engine implements the circular H0 construction. It takes the adopted ring sequence, height readings, axle projection, horizontal and vertical planet assignments, and observer normalization as given. The lunar level is one solar height above the solar level. The year, sidereal and draconic months, obliquity and lunar inclination are external clock and sky conventions. No planetary period, winding, recurrence target or ephemeris enters the solver.

The midpoint wheel, grouping consecutive vertical levels into two pairs and a terminal cell, equal side gears, and contact and direction rules are construction choices. One output per pair must transfer a native relative spin across cells in magnitude. Both selected outputs must lie on the specified side of annual speed, faster inside the observer circle and slower outside. The terminal cell uses the same speed test. The solver rejects ambiguous routing. This is conditional uniqueness within that search. A rank calculation alone cannot establish the topology or prove physical clearance, rigidity or buildability.

## Independent hand check

Shift the origin to twice the first inner edge minus the next inner edge. Divide shifted midlines by the adopted 200,000-yojana step. Use the first pitch D in each group. The axle ratio projects the solar and lunar heights into dial radii whose mean is a. The stellar dial checks the third shifted edge. Observer scale is the geometric mean of the shifted Venus and Mars edges.

With k = (D+a)/a the rolling rows give C = kX and H = kF. The two equal-side pinion equations and the pinion reversal give X+F = 2C. Thus the four speeds are proportional to

    (X, C, F, H) = X (1, k, 2k-1, k(2k-1)).

The cross-cell difference F-C equals the native spin C-X. With C driven annually the outputs F,H run faster. With F driven annually the outputs C,X run slower. The terminal cell drives C and reads X. These are consequences of the routing search. The engine solves the unreduced equations. Homogeneous rank counts independent velocities before normalization. The annual shaft sets the unit and one elapsed-day coordinate advances all phases.

For output speed n in turns per year, the relative return is s = 1/|n-1| years. Its reduced denominator counts returns to joint closure and its numerator counts elapsed years. Apparent position follows from the complex difference r exp(i n A) - exp(i A), with A the annual phase. The apparent speed changes sign at cos((n-1)A) = (1+n r²)/(r(1+n)). Exact fractions cover speeds, timing ratios and return arithmetic. Square roots, trigonometry and display values use floating point.

## Reproduce or extend

Use Node.js 18 or newer. No package installation is needed.

    node tests/verify.js
    node tests/verify.js /path/to/frozen/kala-core.js
    python3 build.py

The first command checks the internal identities, first closures, stationary points and excursions. The optional second command uses the V12 browser core only after the independent calculation. It verifies the Git blob ID recorded in tests/results.txt. The reference is available in the V12 archive under computational/browser or from https://github.com/dharmavira/cosmic-clock-simulator if the blob still matches. The final command rebuilds the offline page from index.html, viewer.js and kala-transmission.js.

    const K = require('./kala-transmission.js')
    console.log(K.model.modules)
    console.log(K.model.planets.map(p => [p.name, String(p.nu), String(p.s)]))
    console.log(K.state('50.04121').planets)
    console.log(K.events(K.model.planets[2]))

state takes elapsed model days. Angular positions are radians, apparent speeds degrees per day, vectors unit directions after tilt and daily rotation. events gives half-width in relative radians, duration in days and excursion in degrees. The browser exposes the same API as KalaTransmission.

The saved test rows give planet, shaft, turns/year, return in years, return in days, retrograde days and excursion in degrees. The comparison samples every integer day from -36524 through 36524 plus all return events through first closure and both stations per planet. Repeated dates are counted per case. maxAngle is wrapped longitude error in radians and maxSky is unit-vector chord distance. Agreement checks implementation consistency with H0. Observational accuracy requires a separate comparison.

For future editions preserve this baseline, identify which assumption changes, and rerun the internal checks before consulting the reference. Keep observational data and reference rates outside the generating code.

## Revised edition, viewer 1.1

The chart reads increasing angles counterclockwise. Model dates are limited
to ±10,000,000 days. Only complete returns may be selected. An unsupported
exponent is rejected before any change to the current state. The numeric
input is normally rounded to six decimal places. CSV export begins at the
internal day. The lunar pointer follows projected ecliptic longitude. Its
speed uses a centered angular difference spanning 0.002 day.

Proposition 5.3 characterizes direct transfer for positive weights with
identical rolling cells and k > 2. This proof clarifies the existing model.
The generating core remains version 1.0. The parent project README gives
the commands for additional browser and high-precision checks.
