// Validation utility functions

// Validate email format
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate phone number (basic validation)
const isValidPhone = (phone) => {
  const phoneRegex = /^[\d\s\-\+\(\)]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
};

// Validate case ID format
const isValidCaseId = (caseId) => {
  // Case ID format: UPF-timestamp-random
  const caseIdRegex = /^UPF-\d+-\d+$/;
  return caseIdRegex.test(caseId);
};

// Validate evidence ID format
const isValidEvidenceId = (evidenceId) => {
  // Evidence ID format: EVID-timestamp-random
  const evidenceIdRegex = /^EVID-\d+-\d+$/;
  return evidenceIdRegex.test(evidenceId);
};

// Validate date format
const isValidDate = (dateString) => {
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date);
};

// Validate age range
const isValidAge = (age) => {
  return Number.isInteger(age) && age >= 1 && age <= 120;
};

module.exports = {
  isValidEmail,
  isValidPhone,
  isValidCaseId,
  isValidEvidenceId,
  isValidDate,
  isValidAge,
};

