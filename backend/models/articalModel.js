import mongoose from "mongoose";

const ArticlesSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "An article must have a title"],
    },
    doctorname: {
        type: String,
        ref: "User",
        required: [true, "An article must have a sender"],
    },
    authorsName: {
        type: String,
        required: [true, "An article must have an author"],
    },
    referenceLink: {
        type: String,
        default:''
    },
    readingTime: {
        type:String,
        required: [true, "An article must have a reading time"],
    },
    category: {
        type: String,
        required: [true, "An article must have a category"],
        enum: ["Autism Therapy", "Speech Development", "Parenting Tips", "Other"],
        message: "Invalid category",
    },
    articleSummary: {
        type: String,
        required: [true, "An article must have a summary"],
        maxlength: [500, "Summary should be less than 500 characters"], 
    },
    createdAt : {
        type: Date,
        default: Date.now()
    },
    profilePicture: {
        type: String
    },
    articlePhotos: {
        type: [String], 
        default: [],
    },
    PdfFile: {
        type: String,
        required: [true, "An article must have a PDF file"],
    },
    articleTextFile: {
        type: String,
        default: "",
    },
    doctoreId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                required: [true,'invitation must have a psychologueId']
            }
});

export const Artical = mongoose.model("Artical", ArticlesSchema );
export default Artical;