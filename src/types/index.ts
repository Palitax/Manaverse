export type UserRole = 'founder' | 'beta' | 'member' | 'admin';

export type AvatarFrameId = 'frost' | 'emerald' | 'storm' | 'sun' | 'vortex' | 'ember';

export type CardCondition = 'Graded' | 'NM' | 'EX' | 'GD' | 'LP' | 'PL' | 'PO' | 'Egal';

export type CardLanguage = 'DE' | 'EN' | 'JP' | 'KR' | 'CN' | 'OTHER' | 'Egal';

export type ListingType = 'sell' | 'trade' | 'looking_for';

export type AuthModalMode = 'login' | 'register';

// Publicly visible profile - NO sensitive data (no email, no address, no tokens)
export interface PublicUserProfile {
  id: string;
  username: string;
  avatarUrl: string;
  avatarFrame?: AvatarFrameId;
  role: UserRole;
  verified: boolean;
  dealsCount: number;
  whatnotUsername?: string;
  discordUsername?: string;
  bio?: string;
  createdAt: string;
  manaPoints?: number;
  boosterPacks?: number;
  lastDailyBoosterClaimedAt?: string | null;
  hasReceivedDiscordWelcomePack?: boolean;
  openedBoostersCount?: number;
}

// Authenticated user's own profile
export interface UserProfile extends PublicUserProfile {
  email?: string;
}

export type BoosterRarity = 'common' | 'rare' | 'epic' | 'mythic';

export interface BoosterReward {
  id: string;
  title: string;
  subtitle: string;
  rarity: BoosterRarity;
  rarityLabel: string;
  manaPoints: number;
  cardImage: string;
  flavorText: string;
}

export interface CardListing {
  id: string;
  userId: string;
  user: PublicUserProfile;
  type: ListingType;
  name: string;
  set?: string;
  cardNumber?: string;
  language: CardLanguage;
  condition: CardCondition;
  photos: string[];
  videoUrl?: string;
  description: string;
  price?: number;
  priceRange?: string; // For looking_for, e.g. "50€ - 80€"
  allowOffers: boolean;
  estimatedTradeValue?: number; // For trade
  lookingForWants?: string; // For trade: what they want in return
  postToDiscord: boolean;
  showDiscordName?: boolean;
  status: 'active' | 'reserved' | 'completed' | 'sold' | 'draft';
  createdAt: string;
}

export interface TradeOffer {
  id: string;
  listingId: string;
  listing: CardListing;
  fromUserId: string;
  fromUser: PublicUserProfile;
  offeredCardsDescription: string;
  offeredImages: string[];
  estimatedValue: number;
  message?: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

export interface BulkCardItem {
  id: string;
  name: string;
  language: CardLanguage;
  condition: CardCondition;
  image: string;
  estimatedValue?: number;
  notes?: string;
}

export interface BulkSubmission {
  id: string;
  userId: string;
  user: PublicUserProfile;
  totalCards: number;
  cards: BulkCardItem[];
  askingPrice?: number;
  notes?: string;
  status: 'pending' | 'reviewing' | 'offer_sent' | 'completed';
  createdAt: string;
}

export interface DealConfirmation {
  id: string;
  listingId: string;
  listingTitle: string;
  listingType: ListingType;
  priceOrValue?: number;
  sellerId: string;
  sellerUsername: string;
  buyerId: string;
  buyerUsername: string;
  sellerConfirmed: boolean;
  buyerConfirmed: boolean;
  status: 'pending' | 'completed';
  createdAt: string;
  completedAt?: string;
}

export interface PokemonApiCard {
  id: string;
  name: string;
  nameOriginal?: string;
  nameEn?: string;
  nameDe?: string;
  language?: CardLanguage;
  supertype?: string;
  subtypes?: string[];
  number?: string;
  set: {
    id: string;
    name: string;
    series?: string;
  };
  rarity?: string;
  images: {
    small: string;
    large: string;
  };
}
