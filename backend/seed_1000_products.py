import os
import sys
import django
import random
from decimal import Decimal
from django.utils.text import slugify

# Setup Django Environment
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.products.models import Category, Brand, Product, ProductImage

print("Starting high-scale 1000+ sports products generator...")

# 1. Ensure Categories
CATEGORY_DATA = [
    {"name": "Football", "desc": "Match balls, pro cleats, shin guards, goalkeeper gloves and training gear."},
    {"name": "Cricket", "desc": "English & Kashmir willow bats, pads, gloves, helmets, balls and bags."},
    {"name": "Basketball", "desc": "Indoor/outdoor composite leather balls, high-top court shoes and hoops."},
    {"name": "Tennis", "desc": "Carbon graphite racquets, pressurized tour balls, dampeners and bags."},
    {"name": "Badminton", "desc": "Aero-frame racquets, goose feather shuttlecocks, tournament string sets."},
    {"name": "Running & Athletics", "desc": "Marathon carbon-plated shoes, hydration vests, GPS accessories."},
    {"name": "Gym & Fitness", "desc": "Cast iron kettlebells, Olympic barbells, power bands and racks."},
    {"name": "Athletic Footwear", "desc": "Court shoes, track spikes, indoor trainers and trail runners."},
    {"name": "Performance Apparel", "desc": "Dry-fit compression tops, technical shorts, thermal tracksuits."},
    {"name": "Outdoor & Adventure", "desc": "Trekking backpacks, tactical tents, hydration packs and GPS gear."},
    {"name": "Swimming & Aquatics", "desc": "Hydrodynamic goggles, anti-fog masks, silicone caps and kickboards."},
    {"name": "Boxing & Combat", "desc": "Leather sparring gloves, hand wraps, focus mitts and heavy bags."},
]

categories = {}
for c in CATEGORY_DATA:
    cat, _ = Category.objects.get_or_create(
        name=c["name"],
        defaults={"description": c["desc"], "is_active": True}
    )
    categories[c["name"]] = cat

# 2. Ensure Brands
BRAND_NAMES = [
    "Nike", "Adidas", "Puma", "Wilson", "Yonex", "Under Armour",
    "Asics", "Reebok", "Head", "Dunlop", "Babolat", "Gray-Nicolls",
    "Kookaburra", "Everlast", "Speedo", "Spalding", "Molten", "Mizuno", "New Balance"
]

brands = {}
for b_name in BRAND_NAMES:
    brand, _ = Brand.objects.get_or_create(
        name=b_name,
        defaults={"is_featured": True}
    )
    brands[b_name] = brand

# 3. High-Quality Sports Equipment Image Pools by Category
IMAGE_POOLS = {
    "Football": [
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80",
        "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&q=80",
        "https://images.unsplash.com/photo-1511886929837-354d827aae26?w=800&q=80",
        "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&q=80",
        "https://images.unsplash.com/photo-1560272564-c83b66b1ad12?w=800&q=80"
    ],
    "Cricket": [
        "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&q=80",
        "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=800&q=80",
        "https://images.unsplash.com/photo-1589487391730-58f20eb2c308?w=800&q=80",
        "https://images.unsplash.com/photo-1593341646782-e0b495cff86d?w=800&q=80"
    ],
    "Basketball": [
        "https://images.unsplash.com/photo-1519861531473-9200262188bf?w=800&q=80",
        "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&q=80",
        "https://images.unsplash.com/photo-1518063319789-7217e6706b04?w=800&q=80"
    ],
    "Tennis": [
        "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=800&q=80",
        "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800&q=80",
        "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800&q=80"
    ],
    "Badminton": [
        "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&q=80",
        "https://images.unsplash.com/photo-1613918108466-292b78a8ef95?w=800&q=80"
    ],
    "Running & Athletics": [
        "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&q=80",
        "https://images.unsplash.com/photo-1539185441755-769473a23570?w=800&q=80",
        "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&q=80"
    ],
    "Gym & Fitness": [
        "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&q=80",
        "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&q=80",
        "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&q=80"
    ],
    "Athletic Footwear": [
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80",
        "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&q=80",
        "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&q=80"
    ],
    "Performance Apparel": [
        "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80",
        "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=800&q=80"
    ],
    "Outdoor & Adventure": [
        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
        "https://images.unsplash.com/photo-1501555088652-021faa106b9b?w=800&q=80"
    ],
    "Swimming & Aquatics": [
        "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&q=80",
        "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800&q=80"
    ],
    "Boxing & Combat": [
        "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&q=80",
        "https://images.unsplash.com/photo-1517438476312-10d79c077509?w=800&q=80"
    ]
}

