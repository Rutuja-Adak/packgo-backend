
import User from "../models/User.js";
import Destination from "../models/Destination.js";
import Hotel from "../models/Hotel.js";
import Booking from "../models/Booking.js";
import Flight from "../models/Flight.js";
import FlightBooking from "../models/FlightBooking.js";

// Get Admin Dashboard Statistics and Analytics
export const getAdminStats = async (req, res) => {
  try {
    // Start of the last six calendar months
    const startDate = new Date();
    startDate.setDate(1);
    startDate.setHours(0, 0, 0, 0);
    startDate.setMonth(startDate.getMonth() - 5);

    const monthlyGroup = {
      _id: {
        $dateToString: {
          format: "%Y-%m",
          date: "$createdAt",
          timezone: "Asia/Kolkata",
        },
      },
      total: { $sum: 1 },
    };

    const revenueGroup = {
      _id: {
        $dateToString: {
          format: "%Y-%m",
          date: "$createdAt",
          timezone: "Asia/Kolkata",
        },
      },
      total: { $sum: "$totalPrice" },
    };

    const [
      totalUsers,
      totalDestinations,
      totalHotels,
      totalHotelBookings,
      totalFlights,
      totalFlightBookings,
      hotelRevenue,
      flightRevenue,
      userGrowth,
      hotelBookingTrends,
      flightBookingTrends,
      hotelRevenueTrends,
      flightRevenueTrends,
      recentUsers,
      recentHotelBookings,
      recentFlightBookings,
    ] = await Promise.all([
      User.countDocuments(),
      Destination.countDocuments(),
      Hotel.countDocuments(),
      Booking.countDocuments(),
      Flight.countDocuments(),
      FlightBooking.countDocuments(),

      // Total hotel revenue excluding cancelled bookings
      Booking.aggregate([
        { $match: { status: { $ne: "cancelled" } } },
        {
          $group: {
            _id: null,
            total: { $sum: "$totalPrice" },
          },
        },
      ]),

      // Total flight revenue excluding cancelled bookings
      FlightBooking.aggregate([
        { $match: { status: { $ne: "cancelled" } } },
        {
          $group: {
            _id: null,
            total: { $sum: "$totalPrice" },
          },
        },
      ]),

      // Monthly user registrations
      User.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        { $group: monthlyGroup },
        { $sort: { _id: 1 } },
      ]),

      // Monthly hotel bookings
      Booking.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        { $group: monthlyGroup },
        { $sort: { _id: 1 } },
      ]),

      // Monthly flight bookings
      FlightBooking.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        { $group: monthlyGroup },
        { $sort: { _id: 1 } },
      ]),

      // Monthly hotel revenue
      Booking.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate },
            status: { $ne: "cancelled" },
          },
        },
        { $group: revenueGroup },
        { $sort: { _id: 1 } },
      ]),

      // Monthly flight revenue
      FlightBooking.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate },
            status: { $ne: "cancelled" },
          },
        },
        { $group: revenueGroup },
        { $sort: { _id: 1 } },
      ]),

      // Latest registered users
      User.find()
        .select("name email createdAt")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),

      // Latest hotel bookings
      Booking.find()
        .populate("user", "name email")
        .populate({
          path: "hotel",
          select: "name",
          populate: {
            path: "destination",
            select: "name",
          },
        })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),

      // Latest flight bookings
      FlightBooking.find()
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    const totalHotelRevenue = hotelRevenue[0]?.total || 0;
    const totalFlightRevenue = flightRevenue[0]?.total || 0;

    // Combine recent activities
    const recentActivity = [
      ...recentUsers.map((user) => ({
        type: "user",
        title: "New user registered",
        description: `${user.name} joined PackGo`,
        date: user.createdAt,
        user: user.name,
      })),

      ...recentHotelBookings.map((booking) => ({
        type: "hotel",
        title: "Hotel booking created",
        description: `Booking at ${booking.hotel?.name || "Hotel"}`,
        date: booking.createdAt,
        user: booking.user?.name || "Unknown user",
        status: booking.status,
        amount: booking.totalPrice,
      })),

      ...recentFlightBookings.map((booking) => ({
        type: "flight",
        title: "Flight booking created",
        description: `${booking.source} to ${booking.destination}`,
        date: booking.createdAt,
        user: booking.user?.name || "Unknown user",
        status: booking.status,
        amount: booking.totalPrice,
      })),
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 10);

    res.status(200).json({
      success: true,

      stats: {
        totalUsers,
        totalDestinations,
        totalHotels,
        totalHotelBookings,
        totalFlights,
        totalFlightBookings,
        totalBookings: totalHotelBookings + totalFlightBookings,
        totalRevenue: totalHotelRevenue + totalFlightRevenue,
      },

      analytics: {
        userGrowth,
        hotelBookingTrends,
        flightBookingTrends,
        hotelRevenueTrends,
        flightRevenueTrends,
      },

      recentActivity,
    });
  } catch (error) {
    console.error("Admin Stats Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch admin dashboard statistics",
    });
  }
};
