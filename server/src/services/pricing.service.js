const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');

/**
 * Static holidays (MM-DD)
 */
// Indian Public Holidays (MM-DD) — 30% surcharge applied on these dates
const HOLIDAYS = [
  "01-01", // New Year's Day
  "01-14", // Makar Sankranti / Pongal
  "01-26", // Republic Day
  "03-25", // Holi (approx, changes yearly)
  "04-14", // Dr. Ambedkar Jayanti / Tamil New Year
  "04-18", // Good Friday
  "05-01", // Maharashtra Day / Labour Day
  "08-15", // Independence Day
  "08-16", // Janmashtami (approx)
  "10-02", // Gandhi Jayanti
  "10-24", // Dussehra (approx)
  "11-01", // Diwali / Kannada Rajyotsava (approx)
  "11-02", // Diwali (second day)
  "11-15", // Guru Nanak Jayanti (approx)
  "12-25", // Christmas
];

/**
 * Dynamic Pricing Engine
 * - Weekend surcharge: +15% on Saturday & Sunday
 * - High demand surcharge: +20% when availability < 20% for that vehicle type
 * Returns adjustedPrice, isWeekend, isHighDemand flags
 */
const calculateDynamicPrice = async (vehicle) => {
  let adjustedPrice = vehicle.pricePerDay;
  let isWeekend = false;
  let isHighDemand = false;
  let isHoliday = false;
  let surchargeMultiplier = 1.0;

  const today = new Date();
  
  // Check if today is a holiday
  const monthDay = `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  if (HOLIDAYS.includes(monthDay)) {
    surchargeMultiplier += 0.30; // +30% holiday surcharge
    isHoliday = true;
  }

  // Check if today is a weekend — add independently (not compounded on top of holiday)
  const dayOfWeek = today.getDay();
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    surchargeMultiplier += 0.15; // +15% weekend surcharge
    isWeekend = true;
  }

  // Apply all date-based surcharges together from base price
  adjustedPrice = vehicle.pricePerDay * surchargeMultiplier;

  // Check demand — how many of this type are available vs total
  const totalOfType = await Vehicle.countDocuments({
    type: vehicle.type,
    branchId: vehicle.branchId
  });

  const availableOfType = await Vehicle.countDocuments({
    type: vehicle.type,
    branchId: vehicle.branchId,
    status: 'available'
  });

  if (totalOfType > 0) {
    const availabilityRatio = availableOfType / totalOfType;
    if (availabilityRatio < 0.2) {
      adjustedPrice *= 1.20; // +20% high demand on top of date surcharges
      isHighDemand = true;
    }
  }

  return {
    basePrice: vehicle.pricePerDay,
    adjustedPrice: Math.round(adjustedPrice * 100) / 100,
    isWeekend,
    isHighDemand,
    isHoliday,
    weekendSurcharge: isWeekend ? 15 : 0,
    demandSurcharge: isHighDemand ? 20 : 0,
    holidaySurcharge: isHoliday ? 30 : 0
  };
};

/**
 * Calculate total price for a date range with dynamic pricing
 */
const calculateTotalPrice = async (vehicle, startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  let totalPrice = 0;
  let currentDate = new Date(start);

  while (currentDate < end) {
    let dayPrice = vehicle.pricePerDay;
    const dayOfWeek = currentDate.getDay();

    // Apply surcharges independently from base — avoid compounding
    const monthDay = `${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
    let surchargeMultiplier = 1.0;
    if (dayOfWeek === 0 || dayOfWeek === 6) surchargeMultiplier += 0.15;
    if (HOLIDAYS.includes(monthDay)) surchargeMultiplier += 0.30;
    dayPrice = vehicle.pricePerDay * surchargeMultiplier;

    totalPrice += dayPrice;
    currentDate.setDate(currentDate.getDate() + 1);
  }

  // Check high demand
  const totalOfType = await Vehicle.countDocuments({ type: vehicle.type, branchId: vehicle.branchId });
  const availableOfType = await Vehicle.countDocuments({ type: vehicle.type, branchId: vehicle.branchId, status: 'available' });

  if (totalOfType > 0 && (availableOfType / totalOfType) < 0.2) {
    totalPrice *= 1.20;
  }

  return Math.round(totalPrice * 100) / 100;
};

module.exports = { calculateDynamicPrice, calculateTotalPrice };
