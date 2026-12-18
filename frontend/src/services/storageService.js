import { site } from '../config/site'

const KEYS = {
  USERS: 'fg_users',
  CREDENTIALS: 'fg_credentials',
  USER: 'user',
  TOKEN: 'fg_token',
  ORDERS: 'orders',
  COUPONS: 'fg_coupons',
  REVIEWS: 'fg_reviews',
  QUESTIONS: 'fg_questions',
  BANNERS: 'fg_banners',
  SETTINGS: 'fg_site_settings',
  PRODUCT_OVERRIDES: 'fg_product_overrides',
  CATEGORY_OVERRIDES: 'fg_category_overrides',
  SEEDED: 'fg_seeded_v1',
}

export const readStorage = (key, fallback = null) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore quota errors
  }
}

export const removeStorage = (key) => {
  try {
    localStorage.removeItem(key)
  } catch {
    // ignore
  }
}

/** Deterministic lightweight password hash for frontend auth simulation. */
export const hashPassword = (password = '') => {
  let hash = 5381
  const salted = `fg_bd_salt::${password}`
  for (let i = 0; i < salted.length; i += 1) {
    hash = (hash * 33) ^ salted.charCodeAt(i)
  }
  return `fg_${(hash >>> 0).toString(16)}`
}

const daysAgoIso = (days) => {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d.toISOString()
}

const formatDisplayDate = (iso) =>
  new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

/**
 * Seeds initial realistic collections once so Customer & Admin dashboards
 * share real, interconnected records on first launch.
 */
