// Menus until the database exists (after build step 6). Dish names and prices are
// invented; every photo was checked by eye so the name matches what is in it.
// Photos are from Unsplash (free license), in public/media/dishes.
import type { Dish } from "./types";

const ghs = (cedis: number) => ({ amount: cedis * 100, currency: "GHS" as const });

type Row = [
  id: string,
  businessId: string,
  category: string,
  name: string,
  description: string,
  cedis: number,
  photo: string,
  alt: string,
];

// Order matters: dishes show in this order, grouped under their category heading.
const ROWS: Row[] = [
  // Auntie Esi's Kitchen, East Legon
  ["d101", "b01", "Rice", "Jollof and grilled fish", "Party jollof with a whole grilled fish and shito", 55, "jollof-03", "Jollof rice with a grilled fish"],
  ["d102", "b01", "Rice", "Waakye special", "Waakye with spaghetti, boiled egg, gari and stew", 38, "ghana-01", "Waakye with spaghetti and a boiled egg"],
  ["d103", "b01", "Soups and Swallow", "Kontomire and banku", "Cocoyam leaf stew with two balls of banku", 42, "ghana-02", "Green kontomire stew with two white balls of banku"],
  ["d104", "b01", "Soups and Swallow", "Palm nut soup", "Palm nut soup with goat meat, served with rice balls", 45, "ghana-06", "Bowls of red palm nut soup and stew"],
  ["d105", "b01", "Sides", "Fried yam and fish", "Fried yam with fried fish and three pepper sauces", 35, "ghana-05", "Fried yam with fish and bowls of pepper sauce"],
  ["d106", "b01", "Sides", "Red red", "Bean stew with fried plantain and gari", 30, "ghana-03", "Beans, gari and fried plantain on a platter"],

  // Red Pot Kitchen, Osu
  ["d201", "b02", "Rice", "Party jollof", "Smoky jollof cooked in the pot, by the plate", 40, "friedrice-05", "A pot of orange party jollof rice"],
  ["d202", "b02", "Rice", "Jollof and kebab", "Jollof rice with two beef kebab sticks", 50, "jollof-02", "Jollof rice with kebab skewers on top"],
  ["d203", "b02", "Rice", "Vegetable fried rice", "Fried rice with carrots, peas and sweetcorn", 42, "friedrice-01", "Fried rice with mixed vegetables"],
  ["d204", "b02", "Grills", "Chicken kebab", "Chicken chunks grilled with onion and sweet pepper", 35, "kebab-02", "Grilled chicken chunks with peppers and onion"],
  ["d205", "b02", "Grills", "Mixed grill platter", "Chicken, sausage and potatoes off the grill, for two", 65, "chicken-02", "A platter of grilled chicken, sausage and potatoes"],
  ["d206", "b02", "Grills", "Whole roast chicken", "Slow roasted on the spit, with pepper sauce", 60, "chicken-04", "A whole chicken roasting on a rotisserie"],

  // Chop Box Legon, Legon
  ["d301", "b03", "Lunch packs", "Fried rice and chicken", "Fried rice with a quarter chicken, packed to go", 38, "friedrice-02", "A plate of fried rice with carrots"],
  ["d302", "b03", "Lunch packs", "Jollof box", "Jollof with grilled fish and a kebab stick", 40, "jollof-01", "A platter of rice with grilled fish and kebab"],
  ["d303", "b03", "Lunch packs", "Herb rice bowl", "Steamed rice with herbs and a wedge of lemon", 32, "friedrice-03", "A bowl of rice with herbs and lemon"],
  ["d304", "b03", "Lunch packs", "Sweetcorn fried rice", "Fried rice with sweetcorn and spring onion", 35, "friedrice-04", "Fried rice with sweetcorn"],
  ["d305", "b03", "Plates", "Grilled chicken plate", "Sliced grilled chicken breast with peas and avocado", 45, "chicken-03", "Sliced grilled chicken with peas and avocado"],
  ["d306", "b03", "Plates", "Sharing plate", "Plantain, boiled egg, meat and stew, enough for two", 48, "ghana-04", "Plates of plantain, boiled eggs and meat with stew"],

  // Flame and Pepper Grill, Labone
  ["d401", "b04", "Wings", "Fried wings", "Ten crispy wings in a basket, with dip", 38, "wings-01", "A basket of fried chicken wings with dip"],
  ["d402", "b04", "Wings", "Spicy wings", "Ten wings tossed in our pepper sauce", 40, "wings-02", "Chicken wings coated in red hot sauce"],
  ["d403", "b04", "Wings", "Honey glazed wings", "Ten wings in a honey glaze with spring onion", 42, "wings-03", "Glazed chicken wings with herbs"],
  ["d404", "b04", "From the grill", "Suya skewers", "Three beef suya sticks with chips and onion", 35, "kebab-04", "Beef suya skewers with chips and tomato"],
  ["d405", "b04", "From the grill", "Grilled chicken", "Half a chicken straight off the coals", 55, "chicken-01", "Chicken pieces grilling over coals"],
  ["d406", "b04", "From the grill", "Chargrilled quarter", "Quarter chicken in pepper marinade, with lime", 45, "fish-06", "A chargrilled chicken quarter with lime"],

  // Sizzle Shawarma Hub, Madina
  ["d501", "b05", "Shawarma", "Chicken shawarma", "Chicken, salad and garlic sauce in a warm wrap", 35, "shawarma-02", "A chicken shawarma wrap"],
  ["d502", "b05", "Shawarma", "Beef shawarma", "Sliced beef with onion and tahini, cut in two", 40, "shawarma-01", "A beef shawarma wrap cut in half"],
  ["d503", "b05", "Shawarma", "Mixed shawarma", "Chicken and beef together, loaded", 45, "shawarma-03", "A loaded mixed shawarma wrap"],
  ["d504", "b05", "Shawarma", "Shawarma platter", "Carved straight off the spit, with bread and sauce", 50, "shawarma-04", "Shawarma meat turning on the spit"],
  ["d505", "b05", "Shawarma", "Garlic chicken wrap", "Chicken wrap with extra garlic sauce and pickles", 38, "shawarma-05", "A chicken wrap with garlic sauce and pickles"],
  ["d506", "b05", "Sides", "Chips", "A cup of hot chips", 15, "fries-01", "A cup of french fries"],

  // Crust and Co. Pizza, Cantonments
  ["d601", "b06", "Pizza", "Four cheese", "Mozzarella, cheddar, gouda and parmesan", 80, "pizza-01", "A cheesy pizza slice being lifted"],
  ["d602", "b06", "Pizza", "Margherita", "Tomato, mozzarella and fresh basil", 70, "pizza-02", "A margherita pizza with tomatoes"],
  ["d603", "b06", "Pizza", "Chicken and pepper", "Grilled chicken, sweet pepper and red onion", 90, "pizza-03", "A sliced chicken and pepper pizza on a board"],
  ["d604", "b06", "Pizza", "Pepperoni", "Double pepperoni on our house tomato base", 85, "pizza-04", "A pepperoni pizza"],
  ["d605", "b06", "Pizza", "Meat feast", "Beef, chicken, sausage and olives", 95, "pizza-05", "A meat pizza on a wooden board"],
  ["d606", "b06", "Sides", "Chips and dip", "Chips with our garlic dip", 18, "fries-02", "French fries with a pot of dip"],

  // Buns and Patties
  ["d701", "b07", "Burgers", "Classic double", "Two beef patties, cheese and our pepper sauce", 55, "burger-01", "A double cheeseburger"],
  ["d702", "b07", "Burgers", "Beef burger", "One beef patty, lettuce, onion and burger sauce", 48, "burger-02", "A beef burger with lettuce and onion"],
  ["d703", "b07", "Burgers", "Tower burger", "Beef, cheese, lettuce, tomato and pickles stacked high", 52, "burger-03", "A tall burger with lettuce and tomato"],
  ["d704", "b07", "Bakes", "Meat pie", "Hot minced beef pie, baked this morning", 12, "pastry-01", "A hand holding a meat pie in paper"],
  ["d705", "b07", "Sides", "Loaded chips", "Chips with chicken strips and sauce", 40, "fries-03", "A plate of chips with chicken"],
  ["d706", "b07", "Sides", "Chips", "A portion of hot chips", 15, "fries-04", "A portion of french fries"],

  // Kele Corner
  ["d801", "b08", "Plantain", "Kelewele", "Spiced fried plantain cubes with groundnuts", 15, "plantain-03", "Fried plantain cubes with a fork"],
  ["d802", "b08", "Plantain", "Plantain chips", "Thin crisp plantain chips in a bag", 10, "plantain-02", "Thin yellow plantain chips"],
  ["d803", "b08", "Plantain", "Kelewele family pack", "A full tray of kelewele, enough for four", 35, "plantain-04", "A warming tray of fried plantain cubes"],
  ["d804", "b08", "Plates", "Grilled fish and plantain", "Grilled fish with fried plantain and onion salad", 55, "plantain-05", "Grilled fish with fried plantain and onions"],
  ["d805", "b08", "Grills", "Mixed skewers", "Chicken and beef sticks off the corner grill", 35, "kebab-01", "Chicken and beef skewers on a grill"],
  ["d806", "b08", "Grills", "Vegetable skewers", "Pepper, onion and sausage on the stick", 28, "kebab-03", "Colourful vegetable and sausage skewers"],

  // Lagoon Side Tilapia
  ["d901", "b09", "From the water", "Whole grilled tilapia", "A whole tilapia grilled over coals, on banana leaf", 65, "fish-04", "A whole grilled tilapia on a banana leaf"],
  ["d902", "b09", "From the water", "Tilapia and salad", "Grilled tilapia with fresh salad and shito", 60, "fish-03", "Grilled fish with salad and pepper sauce"],
  ["d903", "b09", "From the water", "Tilapia platter", "A large tilapia for two, with sides", 70, "fish-05", "A large grilled fish on a platter"],
  ["d904", "b09", "From the water", "Fried fish", "Whole fried fish with lemon and pepper", 55, "fish-01", "A whole fried fish with lemon slices"],
  ["d905", "b09", "From the water", "Fish and onion", "Grilled fish with onion and tomato salad", 58, "fish-02", "Grilled fish with onion and tomato"],
  ["d906", "b09", "Plates", "Jollof and fish", "Jollof rice plated with a fillet of grilled fish", 62, "jollof-04", "Jollof rice plated with grilled fish"],

  // Sweet Oven Bakery
  ["d1001", "b10", "Cakes", "Chocolate drip cake", "Whole chocolate cake with a chocolate drip", 180, "cake-01", "A chocolate cake with a chocolate drip"],
  ["d1002", "b10", "Cakes", "Birthday cake", "Written and decorated the way you ask", 220, "cake-02", "A decorated birthday cake"],
  ["d1003", "b10", "Cakes", "Vanilla drip cake", "Vanilla sponge under a dark chocolate drip", 170, "cake-03", "A white cake with a chocolate drip"],
  ["d1004", "b10", "Pies and Pastry", "Chicken pie", "Flaky pie filled with chicken and vegetables", 14, "pastry-02", "A baked pastry cut open"],
  ["d1005", "b10", "Pies and Pastry", "Beef pies", "Three small beef pies, hot from the oven", 30, "pastry-03", "Three small baked pies in tins"],
  ["d1006", "b10", "Pies and Pastry", "Family pie", "One large pie to share, beef or chicken", 60, "pastry-04", "A large baked pie in a dish"],

  // Blend Bar Accra
  ["d1101", "b11", "Smoothies", "Berry smoothie", "Mixed berries and banana, no sugar added", 22, "smoothie-01", "A purple berry smoothie in a cup"],
  ["d1102", "b11", "Smoothies", "Smoothie flight", "Three small smoothies, pick any three flavours", 45, "smoothie-02", "Three smoothies in different colours"],
  ["d1103", "b11", "Smoothies", "Berry jar", "Our berry blend in a jar, topped with fruit", 25, "smoothie-03", "A berry smoothie in a glass jar"],
  ["d1104", "b11", "Juices", "Fresh orange", "Oranges pressed to order", 18, "juice-01", "A tall glass of orange juice"],
  ["d1105", "b11", "Juices", "Orange and lemon", "Orange juice with a squeeze of lemon", 20, "juice-02", "A glass of orange juice with lemon"],
  ["d1106", "b11", "Juices", "Citrus jug", "A jug of orange and lemon to share", 40, "juice-03", "A glass of orange juice beside fresh oranges"],
];

export const dishes: Dish[] = ROWS.map(
  ([id, businessId, category, name, description, cedis, photo, alt]) => ({
    id,
    businessId,
    category,
    name,
    description,
    price: ghs(cedis),
    image: { src: `/media/dishes/${photo}.jpg`, alt },
  }),
);
