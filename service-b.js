import { Hono } from "hono";
import amqp from "amqplib";

const app = new Hono();

const RABBIT_URL = "amqp://usama:1234@localhost:5672/";

async function consumeMessages() {
  const connection = await amqp.connect(RABBIT_URL);
  const channel = await connection.createChannel();
  await channel.assertQueue("task_queue", { durable: true });
  channel.prefetch(1);

  console.log("Waiting for messages...");
  channel.consume("task_queue", (msg) => {
    if (msg) {
      console.log(`Received: ${msg.content.toString()}`);
      channel.ack(msg);
    }
  });
}

consumeMessages();

app.get("/", (c) => c.text("Consumer Service Running"));

export default {
  fetch: app.fetch,
  port: 3002,
};
