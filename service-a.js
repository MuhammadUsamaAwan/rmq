import { Hono } from "hono";
import amqp from "amqplib";

const app = new Hono();

const RABBIT_URL = "amqp://usama:1234@localhost:5672/";

let channel;

async function connectRabbit() {
  const connection = await amqp.connect(RABBIT_URL);
  channel = await connection.createChannel();
  await channel.assertQueue("task_queue", { durable: true });
}

connectRabbit();

app.get("/send", async (c) => {
  const message = "Hello from service a"
  channel.sendToQueue("task_queue", Buffer.from(message), { persistent: true });
  return c.json({ status: "Message sent", message });
});

export default {
  fetch: app.fetch,
  port: 3001,
};
