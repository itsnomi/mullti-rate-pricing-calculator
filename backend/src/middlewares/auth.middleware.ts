import type {
  NextFunction,
  Request,
  Response,
} from "express";

import jwt, {
  type JwtPayload,
} from "jsonwebtoken";

interface AuthTokenPayload extends JwtPayload {
  email: string;
}

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const authorizationHeader =
    req.headers.authorization;

  if (!authorizationHeader) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });

    return;
  }

  const [scheme, token] =
    authorizationHeader.split(" ");

  if (
    scheme !== "Bearer" ||
    !token
  ) {
    res.status(401).json({
      success: false,
      message: "Invalid authorization header",
    });

    return;
  }

  const jwtSecret =
    process.env.JWT_SECRET;

  if (!jwtSecret) {
    next(
      new Error(
        "JWT_SECRET is not defined",
      ),
    );

    return;
  }

  try {
    const decoded = jwt.verify(
      token,
      jwtSecret,
    ) as AuthTokenPayload;

    if (!decoded.sub || !decoded.email) {
      res.status(401).json({
        success: false,
        message: "Invalid token",
      });

      return;
    }

    req.user = {
      id: decoded.sub,
      email: decoded.email,
    };

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};