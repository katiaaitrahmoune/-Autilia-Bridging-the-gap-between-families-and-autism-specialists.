import Appt from "../models/apptModel.js";

const deleteExpiredAppointments = async () => {
  try {
    const now = new Date();
    const expiredAppointments = await Appt.find({
      $or: [
        { date: { $lt: now } }, 
        {
          $and: [
            { date: { $eq: now.toISOString().split("T")[0] } }, 
            { endsAt: { $lte: now.toISOString().split("T")[1].slice(0, 5) } },],}, ],});
    if (expiredAppointments.length === 0) { return;}
    expiredAppointments.forEach((appt) => {
    });
    const result = await Appt.deleteMany({
      _id: { $in: expiredAppointments.map((appt) => appt._id) },
    });

    console.log(`Deleted ${result.deletedCount} expired appointments.`);
  } catch (error) {
   
  }
};

export default deleteExpiredAppointments;

