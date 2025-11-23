const express = require('express');
const dotenv = require('dotenv');
dotenv.config();
const authRoutes = require('./routes/auth');
const empRoutes = require('./routes/employee');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());

app.use('/api/auth', authRoutes);
app.use('/api/employees', empRoutes);

// SSE endpoint example (notifications)
app.get('/sse/notifications', (req, res) => {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive'
  });
  res.flushHeaders();
  // simple heartbeat
  const id = setInterval(() => {
    res.write(`data: ${JSON.stringify({ message: 'ping', ts: Date.now() })}\n\n`);
  }, 15000);
  req.on('close', () => {
    clearInterval(id);
    res.end();
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Employee Skill API listening on ${PORT}`));
