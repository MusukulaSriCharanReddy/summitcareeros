export type { ValidationResult } from './validation/primitives.ts';
export { validateAcademicMarksPayload } from './validation/marksValidation.ts';
export { validateProfilePayload } from './validation/profileValidation.ts';
export {
  validateChatRequest,
  validateLiveRequest,
  validateParentRequest,
  validateMatchRequest,
  validateScoutCoachRequest,
  validateStrategistRequest,
  type ChatHistoryEntry,
} from './validation/requestValidation.ts';
