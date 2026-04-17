export const successResponse = (
  res,
  { statusCode = 200, message = 'Action completed', data = null } = {}
) => {
  return res.status(statusCode).json({ success: true, message, data });
};

export const errorResponse = (
  res,
  { statusCode = 500, message = 'Something went wrong', errors = [] } = {}
) => {
  return res.status(statusCode).json({ success: false, message, errors });
};
