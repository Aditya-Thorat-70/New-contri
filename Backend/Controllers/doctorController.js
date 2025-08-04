const Doctor = require('../Models/Doctor');
const Patient = require('../Models/Patient');
const Review = require('../Models/Review');
const User = require('../Models/User');
const multer = require('multer');

// Get all doctors (public route)
exports.getAllDoctors = async (req, res) => {
    try {
        const doctors = await Doctor.find()
            .populate('userId', 'name email profileImage phoneNo gender address')
            .select('-__v');
        
        console.log('Raw doctors data:', doctors);
        
        const doctorsWithUserData = doctors.map(doctor => {
            const doctorData = {
                _id: doctor._id,
                userId: doctor.userId,
                specialization: doctor.specialization,
                qualification: doctor.qualification,
                experiance: doctor.experience, // Fix field name
                licenceNo: doctor.licenceNo,
                HospitalName: doctor.hospitalName, // Fix field name
                fees: doctor.fees,
                // Use the user's profileImage if available, otherwise use doctor's profileImage
                profileImage: doctor.userId.profileImage || doctor.profileImage,
                name: doctor.userId.name,
                email: doctor.userId.email,
                phoneNo: doctor.userId.phoneNo,
                gender: doctor.userId.gender,
                address: doctor.userId.address
            };
            
            console.log(`Doctor ${doctorData.name} profileImage:`, doctorData.profileImage);
            return doctorData;
        });
        
        console.log('Processed doctors data:', doctorsWithUserData);
        res.json(doctorsWithUserData);
    } catch (error) {
        console.error('Error in getAllDoctors:', error);
        res.status(500).json({ message: "Error fetching doctors", error: error.message });
    }
};

// Get all patients assigned to doctor
exports.getMyPatients = async (req, res) => {
    const doctor = await Doctor.findOne({ userId: req.user.id });
    const patients = await Patient.find({ doctor: doctor._id }).populate('userId', 'name email');
    res.json(patients);
};

// Get reviews for logged-in doctor
exports.getMyReviews = async (req, res) => {
    const doctor = await Doctor.findOne({ userId: req.user.id });
    const reviews = await Review.find({ doctor: doctor._id }).populate('patient');
    res.json(reviews);
};

// Upload profile image
// doctorController.js
exports.uploadProfileImage = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({ userId: req.user.id });
        if (!doctor) {
            return res.status(404).json({ message: "Doctor not found" });
        }

        const imagePath = `uploads/doctor-profiles/${req.file.filename}`;

        // Update both doctor and user profile image
        doctor.profileImage = imagePath;
        await doctor.save();

        // Also update the user's profile image
        const user = await User.findById(req.user.id);
        if (user) {
            user.profileImage = imagePath;
            await user.save();
        }

        res.json({ message: "Profile image uploaded", path: imagePath });
    } catch (error) {
        res.status(500).json({ message: "Error uploading image", error: error.message });
    }
};
