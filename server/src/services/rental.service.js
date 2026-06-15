const db = require('../config/db');
const { getRentalsByUser, getRentalById, getAllRentals, updateRentalStatus } = require('../db/queries/rental.queries');
const { AppError } = require('../utils/helpers');

const getUserRentals = async (userId, query) => {
  const { page = 1, limit = 10, status } = query;
  const parsedLimit = Math.min(parseInt(limit), 50);
  const offset = (parseInt(page) - 1) * parsedLimit;
  const { rentals, total } = await getRentalsByUser(userId, { status, limit: parsedLimit, offset });
  return { rentals, pagination: { total, page: parseInt(page), limit: parsedLimit, totalPages: Math.ceil(total / parsedLimit) } };
};

const getRental = async (rentalId, userId) => {
  const rental = await getRentalById(rentalId, userId);
  if (!rental) throw new AppError('Rental not found.', 404);
  return rental;
};

const requestReturn = async (userId, rentalId) => {
  const rental = await getRentalById(rentalId, userId);
  if (!rental) throw new AppError('Rental not found.', 404);
  if (!['active', 'confirmed'].includes(rental.status)) {
    throw new AppError('Return can only be requested for active or confirmed rentals.', 400);
  }
  return updateRentalStatus(rentalId, 'return_requested');
};

const extendRental = async (userId, rentalId, extensionMonths) => {
  if (!extensionMonths || extensionMonths < 1 || extensionMonths > 24) {
    throw new AppError('Extension must be between 1 and 24 months.', 400);
  }
  const rental = await getRentalById(rentalId, userId);
  if (!rental) throw new AppError('Rental not found.', 404);
  if (!['active', 'confirmed'].includes(rental.status)) {
    throw new AppError('Only active rentals can be extended.', 400);
  }

  const baseEndDate = rental.extended_end_date || rental.end_date;
  const newEndDate = new Date(baseEndDate);
  newEndDate.setMonth(newEndDate.getMonth() + extensionMonths);

  const totalExtension = (rental.extension_months || 0) + extensionMonths;

  return updateRentalStatus(rentalId, rental.status, {
    extended_end_date: newEndDate.toISOString().split('T')[0],
    extension_months: totalExtension,
  });
};

// Admin operations
const adminGetRentals = async (adminId, query) => {
  const { page = 1, limit = 20, status, userId } = query;
  const parsedLimit = Math.min(parseInt(limit), 100);
  const offset = (parseInt(page) - 1) * parsedLimit;
  const { rentals, total } = await getAllRentals(adminId, { status, userId, limit: parsedLimit, offset });
  return { rentals, pagination: { total, page: parseInt(page), limit: parsedLimit, totalPages: Math.ceil(total / parsedLimit) } };
};

const adminUpdateRentalStatus = async (rentalId, { status, damage_notes, damage_deduction, admin_notes }) => {
  const rental = await getRentalById(rentalId);
  if (!rental) throw new AppError('Rental not found.', 404);

  const validTransitions = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['active', 'cancelled'],
    active: ['return_requested', 'completed'],
    return_requested: ['returned', 'active'],
    returned: ['completed'],
    damaged: ['completed'],
  };

  if (!validTransitions[rental.status]?.includes(status)) {
    throw new AppError(`Cannot transition from '${rental.status}' to '${status}'.`, 400);
  }

  // If marking as returned/damaged, restore inventory
  if (['returned', 'damaged', 'completed', 'cancelled'].includes(status) &&
      !['returned', 'damaged', 'completed', 'cancelled'].includes(rental.status)) {
    await db.query(
      `UPDATE products SET quantity_available = quantity_available + $1 WHERE id = $2`,
      [rental.quantity, rental.product_id]
    );
  }

  const updated = await updateRentalStatus(rentalId, status, { damage_notes, damage_deduction, admin_notes });

  // If damaged, create damage report
  if (status === 'damaged' && damage_deduction && damage_notes) {
    // Damage notes and deduction already stored on rental
  }

  return updated;
};

module.exports = { getUserRentals, getRental, requestReturn, extendRental, adminGetRentals, adminUpdateRentalStatus };
