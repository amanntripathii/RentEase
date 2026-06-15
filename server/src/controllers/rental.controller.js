const {
  getUserRentals, getRental, requestReturn, extendRental,
  adminGetRentals, adminUpdateRentalStatus,
} = require('../services/rental.service');
const { asyncHandler, sendSuccess } = require('../utils/helpers');

const index = asyncHandler(async (req, res) => {
  const result = await getUserRentals(req.user.id, req.query);
  sendSuccess(res, result, 'Rentals retrieved');
});

const show = asyncHandler(async (req, res) => {
  const rental = await getRental(req.params.id, req.user.id);
  sendSuccess(res, { rental }, 'Rental retrieved');
});

const returnRequest = asyncHandler(async (req, res) => {
  const rental = await requestReturn(req.user.id, req.params.id);
  sendSuccess(res, { rental }, 'Return requested successfully');
});

const extend = asyncHandler(async (req, res) => {
  const { extension_months } = req.body;
  const rental = await extendRental(req.user.id, req.params.id, parseInt(extension_months));
  sendSuccess(res, { rental }, 'Rental extended successfully');
});

// Admin
const adminIndex = asyncHandler(async (req, res) => {
  const result = await adminGetRentals(req.admin.id, req.query);
  sendSuccess(res, result, 'Rentals retrieved');
});

const adminUpdate = asyncHandler(async (req, res) => {
  const rental = await adminUpdateRentalStatus(req.params.id, req.body);
  sendSuccess(res, { rental }, 'Rental updated');
});

module.exports = { index, show, returnRequest, extend, adminIndex, adminUpdate };
