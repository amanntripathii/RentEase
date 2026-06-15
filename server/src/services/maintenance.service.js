const {
  createTicket, getTicketsByUser, getAllTickets, getTicketById, updateTicket,
} = require('../db/queries/maintenance.queries');
const { getRentalById } = require('../db/queries/rental.queries');
const { AppError } = require('../utils/helpers');

const raiseTicket = async (userId, { rental_id, title, description }) => {
  const rental = await getRentalById(rental_id, userId);
  if (!rental) throw new AppError('Rental not found or does not belong to you.', 404);
  if (!['active', 'confirmed'].includes(rental.status)) {
    throw new AppError('Maintenance tickets can only be raised for active rentals.', 400);
  }
  return createTicket({ userId, rentalId: rental_id, title, description });
};

const getUserTickets = async (userId, query) => {
  const { page = 1, limit = 10, status } = query;
  const parsedLimit = Math.min(parseInt(limit), 50);
  const offset = (parseInt(page) - 1) * parsedLimit;
  const { tickets, total } = await getTicketsByUser(userId, { status, limit: parsedLimit, offset });
  return { tickets, pagination: { total, page: parseInt(page), limit: parsedLimit, totalPages: Math.ceil(total / parsedLimit) } };
};

const adminGetTickets = async (adminId, query) => {
  const { page = 1, limit = 20, status } = query;
  const parsedLimit = Math.min(parseInt(limit), 100);
  const offset = (parseInt(page) - 1) * parsedLimit;
  const { tickets, total } = await getAllTickets(adminId, { status, limit: parsedLimit, offset });
  return { tickets, pagination: { total, page: parseInt(page), limit: parsedLimit, totalPages: Math.ceil(total / parsedLimit) } };
};

const resolveTicket = async (ticketId, { status, admin_response }) => {
  const ticket = await getTicketById(ticketId);
  if (!ticket) throw new AppError('Ticket not found.', 404);
  if (ticket.status === 'resolved') throw new AppError('Ticket is already resolved.', 400);
  return updateTicket(ticketId, { status, admin_response });
};

module.exports = { raiseTicket, getUserTickets, adminGetTickets, resolveTicket };
