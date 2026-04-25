const GST_RATE = 0.18;

export interface ChatMessage {
  from: 'user' | 'bot';
  text: string;
  vehicles?: any[];
}

export interface ChatbotState {
  stage: 'greeting' | 'tripType' | 'seats' | 'budget' | 'fuelType' | 'city' | 'results';
  tripType?: string;
  seats?: number;
  budget?: number;
  fuelType?: string;
  city?: string;
}

const GREETINGS = ['hello', 'hi', 'hey', 'namaste', 'hola', 'howdy'];
const TRIP_KEYWORDS: Record<string, string> = {
  outstation: 'outstation', 'out station': 'outstation', highway: 'outstation', hills: 'outstation',
  'one way': 'oneway', 'one-way': 'oneway', drop: 'oneway',
  city: 'local', local: 'local', nearby: 'local', office: 'local', mall: 'local'
};
const FUEL_KEYWORDS: Record<string, string> = {
  electric: 'electric', ev: 'electric', 'zero emission': 'electric',
  diesel: 'diesel', petrol: 'petrol', hybrid: 'hybrid', 'cng': 'petrol'
};
const CITY_KEYWORDS: Record<string, string> = {
  mumbai: 'Mumbai', bombay: 'Mumbai', andheri: 'Mumbai',
  delhi: 'New Delhi', 'new delhi': 'New Delhi', 'connaught': 'New Delhi',
  bangalore: 'Bangalore', bengaluru: 'Bangalore', koramangala: 'Bangalore',
};

function extractNumber(text: string): number | undefined {
  const m = text.match(/\d+/);
  return m ? parseInt(m[0]) : undefined;
}

function extractKeyword<T extends string>(text: string, map: Record<string, T>): T | undefined {
  const lower = text.toLowerCase();
  for (const [key, val] of Object.entries(map)) {
    if (lower.includes(key)) return val as T;
  }
  return undefined;
}

function filterVehicles(vehicles: any[], state: ChatbotState): any[] {
  let results = [...vehicles];

  if (state.city) {
    results = results.filter(v => v.branchId?.city?.toLowerCase().includes(state.city!.toLowerCase()));
  }
  if (state.fuelType) {
    results = results.filter(v => v.fuelType === state.fuelType);
  }
  if (state.seats) {
    results = results.filter(v => v.seats >= state.seats!);
  }
  if (state.budget) {
    results = results.filter(v => {
      const priceWithGst = Math.ceil(v.pricePerDay * (1 + GST_RATE));
      return priceWithGst <= state.budget!;
    });
  }
  if (state.tripType === 'outstation') {
    results = results.filter(v => ['SUV', 'truck', 'van'].includes(v.type));
  }

  return results.slice(0, 4);
}

function botReply(text: string, state: ChatbotState, vehicles: any[]): { message: ChatMessage; newState: ChatbotState } {
  const lower = text.toLowerCase();

  // Greeting
  if (GREETINGS.some(w => lower.startsWith(w))) {
    return {
      message: { from: 'bot', text: "Namaste 🙏 I'm DriveEase AI! Tell me about your trip — where are you going, how many people, your budget, or just type naturally like \"I need a 7-seater SUV in Mumbai under ₹2000\"!" },
      newState: { ...state, stage: 'greeting' }
    };
  }

  // Build up context from message
  const newState = { ...state };

  const city = extractKeyword(lower, CITY_KEYWORDS);
  if (city) newState.city = city;

  const fuelType = extractKeyword(lower, FUEL_KEYWORDS);
  if (fuelType) newState.fuelType = fuelType;

  const tripType = extractKeyword(lower, TRIP_KEYWORDS);
  if (tripType) newState.tripType = tripType;

  // Seats detection
  const seatsMatch = lower.match(/(\d+)\s*(?:people|persons|passengers|seats|seater)/);
  if (seatsMatch) newState.seats = parseInt(seatsMatch[1]);

  // Budget detection (₹ or "under X")
  const budgetMatch = lower.match(/(?:under|below|budget|less than|upto?|₹|rs\.?)\s*(\d+)/i);
  if (budgetMatch) newState.budget = parseInt(budgetMatch[1]);

  // Now filter vehicles
  const results = filterVehicles(vehicles.filter(v => v.status === 'available'), newState);

  let message = '';
  if (results.length > 0) {
    const criteria = [];
    if (newState.city) criteria.push(`in ${newState.city}`);
    if (newState.seats) criteria.push(`for ${newState.seats}+ people`);
    if (newState.budget) criteria.push(`under ₹${newState.budget}/day`);
    if (newState.fuelType) criteria.push(`${newState.fuelType}`);
    if (newState.tripType && newState.tripType !== 'local') criteria.push(`for ${newState.tripType} trip`);

    message = `Here are ${results.length} vehicle${results.length > 1 ? 's' : ''} I found${criteria.length ? ' ' + criteria.join(', ') : ''}:`;
  } else if (lower.includes('?') || lower.length < 10) {
    message = "Could you tell me a bit more? For example: your city (Mumbai, Delhi, Bangalore), how many people, your daily budget, or your trip type (local, outstation, one-way).";
  } else {
    message = "I couldn't find an exact match 😕 Try broadening your criteria — for example, increase your budget or try a different city.";
  }

  return {
    message: { from: 'bot', text: message, vehicles: results.length > 0 ? results : undefined },
    newState: { ...newState, stage: results.length > 0 ? 'results' : state.stage }
  };
}

export { botReply, ChatbotState };