export const ensureSeededStorage = () => {
  const existingSettings = readStorage(KEYS.SETTINGS, null)
  if (existingSettings) {
    const needsPhoneSync = existingSettings.contactPhone === '+880 1700-000000'
    const needsEmailSync = existingSettings.contactEmail === 'support@fungearbd.com'
    const needsAddressSync =
      existingSettings.contactAddress === 'Level 4, Rahman Plaza, Dhanmondi 27, Dhaka 1209, Bangladesh'
    const needsWhatsappSync = existingSettings.whatsappNumber === '8801700000000'
    if (needsPhoneSync || needsEmailSync || needsAddressSync || needsWhatsappSync) {
      writeStorage(KEYS.SETTINGS, {
        ...existingSettings,
        ...(needsPhoneSync ? { contactPhone: site.contact.phone } : {}),
        ...(needsEmailSync ? { contactEmail: site.contact.email } : {}),
        ...(needsAddressSync ? { contactAddress: site.contact.address } : {}),
        ...(needsWhatsappSync ? { whatsappNumber: site.whatsapp.number } : {}),
      })
    }
  }

  if (readStorage(KEYS.SEEDED, false)) return

  const p = (idx) => ({ id: idx + 1, name: '', price: 0, image: '' })

  const users = [
    {
      id: 'usr-cust-1',
      name: 'Tanvir Ahmed',
      email: 'customer@fungearbd.com',
      phone: '+880 1712-345678',
      role: 'customer',
      status: 'active',
      bio: 'Tech enthusiast & gamer from Dhaka.',
      joinedAt: daysAgoIso(95),
      addresses: [
        {
          id: 'addr-cust-1a',
          label: 'Home',
          fullName: 'Tanvir Ahmed',
          phone: '+880 1712-345678',
          address: 'House 18, Road 7, Sector 4',
          area: 'Uttara',
          city: 'Dhaka',
          postalCode: '1230',
          isDefault: true,
        },
        {
          id: 'addr-cust-1b',
          label: 'Office',
          fullName: 'Tanvir Ahmed',
          phone: '+880 1712-345678',
          address: 'Floor 6, Kemal Ataturk Avenue',
          area: 'Banani',
          city: 'Dhaka',
          postalCode: '1213',
          isDefault: false,
        },
      ],
    },
    {
      id: 'usr-cust-2',
      name: 'Nusrat Jahan',
      email: 'nusrat@fungearbd.com',
      phone: '+880 1811-223344',
      role: 'customer',
      status: 'active',
      bio: '',
      joinedAt: daysAgoIso(62),
      addresses: [
        {
          id: 'addr-cust-2a',
          label: 'Home',
          fullName: 'Nusrat Jahan',
          phone: '+880 1811-223344',
          address: 'Flat 4B, Nasirabad Housing Society',
          area: 'Nasirabad',
          city: 'Chattogram',
          postalCode: '4000',
          isDefault: true,
        },
      ],
    },
    {
      id: 'usr-cust-3',
      name: 'Rakib Hasan',
      email: 'rakib@fungearbd.com',
      phone: '+880 1911-556677',
      role: 'customer',
      status: 'active',
      bio: '',
      joinedAt: daysAgoIso(34),
      addresses: [
        {
          id: 'addr-cust-3a',
          label: 'Home',
          fullName: 'Rakib Hasan',
          phone: '+880 1911-556677',
          address: '24 Zindabazar Main Road',
          area: 'Zindabazar',
          city: 'Sylhet',
          postalCode: '3100',
          isDefault: true,
        },
      ],
    },
    {
      id: 'usr-cust-4',
      name: 'Sadia Islam',
      email: 'sadia@fungearbd.com',
      phone: '+880 1612-889900',
      role: 'customer',
      status: 'active',
      bio: '',
      joinedAt: daysAgoIso(14),
      addresses: [],
    },
  ]

  const credentials = {
    'customer@fungearbd.com': hashPassword('Customer@123'),
    'nusrat@fungearbd.com': hashPassword('Customer@123'),
    'rakib@fungearbd.com': hashPassword('Customer@123'),
    'sadia@fungearbd.com': hashPassword('Customer@123'),
  }

  const existingOrders = readStorage(KEYS.ORDERS, [])
  const buildOrder = ({
    id,
    userId,
    customerName,
    customerEmail,
    phone,
    city,
    area,
    address,
    items,
    status,
    payment,
    paymentStatus,
    daysAgo,
    trackingNumber,
    discount = 0,
    couponCode = '',
  }) => {
    const createdAt = daysAgoIso(daysAgo)
    const subtotal = items.reduce((s, i) => s + Number(i.price) * Number(i.qty), 0)
    const shippingFee = subtotal >= site.shipping.freeThreshold ? 0 : site.shipping.flatRate
    const total = Math.max(0, subtotal - discount + shippingFee)
    const steps = ['Pending', 'Processing', 'Shipped', 'Delivered']
    const reached = status === 'Cancelled' ? 1 : Math.max(1, steps.indexOf(status) + 1)
    const timeline = steps.slice(0, reached).map((st, idx) => ({
      status: st,
      date: formatDisplayDate(daysAgoIso(Math.max(0, daysAgo - idx))),
      note:
        st === 'Pending'
          ? 'Order placed and awaiting confirmation.'
          : st === 'Processing'
          ? 'Order confirmed and packed at FunGearBD hub.'
          : st === 'Shipped'
          ? `Dispatched via Steadfast Courier (${trackingNumber}).`
          : 'Package delivered to customer.',
    }))
    if (status === 'Cancelled') {
      timeline.push({
        status: 'Cancelled',
        date: formatDisplayDate(daysAgoIso(Math.max(0, daysAgo - 1))),
        note: 'Order cancelled.',
      })
    }
    return {
      id,
      userId,
      customerName,
      customerEmail,
      createdAt,
      date: formatDisplayDate(createdAt),
      status,
      trackingNumber,
      items: items.map((i) => ({ ...i })),
      subtotal,
      discount,
      couponCode,
      shippingFee,
      total,
      payment,
      paymentStatus,
      transactionId: payment === 'cod' ? `COD-${id.slice(-5)}` : `TXN-${id.slice(-6)}`,
      shipping: {
        firstName: customerName.split(' ')[0],
        lastName: customerName.split(' ').slice(1).join(' ') || 'User',
        email: customerEmail,
        phone,
        address,
        area,
        city,
        payment,
      },
      timeline,
    }
  }

  const seededOrders = [
    buildOrder({
      id: 'ORD-104821',
      userId: 'usr-cust-1',
      customerName: 'Tanvir Ahmed',
      customerEmail: 'customer@fungearbd.com',
      phone: '+880 1712-345678',
      address: 'House 18, Road 7, Sector 4',
      area: 'Uttara',
      city: 'Dhaka',
      items: [{ ...p(0), qty: 1 }, { ...p(2), qty: 2 }],
      status: 'Delivered',
      payment: 'bkash',
      paymentStatus: 'Paid',
      daysAgo: 18,
      trackingNumber: 'SF-BD-884210',
      discount: 200,
      couponCode: 'WELCOME200',
    }),
    buildOrder({
      id: 'ORD-104905',
      userId: 'usr-cust-1',
      customerName: 'Tanvir Ahmed',
      customerEmail: 'customer@fungearbd.com',
      phone: '+880 1712-345678',
      address: 'Floor 6, Kemal Ataturk Avenue',
      area: 'Banani',
      city: 'Dhaka',
      items: [{ ...p(4), qty: 1 }],
      status: 'Shipped',
      payment: 'card',
      paymentStatus: 'Paid',
      daysAgo: 3,
      trackingNumber: 'SF-BD-991420',
    }),
    buildOrder({
      id: 'ORD-104933',
      userId: 'usr-cust-1',
      customerName: 'Tanvir Ahmed',
      customerEmail: 'customer@fungearbd.com',
      phone: '+880 1712-345678',
      address: 'House 18, Road 7, Sector 4',
      area: 'Uttara',
      city: 'Dhaka',
      items: [{ ...p(1), qty: 1 }],
      status: 'Processing',
      payment: 'cod',
      paymentStatus: 'Pending',
      daysAgo: 1,
      trackingNumber: 'SF-BD-995812',
    }),
    buildOrder({
      id: 'ORD-104790',
      userId: 'usr-cust-2',
      customerName: 'Nusrat Jahan',
      customerEmail: 'nusrat@fungearbd.com',
      phone: '+880 1811-223344',
      address: 'Flat 4B, Nasirabad Housing Society',
      area: 'Nasirabad',
      city: 'Chattogram',
      items: [{ ...p(5), qty: 1 }, { ...p(6), qty: 1 }],
      status: 'Delivered',
      payment: 'nagad',
      paymentStatus: 'Paid',
      daysAgo: 26,
      trackingNumber: 'SF-BD-772310',
    }),
    buildOrder({
      id: 'ORD-104912',
      userId: 'usr-cust-3',
      customerName: 'Rakib Hasan',
      customerEmail: 'rakib@fungearbd.com',
      phone: '+880 1911-556677',
      address: '24 Zindabazar Main Road',
      area: 'Zindabazar',
      city: 'Sylhet',
      items: [{ ...p(3), qty: 2 }],
      status: 'Pending',
      payment: 'bkash',
      paymentStatus: 'Paid',
      daysAgo: 0,
      trackingNumber: 'SF-BD-996104',
    }),
    buildOrder({
      id: 'ORD-104850',
      userId: 'usr-cust-4',
      customerName: 'Sadia Islam',
      customerEmail: 'sadia@fungearbd.com',
      phone: '+880 1612-889900',
      address: 'Road 12, Dhanmondi',
      area: 'Dhanmondi',
      city: 'Dhaka',
      items: [{ ...p(7), qty: 1 }],
      status: 'Cancelled',
      payment: 'card',
      paymentStatus: 'Refunded',
      daysAgo: 9,
      trackingNumber: 'SF-BD-912045',
    }),
  ]

  const coupons = [
    {
      id: 'cpn-1',
      code: 'FUNGEAR10',
      type: 'percent',
      value: 10,
      minOrder: 1000,
      maxUses: 200,
      usedCount: 24,
      expiresAt: '2027-12-31',
      active: true,
      description: '10% off on orders above ৳1,000',
    },
    {
      id: 'cpn-2',
      code: 'WELCOME200',
      type: 'fixed',
      value: 200,
      minOrder: 1500,
      maxUses: 500,
      usedCount: 68,
      expiresAt: '2027-12-31',
      active: true,
      description: 'Flat ৳200 off for orders over ৳1,500',
    },
    {
      id: 'cpn-3',
      code: 'TECH15',
      type: 'percent',
      value: 15,
      minOrder: 5000,
      maxUses: 100,
      usedCount: 11,
      expiresAt: '2027-06-30',
      active: true,
      description: '15% off on premium gear orders over ৳5,000',
    },
  ]

  const reviews = [
    {
      id: 'rev-1',
      productId: p(0).id,
      productName: p(0).name,
      customerName: 'Tanvir Ahmed',
      customerEmail: 'customer@fungearbd.com',
      rating: 5,
      title: 'Excellent quality',
      body: 'Delivery was super fast and the product quality exceeded my expectation. Fully genuine.',
      status: 'approved',
      createdAt: daysAgoIso(15),
    },
    {
      id: 'rev-2',
      productId: p(1).id,
      productName: p(1).name,
      customerName: 'Nusrat Jahan',
      customerEmail: 'nusrat@fungearbd.com',
      rating: 5,
      title: 'Worth every taka',
      body: 'Been using it daily with zero issues. Build quality feels premium.',
      status: 'approved',
      createdAt: daysAgoIso(11),
    },
    {
      id: 'rev-3',
      productId: p(2).id,
      productName: p(2).name,
      customerName: 'Rakib Hasan',
      customerEmail: 'rakib@fungearbd.com',
      rating: 4,
      title: 'Very good, fast shipping',
      body: 'Product is fantastic and packaging was neat and secure.',
      status: 'pending',
      createdAt: daysAgoIso(2),
    },
    {
      id: 'rev-4',
      productId: p(4).id,
      productName: p(4).name,
      customerName: 'Sadia Islam',
      customerEmail: 'sadia@fungearbd.com',
      rating: 5,
      title: 'Highly recommended',
      body: 'Working perfectly. Will definitely order from FunGearBD again.',
      status: 'approved',
      createdAt: daysAgoIso(6),
    },
  ]

  const banners = [
    {
      id: 'bnr-1',
      placement: 'hero',
      eyebrow: 'New Season Drop',
      title: 'Gear Up With',
      highlight: 'Pro Tech',
      subtitle: 'Laptops, smart watches and mobile gear — 100% genuine, delivered across Bangladesh.',
      ctaLabel: 'Shop Now',
      ctaTo: '/shop',
      secondaryLabel: 'View Deals',
      secondaryTo: '/shop?sale=true',
      image: '',
      active: true,
    },
    {
      id: 'bnr-2',
      placement: 'hero',
      eyebrow: 'Mega Deal Week',
      title: 'Save Up To',
      highlight: '45% Off',
      subtitle: 'Limited-time discounts on our best-rated gadgets, laptops and accessories.',
      ctaLabel: 'Explore Deals',
      ctaTo: '/shop?sale=true',
      secondaryLabel: 'Best Sellers',
      secondaryTo: '/shop',
      image: '',
      active: true,
    },
    {
      id: 'bnr-3',
      placement: 'hero',
      eyebrow: 'Mobile & Accessories',
      title: 'Power That',
      highlight: 'Keeps Up',
      subtitle: 'Fast chargers, phone cases and smart accessories designed for your day.',
      ctaLabel: 'Browse Gadgets',
      ctaTo: '/shop?category=electronics-gadgets',
      secondaryLabel: 'All Products',
      secondaryTo: '/shop',
      image: '',
      active: true,
    },
  ]

  const settings = {
    name: site.name,
    legalName: site.legalName,
    tagline: site.tagline,
    shortDescription: site.shortDescription,
    contactPhone: site.contact.phone,
    contactEmail: site.contact.email,
    contactAddress: site.contact.address,
    contactHours: site.contact.hours,
    whatsappNumber: site.whatsapp.number,
    freeShippingThreshold: site.shipping.freeThreshold,
    flatShippingRate: site.shipping.flatRate,
    facebook: site.social.facebook,
    instagram: site.social.instagram,
    youtube: site.social.youtube,
    tiktok: site.social.tiktok,
    announcementBar: 'Free delivery across Bangladesh on orders over ৳3,000!',
    maintenanceMode: false,
  }

  writeStorage(KEYS.USERS, users)
  writeStorage(KEYS.CREDENTIALS, credentials)
  if (!existingOrders || existingOrders.length === 0) {
    writeStorage(KEYS.ORDERS, seededOrders)
  }
  writeStorage(KEYS.COUPONS, coupons)
  writeStorage(KEYS.REVIEWS, reviews)
  writeStorage(KEYS.BANNERS, banners)
  writeStorage(KEYS.SETTINGS, settings)
  writeStorage(KEYS.SEEDED, true)
}

export { KEYS as STORAGE_KEYS }
