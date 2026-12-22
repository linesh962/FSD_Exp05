const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;
const STATUSES = ["Open", "In Progress", "Closed"];

// In-memory data: it resets whenever the server restarts
let tickets = [
  { id: 1, customer: "Asha", issue: "Login problem", status: "Open" }
];
let nextId = 2;

app.use(express.json());

// Logs every request
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

const isText = (value) => typeof value === "string" && value.trim() !== "";
const findTicket = (id) => tickets.find((t) => t.id === Number(id));
const notFound = (res) => res.status(404).json({ message: "Ticket not found" });

// Read all tickets
app.get("/api/tickets", (req, res) => {
  res.json(tickets);
});

// Read one ticket
app.get("/api/tickets/:id", (req, res) => {
  const ticket = findTicket(req.params.id);
  if (!ticket) return notFound(res);
  res.json(ticket);
});

// Create a ticket
app.post("/api/tickets", (req, res) => {
  const { customer, issue } = req.body || {};
  if (!isText(customer) || !isText(issue)) {
    return res.status(400).json({ message: "customer and issue are required" });
  }
  const ticket = {
    id: nextId++,
    customer: customer.trim(),
    issue: issue.trim(),
    status: "Open"
  };
  tickets.push(ticket);
  res.status(201).json(ticket);
});

// Update a ticket
app.put("/api/tickets/:id", (req, res) => {
  const ticket = findTicket(req.params.id);
  if (!ticket) return notFound(res);

  const { customer, issue, status } = req.body || {};
  if (customer === undefined && issue === undefined && status === undefined) {
    return res.status(400).json({ message: "Nothing to update" });
  }
  if ((customer !== undefined && !isText(customer)) ||
      (issue !== undefined && !isText(issue))) {
    return res.status(400).json({ message: "customer and issue must be non-empty text" });
  }
  if (status !== undefined && !STATUSES.includes(status)) {
    return res.status(400).json({ message: `status must be one of: ${STATUSES.join(", ")}` });
  }

  if (customer !== undefined) ticket.customer = customer.trim();
  if (issue !== undefined) ticket.issue = issue.trim();
  if (status !== undefined) ticket.status = status;
  res.json(ticket);
});

// Delete a ticket
app.delete("/api/tickets/:id", (req, res) => {
  const ticket = findTicket(req.params.id);
  if (!ticket) return notFound(res);
  tickets = tickets.filter((t) => t !== ticket);
  res.json({ message: "Ticket deleted" });
});

// Unknown routes
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Error handler (for example, malformed JSON)
app.use((err, req, res, next) => {
  const status = err.status || 500;
  const message = status === 400 ? "Invalid JSON in request body" : "Internal server error";
  if (status === 500) console.error(err);
  res.status(status).json({ message });
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
