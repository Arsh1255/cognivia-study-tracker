<p align="center"><img src="docs/art/cover.svg" width="100%" alt="Cognivia. A spaced-repetition study tracker that helps answer what to revise tonight."/></p>

Open the dashboard before a study session. Cognivia uses each topic’s difficulty, review history, and latest recall rating to suggest what needs practice. The demo starts with twelve topics across operating systems, databases, networks, and Rust.

## A study session

1. **Pick a topic.** The queue separates reviews due today from those coming up this week or later. Open a topic to see its forgetting curve and earlier notes.
2. **Try to recall it.** Rate the attempt from 0 (no recall) to 5 (complete recall). Leave a note about the part that caught you out.
3. **See when to return.** The rating sets a new peak recall estimate. The schedule updates, and the session appears in your progress history.

<p align="center"><img src="docs/art/curve.svg" width="100%" alt="Worked example. An advanced topic with four reviews and 98 percent peak recall falls below the 60 percent threshold on day seven."/></p>

## How the schedule works

Estimated recall after **t** days is **P × exp(−t / S)**. **P** is peak recall expressed as a percentage. **S** is stability in days: 21 for foundational topics, 15 for intermediate topics, or 10 for advanced topics, plus 0.85 for every recorded review.

The next review falls on the first whole day when estimated recall reaches or drops below **60%**. New topics and topics already at or below the threshold are due immediately. These percentages are scheduling estimates derived from self-ratings.

## Run locally

With Node.js and npm installed, run these commands from the project directory.

~~~sh
npm ci
npm run dev
~~~

Open the local URL printed by Vite. Study records are saved in this browser’s local storage. To preview the production build, run `npm run build` followed by `npm run preview`.

Built with React, React Router, and Vite.
