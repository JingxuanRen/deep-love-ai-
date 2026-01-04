import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import { handleAIChat } from "./ai_chat.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-b7836361/health", (c) => {
  return c.json({ status: "ok" });
});

// AI chat endpoint
app.post("/make-server-b7836361/ai-chat", async (c) => {
  try {
    const body = await c.req.json();
    const { message, conversationHistory } = body;

    if (!message) {
      return c.json({ error: 'Message is required' }, 400);
    }

    console.log('Processing AI chat request...');
    const response = await handleAIChat(message, conversationHistory || []);

    return c.json({ 
      response,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error in AI chat endpoint:', error);
    return c.json({ 
      error: 'Failed to process chat request',
      details: error.message 
    }, 500);
  }
});

Deno.serve(app.fetch);