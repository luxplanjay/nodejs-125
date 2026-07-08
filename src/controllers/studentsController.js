import createHttpError from "http-errors";
import { Student } from "../models/student.js";

export const getStudents = async (req, res) => {
  const students = await Student.find();

  res.status(200).json(students);
};

export const getStudentById = async (req, res) => {
  const { studentId } = req.params;

  const student = await Student.findOne({ _id: studentId });
  if (!student) {
    throw createHttpError(404, "Student not found");
  }

  res.status(200).json(student);
};

export const createStudent = async (req, res) => {
  console.log("CONTROLLER > createStudent");
  const student = await Student.create(req.body);
  res.status(201).json(student);
};

export const deleteStudent = async (req, res) => {
  const { studentId } = req.params;

  const student = await Student.findOneAndDelete({ _id: studentId });
  if (!student) {
    throw createHttpError(404, "Student not found");
  }

  res.status(200).json(student);
};

export const updateStudent = async (req, res) => {
  const { studentId } = req.params;

  const student = await Student.findOneAndUpdate({ _id: studentId }, req.body, {
    returnDocument: "after",
  });
  if (!student) {
    throw createHttpError(404, "Student not found");
  }

  res.status(200).json(student);
};

// {
//   category: "a b c";
// }

// реактиви
// 1 dragons blood, 2 star dust

// бухло
// potion of strength {реактиви: [1, 2], stats: }

// На бекенді
// Зберігаємо колекціі реактивів та бухла
// Зберігаємо колецію рецептів
// ендпоінт для поєдання рективів у бухло post /inventory/potions > potion
// ендпоінт списка бухла в інтвентарі get /intventory/potions

// На фронті
// Графічний Інтерфейс який робить запити на бекенд і показує користувачу результат
