const { raiseTicket, getUserTickets, adminGetTickets, resolveTicket } = require('../services/maintenance.service');
const { asyncHandler, sendSuccess } = require('../utils/helpers');

const create = asyncHandler(async (req, res) => {
  const ticket = await raiseTicket(req.user.id, req.body);
  sendSuccess(res, { ticket }, 'Maintenance ticket raised', 201);
});

const index = asyncHandler(async (req, res) => {
  const result = await getUserTickets(req.user.id, req.query);
  sendSuccess(res, result, 'Tickets retrieved');
});

const adminIndex = asyncHandler(async (req, res) => {
  const result = await adminGetTickets(req.admin.id, req.query);
  sendSuccess(res, result, 'Tickets retrieved');
});

const adminUpdate = asyncHandler(async (req, res) => {
  const ticket = await resolveTicket(req.params.id, req.body);
  sendSuccess(res, { ticket }, 'Ticket updated');
});

module.exports = { create, index, adminIndex, adminUpdate };
