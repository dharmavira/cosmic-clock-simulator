# The Geometry of Cosmic Time — Volume II companion

The [online clock](https://dharmavira.github.io/cosmic-clock-simulator/volume-ii/engine/Kala_Volume_II.html) uses the unmodified engine 1.0 and viewer 1.1 of Volume II. The archived mathematical figures and tests are provided for reproducibility. No winding targets, ephemeris or fitted rates enter the generating engine.

## Local verification

Clone this public repository, enter its `volume-ii` folder and use Node.js 18 or later:

```sh
node engine/tests/verify.js
node engine/tests/verify.js ../kala-core.js
```

The optional second command checks the frozen Volume I H0 circular reference core (the expected Git blob is checked before running).

For the independent high-precision audit and browser export, install Python 3.10+ with the following dependencies:

```sh
python3 -m pip install sympy mpmath playwright
python3 -m playwright install chromium
python3 engine/tests/browser.py
python3 engine/tests/independent.py
```

The browser script exercises the offline stand-alone HTML and writes a CSV of 366 days of five planetary motions. The independent audit checks that CSV when present, all matrix rows and rates, first returns, stationary points, the manuscript's Mars plot samples, the midpoint proposition, and the lunar projection. It also works without the browser export. See [the engine documentation](engine/README.md) for conventions, assumptions and rebuilding the page.

The original 3D display offers four frozen variants, H0, H1, H0-R and H1-R; its default is H1-R. For direct comparison to the independent Volume II clock, choose H0 and use the same elapsed model day. The two different default parameterizations are intentional. The checks establish implementation consistency, not physical buildability or independent astronomical accuracy.
