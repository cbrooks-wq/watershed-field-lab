# Watershed Field Lab

## Blueprint

This Biology final exam review helps ninth graders practice through six Colorado watershed stations. Ecology, graphing, and evolution lead the route, followed by carbon and energy, gene expression, and inheritance.

- **Student flow** Start the suggested route or open any station. Run its model, try a practice question, read feedback, and explain the result.
- **Classroom flow** Open a station and turn on Projector mode. Model a prediction, collect student reasoning orally or on paper, then reveal the explanation.
- **Version 1** Includes responsive layouts, session progress, simulations, data tables, two classroom reference images, and direct station links. Additional question banks, extended simulations, and offline installation are possible later.
- **Privacy** No sign-in, names, analytics, or answer submissions. Station completion and projector preference are stored only in the current browser tab’s session. Optional extension links open separate course resources.
- **Test plan** Test keyboard navigation, phone-width layout, every simulation, wrong and correct answers, route navigation, and projector reveal.

## Open and use

1. Unzip the source folder and open `index.html` in a browser. Keep the files and assets together.
2. To preview on a local server, run `python3 -m http.server 8000` in the site folder, then open `http://localhost:8000`.
3. Try changing prairie grass energy, submitting a wrong and a correct answer, and opening a station directly in projector mode.

## GitHub Pages

Upload this folder's contents to the root of a dedicated repository. In **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/(root)**, and save. Open the Pages URL in a private browser window and test a station before sharing it.

## Edit the review

- Change station prompts, choices, answers, and links in `stations.js`. The correct answer index starts at zero.
- Edit simulation values and rules in `app.js`. Models use fictional or simplified data.
- Change layout and projector text size in `style.css`.
- The HTML files are the entry points. You can change them directly or regenerate them with `python3 make_pages.py`.

The sequence follows Brooks’ revised Biology final exam review. The interactive examples use new practice contexts. The forelimb diagram and the codon wheel are classroom reference assets.
