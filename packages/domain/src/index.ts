// @norush/domain — Framework-free domain model and invariants: Tour, Trip, Quote, Booking and related entities.
export {
  SLUG_PATTERN,
  lines,
  optional,
  paragraphs,
  parseDecimalAmount,
  parseWholeNumber,
  slugify,
  validateFaqs,
  validateReviewDate,
} from "./content/validation";
export type { FaqInput, FieldErrors, Result } from "./content/validation";
export {
  MAX_ALTITUDE_M,
  MAX_TOUR_DAYS,
  MEALS,
  SELLING_MODES,
  TOUR_TYPES,
  copyOfTour,
  validateTour,
} from "./content/tour";
export type {
  ExperiencePickInput,
  ItineraryDayInput,
  Meal,
  NoteInput,
  RouteStopInput,
  SellingMode,
  StayInput,
  TourInput,
  TourType,
  ValidItineraryDay,
  ValidTour,
} from "./content/tour";
export { MONTH_NAMES, bestMonths } from "./content/best-months";
export type { SeasonMonths } from "./content/best-months";
export { validateDestination } from "./content/destination";
export type {
  DestinationInput,
  PlaceInput,
  QualityInput,
  SeasonInput,
  ValidDestination,
} from "./content/destination";
export { PUBLISH_ACTIONS, PUBLISH_STATUSES, availableActions } from "./content/publishing";
export type { PublishAction, PublishStatus } from "./content/publishing";
export { validateAccommodation, validateExperience } from "./content/library";
export type {
  AccommodationInput,
  ExperienceInput,
  ValidAccommodation,
  ValidExperience,
} from "./content/library";
export { MAX_STORY_QUOTE, validateStory } from "./content/story";
export type { StoryInput, ValidStory } from "./content/story";
export {
  ACCEPTED_MEDIA_TYPES,
  IMAGE_TYPES,
  MAX_ALT_TEXT,
  MAX_FOLDER_NAME,
  MAX_IMAGE_BYTES,
  MAX_UPLOAD_FILES,
  MAX_VIDEO_BYTES,
  STORED_IMAGE,
  VIDEO_TYPES,
  validateMediaDetails,
  validateMediaFile,
  validateMediaFolder,
  validateMediaUpload,
} from "./content/media";
export type {
  MediaDetailsInput,
  MediaFileInput,
  MediaFolderInput,
  MediaKind,
  MediaUploadInput,
  ValidMediaDetails,
  ValidMediaFile,
  ValidMediaFolder,
  ValidMediaUpload,
} from "./content/media";
export {
  DEPARTURE_STATUSES,
  MAX_DEPARTURE_CAPACITY,
  departureEndDate,
  neededToRun,
  placesLeft,
  validateDeparture,
} from "./content/departure";
export type {
  DepartureInput,
  DepartureStatus,
  DepartureTour,
  ValidDeparture,
} from "./content/departure";
export {
  BUDGET_BANDS,
  CUSTOMISE_CHANGES,
  ENQUIRY_FIELD_STEP,
  MAX_ADULTS,
  MAX_CHILDREN,
  MAX_NOTES,
  PACE_PREFERENCES,
  PRIVACY_NOTICE_VERSION,
  TRAVELLING_WITH,
  TRAVEL_DURATIONS,
  TRAVEL_PRIORITIES,
  normalisePhone,
  validateEnquiry,
} from "./crm/enquiry";
export type {
  Attribution,
  BudgetBand,
  CustomiseChange,
  EnquiryInput,
  EntryPoint,
  PacePreference,
  TravelDuration,
  TravelPriority,
  TravellingWith,
  ValidEnquiry,
} from "./crm/enquiry";
export { validateHomeSettings } from "./content/site-settings";
export type { HomeSettingsInput, ValidHomeSettings } from "./content/site-settings";
export {
  MAX_MUST_KNOW,
  MUST_KNOW_TOPICS,
  VISA_REQUIREMENTS,
  validateMustKnow,
  validateVisa,
} from "./content/travel-info";
export type {
  MustKnowInput,
  MustKnowTopic,
  ValidMustKnow,
  ValidVisa,
  VisaInput,
  VisaRequirement,
} from "./content/travel-info";
export {
  MAX_ABOUT_SUMMARY,
  MAX_SITE_DESCRIPTION,
  SOCIAL_NETWORKS,
  WEEKDAYS,
  validateBusinessProfile,
  verificationCode,
} from "./content/business-profile";
export type {
  BusinessProfileInput,
  OpeningHoursInput,
  RegistrationInput,
  SocialNetwork,
  ValidBusinessProfile,
  Weekday,
} from "./content/business-profile";
