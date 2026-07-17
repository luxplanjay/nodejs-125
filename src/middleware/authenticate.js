import createHttpError from "http-errors";
import { User } from "../models/user.js";
import { Session } from "../models/session.js";

export const authenticate = async (req, res, next) => {
  const { sessionId, accessToken } = req.cookies;

  if (!sessionId || !accessToken) {
    throw createHttpError(401, "Missing tokens");
  }

  const session = await Session.findOne({
    _id: sessionId,
    accessToken,
  });

  if (!session) {
    throw createHttpError(401, "Bad session");
  }

  const isAccessTokenExpired = session.accessTokenValidUntil < new Date();
  if (isAccessTokenExpired) {
    throw createHttpError(401, "Token expired");
  }

  const user = await User.findOne({ _id: session.userId });
  if (!user) {
    throw createHttpError(401, "No user");
  }

  req.user = user;
  next();
};
