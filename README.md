# Smart Study Planner

**[Live demo · Open Smart Study Planner](https://chhavilsingla.github.io/smart-study-planner/)**

Turn study goals into a rolling seven-day timetable. Set a daily time budget, choose priorities and deadlines, and see how much work remains today.

## Run locally

Extract the project and open index.html in a modern browser with local storage enabled. For a consistent storage origin, run `python -m http.server 8000 --bind 127.0.0.1` from the project folder and visit http://127.0.0.1:8000.

1. Try a sample week or add a subject and a specific goal. Enter the total number of 30-minute sessions.
2. Choose daily study time and select a day to preview its workload.
3. On today's schedule, mark a session done or skip the goal for the rest of today. Undo and Resume reverse these actions.
4. Check the seven-day study total and goal progress. Edit deadlines or increase capacity if a goal is at risk.

## How scheduling works

Each available slot goes to the goal with the highest remaining sessions per calendar day multiplied by a priority weight (low 1.5, medium 2, high 2.5). Due and overdue goals get a 1,000-point bonus. The planner recalculates after every slot. Completed sessions count toward today's budget. Unfinished work stays in the queue as dates change.

This deterministic heuristic can miss deadlines. Warnings cover the visible week. The app stores goals and completion history in browser localStorage. Clearing site data removes them. Deleting a goal also deletes its history. There is no account, cross-device sync or external AI service.

## Development

- index.html and style.css define the responsive interface.
- app.js handles browser interactions, persistence and progress.
- planner.js contains the standalone scheduling logic.
- Run `node --check app.js && node --test` with Node.js 22 or newer.
- GitHub Actions runs the checks on pushes and pull requests and packages the four static files as a downloadable build artifact.
