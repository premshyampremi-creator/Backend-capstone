const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ADDRESS_FIELDS = [
  'fullName',
  'phone',
  'street',
  'city',
  'state',
  'postalCode',
  'country',
];

export const isNonEmptyString = (value) =>
  typeof value === 'string' && value.trim().length > 0;

export const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const slugify = (value) =>
  String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const isValidObjectIdString = (value) =>
  typeof value === 'string' && /^[0-9a-fA-F]{24}$/.test(value.trim());

export const normalizeEmail = (email) =>
  typeof email === 'string' ? email.trim().toLowerCase() : '';

export const isValidEmail = (email) => EMAIL_REGEX.test(normalizeEmail(email));

/**
 * Return a safe public projection of a User document without passwordHash.
 */
export const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

/**
 * Validate and normalize an address payload for create (partial=false) or update (partial=true).
 */
export const validateAddressInput = (body, { partial = false } = {}) => {
  const errors = [];
  const sanitized = {};

  for (const field of ADDRESS_FIELDS) {
    const hasField = Object.prototype.hasOwnProperty.call(body, field);
    if (!partial && !hasField) {
      errors.push(`${field} is required`);
      continue;
    }
    if (hasField) {
      if (!isNonEmptyString(body[field])) {
        errors.push(`${field} must be a non-empty string`);
      } else {
        sanitized[field] = body[field].trim();
      }
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'isDefault')) {
    if (typeof body.isDefault !== 'boolean') {
      errors.push('isDefault must be a boolean');
    } else {
      sanitized.isDefault = body.isDefault;
    }
  }

  return { errors, sanitized };
};
