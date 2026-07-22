import createHttpError from "http-errors";
import bcrypt from "bcrypt";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";

import { User } from "../models/user.js";
import { createSession, setSessionCookies } from "../services/auth.js";
import { Session } from "../models/session.js";
import { sendEmail } from "../utils/sendEmail.js";

export const registerUser = async (req, res) => {
  const existingUser = await User.findOne({ email: req.body.email });
  if (existingUser) {
    throw createHttpError(400, "Email already in use");
  }

  const hashedPassword = await bcrypt.hash(req.body.password, 10);
  // console.log(req.body.password, hashedPassword);

  const user = await User.create({
    email: req.body.email,
    password: hashedPassword,
  });

  const newSession = await createSession(user._id);
  setSessionCookies(res, newSession);

  res.status(201).json(user);
};

export const loginUser = async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    throw createHttpError(401, "Invalid credentials");
  }

  const isValidPassword = await bcrypt.compare(
    req.body.password,
    user.password,
  );
  if (!isValidPassword) {
    throw createHttpError(401, "Invalid credentials");
  }

  await Session.deleteOne({ userId: user._id });

  const newSession = await createSession(user._id);
  setSessionCookies(res, newSession);

  res.status(200).json(user);
};

export const logOutUser = async (req, res) => {
  console.log(req.cookies);

  if (req.cookies.sessionId) {
    await Session.deleteOne({ _id: req.cookies.sessionId });
  }

  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");
  res.clearCookie("sessionId");

  res.status(204).send();
};

export const refreshUserSession = async (req, res) => {
  const { sessionId, refreshToken } = req.cookies;

  if (!sessionId || !refreshToken) {
    throw createHttpError(401, "Missing tokens");
  }

  const session = await Session.findOne({
    _id: sessionId,
    refreshToken,
  });

  if (!session) {
    throw createHttpError(401, "Bad session");
  }

  const isRefreshTokenExpired = session.refreshTokenValidUntil < new Date();
  if (isRefreshTokenExpired) {
    await session.deleteOne();
    res.clearCookie("sessionId");
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    throw createHttpError(401, "Session expired");
  }

  await session.deleteOne();

  const newSession = await createSession(session.userId);
  setSessionCookies(res, newSession);

  res.status(200).json({
    message: "Refresh success!",
  });
};

export const requestResetEmail = async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return res.status(200).json({
      message: "Email sent if user exists",
    });
  }

  const token = jwt.sign(
    { email: req.body.email, sub: user._id },
    process.env.JWT_SECRET,
    { expiresIn: "15m" },
  );
  console.log(token);

  const frontEndUrl = `https://stackblitzstartersgg5wnrld-veip--3000--87cf54cd.local-credentialless.webcontainer.io/reset-pwd?token=${token}`;

  try {
    await sendEmail({
      from: process.env.SMTP_FROM,
      to: req.body.email,
      subject: "Reset your password",
      html: `<p>Click <a href="${frontEndUrl}">here</a> to reset your password</p>`,
    });
  } catch {
    throw createHttpError(500, "Something went wrong please try again later");
  }

  res.status(200).json({});
};

export const resetPassword = async (req, res) => {
  const { password, token } = req.body;

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw createHttpError(401, "Invalid token");
  }

  const user = await User.findOne({ _id: payload.sub, email: payload.email });
  if (!user) {
    throw createHttpError(404, "No user");
  }

  const hashedPassword = await bcrypt.hash(req.body.password, 10);
  await User.updateOne(
    { _id: user._id },
    {
      password: hashedPassword,
    },
  );

  await Session.deleteMany({ userId: user._id });

  res.status(200).json({
    message: "Password reset success!",
  });
};
