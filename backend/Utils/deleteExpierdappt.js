import Appt from "../models/apptModel.js";

const deleteExpiredAppt = async () => {
  try {
    const now = new Date();
    const today = now.toISOString().split("T")[0]; 

    const expiredAppointments = await Appt.find({
      $or: [
        { date: { $lt: today } }, 
        {
          $and: [
            { date: today }, 
            { endsAt: { $lt: now.toTimeString().slice(0, 5) } }, 
          ],
        },
      ],
    });

    if (expiredAppointments.length === 0) {
      return;
    }

    const result = await Appt.deleteMany({
      _id: { $in: expiredAppointments.map((appt) => appt._id) },
    });

    console.log(`Deleted ${result.deletedCount} expired appointments.`);
  } catch (error) {
    console.error("Error deleting expired appointments:", error);
  }
};


export default deleteExpiredAppt;

