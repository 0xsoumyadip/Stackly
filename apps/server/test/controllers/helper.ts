import type { NextFunction, Request, Response } from "express";

export const TEST_USER_ID = "5c2f0d8e-1a4b-4c6d-9e8f-0a1b2c3d4e5f";
export const PROJECT_ID = "8a7b6c5d-4e3f-4a2b-8c1d-0e9f8a7b6c5d";
export const FILE_ID = "af3e020b-9f0f-4a0d-a4d2-fc93147682f9";
export const PARENT_ID = "b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e";
export const SANDBOX_ID = "d3e4f5a6-b7c8-4d9e-8f0a-1b2c3d4e5f6a";
export const E2B_SANDBOX_ID = "e2b-test-sandbox-123";

export function authenticateAs(userId: string) {
  return (req: Request, _res: Response, next: NextFunction) => {
    req.user = { id: userId } as typeof req.user;
    req.session = { id: "test-session" } as typeof req.session;
    next();
  };
}

