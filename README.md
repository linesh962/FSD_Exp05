# Customer Support REST API

## Run
Needs Node.js 18 or newer.

    npm install
    npm start

The server runs at http://localhost:3000.

## Test
    npm test

## Endpoints
| Method | URL | Body | Success |
|---|---|---|---|
| GET | /api/tickets | - | 200 |
| GET | /api/tickets/:id | - | 200 |
| POST | /api/tickets | customer, issue | 201 |
| PUT | /api/tickets/:id | status, customer and/or issue | 200 |
| DELETE | /api/tickets/:id | - | 200 |

Status values: Open, In Progress, Closed. Data is held in memory.
