import mongoose from "mongoose";
import validator from "validator";
import bcrypt from "bcrypt";
const user_schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  dateOfBirth: { type: Date, required: true }, //YYYY-MM-DD
  phoneNumber: { type: Number, required: true, max: 999999999 },
  address: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  profilePicture: {
    type: String,
    default:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRrwcRgFA-KFW6u0wScyvZEBWMLME5WkdeCUg&s",
    trim: true,
  },
  gender: { type: String, required: true, enum: ["male", "female"] },
  role: {
    type: String,
    enum: ["orthophoniste", "psychologue", "parent"],
    default: "parent",
  },
  email: { type: String, unique: true, validate: validator.isEmail },
  password: { type: String, required: true, minlength: 5, select: false },
  passwordConfirm: {
    type: String,
    required: true,
    validate: {
      validator: function (el) {
        return this.password === el;
      },
    },
  },
  childName: {
    type: String,
    required: function (el) {
      return this.role == "parent";
    },
  },
  test: { type: Boolean , required :  function (el) {
    return this.role === "parent";
  },},
  autiliaTestResult: {
    type: Number,
    max: 100,
    required: function () {
      return (this.test === true|| this.role==="parent");
    },
  },

  psychologueId: {
    type: mongoose.Schema.Types.ObjectId,
    ref :'User'
  },
  description: {
    type: String,
    required: function () {
      return (this.role === "psychologue" || this.role==="orthophoniste");
    },
  },
  orthophonisteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref : 'User',// we should work with reference here to populate the orthophoniste info
    required: function () {
      return this.role === "psychologue"
    },
  },
  price :{
    type : Number , 
    required : function(){
      return this.role==="psychologue"
    }
  },
  experience : {
    type : Number , 
    required : function(){
      return (this.role==="psychologue" || this.role==="orthophoniste")
    }
  },

  passwordChangedAt: Date,
  passwordResetToken: String,
  passwordResetExpires: Date,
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
const User = new mongoose.model("User", user_schema);
export default User;
