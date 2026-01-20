import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Since this is a client-side only app with local storage,
  // we don't need many backend routes
  
  // Endpoint para verificar que el servidor está funcionando
  app.get('/api/status', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      message: 'El servidor está funcionando correctamente'
    });
  });
  
  const httpServer = createServer(app);
  return httpServer;
}
