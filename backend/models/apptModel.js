

import mongoose from "mongoose";

const apptSchema = new mongoose.Schema({
    doctorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Appt must have a doctor"],
    },
    parentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Appt must have a parent"],
    },
    date: {
        type: Date,
        required: [true, "Appt must have a date"],
    },
    startsAt: {
        type: String, // Stored as "HH:mm"
        required: [true, "Appt must have a start time"],
    },
    endsAt: {
        type: String,
        required: [true, "Appt must have an end time"],
    },
});

export const appt = mongoose.model("appt", apptSchema);
export default appt;