# 4. Product Name Component Generator
PRODUCT_TEMPLATES = {
    "Football": {
        "items": ["Cleats FG", "Cleats AG", "Match Ball FIFA Pro", "Goalkeeper Gloves", "Carbon Shin Guards", "Training Tracksuit", "Club Jersey"],
        "lines": ["Mercurial Superfly", "Predator Elite", "Phantom GX", "Future Ultimate", "Ultra Pro", "X Speedportal", "Copa Pure", "King Platinum"],
        "sizes": ["7", "8", "8.5", "9", "9.5", "10", "10.5", "11", "12", "Size 5", "Size 4"]
    },
    "Cricket": {
        "items": ["English Willow Bat", "Kashmir Willow Bat", "Batting Gloves Pro", "Leg Guard Pads", "Titanium Helmet", "Wheelie Kit Bag", "Leather Match Ball (Pack of 4)"],
        "lines": ["Master 5000", "Kahuna Pro", "Ghost 1.0", "Shockwave 500", "Oblivion Stealth", "Aero Dynamic", "Thunderbolt 900", "Classic Edition"],
        "sizes": ["Short Handle", "Long Handle", "Men's Full", "Youth", "Standard"]
    },
    "Basketball": {
        "items": ["Indoor Composite Basketball", "Official Game Ball", "High-Top Court Shoes", "Padded Shooting Sleeve", "Reversible Game Jersey", "Heavy Duty Rim"],
        "lines": ["Evolution Pro", "Curry Flow", "LeBron Witness", "Giannis Freak", "Dame Certified", "Luka Flight", "Jordan Zion", "Trophy Match"],
        "sizes": ["Size 7 (Men)", "Size 6 (Women)", "Size 5 (Youth)", "9", "10", "11", "12", "13"]
    },
    "Tennis": {
        "items": ["Graphite Tennis Racquet", "Tour Tennis Bag (9-Pack)", "Championship Ball Can", "Dampener & Grip Set", "All-Court Tennis Shoes", "Tour String Reel"],
        "lines": ["Blade 98", "Pro Staff v14", "Pure Aero", "Pure Drive", "Speed MP", "Clash 100", "Prestige Pro", "Ultra 100"],
        "sizes": ["4 1/4 (G2)", "4 3/8 (G3)", "4 1/2 (G4)", "Standard", "72 Balls", "9 Racquets"]
    },
    "Badminton": {
        "items": ["Aero Badminton Racquet", "Feather Shuttlecock (Tube of 12)", "Non-Marking Court Shoes", "Grip Tape Pack", "Thermal 6-Racquet Bag"],
        "lines": ["Astrox 100ZZ", "Nanoflare 800", "Arcsaber 11 Pro", "Duora Z-Strike", "Voltric Z-Force", "Aerobite Pro", "Feather Drive"],
        "sizes": ["3U-G4", "4U-G5", "5U-G6", "Speed 77", "Speed 78", "8", "9", "10"]
    },
    "Running & Athletics": {
        "items": ["Carbon-Plated Marathon Shoes", "Daily Cushion Runners", "Hydration Running Vest", "Reflective Windbreaker", "Compression Recovery Socks"],
        "lines": ["ZoomX Vaporfly 3", "Adizero Adios Pro", "Endorphin Pro", "Novablast 4", "Clifton 9", "Cloudmonster", "Speedcross 6", "Floatride Energy"],
        "sizes": ["7", "8", "8.5", "9", "9.5", "10", "10.5", "11", "11.5", "12"]
    },
    "Gym & Fitness": {
        "items": ["Cast Iron Kettlebell", "Olympic Barbell (20kg)", "Bumper Plate Set", "Resistance Power Bands", "Adjustable Weight Bench", "Weightlifting Belt"],
        "lines": ["Pro Hex", "Olympian Grip", "Iron Core", "Titan Heavy", "Apex Dynamic", "Steel Armor", "Kevlar Pro"],
        "sizes": ["12 kg", "16 kg", "20 kg", "24 kg", "100 kg Set", "Standard", "Medium", "Large"]
    },
    "Athletic Footwear": {
        "items": ["Cross-Training Shoes", "Trail Running Shoes", "Indoor Court Shoes", "Track & Field Spikes", "Recovery Foam Slides"],
        "lines": ["Metcon 9", "Nano X3", "Speedcross Gore-Tex", "Adizero Prime SP", "Pegasus Trail", "Gel-Kayano 30", "Ultraboost Light"],
        "sizes": ["7", "8", "8.5", "9", "9.5", "10", "10.5", "11", "12"]
    },
    "Performance Apparel": {
        "items": ["Compression Dry-Fit T-Shirt", "Thermal Athletic Leggings", "Pro Training Shorts", "Windproof Running Jacket", "Seamless Athlete Tank"],
        "lines": ["HeatGear", "AEROREADY", "Dri-FIT ADV", "Tech Knit", "Iso-Chill", "Motion Pro", "Storm Fighter"],
        "sizes": ["XS", "S", "M", "L", "XL", "XXL"]
    },
    "Outdoor & Adventure": {
        "items": ["Technical Hiking Backpack 50L", "Waterproof Trekking Poles", "Compact 2-Person Tent", "Insulated Hydro Flask 1L", "Tactical Headlamp"],
        "lines": ["Alpine Summit", "Talon Pro", "Trailblazer 60", "Everest Expedition", "Vortex Hydro", "Terra Shield"],
        "sizes": ["40L", "50L", "65L", "Standard", "One Size"]
    },
    "Swimming & Aquatics": {
        "items": ["Mirror Racing Goggles", "Silicone Competition Cap", "Training Kickboard", "Power Paddle Set", "Jammer Swimming Trunks"],
        "lines": ["Fastskin Pure Focus", "Speedo Hyper Elite", "Arena Cobra Ultra", "Aqua Sphere Kayenne", "Vanquisher 2.0"],
        "sizes": ["Youth", "Adult Standard", "28", "30", "32", "34", "36"]
    },
    "Boxing & Combat": {
        "items": ["Genuine Leather Sparring Gloves", "Mexican Style Hand Wraps 180\"", "Heavy Bag 80 lbs", "Curved Punch Mitts Set", "Pro Headgear Guard"],
        "lines": ["Powerlock Pro", "Pro Style Elite", "Hayabusa T3", "Fairtex BGV1", "Twins Special Classic", "Cleto Reyes Pro"],
        "sizes": ["10 oz", "12 oz", "14 oz", "16 oz", "S/M", "L/XL", "One Size"]
    }
}

