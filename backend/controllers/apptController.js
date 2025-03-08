import Appt from './../models/apptModel.js';
import User from './../models/userModel.js'
import mongoose from 'mongoose';


export const sendappt = async (req, res) => {
    try {
      const { date, startsAt, endsAt } = req.body;
      const parentid = req.params.parentid;
  
      
      if (!mongoose.isValidObjectId(parentid)) {
        return res.status(500).json({ message: "Invalid parent ID" });
      }
  
      
      const parent = await User.findById(parentid).select("psychologueId orthophonisteId");
      if (!parent) {
        return res.status(500).json({ success: false, message: "Parent not found" });
      }
  
    
      const isAuthorized =
        (parent.psychologueId && parent.psychologueId.equals(req.user.id)) ||
        (parent.orthophonisteId && parent.orthophonisteId.equals(req.user.id));
  
      if (!isAuthorized) {
        return res.status(500).json({ success: false, message: "Unauthorized to assign appointment to this parent" });
      }
  
      if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return res.status(500).json({ error: "Invalid date format (YYYY-MM-DD)" });
      }
  
      if (
        !startsAt || 
        !/^\d{2}:\d{2}$/.test(startsAt) || 
        !/^([01]?\d|2[0-4]):([0-5]?\d)$/.test(startsAt)
    ) {
        return res.status(500).json({ error: "Invalid time format or value (HH:MM)" });
    }
    
    if (
        !endsAt || 
        !/^\d{2}:\d{2}$/.test(endsAt) || 
        !/^([01]?\d|2[0-4]):([0-5]?\d)$/.test(endsAt)
    ) {
        return res.status(500).json({ error: "Invalid time format or value (HH:MM)" });
    }
  
      const formattedDate = new Date(date);
      if (isNaN(formattedDate.getTime())) {
        return res.status(500).json({ error: "Invalid date value" });
      }
  
       const existappt = await Appt.findOne({
            parentId: parentid,
             doctorId:req.user.id,
             date:formattedDate,
             startsAt,
             endsAt
          });
         
      
          if (existappt) {
            return res
              .status(500)
              .json({
                success: false,
                message: "appt already sent to this doctor",
              });
          }
      const appt = await Appt.create({
        doctorId: req.user.id,
        parentId: parentid,
        date: formattedDate, 
        startsAt: startsAt,  
        endsAt: endsAt,      
      });
  
     
      res.status(201).json({
        success: true,
        message: "Appointment sent successfully",
        data: appt,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  export const getparentappt = async (req, res) => {
try{
    const parent = req.user;
   const parentid = req.user.id.toString();

   const psycoAppt = await Appt.find({ parentId: parentid, doctorId: parent.psychologueId })
   .populate("doctorId", "name");

 const orthoAppt = await Appt.find({ parentId: parentid, doctorId: parent.orthophonisteId })
   .populate("doctorId", "name");
res.status(200).json(
  { succes: true,
    psycoAppt, orthoAppt
  });

} catch (error) {
console.error("Error fetching appt:", error.message);
res.status(500).json({ succes: false, error: error.message });
}};


export const getdoctorappt = async (req, res) => {
  try{
      const parentid = req.params.parentid;
     const doctoreid = req.user.id.toString();
  
      if (!mongoose.isValidObjectId(parentid)) {
                 return res.status(400).json({succes : false ,message: 'Invalid task ID' });
             }
     const psycoAppt = await Appt.find({ parentId: parentid, doctorId: doctoreid })
     .populate("parentId", "name");
  
  res.status(200).json(
    { succes: true,
      psycoAppt
    });
  
  } catch (error) {
  console.error("Error fetching appt:", error.message);
  res.status(500).json({ succes: false, error: error.message });
  }};
  
export const deleteAppt = async (req,res)=>{
   const  {apptid } = req.params  
      
   if (!mongoose.isValidObjectId(apptid)) {
   return res.status(400).json({ message: 'Invalid task ID' }); }

     const doctoreid = req.user.id.toString();
  
     const deletedTask = await Appt.findOneAndDelete({_id : apptid , doctorId: doctoreid})

     if (!deletedTask ){return res.status(500).json({ error: "appt not found" });}

     res.status(200).json(
      { succes: true,
        message:'appt deleted successfully'
      });
}