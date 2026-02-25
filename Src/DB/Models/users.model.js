import mongoose from "mongoose";
import { gender, role } from "../../Common/Enums/index.js";
import { hashing } from "../../index.js";

const phoneSchema = new mongoose.Schema({
  iv: { type: String, required: true },
  data: { type: String, required: true },
});

const usersModelSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
    },
    lastName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      unique: true,
      required: true,
      lowercase: true,
      match: [
        /^[a-zA-Z0-9,_+-]+@(gmail|yahoo|outlook|hotmail)\.(com|net)(\.edu|\.eg)?$/,
        "Email must be a valid email with valid providers only like gmail, yahoo, outlook",
      ],
    },
    password: {
      type: String,
      minlength: 8,
      required: true,
      match: [
        /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>\/?]).{8,24}$/,
        "Password Must be at least 8 chars and at most 24 and consist one special char and one uppercase letter",
      ],
    },
    picture: {
      type: String,
      default: null,
    },
    gender: {
      type: String,
      enum: [gender.Male, gender.Female],
      default: gender.Male,
    },
    role: {
      type: String,
      enum: [role.User, role.Admin],
      default: role.User,
    },
    DOB: {
      type: Date,
    },
    BIO: {
      type: String,
    },
    phone: {
      type: [phoneSchema],
      default: [],
      validate: {
        validator: function (val) {
          return val.length <= 2;
        },
        message: "A user can have at most 2 phone numbers.",
      },
    },
    logOut: {
      type: Date,
    },
    termsAgreement: { type: Boolean, default: false },
    visitors: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Users",
      default: [],
    },
  },
  {
    optimisticConcurrency: true,
    collection: "Users",
  },
);

usersModelSchema.virtual("userName").get(function () {
  return (this.firstName + " " + this.lastName).trim();
});

usersModelSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await hashing(this.password);
});
usersModelSchema.pre("findOneAndUpdate", async function () {
  if (!this.getUpdate().$set.password) return;
  this.getUpdate().$set.password = await hashing(
    this.getUpdate().$set.password,
  );
});

export const usersModel =
  mongoose.models.Users || mongoose.model("Users", usersModelSchema);