COLORS_POOL = [
    "Triple Black", "Volt Neon / Cyan", "Pure White / Gold", "Obsidian / Royal Blue",
    "Crimson Red / Black", "Metallic Silver", "Solar Yellow", "Emerald Green", "Carbon Camo"
]

EXISTING_COUNT = Product.objects.count()
TARGET_COUNT = 1020
NEEDED = max(0, TARGET_COUNT - EXISTING_COUNT)

print(f"Current products in database: {EXISTING_COUNT}. Generating {NEEDED} new products...")

created_products = []
images_to_create = []

for i in range(NEEDED):
    cat_name = random.choice(list(PRODUCT_TEMPLATES.keys()))
    cat_obj = categories[cat_name]
    
    brand_name = random.choice(BRAND_NAMES)
    brand_obj = brands[brand_name]
    
    tmpl = PRODUCT_TEMPLATES[cat_name]
    line = random.choice(tmpl["lines"])
    item = random.choice(tmpl["items"])
    edition = random.choice(["v1", "v2", "v3", "Pro", "Elite", "Max", "Ultra", "Tournament Ed.", "2026 Edition", "Carbon Spec", "Prime"])
    
    # Generate unique product title
    product_name = f"{brand_name} {line} {edition} {item} #{EXISTING_COUNT + i + 1}"
    
    # Pricing
    price = Decimal(str(random.choice([29.99, 49.99, 79.99, 99.99, 129.99, 149.99, 179.99, 199.99, 249.99, 299.99, 349.99, 429.99])))
    has_discount = random.random() < 0.45
    discount_price = None
    if has_discount:
        discount_pct = random.choice([10, 15, 20, 25, 30, 35, 40])
        discount_price = round(price * Decimal(str(1 - (discount_pct / 100))), 2)

    # Stock & ratings
    stock = random.choice([0, 2, 4, 8, 12, 18, 25, 40, 60, 90, 120])
    rating = Decimal(str(round(random.uniform(4.0, 5.0), 2)))
    review_count = random.randint(3, 145)
    
    # Sizes & Colors
    available_sizes = random.sample(tmpl["sizes"], k=min(len(tmpl["sizes"]), random.randint(3, 6)))
    available_colors = random.sample(COLORS_POOL, k=random.randint(2, 4))
    
    # Specs
    specifications = {
        "Sport Category": cat_name,
        "Official Brand": brand_name,
        "Technology": f"{brand_name} Pro-Aero Matrix System",
        "Material": random.choice(["Full Carbon Fiber", "Japanese High-Modulus Graphite", "Grade 1 English Willow", "Microfiber Leather", "Dry-FIT Engineered Mesh", "Drop-Stitch Reinforced PVC"]),
        "Weight / Spec": f"{random.randint(220, 980)}g",
        "Certification": "Tournament & Match Grade Certified (2026)",
        "Warranty": "1 Year Manufacturer Guarantee"
    }

    short_desc = f"Engineered for high-intensity {cat_name.lower()} play with responsive performance and pro-grade durability."
    full_desc = (
        f"The {product_name} is purpose-built for competitive tournament athletes demanding maximum speed, precision, and longevity.\n\n"
        f"Key Advantages:\n"
        f"• Advanced {brand_name} performance materials engineered to reduce drag and fatigue.\n"
        f"• Ergonomic athletic contouring delivering immediate matchday comfort.\n"
        f"• Validated under regulation tournament match standards across all playing surfaces.\n"
        f"• Backed by our 30-Day Play Guarantee with complimentary Express Courier dispatch."
    )

    base_slug = slugify(product_name)
    slug = f"{base_slug}-{EXISTING_COUNT + i + 1}"
    sku = f"{cat_name[:3].upper()}-{random.randint(100000, 999999)}"

    prod = Product(
        name=product_name,
        slug=slug,
        sku=sku,
        category=cat_obj,
        brand=brand_obj,
        price=price,
        discount_price=discount_price,
        stock=stock,
        available_sizes=available_sizes,
        available_colors=available_colors,
        specifications=specifications,
        short_description=short_desc,
        description=full_desc,
        is_featured=(i % 15 == 0),
        is_trending=(i % 12 == 0),
        is_new_arrival=(i % 5 == 0),
        is_active=True,
        rating=rating,
        review_count=review_count,
    )
    created_products.append(prod)

# Fast bulk insert products
print("Executing database bulk_create for products...")
inserted = Product.objects.bulk_create(created_products, batch_size=500)
print(f"Successfully inserted {len(inserted)} products!")

# Create Product Images in bulk
print("Attaching high-res product image gallery...")
for prod in inserted:
    cat_title = prod.category.name
    pool = IMAGE_POOLS.get(cat_title, IMAGE_POOLS["Football"])
    primary_url = random.choice(pool)
    secondary_url = random.choice(pool)
    
    images_to_create.append(ProductImage(product=prod, image_url=primary_url, is_thumbnail=True))
    if primary_url != secondary_url:
        images_to_create.append(ProductImage(product=prod, image_url=secondary_url, is_thumbnail=False))

ProductImage.objects.bulk_create(images_to_create, batch_size=1000)
print(f"Attached {len(images_to_create)} product images!")

final_count = Product.objects.count()
print(f"\nALL DONE! Total catalog products in database: {final_count}")
