import type {
  ParamsDictionary,
  RequestHandler,
} from "express-serve-static-core";

import type { ZodSchema } from "zod";

export const validateRequest = <
  P = ParamsDictionary,
>(
  schema: ZodSchema,
): RequestHandler<P> => {
  return (req, res, next): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues.map(
          (issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          }),
        ),
      });

      return;
    }

    req.body = result.data;

    next();
  };
};