# TaskFlow — Week 03, Task 03

Responsive task management application using HTML5, CSS3, JavaScript and browser Local Storage.

## Files
- `index.html` — application structure
- `css/style.css` — styling, liquid-glass panels and responsive layout
- `js/script.js` — task logic, validation, rendering, filters and Local Storage
- `assets/` — place additional local assets here

## Run
Extract the folder and open `index.html` in Chrome, Edge or Firefox. No installation or backend is required.

## Features
Dashboard statistics; create, edit, delete and complete tasks; title, description, due date, priority, category and status; Personal/Education/Work/Projects/Other categories; search; category, priority and status filters; Today, Upcoming and Completed views; Local Storage persistence; responsive mobile layout; dark/light mode; progress percentage; overdue indicators; due-date and priority sorting; delete confirmation.

## Local Storage explanation
The application saves the task array in browser Local Storage. `localStorage.getItem()` retrieves the saved JSON when the page opens, and `JSON.parse()` converts it into a JavaScript array. Whenever a task is added, edited, deleted or completed, `JSON.stringify()` converts the updated array into JSON and `localStorage.setItem()` saves it. Therefore, tasks remain available after refresh or reopening the same browser on the same device.

## Testing checklist
- [ ] Add a task
- [ ] Edit a task
- [ ] Delete a task and confirm the prompt
- [ ] View task details
- [ ] Complete a task and move it back to pending
- [ ] Search by title or description
- [ ] Filter by category, priority and status
- [ ] Refresh and check saved tasks
- [ ] Test Today and Upcoming views
- [ ] Check mobile layout
- [ ] Toggle dark/light mode

Note: tasks are stored locally and are not synced between devices. Clearing browser data may remove them.
