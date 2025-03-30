import mongoose from "mongoose";
import validator from "validator";
import bcrypt from "bcrypt";
import crypto from "crypto"
const user_schema = new mongoose.Schema({
  name: { type: String, required: [true, "Name is required."], trim: true },
  dateOfBirth: { type: Date, required: [true, "Date of birth is required."] }, //YYYY-MM-DD
  phoneNumber: { type: Number, required: [true, "Phone number is required."], max: 999999999 },
  address: { type: String, required: [true, "Address is required."], trim: true },
  city: { type: String, required: [true, "City is required."], trim: true },
  profilePicture: {
    type: String,
    default:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRrwcRgFA-KFW6u0wScyvZEBWMLME5WkdeCUg&s",
       trim: true,
  },
  gender: { type: String, required: [true, "Gender is required."], enum: ["male", "female"] },
  role: {
    type: String,
    enum: ["orthophoniste", "psychologue", "parent"],
    default: "parent",
  },
  email: { type: String, unique: true, validate: validator.isEmail, required: [true, "Email is required."] },
  password: { type: String, required: [true, "Password is required."], minlength: 5, select: false },
  passwordConfirm: {
    type: String,
    required: [true, "Password confirmation is required."],
    validate: {
      validator: function (el) {
        return this.password === el;
      },
    },
  },
  childName: {
    type: String,
    required: [
      function () {
        return this.role == "parent";
      },
      "Child name is required for parents.",
    ],
  },
  test: {
    type: Boolean,
    required: [
      function () {
        return this.role === "parent";
      },
      "Test field is required for parents.",
    ],
  },
  autiliaTestResult: {
    type: Number,
    max: 100,
    required: [
      function () {
        return this.test === true || this.role === "parent";
      },
      "Autilia test result is required if test is taken or for parents.",
    ],
  },

  psychologueId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  description: {
    type: String,
    required: [
      function () {
        return this.role === "psychologue" || this.role === "orthophoniste";
      },
      "Description is required for psychologists and orthophonists.",
    ],
    maxlength: [180, "description should be less than 180 characters"], 
    minlength:[160, "description should be more than 160 characters"]
  },
  orthophonisteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [
      function () {
        return this.role === "psychologue";
      },
      "Orthophonist ID is required for psychologists.",
    ],
  },
  price: {
    type: Number,
    required: [
      function () {
        return this.role === "psychologue";
      },
      "Price is required for psychologists.",
    ],
  },
  experience: {
    type: Number,
    required: [
      function () {
        return this.role === "psychologue" || this.role === "orthophoniste";
      },
      "Experience is required for psychologists and orthophonists.",
    ],
  },

  passwordChangedAt: { type: Date },
  passwordResetToken: { type: String }, 
  passwordResetExpires: { type: Date }, 
});


// virtual field for age to compute it dynamically
user_schema.virtual("age").get(function () {
  if (!this.dateOfBirth) {
    return null;
  }
  const today = new Date();
  const birthDate = new Date(this.dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff == 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }
  return age;
});
// the virtual fields does not appear in query selections , we can solve this problem
user_schema.set("toJSON", { virtuals: true });
user_schema.set("toObject", { virtuals: true });

//before saving password, it should be hashed
user_schema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }
  this.password = await bcrypt.hash(this.password, 12);
  this.passwordConfirm = undefined;
});
user_schema.methods.correctPassword = async function (
  candidatePasssword,
  userPassword
) {
  return await bcrypt.compare(candidatePasssword, userPassword); // the second parameter is the password storedin db
};
user_schema.methods.changedPasswordAfter = function (jwtTimestamp) {
  if (this.PasswordchangedAt) {
    const changedTimestamp = parseInt(
      this.PasswordchangedAt.getTime() / 1000,
      10
    );
    return jwtTimestamp < changedTimestamp; // Returns true if password was changed after JWT was issued
  }
  return false;
};

user_schema.methods.createPasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString('hex');

  this.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  this.passwordResetExpires = Date.now() + 10 * 60 * 1000; 

  return resetToken;
};
const User = new mongoose.model("User", user_schema);
export default User;

