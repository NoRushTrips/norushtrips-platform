// @norush/database — Supabase clients, generated database types and repositories (ADR-008, ADR-009).
export { createPublicClient } from "./client";
export type { NoRushClient, PublicClientConfig } from "./client";
export type { Database } from "./database.types";
export { decimalToMoney, minorDigits } from "./money";
export type { Money } from "./money";
export { MEDIA_BUCKET, toImage } from "./media";
export type { Image } from "./media";
export {
  getPublishedTourBySlug,
  listPublishedTourCards,
  listPublishedTourSlugs,
} from "./repositories/tours";
export type { TourCardRecord, TourDetailRecord } from "./repositories/tours";
export {
  getPublishedDestinationBySlug,
  listPublishedDestinationCards,
  listPublishedDestinationSlugs,
} from "./repositories/destinations";
export type { DestinationCardRecord, DestinationDetailRecord } from "./repositories/destinations";
export { RepositoryError } from "./repositories/errors";
export {
  createTourDraft,
  getTourForEdit,
  listDestinationOptions,
  listMediaOptions,
  listToursForAdmin,
  nextJourneyNumber,
  saveTour,
  setTourStatus,
} from "./repositories/admin-tours";
export type {
  AdminTourListItem,
  AdminTourRecord,
  NewTourDraft,
  Option,
} from "./repositories/admin-tours";
export {
  createDestinationDraft,
  getDestinationForEdit,
  listDestinationsForAdmin,
  saveDestination,
  setDestinationStatus,
} from "./repositories/admin-destinations";
export type {
  AdminDestinationListItem,
  AdminDestinationRecord,
  NewDestinationDraft,
} from "./repositories/admin-destinations";
