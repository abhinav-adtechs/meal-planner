import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// ─── INGREDIENTS ────────────────────────────────────────────────────────────
const ingredients = [
  // Vegetables
  { name_en: "Onion", name_hi: "प्याज", name_hi_roman: "Pyaaz", category: "vegetables", default_unit: "kg", image_url: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=300&q=80" },
  { name_en: "Tomato", name_hi: "टमाटर", name_hi_roman: "Tamatar", category: "vegetables", default_unit: "kg", image_url: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=300&q=80" },
  { name_en: "Potato", name_hi: "आलू", name_hi_roman: "Aloo", category: "vegetables", default_unit: "kg", image_url: "https://images.unsplash.com/photo-1518977822534-7049a61ee0c2?w=300&q=80" },
  { name_en: "Ginger", name_hi: "अदरक", name_hi_roman: "Adrak", category: "vegetables", default_unit: "g", image_url: "https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=300&q=80" },
  { name_en: "Garlic", name_hi: "लहसुन", name_hi_roman: "Lahsun", category: "vegetables", default_unit: "g", image_url: "https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=300&q=80" },
  { name_en: "Spinach", name_hi: "पालक", name_hi_roman: "Palak", category: "vegetables", default_unit: "g", image_url: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=300&q=80" },
  { name_en: "Capsicum", name_hi: "शिमला मिर्च", name_hi_roman: "Shimla Mirch", category: "vegetables", default_unit: "pieces", image_url: "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=300&q=80" },
  { name_en: "Peas", name_hi: "मटर", name_hi_roman: "Matar", category: "vegetables", default_unit: "g", image_url: "https://images.unsplash.com/photo-1587735243615-c03f25aaff15?w=300&q=80" },
  { name_en: "Green Chilli", name_hi: "हरी मिर्च", name_hi_roman: "Hari Mirch", category: "vegetables", default_unit: "g", image_url: "https://images.unsplash.com/photo-1583119022894-919a68a3d0e3?w=300&q=80" },
  { name_en: "Coriander Leaves", name_hi: "धनिया पत्ती", name_hi_roman: "Dhaniya Patti", category: "vegetables", default_unit: "g", image_url: "https://images.unsplash.com/photo-1600317905786-58b730c64cc4?w=300&q=80" },
  { name_en: "Lemon", name_hi: "नींबू", name_hi_roman: "Nimbu", category: "vegetables", default_unit: "pieces", image_url: "https://images.unsplash.com/photo-1587486913049-53fc88980cfc?w=300&q=80" },

  // Proteins
  { name_en: "Chicken", name_hi: "चिकन", name_hi_roman: "Chicken", category: "proteins", default_unit: "kg", image_url: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=300&q=80" },
  { name_en: "Mutton", name_hi: "मटन", name_hi_roman: "Mutton", category: "proteins", default_unit: "kg", image_url: "https://images.unsplash.com/photo-1588347818036-c4a479c7b43c?w=300&q=80" },
  { name_en: "Fish", name_hi: "मछली", name_hi_roman: "Machli", category: "proteins", default_unit: "kg", image_url: "https://images.unsplash.com/photo-1594373505585-ce05e3eda8f7?w=300&q=80" },
  { name_en: "Eggs", name_hi: "अंडे", name_hi_roman: "Ande", category: "proteins", default_unit: "pieces", image_url: "https://images.unsplash.com/photo-1607690424560-35d967d6ad7a?w=300&q=80" },
  { name_en: "Paneer", name_hi: "पनीर", name_hi_roman: "Paneer", category: "proteins", default_unit: "g", image_url: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=300&q=80" },

  // Legumes / Dal
  { name_en: "Toor Dal", name_hi: "तूर दाल", name_hi_roman: "Toor Dal", category: "grains", default_unit: "g", image_url: "https://images.unsplash.com/photo-1585996604019-e4a4a7c96bf0?w=300&q=80" },
  { name_en: "Chana Dal", name_hi: "चना दाल", name_hi_roman: "Chana Dal", category: "grains", default_unit: "g", image_url: "https://images.unsplash.com/photo-1585996604019-e4a4a7c96bf0?w=300&q=80" },
  { name_en: "Rajma", name_hi: "राजमा", name_hi_roman: "Rajma", category: "grains", default_unit: "g", image_url: "https://images.unsplash.com/photo-1592417817098-8fd3d9eb14a5?w=300&q=80" },
  { name_en: "Chickpeas (Chole)", name_hi: "छोले", name_hi_roman: "Chole", category: "grains", default_unit: "g", image_url: "https://images.unsplash.com/photo-1585496803720-4ce7d1a7e63e?w=300&q=80" },
  { name_en: "Moong Dal", name_hi: "मूंग दाल", name_hi_roman: "Moong Dal", category: "grains", default_unit: "g", image_url: "https://images.unsplash.com/photo-1585996604019-e4a4a7c96bf0?w=300&q=80" },

  // Grains
  { name_en: "Basmati Rice", name_hi: "बासमती चावल", name_hi_roman: "Basmati Chawal", category: "grains", default_unit: "kg", image_url: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300&q=80" },
  { name_en: "Wheat Flour (Atta)", name_hi: "गेहूं का आटा", name_hi_roman: "Gehu ka Atta", category: "grains", default_unit: "kg", image_url: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=300&q=80" },
  { name_en: "Semolina (Suji)", name_hi: "सूजी", name_hi_roman: "Suji", category: "grains", default_unit: "g", image_url: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=300&q=80" },
  { name_en: "Bread", name_hi: "ब्रेड", name_hi_roman: "Bread", category: "grains", default_unit: "pieces", image_url: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300&q=80" },
  { name_en: "Poha (Flattened Rice)", name_hi: "पोहा", name_hi_roman: "Poha", category: "grains", default_unit: "g", image_url: "https://images.unsplash.com/photo-1585996604019-e4a4a7c96bf0?w=300&q=80" },

  // Dairy
  { name_en: "Milk", name_hi: "दूध", name_hi_roman: "Doodh", category: "dairy", default_unit: "liters", image_url: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=300&q=80" },
  { name_en: "Curd (Yogurt)", name_hi: "दही", name_hi_roman: "Dahi", category: "dairy", default_unit: "g", image_url: "https://images.unsplash.com/photo-1591086840699-3c3e4d8bb494?w=300&q=80" },
  { name_en: "Butter", name_hi: "मक्खन", name_hi_roman: "Makkhan", category: "dairy", default_unit: "g", image_url: "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=300&q=80" },
  { name_en: "Cream", name_hi: "क्रीम", name_hi_roman: "Cream", category: "dairy", default_unit: "ml", image_url: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=300&q=80" },

  // Spices
  { name_en: "Cumin Seeds", name_hi: "जीरा", name_hi_roman: "Jeera", category: "spices", default_unit: "g", image_url: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=300&q=80" },
  { name_en: "Mustard Seeds", name_hi: "राई", name_hi_roman: "Rai", category: "spices", default_unit: "g", image_url: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=300&q=80" },
  { name_en: "Turmeric Powder", name_hi: "हल्दी", name_hi_roman: "Haldi", category: "spices", default_unit: "g", image_url: "https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=300&q=80" },
  { name_en: "Red Chilli Powder", name_hi: "लाल मिर्च", name_hi_roman: "Lal Mirch", category: "spices", default_unit: "g", image_url: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=300&q=80" },
  { name_en: "Coriander Powder", name_hi: "धनिया पाउडर", name_hi_roman: "Dhaniya Powder", category: "spices", default_unit: "g", image_url: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=300&q=80" },
  { name_en: "Garam Masala", name_hi: "गरम मसाला", name_hi_roman: "Garam Masala", category: "spices", default_unit: "g", image_url: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=300&q=80" },

  // Condiments / Oil
  { name_en: "Oil", name_hi: "तेल", name_hi_roman: "Tel", category: "condiments", default_unit: "liters", image_url: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=300&q=80" },
  { name_en: "Salt", name_hi: "नमक", name_hi_roman: "Namak", category: "condiments", default_unit: "g", image_url: "https://images.unsplash.com/photo-1597933228595-e71b58b2e578?w=300&q=80" },
  { name_en: "Sugar", name_hi: "चीनी", name_hi_roman: "Cheeni", category: "condiments", default_unit: "g", image_url: "https://images.unsplash.com/photo-1597933228595-e71b58b2e578?w=300&q=80" },
  { name_en: "Tomato Puree", name_hi: "टमाटर प्यूरी", name_hi_roman: "Tamatar Puree", category: "condiments", default_unit: "g", image_url: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=300&q=80" },
  { name_en: "Cashew Nuts", name_hi: "काजू", name_hi_roman: "Kaju", category: "condiments", default_unit: "g", image_url: "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=300&q=80" },

  // Beverages / Tea items
  { name_en: "Tea Leaves", name_hi: "चाय पत्ती", name_hi_roman: "Chai Patti", category: "beverages", default_unit: "g", image_url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&q=80" },
  { name_en: "Cardamom", name_hi: "इलायची", name_hi_roman: "Elaichi", category: "spices", default_unit: "g", image_url: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=300&q=80" },

  // Biryani specific
  { name_en: "Biryani Masala", name_hi: "बिरयानी मसाला", name_hi_roman: "Biryani Masala", category: "spices", default_unit: "g", image_url: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=300&q=80" },
  { name_en: "Saffron", name_hi: "केसर", name_hi_roman: "Kesar", category: "spices", default_unit: "g", image_url: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=300&q=80" },
  { name_en: "Mint Leaves", name_hi: "पुदीना", name_hi_roman: "Pudina", category: "vegetables", default_unit: "g", image_url: "https://images.unsplash.com/photo-1628556270448-4d4e4148e1b1?w=300&q=80" },
  { name_en: "Bay Leaf", name_hi: "तेज पत्ता", name_hi_roman: "Tej Patta", category: "spices", default_unit: "pieces", image_url: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=300&q=80" },
  { name_en: "Cloves", name_hi: "लौंग", name_hi_roman: "Laung", category: "spices", default_unit: "g", image_url: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=300&q=80" },
  { name_en: "Cinnamon", name_hi: "दालचीनी", name_hi_roman: "Dalchini", category: "spices", default_unit: "g", image_url: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=300&q=80" },
];

// ─── DISHES ─────────────────────────────────────────────────────────────────
// Each dish references ingredient names; quantities are per person
const dishes = [
  {
    name_en: "Dal Tadka",
    name_hi: "दाल तड़का",
    name_hi_roman: "Dal Tadka",
    image_url: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&q=80",
    is_veg: true,
    category: "lunch",
    ingredients: [
      { name: "Toor Dal", qty: 75, unit: "g" },
      { name: "Onion", qty: 0.1, unit: "kg" },
      { name: "Tomato", qty: 0.1, unit: "kg" },
      { name: "Ginger", qty: 5, unit: "g" },
      { name: "Garlic", qty: 5, unit: "g" },
      { name: "Cumin Seeds", qty: 3, unit: "g" },
      { name: "Turmeric Powder", qty: 2, unit: "g" },
      { name: "Red Chilli Powder", qty: 2, unit: "g" },
      { name: "Oil", qty: 0.01, unit: "liters" },
      { name: "Coriander Leaves", qty: 5, unit: "g" },
    ],
  },
  {
    name_en: "Rajma Chawal",
    name_hi: "राजमा चावल",
    name_hi_roman: "Rajma Chawal",
    image_url: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&q=80",
    is_veg: true,
    category: "lunch",
    ingredients: [
      { name: "Rajma", qty: 80, unit: "g" },
      { name: "Basmati Rice", qty: 100, unit: "g" },
      { name: "Onion", qty: 0.15, unit: "kg" },
      { name: "Tomato", qty: 0.1, unit: "kg" },
      { name: "Ginger", qty: 8, unit: "g" },
      { name: "Garlic", qty: 8, unit: "g" },
      { name: "Garam Masala", qty: 3, unit: "g" },
      { name: "Turmeric Powder", qty: 2, unit: "g" },
      { name: "Coriander Powder", qty: 3, unit: "g" },
      { name: "Oil", qty: 0.015, unit: "liters" },
    ],
  },
  {
    name_en: "Chole Puri",
    name_hi: "छोले पूरी",
    name_hi_roman: "Chole Puri",
    image_url: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400&q=80",
    is_veg: true,
    category: "breakfast",
    ingredients: [
      { name: "Chickpeas (Chole)", qty: 80, unit: "g" },
      { name: "Wheat Flour (Atta)", qty: 100, unit: "g" },
      { name: "Onion", qty: 0.1, unit: "kg" },
      { name: "Tomato", qty: 0.1, unit: "kg" },
      { name: "Ginger", qty: 8, unit: "g" },
      { name: "Garlic", qty: 5, unit: "g" },
      { name: "Garam Masala", qty: 3, unit: "g" },
      { name: "Oil", qty: 0.05, unit: "liters" },
    ],
  },
  {
    name_en: "Aloo Paratha",
    name_hi: "आलू पराठा",
    name_hi_roman: "Aloo Paratha",
    image_url: "https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=400&q=80",
    is_veg: true,
    category: "breakfast",
    ingredients: [
      { name: "Wheat Flour (Atta)", qty: 100, unit: "g" },
      { name: "Potato", qty: 0.15, unit: "kg" },
      { name: "Green Chilli", qty: 5, unit: "g" },
      { name: "Coriander Leaves", qty: 5, unit: "g" },
      { name: "Ginger", qty: 5, unit: "g" },
      { name: "Cumin Seeds", qty: 2, unit: "g" },
      { name: "Butter", qty: 15, unit: "g" },
    ],
  },
  {
    name_en: "Bread Omelette",
    name_hi: "ब्रेड ऑमलेट",
    name_hi_roman: "Bread Omelette",
    image_url: "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=400&q=80",
    is_veg: false,
    category: "breakfast",
    ingredients: [
      { name: "Eggs", qty: 2, unit: "pieces" },
      { name: "Bread", qty: 2, unit: "pieces" },
      { name: "Onion", qty: 0.05, unit: "kg" },
      { name: "Green Chilli", qty: 5, unit: "g" },
      { name: "Coriander Leaves", qty: 5, unit: "g" },
      { name: "Butter", qty: 10, unit: "g" },
    ],
  },
  {
    name_en: "Paneer Butter Masala",
    name_hi: "पनीर बटर मसाला",
    name_hi_roman: "Paneer Butter Masala",
    image_url: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&q=80",
    is_veg: true,
    category: "lunch",
    ingredients: [
      { name: "Paneer", qty: 100, unit: "g" },
      { name: "Onion", qty: 0.1, unit: "kg" },
      { name: "Tomato", qty: 0.15, unit: "kg" },
      { name: "Butter", qty: 20, unit: "g" },
      { name: "Cream", qty: 30, unit: "ml" },
      { name: "Cashew Nuts", qty: 15, unit: "g" },
      { name: "Ginger", qty: 8, unit: "g" },
      { name: "Garlic", qty: 8, unit: "g" },
      { name: "Garam Masala", qty: 3, unit: "g" },
      { name: "Red Chilli Powder", qty: 2, unit: "g" },
    ],
  },
  {
    name_en: "Palak Paneer",
    name_hi: "पालक पनीर",
    name_hi_roman: "Palak Paneer",
    image_url: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400&q=80",
    is_veg: true,
    category: "lunch",
    ingredients: [
      { name: "Paneer", qty: 100, unit: "g" },
      { name: "Spinach", qty: 100, unit: "g" },
      { name: "Onion", qty: 0.1, unit: "kg" },
      { name: "Tomato", qty: 0.1, unit: "kg" },
      { name: "Ginger", qty: 8, unit: "g" },
      { name: "Garlic", qty: 8, unit: "g" },
      { name: "Cream", qty: 20, unit: "ml" },
      { name: "Garam Masala", qty: 3, unit: "g" },
      { name: "Oil", qty: 0.01, unit: "liters" },
    ],
  },
  {
    name_en: "Egg Curry",
    name_hi: "अंडा करी",
    name_hi_roman: "Anda Curry",
    image_url: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400&q=80",
    is_veg: false,
    category: "lunch",
    ingredients: [
      { name: "Eggs", qty: 2, unit: "pieces" },
      { name: "Onion", qty: 0.15, unit: "kg" },
      { name: "Tomato", qty: 0.15, unit: "kg" },
      { name: "Ginger", qty: 8, unit: "g" },
      { name: "Garlic", qty: 8, unit: "g" },
      { name: "Turmeric Powder", qty: 2, unit: "g" },
      { name: "Red Chilli Powder", qty: 2, unit: "g" },
      { name: "Garam Masala", qty: 3, unit: "g" },
      { name: "Oil", qty: 0.015, unit: "liters" },
      { name: "Coriander Leaves", qty: 5, unit: "g" },
    ],
  },
  {
    name_en: "Chicken Curry",
    name_hi: "चिकन करी",
    name_hi_roman: "Chicken Curry",
    image_url: "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=400&q=80",
    is_veg: false,
    category: "lunch",
    ingredients: [
      { name: "Chicken", qty: 0.2, unit: "kg" },
      { name: "Onion", qty: 0.15, unit: "kg" },
      { name: "Tomato", qty: 0.15, unit: "kg" },
      { name: "Ginger", qty: 10, unit: "g" },
      { name: "Garlic", qty: 10, unit: "g" },
      { name: "Turmeric Powder", qty: 2, unit: "g" },
      { name: "Red Chilli Powder", qty: 3, unit: "g" },
      { name: "Coriander Powder", qty: 3, unit: "g" },
      { name: "Garam Masala", qty: 3, unit: "g" },
      { name: "Oil", qty: 0.02, unit: "liters" },
      { name: "Coriander Leaves", qty: 5, unit: "g" },
    ],
  },
  {
    name_en: "Mutton Curry",
    name_hi: "मटन करी",
    name_hi_roman: "Mutton Curry",
    image_url: "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400&q=80",
    is_veg: false,
    category: "lunch",
    ingredients: [
      { name: "Mutton", qty: 0.2, unit: "kg" },
      { name: "Onion", qty: 0.2, unit: "kg" },
      { name: "Tomato", qty: 0.15, unit: "kg" },
      { name: "Ginger", qty: 12, unit: "g" },
      { name: "Garlic", qty: 12, unit: "g" },
      { name: "Curd (Yogurt)", qty: 50, unit: "g" },
      { name: "Garam Masala", qty: 5, unit: "g" },
      { name: "Red Chilli Powder", qty: 3, unit: "g" },
      { name: "Oil", qty: 0.025, unit: "liters" },
    ],
  },
  {
    name_en: "Fish Curry",
    name_hi: "मछली करी",
    name_hi_roman: "Machli Curry",
    image_url: "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400&q=80",
    is_veg: false,
    category: "lunch",
    ingredients: [
      { name: "Fish", qty: 0.2, unit: "kg" },
      { name: "Onion", qty: 0.15, unit: "kg" },
      { name: "Tomato", qty: 0.15, unit: "kg" },
      { name: "Ginger", qty: 10, unit: "g" },
      { name: "Garlic", qty: 10, unit: "g" },
      { name: "Turmeric Powder", qty: 3, unit: "g" },
      { name: "Red Chilli Powder", qty: 3, unit: "g" },
      { name: "Oil", qty: 0.02, unit: "liters" },
      { name: "Coriander Leaves", qty: 8, unit: "g" },
    ],
  },
  {
    name_en: "Chicken Biryani",
    name_hi: "चिकन बिरयानी",
    name_hi_roman: "Chicken Biryani",
    image_url: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&q=80",
    is_veg: false,
    category: "lunch",
    ingredients: [
      { name: "Chicken", qty: 0.25, unit: "kg" },
      { name: "Basmati Rice", qty: 120, unit: "g" },
      { name: "Onion", qty: 0.15, unit: "kg" },
      { name: "Curd (Yogurt)", qty: 60, unit: "g" },
      { name: "Ginger", qty: 12, unit: "g" },
      { name: "Garlic", qty: 12, unit: "g" },
      { name: "Biryani Masala", qty: 10, unit: "g" },
      { name: "Mint Leaves", qty: 10, unit: "g" },
      { name: "Saffron", qty: 0.1, unit: "g" },
      { name: "Oil", qty: 0.03, unit: "liters" },
      { name: "Bay Leaf", qty: 1, unit: "pieces" },
      { name: "Cloves", qty: 2, unit: "g" },
      { name: "Cinnamon", qty: 1, unit: "g" },
    ],
  },
  {
    name_en: "Veg Biryani",
    name_hi: "वेज बिरयानी",
    name_hi_roman: "Veg Biryani",
    image_url: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&q=80",
    is_veg: true,
    category: "lunch",
    ingredients: [
      { name: "Basmati Rice", qty: 120, unit: "g" },
      { name: "Potato", qty: 0.1, unit: "kg" },
      { name: "Peas", qty: 30, unit: "g" },
      { name: "Onion", qty: 0.12, unit: "kg" },
      { name: "Curd (Yogurt)", qty: 50, unit: "g" },
      { name: "Biryani Masala", qty: 8, unit: "g" },
      { name: "Mint Leaves", qty: 8, unit: "g" },
      { name: "Oil", qty: 0.025, unit: "liters" },
      { name: "Bay Leaf", qty: 1, unit: "pieces" },
    ],
  },
  {
    name_en: "Poha",
    name_hi: "पोहा",
    name_hi_roman: "Poha",
    image_url: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&q=80",
    is_veg: true,
    category: "breakfast",
    ingredients: [
      { name: "Poha (Flattened Rice)", qty: 80, unit: "g" },
      { name: "Onion", qty: 0.08, unit: "kg" },
      { name: "Potato", qty: 0.06, unit: "kg" },
      { name: "Mustard Seeds", qty: 2, unit: "g" },
      { name: "Cumin Seeds", qty: 2, unit: "g" },
      { name: "Green Chilli", qty: 3, unit: "g" },
      { name: "Turmeric Powder", qty: 1, unit: "g" },
      { name: "Coriander Leaves", qty: 5, unit: "g" },
      { name: "Lemon", qty: 0.5, unit: "pieces" },
      { name: "Oil", qty: 0.01, unit: "liters" },
    ],
  },
  {
    name_en: "Upma",
    name_hi: "उपमा",
    name_hi_roman: "Upma",
    image_url: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&q=80",
    is_veg: true,
    category: "breakfast",
    ingredients: [
      { name: "Semolina (Suji)", qty: 80, unit: "g" },
      { name: "Onion", qty: 0.08, unit: "kg" },
      { name: "Green Chilli", qty: 3, unit: "g" },
      { name: "Mustard Seeds", qty: 2, unit: "g" },
      { name: "Cumin Seeds", qty: 2, unit: "g" },
      { name: "Coriander Leaves", qty: 5, unit: "g" },
      { name: "Oil", qty: 0.01, unit: "liters" },
      { name: "Lemon", qty: 0.5, unit: "pieces" },
    ],
  },
  {
    name_en: "Khichdi",
    name_hi: "खिचड़ी",
    name_hi_roman: "Khichdi",
    image_url: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&q=80",
    is_veg: true,
    category: "lunch",
    ingredients: [
      { name: "Basmati Rice", qty: 60, unit: "g" },
      { name: "Moong Dal", qty: 40, unit: "g" },
      { name: "Potato", qty: 0.06, unit: "kg" },
      { name: "Turmeric Powder", qty: 2, unit: "g" },
      { name: "Cumin Seeds", qty: 2, unit: "g" },
      { name: "Ginger", qty: 5, unit: "g" },
      { name: "Oil", qty: 0.01, unit: "liters" },
    ],
  },
  {
    name_en: "Pav Bhaji",
    name_hi: "पाव भाजी",
    name_hi_roman: "Pav Bhaji",
    image_url: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400&q=80",
    is_veg: true,
    category: "breakfast",
    ingredients: [
      { name: "Potato", qty: 0.15, unit: "kg" },
      { name: "Peas", qty: 30, unit: "g" },
      { name: "Onion", qty: 0.1, unit: "kg" },
      { name: "Tomato", qty: 0.15, unit: "kg" },
      { name: "Capsicum", qty: 0.5, unit: "pieces" },
      { name: "Butter", qty: 20, unit: "g" },
      { name: "Ginger", qty: 8, unit: "g" },
      { name: "Garlic", qty: 8, unit: "g" },
      { name: "Bread", qty: 2, unit: "pieces" },
      { name: "Lemon", qty: 0.5, unit: "pieces" },
    ],
  },
  {
    name_en: "Aloo Sabzi",
    name_hi: "आलू सब्जी",
    name_hi_roman: "Aloo Sabzi",
    image_url: "https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=400&q=80",
    is_veg: true,
    category: "lunch",
    ingredients: [
      { name: "Potato", qty: 0.2, unit: "kg" },
      { name: "Onion", qty: 0.1, unit: "kg" },
      { name: "Tomato", qty: 0.1, unit: "kg" },
      { name: "Turmeric Powder", qty: 2, unit: "g" },
      { name: "Red Chilli Powder", qty: 2, unit: "g" },
      { name: "Mustard Seeds", qty: 2, unit: "g" },
      { name: "Oil", qty: 0.012, unit: "liters" },
      { name: "Coriander Leaves", qty: 5, unit: "g" },
    ],
  },
  {
    name_en: "Roti / Chapati",
    name_hi: "रोटी / चपाती",
    name_hi_roman: "Roti / Chapati",
    image_url: "https://images.unsplash.com/photo-1574234461023-a3f5a9fa45c1?w=400&q=80",
    is_veg: true,
    category: "lunch",
    ingredients: [
      { name: "Wheat Flour (Atta)", qty: 80, unit: "g" },
      { name: "Oil", qty: 0.005, unit: "liters" },
    ],
  },
  {
    name_en: "Steamed Rice",
    name_hi: "उबले चावल",
    name_hi_roman: "Uble Chawal",
    image_url: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&q=80",
    is_veg: true,
    category: "lunch",
    ingredients: [
      { name: "Basmati Rice", qty: 100, unit: "g" },
    ],
  },
  {
    name_en: "Chicken Tikka Masala",
    name_hi: "चिकन टिक्का मसाला",
    name_hi_roman: "Chicken Tikka Masala",
    image_url: "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=400&q=80",
    is_veg: false,
    category: "lunch",
    ingredients: [
      { name: "Chicken", qty: 0.22, unit: "kg" },
      { name: "Curd (Yogurt)", qty: 60, unit: "g" },
      { name: "Onion", qty: 0.15, unit: "kg" },
      { name: "Tomato", qty: 0.15, unit: "kg" },
      { name: "Cream", qty: 30, unit: "ml" },
      { name: "Butter", qty: 15, unit: "g" },
      { name: "Ginger", qty: 10, unit: "g" },
      { name: "Garlic", qty: 10, unit: "g" },
      { name: "Garam Masala", qty: 4, unit: "g" },
      { name: "Red Chilli Powder", qty: 3, unit: "g" },
      { name: "Turmeric Powder", qty: 2, unit: "g" },
      { name: "Oil", qty: 0.02, unit: "liters" },
    ],
  },
  {
    name_en: "Moong Dal Cheela",
    name_hi: "मूंग दाल चीला",
    name_hi_roman: "Moong Dal Cheela",
    image_url: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&q=80",
    is_veg: true,
    category: "breakfast",
    ingredients: [
      { name: "Moong Dal", qty: 80, unit: "g" },
      { name: "Onion", qty: 0.05, unit: "kg" },
      { name: "Green Chilli", qty: 3, unit: "g" },
      { name: "Ginger", qty: 5, unit: "g" },
      { name: "Coriander Leaves", qty: 5, unit: "g" },
      { name: "Oil", qty: 0.01, unit: "liters" },
    ],
  },
  {
    name_en: "Chana Dal",
    name_hi: "चना दाल",
    name_hi_roman: "Chana Dal",
    image_url: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&q=80",
    is_veg: true,
    category: "lunch",
    ingredients: [
      { name: "Chana Dal", qty: 75, unit: "g" },
      { name: "Onion", qty: 0.1, unit: "kg" },
      { name: "Tomato", qty: 0.1, unit: "kg" },
      { name: "Ginger", qty: 5, unit: "g" },
      { name: "Garlic", qty: 5, unit: "g" },
      { name: "Cumin Seeds", qty: 3, unit: "g" },
      { name: "Turmeric Powder", qty: 2, unit: "g" },
      { name: "Oil", qty: 0.01, unit: "liters" },
    ],
  },
  {
    name_en: "Aloo Gobi",
    name_hi: "आलू गोभी",
    name_hi_roman: "Aloo Gobi",
    image_url: "https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=400&q=80",
    is_veg: true,
    category: "lunch",
    ingredients: [
      { name: "Potato", qty: 0.15, unit: "kg" },
      { name: "Onion", qty: 0.1, unit: "kg" },
      { name: "Tomato", qty: 0.1, unit: "kg" },
      { name: "Ginger", qty: 5, unit: "g" },
      { name: "Garlic", qty: 5, unit: "g" },
      { name: "Turmeric Powder", qty: 2, unit: "g" },
      { name: "Red Chilli Powder", qty: 2, unit: "g" },
      { name: "Cumin Seeds", qty: 2, unit: "g" },
      { name: "Oil", qty: 0.012, unit: "liters" },
    ],
  },
  {
    name_en: "Scrambled Eggs (Anda Bhurji)",
    name_hi: "अंडा भुर्जी",
    name_hi_roman: "Anda Bhurji",
    image_url: "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=400&q=80",
    is_veg: false,
    category: "breakfast",
    ingredients: [
      { name: "Eggs", qty: 2, unit: "pieces" },
      { name: "Onion", qty: 0.06, unit: "kg" },
      { name: "Tomato", qty: 0.05, unit: "kg" },
      { name: "Green Chilli", qty: 3, unit: "g" },
      { name: "Coriander Leaves", qty: 5, unit: "g" },
      { name: "Butter", qty: 10, unit: "g" },
    ],
  },
  {
    name_en: "Masala Chai",
    name_hi: "मसाला चाय",
    name_hi_roman: "Masala Chai",
    image_url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80",
    is_veg: true,
    category: "snack",
    ingredients: [
      { name: "Tea Leaves", qty: 5, unit: "g" },
      { name: "Milk", qty: 0.1, unit: "liters" },
      { name: "Sugar", qty: 8, unit: "g" },
      { name: "Ginger", qty: 3, unit: "g" },
      { name: "Cardamom", qty: 1, unit: "g" },
    ],
  },
];

// ─── GENERAL ORDER ITEMS (always-order items) ────────────────────────────────
const generalItems = [
  { ingredient_name: "Tea Leaves", quantity: 200, unit: "g" },
  { ingredient_name: "Sugar", quantity: 500, unit: "g" },
  { ingredient_name: "Oil", quantity: 1, unit: "liters" },
  { ingredient_name: "Salt", quantity: 200, unit: "g" },
  { ingredient_name: "Milk", quantity: 2, unit: "liters" },
];

async function main() {
  console.log("🌱 Starting seed...");

  // Clear existing data
  await prisma.generalOrderItem.deleteMany();
  await prisma.kitchenItem.deleteMany();
  await prisma.mealPlanDayDish.deleteMany();
  await prisma.mealPlanDay.deleteMany();
  await prisma.orderPrompt.deleteMany();
  await prisma.mealPlan.deleteMany();
  await prisma.dishIngredient.deleteMany();
  await prisma.dish.deleteMany();
  await prisma.ingredient.deleteMany();

  // Seed ingredients
  console.log("🥕 Seeding ingredients...");
  const ingredientMap: Record<string, string> = {};
  for (const ing of ingredients) {
    const created = await prisma.ingredient.create({ data: ing });
    ingredientMap[ing.name_en] = created.id;
  }
  console.log(`✅ ${ingredients.length} ingredients seeded`);

  // Seed dishes
  console.log("🍽️ Seeding dishes...");
  for (const dish of dishes) {
    const { ingredients: dishIngredients, ...dishData } = dish;
    const created = await prisma.dish.create({ data: dishData });

    for (const di of dishIngredients) {
      const ingredientId = ingredientMap[di.name];
      if (!ingredientId) {
        console.warn(`⚠️  Ingredient not found: ${di.name} for dish ${dish.name_en}`);
        continue;
      }
      await prisma.dishIngredient.create({
        data: {
          dish_id: created.id,
          ingredient_id: ingredientId,
          quantity_per_person: di.qty,
          unit: di.unit,
        },
      });
    }
  }
  console.log(`✅ ${dishes.length} dishes seeded`);

  // Seed general order items
  console.log("🛒 Seeding general order items...");
  for (const item of generalItems) {
    const ingredientId = ingredientMap[item.ingredient_name];
    if (!ingredientId) {
      console.warn(`⚠️  Ingredient not found for general item: ${item.ingredient_name}`);
      continue;
    }
    await prisma.generalOrderItem.create({
      data: {
        ingredient_id: ingredientId,
        quantity: item.quantity,
        unit: item.unit,
        is_active: true,
      },
    });
  }
  console.log(`✅ ${generalItems.length} general order items seeded`);

  console.log("🎉 Seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
