
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataPath = path.join(__dirname, "../data/destinations.json");

const destinations = JSON.parse(
  fs.readFileSync(dataPath, "utf-8")
);

const additionalNames = [
  "Amber Fort",
  "Jaisalmer Fort",
  "Mehrangarh Fort",
  "Ranthambore National Park",
  "Golden Temple",
  "Rishikesh",

  "Brihadeeswarar Temple",
  "Meenakshi Amman Temple",
  "Ooty",
  "Hampi",
  "Coorg",
  "Munnar",
  "Charminar",

  "Konark Sun Temple",
  "Jagannath Temple",
  "Chilika Lake",
  "Darjeeling Himalayan Railway",
  "Sundarbans National Park",
  "Bodh Gaya",
  "Tawang Monastery",

  "Ajanta Caves",
  "Ellora Caves",
  "Gateway of India",
  "Statue of Unity",

  "Sanchi Stupa",
  "Bhimbetka Rock Shelters",
  "Gwalior Fort",
  "Orchha Fort Complex",
  "Kanha National Park",
  "Bandhavgarh National Park",
  "Pachmarhi",

  "Kamakhya Temple",
  "Majuli Island",
  "Elephant Falls",
  "Living Root Bridges",
  "Dawki River",
  "Loktak Lake",
  "Dzukou Valley",
];

const originalNames = [
  "City Palace",
  "Hawa Mahal",
  "Jantar Mantar",
  "Taj Mahal",
  "Manali",
  "Dal Lake",
  "Backwaters",
  "Mysore Palace",
  "Goa Beaches",
  "Victoria Memorial",
  "Khajuraho Temples",
  "Kaziranga National Park",
];

const selectedNames = [
  ...originalNames,
  ...additionalNames,
];

const selectedDestinations = selectedNames.map((name) => {
  const destination = destinations.find(
    (item) => item.name === name
  );

  if (!destination) {
    throw new Error(`Destination not found: ${name}`);
  }

  return destination;
});

if (selectedDestinations.length !== 50) {
  throw new Error("Expected exactly 50 destinations.");
}

const regionCounts = {};

selectedDestinations.forEach((destination) => {
  regionCounts[destination.region] =
    (regionCounts[destination.region] || 0) + 1;
});

console.log("========== 50 DESTINATION SUMMARY ==========");
console.log("Total selected:", selectedDestinations.length);
console.table(regionCounts);

fs.writeFileSync(
  dataPath,
  JSON.stringify(selectedDestinations, null, 2),
  "utf-8"
);

console.log("Updated destinations.json successfully.");
