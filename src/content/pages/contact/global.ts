type Office = {
  id: string
  city: string
  country: string
  region: string
  flag: string
  image: string
  imageAlt: string
  address: string
  phone: string
  phoneHref: string
  badge?: string
}

export const saOffice: Office = {
  id: 'riyadh',
  city: 'Riyadh',
  country: 'Saudi Arabia',
  region: 'Kingdom of Saudi Arabia',
  flag: '/flags/saudi-arabia.svg',
  image: '/contact/riyadh-office.webp',
  imageAlt: 'Riyadh skyline at dusk with the Kingdom Centre tower',
  address: 'Riyadh, Saudi Arabia',
  phone: '+966 50 238 8438',
  phoneHref: 'tel:+966502388438',
}

// City-level placeholders can be replaced with verified street addresses.
export const globalOffices: Office[] = [
  // {
  //   id: 'dubai',
  //   city: 'Dubai',
  //   country: 'UAE',
  //   region: 'United Arab Emirates',
  //   flag: '/flags/uae.svg',
  //   image: '/contact/dubai-office.webp',
  //   imageAlt: 'Dubai office',
  //   address: 'City Tower 2, Sheikh Zayed Road, Trade Centre First, Dubai, UAE',
  //   phone: '+971 4 354 7766',
  //   phoneHref: 'tel:+97143547766',
  //   badge: 'Head Office',
  // },
  saOffice,
  {
    id: 'muscat',
    city: 'Muscat',
    country: 'Oman',
    region: 'Sultanate of Oman',
    flag: '/flags/oman.svg',
    image: '/contact/muscat-office.webp',
    imageAlt: 'Muscat waterfront at dusk with mountains in the background',
    address: 'Muscat, Oman',
    phone: '+968 7791 5685',
    phoneHref: 'tel:+96877915685',
  },
  {
    id: 'kuwait-city',
    city: 'Kuwait City',
    country: 'Kuwait',
    region: 'State of Kuwait',
    flag: '/flags/kuwait.svg',
    image: '/contact/kuwait-city-office.webp',
    imageAlt: 'Kuwait City skyline at dusk with the Kuwait Towers',
    address: 'Kuwait City, Kuwait',
    phone: '+965 5134 1045',
    phoneHref: 'tel:+96551341045',
  },
  {
    id: 'doha',
    city: 'Doha',
    country: 'Qatar',
    region: 'State of Qatar',
    flag: '/flags/qatar.svg',
    image: '/contact/doha-office.webp',
    imageAlt: 'Doha skyline at dusk across the bay',
    address: 'Doha, Qatar',
    phone: '+974 6665 4212',
    phoneHref: 'tel:+97466654212',
  },
  {
    id: 'calicut',
    city: 'Calicut',
    country: 'India',
    region: 'Kerala, India',
    flag: '/flags/india.svg',
    image: '/contact/calicut-office.webp',
    imageAlt: 'Aerial view of Calicut city and its coastline',
    address: 'Calicut, Kerala, India',
    phone: '+91 73065 50767',
    phoneHref: 'tel:+917306550767',
    badge: 'Backend Operations',
  },
  {
    id: 'abu-dhabi',
    city: 'Abu Dhabi',
    country: 'UAE',
    region: 'United Arab Emirates',
    flag: '/flags/uae.svg',
    image: '/contact/abu-dhabi-office.webp',
    imageAlt: 'Office building in Abu Dhabi at dusk',
    address: 'Mazyad Mall, Mohammed Bin Zayed City, Abu Dhabi, UAE',
    phone: '+971 52 675 1880',
    phoneHref: 'tel:+971526751880',
    badge: 'Regional Office',
  },
]
