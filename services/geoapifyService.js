
import axios from "axios";

export const searchGeoapify = async (query) => {
  const response = await axios.get(
    "https://api.geoapify.com/v1/geocode/autocomplete",
    {
      params: {
        text: query,
        filter: "countrycode:in",
        limit: 6,
        apiKey: process.env.GEOAPIFY_API_KEY,
      },
    }
  );

  return response.data.features.map((item) => {
    const properties = item.properties;

    return {
      name: properties.name || properties.formatted,
      city: properties.city || properties.name,
      state: properties.state,
      country: properties.country,
      formatted: properties.formatted,
      latitude: properties.lat,
      longitude: properties.lon,
      source: "geoapify",
    };
  });
};
