import os
import sys
import django
from decimal import Decimal
from datetime import datetime, timedelta
import random

# Set up Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.accounts.models import User, Profile, Address
from apps.products.models import Category, Brand, Product, ProductImage, ProductVariant, Review, Coupon
from apps.orders.models import Order, OrderItem, Payment, Cart, Wishlist

def seed_database():
    print("[+] Starting database seeding for Sports E-Commerce...")

    # 1. Create Admin & Test Customers
    admin_user, created = User.objects.get_or_create(
        email='admin@sportsgear.com',
        defaults={
            'username': 'admin',
            'first_name': 'Alex',
            'last_name': 'Vance',
            'phone': '+1 (555) 987-6543',
            'role': 'ADMIN',
            'is_staff': True,
            'is_superuser': True,
        }
    )
    admin_user.set_password('admin123')
    admin_user.save()
    Profile.objects.get_or_create(user=admin_user, defaults={'bio': 'Head of E-Commerce Operations & Inventory'})
    print("[+] Admin user ready: admin@sportsgear.com / admin123")

    customer1, _ = User.objects.get_or_create(
        email='john@example.com',
        defaults={
            'username': 'johndoe',
            'first_name': 'John',
            'last_name': 'Doe',
            'phone': '+1 (555) 123-4567',
            'role': 'CUSTOMER',
        }
    )
    customer1.set_password('customer123')
    customer1.save()
    Profile.objects.get_or_create(user=customer1, defaults={'bio': 'Passionate marathon runner and amateur tennis player', 'gender': 'MALE'})

    # Create addresses for John
    Address.objects.get_or_create(
        user=customer1,
        address_line1='742 Evergreen Terrace',
        city='Springfield',
        state='Oregon',
        pincode='97477',
        country='United States',
        defaults={
            'full_name': 'John Doe',
            'phone': '+1 (555) 123-4567',
            'address_type': 'HOME',
            'is_default': True
        }
    )
    Address.objects.get_or_create(
        user=customer1,
        address_line1='100 Athletic Center Way',
        address_line2='Suite 4B',
        city='Portland',
        state='Oregon',
        pincode='97201',
        country='United States',
        defaults={
            'full_name': 'John Doe (Office)',
            'phone': '+1 (555) 123-8899',
            'address_type': 'WORK',
            'is_default': False
        }
    )

    customer2, _ = User.objects.get_or_create(
        email='sarah@example.com',
        defaults={
            'username': 'sarah_athlete',
            'first_name': 'Sarah',
            'last_name': 'Miller',
            'phone': '+1 (555) 456-7890',
            'role': 'CUSTOMER',
        }
    )
    customer2.set_password('customer123')
    customer2.save()
    Profile.objects.get_or_create(user=customer2, defaults={'bio': 'Gym enthusiast and CrossFit trainer', 'gender': 'FEMALE'})
    print("[+] Customer users ready: john@example.com / customer123, sarah@example.com / customer123")

    # 2. Categories
    categories_data = [
        {
            'name': 'Football',
            'description': 'Professional match balls, firm ground cleats, gloves, and training gear.',
            'image_url': 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&q=80',
            'icon': 'FaFutbol'
        },
        {
            'name': 'Cricket',
            'description': 'English willow bats, protective pads, helmets, leather balls, and kits.',
            'image_url': 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&q=80',
            'icon': 'MdSportsCricket'
        },
        {
            'name': 'Basketball',
            'description': 'High-grip composite leather basketballs, hoops, jerseys, and high-top sneakers.',
            'image_url': 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&q=80',
            'icon': 'FaBasketballBall'
        },
        {
            'name': 'Tennis',
            'description': 'Precision carbon graphite racquets, pressurized balls, grips, and court shoes.',
            'image_url': 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800&q=80',
            'icon': 'MdSportsTennis'
        },
        {
            'name': 'Badminton',
            'description': 'Ultra-light high-tension racquets, goose feather shuttlecocks, and bags.',
            'image_url': 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&q=80',
            'icon': 'GiShuttlecock'
        },
        {
            'name': 'Running',
            'description': 'Engineered cushioning performance running shoes, hydration vests, and GPS belts.',
            'image_url': 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&q=80',
            'icon': 'FaRunning'
        },
        {
            'name': 'Gym & Fitness',
            'description': 'Cast iron dumbbells, resistance bands, powerlifting belts, and home workout gear.',
            'image_url': 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80',
            'icon': 'FaDumbbell'
        },
        {
            'name': 'Sports Shoes',
            'description': 'Elite athletic footwear engineered for turf, court, track, and trail performance.',
            'image_url': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80',
            'icon': 'GiRunningShoe'
        },
        {
            'name': 'Sports Clothing',
            'description': 'Moisture-wicking dri-fit tees, compression shorts, tracksuits, and thermal wear.',
            'image_url': 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80',
            'icon': 'FaTshirt'
        },
        {
            'name': 'Sports Accessories',
            'description': 'Stainless steel shaker bottles, gym duffel bags, sweatbands, and sports tape.',
            'image_url': 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80',
            'icon': 'FaShoppingBag'
        },
        {
            'name': 'Swimming',
            'description': 'Anti-fog competition goggles, silicone caps, kickboards, and chlorine-resistant swimwear.',
            'image_url': 'https://images.unsplash.com/photo-1600965962102-9d260a71890d?w=800&q=80',
            'icon': 'FaSwimmer'
        },
        {
            'name': 'Outdoor Sports',
            'description': 'Trekking backpacks, lightweight camping tents, hydration bladders, and trail poles.',
            'image_url': 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?w=800&q=80',
            'icon': 'FaHiking'
        },
    ]

    cat_map = {}
    for cdata in categories_data:
        cat, _ = Category.objects.get_or_create(
            name=cdata['name'],
            defaults={
                'description': cdata['description'],
                'image_url': cdata['image_url'],
                'icon': cdata['icon'],
                'is_active': True
            }
        )
        cat_map[cdata['name']] = cat
    print(f"[+] {len(cat_map)} categories created.")

    # 3. Brands
    brands_data = [
        {'name': 'Nike', 'description': 'Just Do It. World leader in athletic footwear, apparel, and equipment.', 'is_featured': True, 'logo_url': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200&q=80'},
        {'name': 'Adidas', 'description': 'Impossible is Nothing. Premium football, running, and athletic wear.', 'is_featured': True, 'logo_url': 'https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=200&q=80'},
        {'name': 'Puma', 'description': 'Forever Faster. Leading innovator in speed cleats and streetwear.', 'is_featured': True, 'logo_url': 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=200&q=80'},
        {'name': 'Wilson', 'description': 'The official ball of champions in Tennis, Basketball, and Football.', 'is_featured': True, 'logo_url': 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=200&q=80'},
        {'name': 'Under Armour', 'description': 'Empowering athletes with high performance moisture-wicking apparel.', 'is_featured': True, 'logo_url': 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=200&q=80'},
        {'name': 'Yonex', 'description': 'World #1 in badminton & tennis racquets precision engineering.', 'is_featured': True, 'logo_url': 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=200&q=80'},
        {'name': 'Asics', 'description': 'Sound Mind, Sound Body. GEL-cushioning runners and court shoes.', 'is_featured': False, 'logo_url': 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=200&q=80'},
        {'name': 'Spalding', 'description': 'True to the Game. Legendary basketballs and arena systems.', 'is_featured': False, 'logo_url': 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=200&q=80'},
    ]

    brand_map = {}
    for bdata in brands_data:
        brand, _ = Brand.objects.get_or_create(
            name=bdata['name'],
            defaults={
                'description': bdata['description'],
                'is_featured': bdata['is_featured'],
                'logo_url': bdata['logo_url']
            }
        )
        brand_map[bdata['name']] = brand
    print(f"[+] {len(brand_map)} brands created.")

    # 4. Coupons
    coupons_data = [
        {'code': 'SPORT20', 'discount_type': 'PERCENTAGE', 'discount_value': Decimal('20.00'), 'min_order_amount': Decimal('40.00'), 'max_discount': Decimal('50.00'), 'usage_limit': 500, 'is_active': True},
        {'code': 'SUMMER50', 'discount_type': 'FIXED', 'discount_value': Decimal('50.00'), 'min_order_amount': Decimal('150.00'), 'max_discount': None, 'usage_limit': 200, 'is_active': True},
        {'code': 'WELCOME10', 'discount_type': 'PERCENTAGE', 'discount_value': Decimal('10.00'), 'min_order_amount': Decimal('20.00'), 'max_discount': Decimal('30.00'), 'usage_limit': 1000, 'is_active': True},
        {'code': 'PROGEAR', 'discount_type': 'PERCENTAGE', 'discount_value': Decimal('15.00'), 'min_order_amount': Decimal('60.00'), 'max_discount': Decimal('100.00'), 'usage_limit': 300, 'is_active': True},
    ]

    for c in coupons_data:
        Coupon.objects.get_or_create(
            code=c['code'],
            defaults={
                'discount_type': c['discount_type'],
                'discount_value': c['discount_value'],
                'min_order_amount': c['min_order_amount'],
                'max_discount': c['max_discount'],
                'usage_limit': c['usage_limit'],
                'is_active': c['is_active'],
                'start_date': datetime.now() - timedelta(days=10),
                'expiry_date': datetime.now() + timedelta(days=90)
            }
        )
    print("[+] Coupons created.")

    # 5. Products Data
    products_seed = [
        # Football
        {
            'name': 'Nike Phantom GX II Elite FG Cleats',
            'category': 'Football',
            'brand': 'Nike',
            'price': Decimal('275.00'),
            'discount_price': Decimal('239.99'),
            'stock': 24,
            'description': 'Engineered for pinpoint match winners. The Nike Phantom GX II Elite FG features revolutionary Gripknit material covering the striking area for exceptional touch in wet or dry conditions. Cyclone 360 traction pattern helps you make quick, unhesitating moves.',
            'short_description': 'Elite firm-ground soccer cleats with Gripknit precision upper and Cyclone 360 plate.',
            'available_sizes': ['7', '8', '8.5', '9', '9.5', '10', '10.5', '11', '12'],
            'available_colors': ['Volt Green', 'Hyper Turquoise', 'Pitch Black'],
            'specifications': {'Ground Type': 'Firm Ground (FG)', 'Upper Material': 'Nike Gripknit', 'Insole': 'Cushioned Foam', 'Weight': '210g'},
            'is_featured': True,
            'is_trending': True,
            'is_new_arrival': True,
            'images': [
                'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=800&q=80',
                'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80',
                'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&q=80'
            ]
        },
        {
            'name': 'Adidas FIFA World Cup Pro Official Match Ball',
            'category': 'Football',
            'brand': 'Adidas',
            'price': Decimal('165.00'),
            'discount_price': Decimal('139.00'),
            'stock': 45,
            'description': 'Thermal-bonded seamless surface provides more predictable trajectory, better touch, and lower water uptake. FIFA Quality Pro certified for top international competition.',
            'short_description': 'Seamless thermally bonded match ball with FIFA Quality Pro certification.',
            'available_sizes': ['Size 5 (Official)', 'Size 4 (Youth)'],
            'available_colors': ['White/Solar Red', 'Metallic Gold/Black'],
            'specifications': {'Construction': 'Thermally Bonded Seamless', 'Certification': 'FIFA Quality Pro', 'Bladder': 'Butyl Rubber', 'Material': '100% Polyurethane'},
            'is_featured': True,
            'is_trending': True,
            'is_new_arrival': False,
            'images': [
                'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&q=80',
                'https://images.unsplash.com/photo-1614632537423-1e6c2e7e0aab?w=800&q=80'
            ]
        },
        {
            'name': 'Puma Future 7 Ultimate FG/AG Football Boots',
            'category': 'Football',
            'brand': 'Puma',
            'price': Decimal('220.00'),
            'discount_price': Decimal('185.00'),
            'stock': 18,
            'description': 'Re-engineered FUZIONFIT360 dual mesh upper combines PWRTAPE support with stretch knit for 360-degree freedom. Dynamic Motion System outsole provides stability.',
            'short_description': 'FUZIONFIT360 upper soccer cleats for firm and artificial grass.',
            'available_sizes': ['8', '8.5', '9', '9.5', '10', '11'],
            'available_colors': ['Electric Lime', 'Sunset Glow', 'Blackout'],
            'specifications': {'Outsole': 'Dynamic Motion System', 'Upper': 'FUZIONFIT360 + PWRTAPE', 'Surface': 'FG/AG Dual'},
            'is_featured': False,
            'is_trending': True,
            'is_new_arrival': True,
            'images': [
                'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800&q=80',
                'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=800&q=80'
            ]
        },

        # Basketball
        {
            'name': 'Wilson Evolution Game Indoor Basketball',
            'category': 'Basketball',
            'brand': 'Wilson',
            'price': Decimal('89.95'),
            'discount_price': Decimal('79.99'),
            'stock': 50,
            'description': 'The #1 indoor game basketball in America. Signature EVO feel from the microfiber composite cover with pebbled composite channels provides maximum moisture control and grip.',
            'short_description': 'Microfiber composite indoor basketball with patented Cushion Core technology.',
            'available_sizes': ['Official Size 7 (29.5")', 'Intermediate Size 6 (28.5")'],
            'available_colors': ['Classic Amber', 'Dark Navy/Gold'],
            'specifications': {'Cover': 'Microfiber Composite Leather', 'Channel Construction': 'Laid-in Composite', 'Core': 'Cushion Core Technology'},
            'is_featured': True,
            'is_trending': True,
            'is_new_arrival': False,
            'images': [
                'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&q=80',
                'https://images.unsplash.com/photo-1519861531473-9200262188bf?w=800&q=80'
            ]
        },
        {
            'name': 'Nike Air Zoom G.T. Cut 3 Basketball Shoes',
            'category': 'Basketball',
            'brand': 'Nike',
            'price': Decimal('190.00'),
            'discount_price': Decimal('169.99'),
            'stock': 32,
            'description': 'Built for players who create separation in a heartbeat. First basketball shoe featuring full-length ZoomX foam for unprecedented responsiveness and instant energy return.',
            'short_description': 'Full-length ZoomX foam high performance court sneakers.',
            'available_sizes': ['8', '9', '9.5', '10', '10.5', '11', '11.5', '12', '13'],
            'available_colors': ['Summit White/Picante Red', 'Triple Black', 'Cyber Neon'],
            'specifications': {'Cushioning': 'Full-length ZoomX Foam', 'Traction': 'Modified Herringbone', 'Weight': '370g'},
            'is_featured': True,
            'is_trending': True,
            'is_new_arrival': True,
            'images': [
                'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=800&q=80',
                'https://images.unsplash.com/photo-1579338559194-a162d19bf842?w=800&q=80'
            ]
        },

        # Tennis
        {
            'name': 'Wilson Pro Staff 97 v14 Tennis Racquet',
            'category': 'Tennis',
            'brand': 'Wilson',
            'price': Decimal('279.00'),
            'discount_price': Decimal('249.00'),
            'stock': 20,
            'description': 'Precision crafted for advanced competitors who prioritize pinpoint control and laser-accurate shotmaking. Braid 45 construction arranges double-braided fibers at 45-degree angles for superior pocketing feel.',
            'short_description': 'Pro-level carbon graphite tennis racquet with Paradigm Bending technology.',
            'available_sizes': ['Grip 2 (4 1/4")', 'Grip 3 (4 3/8")', 'Grip 4 (4 1/2")'],
            'available_colors': ['Copper Bronze', 'Matte Black'],
            'specifications': {'Head Size': '97 sq in', 'Strung Weight': '332g', 'Balance': '7 pts HL', 'String Pattern': '16x19'},
            'is_featured': True,
            'is_trending': False,
            'is_new_arrival': True,
            'images': [
                'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800&q=80',
                'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=800&q=80'
            ]
        },
        {
            'name': 'Wilson US Open Extra Duty Tennis Balls (4-Can Pack)',
            'category': 'Tennis',
            'brand': 'Wilson',
            'price': Decimal('24.99'),
            'discount_price': Decimal('19.99'),
            'stock': 120,
            'description': 'The official ball of the US Open since 1978. Premium high-grade woven felt delivers unmatched consistency and durability on hard court surfaces.',
            'short_description': '4 Cans (12 Balls) of official ITF tournament certified tennis balls.',
            'available_sizes': ['4-Can Pack (12 Balls)', 'Case of 24 Cans'],
            'available_colors': ['Optic Yellow'],
            'specifications': {'Surface': 'Hard Court Extra Duty', 'Count': '12 Balls Total', 'Felt': 'Woven Wool & Synthetic'},
            'is_featured': False,
            'is_trending': True,
            'is_new_arrival': False,
            'images': [
                'https://images.unsplash.com/photo-1530915365347-e35b7596ba53?w=800&q=80'
            ]
        },

        # Badminton
        {
            'name': 'Yonex Astrox 88D Pro Graphite Badminton Racquet',
            'category': 'Badminton',
            'brand': 'Yonex',
            'price': Decimal('249.99'),
            'discount_price': Decimal('219.00'),
            'stock': 15,
            'description': 'Engineered for ferocious backcourt power smashers. Rotational Generator System balances weight throughout the frame for smooth, rapid transitions and lethal downward smash angles.',
            'short_description': 'Head-heavy badminton racquet with Namd revolutionary graphite shaft.',
            'available_sizes': ['3U (88g) G5', '4U (83g) G5'],
            'available_colors': ['Camel Gold / Black', 'Emerald Green'],
            'specifications': {'Flex': 'Stiff', 'Frame': 'HM Graphite + VOLUME CUT RESIN', 'Tension': '20-28 lbs'},
            'is_featured': True,
            'is_trending': True,
            'is_new_arrival': True,
            'images': [
                'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&q=80',
                'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?w=800&q=80'
            ]
        },

        # Running & Shoes
        {
            'name': 'Nike Invincible 3 Max Cushion Running Shoes',
            'category': 'Running',
            'brand': 'Nike',
            'price': Decimal('180.00'),
            'discount_price': Decimal('154.99'),
            'stock': 40,
            'description': 'With maximum cushioning to support every mile, the Nike Invincible 3 gives you our highest level of comfort underfoot to help you stay on your feet today, tomorrow and beyond. Rocker-shaped ZoomX foam absorbs heavy impacts.',
            'short_description': 'Ultra-cushioned marathon road running shoes with responsive ZoomX foam.',
            'available_sizes': ['7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '12'],
            'available_colors': ['Pure Platinum/Cobalt', 'Total Orange/White', 'Triple Black'],
            'specifications': {'Drop': '9mm', 'Stack Height': '40mm Heel / 31mm Forefoot', 'Arch': 'High to Neutral', 'Weight': '310g'},
            'is_featured': True,
            'is_trending': True,
            'is_new_arrival': True,
            'images': [
                'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80',
                'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&q=80',
                'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&q=80'
            ]
        },
        {
            'name': 'Asics GEL-Kayano 30 Stability Running Shoes',
            'category': 'Running',
            'brand': 'Asics',
            'price': Decimal('160.00'),
            'discount_price': Decimal('139.99'),
            'stock': 28,
            'description': 'Revolutionary 4D GUIDANCE SYSTEM provides adaptive stability for runners requiring overpronation support. PureGEL technology in the rearfoot delivers softer landings.',
            'short_description': 'Adaptive stability premium long-distance running trainer.',
            'available_sizes': ['8', '8.5', '9', '9.5', '10', '10.5', '11', '11.5', '12'],
            'available_colors': ['French Blue/Glow Yellow', 'Black/Pure Silver'],
            'specifications': {'Stability': '4D Guidance System', 'Cushioning': 'FF BLAST PLUS ECO + PureGEL', 'Drop': '10mm'},
            'is_featured': False,
            'is_trending': True,
            'is_new_arrival': False,
            'images': [
                'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&q=80',
                'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80'
            ]
        },

        # Gym & Fitness
        {
            'name': 'Pro Hex Cast Iron Dumbbell Set (5kg - 25kg)',
            'category': 'Gym & Fitness',
            'brand': 'Under Armour',
            'price': Decimal('349.99'),
            'discount_price': Decimal('299.00'),
            'stock': 12,
            'description': 'Heavy-duty solid cast iron encased in premium vulcanized rubber to minimize floor noise and prevent chipping. Anti-roll hexagonal shape with knurled ergonomic chrome steel handles.',
            'short_description': 'Commercial grade rubber hex dumbbells with diamond knurl grips.',
            'available_sizes': ['Pairs: 5kg, 10kg, 15kg', 'Pairs: 10kg, 15kg, 20kg', 'Pairs: 15kg, 20kg, 25kg'],
            'available_colors': ['Matte Black/Steel'],
            'specifications': {'Material': 'ASTM A48 Class 20 Cast Iron + Virgin Rubber', 'Handle': 'Hard Chrome Ergo Diamond Knurl', 'Warranty': '3 Years'},
            'is_featured': True,
            'is_trending': False,
            'is_new_arrival': True,
            'images': [
                'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&q=80',
                'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80'
            ]
        },
        {
            'name': 'Under Armour HeatGear Compression Long-Sleeve Shirt',
            'category': 'Sports Clothing',
            'brand': 'Under Armour',
            'price': Decimal('45.00'),
            'discount_price': Decimal('34.99'),
            'stock': 65,
            'description': 'HeatGear fabric delivers ultra-tight second-skin compression without sacrificing mobility. Strategic mesh underarm panels promote airflow and dry sweat rapidly.',
            'short_description': 'Ultralight performance compression base layer shirt.',
            'available_sizes': ['S', 'M', 'L', 'XL', '2XL'],
            'available_colors': ['Pitch Black', 'Midnight Navy', 'Steel Gray', 'Royal Red'],
            'specifications': {'Fabric': '84% Polyester / 16% Elastane', 'Fit': 'Ultra-tight compression', 'Technology': '4-Way Stretch + Anti-Odor'},
            'is_featured': False,
            'is_trending': True,
            'is_new_arrival': False,
            'images': [
                'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80',
                'https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=800&q=80'
            ]
        },

        # Cricket
        {
            'name': 'SS Master 7000 Grade 1 English Willow Cricket Bat',
            'category': 'Cricket',
            'brand': 'Puma',
            'price': Decimal('399.00'),
            'discount_price': Decimal('349.99'),
            'stock': 8,
            'description': 'Handcrafted from reserve Grade 1 unbleached English Willow. Massive edges and expanded sweet spot balanced for feather-light pick-up and explosive stroke play.',
            'short_description': 'Professional Grade 1 hand-selected English Willow match bat.',
            'available_sizes': ['Short Handle (SH)', 'Long Handle (LH)'],
            'available_colors': ['Natural Willow/Blue Grip', 'Natural Willow/Red Grip'],
            'specifications': {'Willow': 'Grade 1 English Willow', 'Weight': '2lb 8oz - 2lb 10oz', 'Grains': '8-12 Straight Grains', 'Profile': 'Mid-to-Low Sweet Spot'},
            'is_featured': True,
            'is_trending': True,
            'is_new_arrival': True,
            'images': [
                'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&q=80',
                'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=800&q=80'
            ]
        },

        # Sports Accessories
        {
            'name': 'Nike Elite Pro 32L Ventilated Basketball Duffel Backpack',
            'category': 'Sports Accessories',
            'brand': 'Nike',
            'price': Decimal('85.00'),
            'discount_price': Decimal('69.99'),
            'stock': 35,
            'description': 'Duffel-like opening gives you easy access to gear on the go. Dedicated ventilated compartment stores shoes up to size 15, plus padded laptop sleeve and foil-lined hydration pocket.',
            'short_description': '32-liter basketball duffel bag with shoe tunnel and Max Air straps.',
            'available_sizes': ['Standard 32L'],
            'available_colors': ['Black/Metallic Gold', 'Navy Blue/White', 'Desert Camo'],
            'specifications': {'Capacity': '32 Liters', 'Dimensions': '19" H x 11" W x 9" D', 'Material': '100% Polyester with water-resistant base'},
            'is_featured': False,
            'is_trending': True,
            'is_new_arrival': False,
            'images': [
                'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80',
                'https://images.unsplash.com/photo-1546938576-6e6a64f317cc?w=800&q=80'
            ]
        },

        # Outdoor
        {
            'name': 'The North Face Trail Peak 35L Alpine Hydration Pack',
            'category': 'Outdoor Sports',
            'brand': 'Under Armour',
            'price': Decimal('149.00'),
            'discount_price': Decimal('124.99'),
            'stock': 4, # low stock demonstration
            'description': 'Lightweight alpine trekking pack with internal frame and NextVent suspended mesh back panel. Features integrated rain cover, trekking pole loops, and 3L reservoir sleeve.',
            'short_description': '35L lightweight breathable alpine hiking pack with rain cover.',
            'available_sizes': ['S/M (Torso 16-19")', 'L/XL (Torso 18-21")'],
            'available_colors': ['Pine Green', 'Trench Orange', 'Asphalt Charcoal'],
            'specifications': {'Capacity': '35L', 'Weight': '980g', 'Suspension': 'NextVent Breathable Frame'},
            'is_featured': True,
            'is_trending': False,
            'is_new_arrival': True,
            'images': [
                'https://images.unsplash.com/photo-1510312305653-8ed496efae75?w=800&q=80',
                'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'
            ]
        },
    ]

    created_products = []
    for pdata in products_seed:
        cat = cat_map.get(pdata['category'])
        brand = brand_map.get(pdata['brand'])
        images = pdata.pop('images', [])

        prod, created = Product.objects.get_or_create(
            name=pdata['name'],
            defaults={
                'category': cat,
                'brand': brand,
                'price': pdata['price'],
                'discount_price': pdata['discount_price'],
                'stock': pdata['stock'],
                'description': pdata['description'],
                'short_description': pdata['short_description'],
                'available_sizes': pdata['available_sizes'],
                'available_colors': pdata['available_colors'],
                'specifications': pdata['specifications'],
                'is_featured': pdata['is_featured'],
                'is_trending': pdata['is_trending'],
                'is_new_arrival': pdata['is_new_arrival'],
                'is_active': True,
            }
        )

        if images:
            for idx, img_url in enumerate(images):
                ProductImage.objects.get_or_create(
                    product=prod,
                    image_url=img_url,
                    defaults={
                        'is_thumbnail': (idx == 0),
                        'display_order': idx,
                        'alt_text': prod.name
                    }
                )

        # Create sample variants
        for size in prod.available_sizes[:3]:
            for col in prod.available_colors[:2]:
                ProductVariant.objects.get_or_create(
                    product=prod,
                    size=size,
                    color=col,
                    defaults={'stock': random.randint(3, 15)}
                )

        created_products.append(prod)

    print(f"[+] {len(created_products)} products seeded with images and variants.")

    # 6. Sample Reviews
    sample_reviews = [
        {'rating': 5, 'title': 'Absolute game changer!', 'comment': 'The grip and responsiveness are unmatched. Played 3 matches so far and zero blistering. High quality gear.'},
        {'rating': 5, 'title': 'Super comfortable and lightweight', 'comment': 'Arrived in 2 days. The build quality exceeded my expectations. Will definitely order again.'},
        {'rating': 4, 'title': 'Great performance, snug fit', 'comment': 'Fits true to size, slightly tight around the arch at first but softened up nicely after one training session.'},
        {'rating': 5, 'title': 'Best purchase this season', 'comment': 'Exceptional build, looks stunning in person and performs at tournament grade.'},
    ]

    for p in created_products:
        # Add 1-3 reviews per product
        num_revs = random.randint(1, 3)
        for i in range(num_revs):
            r_user = customer1 if i % 2 == 0 else customer2
            r_data = random.choice(sample_reviews)
            Review.objects.get_or_create(
                product=p,
                user=r_user,
                defaults={
                    'rating': r_data['rating'],
                    'title': r_data['title'],
                    'comment': r_data['comment'],
                    'is_approved': True,
                    'created_at': datetime.now() - timedelta(days=random.randint(1, 40))
                }
            )
        p.update_rating_stats()

    print("[+] Product reviews and ratings updated.")

    # 7. Sample Orders for Customer & Dashboard Analytics
    statuses = ['Delivered', 'Shipped', 'Processing', 'Confirmed', 'Out for Delivery']
    for idx, (user, st) in enumerate([(customer1, 'Delivered'), (customer1, 'Shipped'), (customer2, 'Processing'), (customer1, 'Delivered'), (customer2, 'Confirmed')]):
        sample_prod = created_products[idx % len(created_products)]
        qty = random.randint(1, 2)
        unit_p = sample_prod.final_price
        subtotal = unit_p * qty
        tax = round(float(subtotal) * 0.05, 2)
        shipping = 0.00 if subtotal > 50 else 5.99
        total = float(subtotal) + tax + shipping

        order = Order.objects.create(
            user=user,
            full_name=f"{user.first_name} {user.last_name}",
            email=user.email,
            phone=user.phone or '+1 (555) 123-4567',
            shipping_address_data={
                'full_name': f"{user.first_name} {user.last_name}",
                'phone': user.phone or '+1 (555) 123-4567',
                'address_line1': '742 Evergreen Terrace',
                'city': 'Springfield',
                'state': 'Oregon',
                'pincode': '97477',
                'country': 'United States'
            },
            order_status=st,
            payment_status='Paid',
            payment_method=random.choice(['Razorpay', 'Stripe', 'COD']),
            subtotal=subtotal,
            discount_amount=Decimal('0.00'),
            shipping_fee=Decimal(str(shipping)),
            tax_amount=Decimal(str(tax)),
            total_amount=Decimal(str(total)),
            tracking_number=f"TRK-SPORTS{random.randint(100000, 999999)}",
            created_at=datetime.now() - timedelta(days=random.randint(2, 60))
        )

        OrderItem.objects.create(
            order=order,
            product=sample_prod,
            product_name=sample_prod.name,
            product_image=sample_prod.primary_image,
            size=sample_prod.available_sizes[0] if sample_prod.available_sizes else 'Standard',
            color=sample_prod.available_colors[0] if sample_prod.available_colors else 'Default',
            unit_price=unit_p,
            quantity=qty,
            total_price=subtotal
        )

        Payment.objects.create(
            order=order,
            payment_method=order.payment_method,
            transaction_id=f"TXN-{order.order_number}",
            amount=order.total_amount,
            status='Completed'
        )

    print("[+] Sample orders & payments populated.")
    print("[SUCCESS] Database seeding completed successfully!")

if __name__ == '__main__':
    seed_database()
