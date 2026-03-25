import { Request, Response, NextFunction } from "express";

// TSOA middleware for authentication
// Extracts user ID from x-user-id header (set by web app from NextAuth session)
export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Extract user ID from header (set by web app)
    const userId = req.headers["x-user-id"] as string;
    
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    (req as any).user = { id: userId };
    next();
  } catch (error) {
    res.status(401).json({ error: "Unauthorized" });
  }
}
