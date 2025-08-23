import express from "express";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { WebSocketServer, type WebSocket } from "ws";
import { storage } from "./storage";
import routes from "./routes";
import * as vite from "vite";

const app = express();
const PORT = process.env.PORT || 5000;

// ========= MIDDLEWARE =========
app.use(express.json());
app.use(express.static("dist"));
// Serve raw CSV assets for client-side loading
app.use("/data", express.static("attached_assets"));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || "marx-terminal-secret-key",
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === "production",
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
}));

app.use(passport.initialize());
app.use(passport.session());

// ========= AUTHENTICATION =========
passport.use(
  new LocalStrategy(async (username, password, done) => {
    try {
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return done(null, false, { message: "User not found" });
      }

      // In production, use proper password hashing (bcrypt)
      if (user.password !== password) {
        return done(null, false, { message: "Invalid password" });
      }

      return done(null, user);
    } catch (error) {
      return done(error);
    }
  }),
);

passport.serializeUser((user: any, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await storage.getUser(id);
    done(null, user);
  } catch (error) {
    done(error);
  }
});

// ========= API ROUTES =========
app.use("/api", routes);

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    service: "Marx Terminal API",
    version: "1.0.0"
  });
});

// Authentication routes
app.post("/api/auth/login", passport.authenticate("local"), (req, res) => {
  res.json({
    success: true,
    user: {
      id: (req.user as any).id,
      username: (req.user as any).username,
    },
  });
});

app.post("/api/auth/logout", (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: "Logout failed" });
    }
    res.json({ success: true });
  });
});

app.get("/api/auth/me", (req, res) => {
  if (req.isAuthenticated()) {
    res.json({
      user: {
        id: (req.user as any).id,
        username: (req.user as any).username,
      },
    });
  } else {
    res.status(401).json({ error: "Not authenticated" });
  }
});

// Catch-all handler for SPA
app.get("*", (req, res) => {
  res.sendFile("index.html", { root: "dist" });
});

// ========= WEBSOCKET SERVER (Real-time Updates) =========
const server = app.listen(PORT, () => {
  console.log(`🚀 Marx Terminal Server running on port ${PORT}`);
  console.log(`📊 Financial Terminal: http://localhost:${PORT}/terminal`);
  console.log(`🌍 Macro Dashboard: http://localhost:${PORT}/dashboard`);
});

const wss = new WebSocketServer({ server });

// WebSocket connection handling
wss.on("connection", (ws: WebSocket) => {
  console.log("📡 Marx Terminal: Client connected to WebSocket");

  // Send welcome message
  ws.send(JSON.stringify({
    type: "welcome",
    message: "Connected to Marx Terminal",
    timestamp: new Date().toISOString()
  }));

  // Send periodic market updates
  const marketUpdateInterval = setInterval(async () => {
    try {
      const movers = await storage.getTopMovers();
      const update = {
        type: "market_update",
        data: movers.slice(0, 5),
        timestamp: new Date().toISOString()
      };
      
      if (ws.readyState === ws.OPEN) {
        ws.send(JSON.stringify(update));
      }
    } catch (error) {
      console.error("Error sending market update:", error);
    }
  }, 10000); // Update every 10 seconds

  // Handle client messages
  ws.on("message", async (message: string) => {
    try {
      const data = JSON.parse(message);
      
      switch (data.type) {
        case "subscribe_ticker":
          // Handle ticker subscription
          const marketData = await storage.getMarketData(data.ticker);
          if (marketData) {
            ws.send(JSON.stringify({
              type: "ticker_data",
              ticker: data.ticker,
              data: marketData,
              timestamp: new Date().toISOString()
            }));
          }
          break;
          
        case "get_chart_data":
          // Handle chart data request
          const chartData = await storage.getChartData(data.ticker, data.period || "1D");
          ws.send(JSON.stringify({
            type: "chart_data",
            ticker: data.ticker,
            period: data.period,
            data: chartData,
            timestamp: new Date().toISOString()
          }));
          break;
          
        default:
          console.log("Unknown WebSocket message type:", data.type);
      }
    } catch (error) {
      console.error("Error handling WebSocket message:", error);
    }
  });

  // Clean up on disconnect
  ws.on("close", () => {
    console.log("📡 Marx Terminal: Client disconnected from WebSocket");
    clearInterval(marketUpdateInterval);
  });

  ws.on("error", (error) => {
    console.error("WebSocket error:", error);
    clearInterval(marketUpdateInterval);
  });
});

// ========= DATA INITIALIZATION =========
async function initializeData() {
  console.log("📊 Marx Terminal: Initializing data...");
  
  try {
    // Load financial data (TradeVisual)
    await storage.loadMarketDataFromCSV();
    
    // Load macro data (EntellectData)
    await storage.loadMacroDataFromCSV();
    
    console.log("✅ Marx Terminal: Data initialization complete");
  } catch (error) {
    console.error("❌ Marx Terminal: Data initialization failed:", error);
  }
}

// Initialize data on startup
initializeData();

// ========= GRACEFUL SHUTDOWN =========
process.on("SIGINT", () => {
  console.log("\n🛑 Marx Terminal: Shutting down gracefully...");
  
  wss.clients.forEach((client) => {
    if (client.readyState === client.OPEN) {
      client.close();
    }
  });
  
  server.close(() => {
    console.log("✅ Marx Terminal: Server closed");
    process.exit(0);
  });
});

export default app;
