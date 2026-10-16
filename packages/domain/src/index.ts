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
  MAX_ALT_TEXT,
  MAX_MEDIA_BYTES,
  MEDIA_TYPES,
  validateMediaDetails,
  validateMediaUpload,
} from "./content/media";
export type {
  MediaDetailsInput,
  MediaType,
  MediaUploadInput,
  ValidMediaDetails,
  ValidMediaUpload,
} from "./content/media";
export { DEPARTURE_STATUSES, MAX_DEPARTURE_CAPACITY, validateDeparture } from "./content/departure";
export type {
  DepartureInput,
  DepartureStatus,
  DepartureTour,
  ValidDeparture,
} from "./content/departure";
