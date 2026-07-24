import { Schema, model } from "mongoose";

const userSchema = new Schema(
  {
    username: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      trim: true,
    },
    avatar: {
      type: String,
      default: "https://ac.goit.global/fullstack/react/default-avatar.jpg",
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", function () {
  if (!this.username) {
    this.username = this.email;
  }
});

userSchema.methods.toJSON = function () {
  console.log("userSchema.methods.toJSON");
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export const User = model("User", userSchema);
