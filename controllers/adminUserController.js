
import User from "../models/User.js";
import Booking from "../models/Booking.js";
import FlightBooking from "../models/FlightBooking.js";

// Get all users with their booking counts
export const getAdminUsers = async (req, res) => {
  try {
    const users = await User.find({ role: "user" })
      .select("name email role isEmailVerified isActive createdAt")
      .sort({ createdAt: -1 })
      .lean();

    const [hotelCounts, flightCounts] = await Promise.all([
      Booking.aggregate([
        { $group: { _id: "$user", count: { $sum: 1 } } },
      ]),
      FlightBooking.aggregate([
        { $group: { _id: "$user", count: { $sum: 1 } } },
      ]),
    ]);

    const hotelCountMap = new Map(
      hotelCounts.map((item) => [item._id.toString(), item.count])
    );

    const flightCountMap = new Map(
      flightCounts.map((item) => [item._id.toString(), item.count])
    );

   const usersWithBookings = users.map((user) => ({
  ...user,
  isActive: user.isActive !== false,
  hotelBookings: hotelCountMap.get(user._id.toString()) || 0,
  flightBookings: flightCountMap.get(user._id.toString()) || 0,
}));

    res.status(200).json({
      success: true,
      total: users.length,
      users: usersWithBookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Activate or deactivate a user
export const updateUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid account status.",
      });
    }

    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot deactivate your own account.",
      });
    }

    const user = await User.findOne({
      _id: req.params.id,
      role: "user",
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    user.isActive = isActive;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${isActive ? "activated" : "deactivated"} successfully.`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
