
import Flight from "../models/Flight.js";


export const getFlights = async (req, res) => {
  try {
    const {
      source,
      destination,
      departureDate,
      minPrice,
      maxPrice,
      stops,
      sort,
    } = req.query;

    if (!source || !destination || !departureDate) {
      return res.status(400).json({
        success: false,
        message: "Source, destination and departure date are required.",
      });
    }

    const start = new Date(`${departureDate}T00:00:00`);
    
    if (Number.isNaN(start.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid departure date.",
      });
    }

    const end = new Date(start);
    end.setHours(23, 59, 59, 999);

    const routeFilter = {
      isActive: true,
      source: { $regex: `^${source}$`, $options: "i" },
      destination: { $regex: `^${destination}$`, $options: "i" },
    };

    // First, search for flights matching the exact route.
    let flights = await Flight.find({
      ...routeFilter,
      departureTime: { $gte: start, $lte: end },
    });

    // If exact route results are unavailable, use dummy flights.
    if (flights.length < 2) {
      const existingFlights = await Flight.find({
        isActive: true,
      });

      flights = Array.from({ length: 3 }, (_, index) => {
        const original = existingFlights[index % existingFlights.length];

        if (!original) return null;

        const departure = new Date(start);
        departure.setHours(6 + index * 4, 0, 0, 0);

        const arrival = new Date(departure);
        arrival.setMinutes(
          arrival.getMinutes() + (index === 0 ? 120 : index === 1 ? 150 : 180)
        );

        return {
          ...original.toObject(),
          _id: original._id,
          airline: original.airline,
          flightNumber: original.flightNumber,
          source,
          destination,
          departureTime: departure,
          arrivalTime: arrival,
          duration: index === 0 ? "2h 00m" : index === 1 ? "2h 30m" : "3h 00m",
          price: 3500 + index * 1000,
          stops: index === 1 ? 1 : 0,
        };
      }).filter(Boolean);
    }

    if (minPrice !== undefined && minPrice !== "") {
      flights = flights.filter(
        (flight) => flight.price >= Number(minPrice)
      );
    }

    if (maxPrice !== undefined && maxPrice !== "") {
      flights = flights.filter(
        (flight) => flight.price <= Number(maxPrice)
      );
    }

    if (stops !== undefined && stops !== "") {
      flights = flights.filter(
        (flight) => flight.stops === Number(stops)
      );
    }

    if (sort === "price-low") {
      flights.sort((a, b) => a.price - b.price);
    } else if (sort === "price-high") {
      flights.sort((a, b) => b.price - a.price);
    } else {
      flights.sort(
        (a, b) =>
          new Date(a.departureTime) - new Date(b.departureTime)
      );
    }

    res.status(200).json({
      success: true,
      count: flights.length,
      flights,
      demoData: true,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch flights.",
      error: error.message,
    });
  }
};

export const getFlightById = async (req, res) => {
  try {
    const flight = await Flight.findOne({
      _id: req.params.id,
      isActive: true,
    });

    if (!flight) {
      return res.status(404).json({
        success: false,
        message: "Flight not found.",
      });
    }

    res.status(200).json({
      success: true,
      flight,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch flight details.",
      error: error.message,
    });
  }
};
