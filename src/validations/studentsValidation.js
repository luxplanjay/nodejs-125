import { Joi, Segments } from "celebrate";
import { isValidObjectId } from "mongoose";

export const getStudentsSchema = {
  [Segments.QUERY]: Joi.object({
    page: Joi.number().integer().min(1),
    perPage: Joi.number().integer().min(3).max(20),
    gender: Joi.string().valid("male", "female", "other"),
    minAvgMark: Joi.number().min(1).max(15),
    search: Joi.string().trim().allow(""),
  }),
};

export const createStudentSchema = {
  [Segments.BODY]: Joi.object({
    name: Joi.string().min(2).max(15).required(),
    age: Joi.number().integer().min(10).max(90).required(),
    gender: Joi.string().valid("male", "female", "other").required(),
    avgMark: Joi.number().min(1).max(15).required(),
    onDuty: Joi.boolean(),
  }),
};

const objIdValidator = (value, helpers) => {
  if (isValidObjectId(value)) {
    return value;
  }
  return helpers.message("Bad id format");
};

export const studentIdParamSchema = {
  [Segments.PARAMS]: Joi.object({
    studentId: Joi.string().custom(objIdValidator).required(),
  }),
};

export const updateStudentSchema = {
  [Segments.BODY]: Joi.object({
    name: Joi.string().min(2).max(15),
    age: Joi.number().integer().min(10).max(90),
    gender: Joi.string().valid("male", "female", "other"),
    avgMark: Joi.number().min(1).max(15),
    onDuty: Joi.boolean(),
  }).min(1),
  [Segments.PARAMS]: Joi.object({
    studentId: Joi.string().custom(objIdValidator).required(),
  }),
};
