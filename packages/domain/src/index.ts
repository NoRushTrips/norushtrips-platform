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
export { MAX_TOUR_DAYS, SELLING_MODES, validateTour } from "./content/tour";
export type {
  ExperiencePickInput,
  ItineraryDayInput,
  NoteInput,
  RouteStopInput,
  SellingMode,
  StayInput,
  TourInput,
  ValidTour,
} from "./content/tour";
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
export { DEPARTURE_STATUSES, MAX_DEPARTURE_CAPACITY, validateDeparture } from "./content/departure";
export type {
  DepartureInput,
  DepartureStatus,
  DepartureTour,
  ValidDeparture,
} from "./content/departure";
export {
  BUDGET_BANDS,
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
  EnquiryInput,
  EntryPoint,
  PacePreference,
  TravelDuration,
  TravelPriority,
  TravellingWith,
  ValidEnquiry,
} from "./crm/enquiry";
export {
  HOME_IDEA_COPY,
  HOME_IDEA_MOMENTS,
  MAX_HOME_IDEA_CAPTION,
  MAX_HOME_IDEA_HEADING,
  MAX_HOME_IDEA_TEXT,
  validateHomeSettings,
} from "./content/site-settings";
export type {
  HomeIdeaMomentInput,
  HomeSettingsInput,
  ValidHomeIdeaMoment,
  ValidHomeSettings,
} from "./content/site-settings";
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
