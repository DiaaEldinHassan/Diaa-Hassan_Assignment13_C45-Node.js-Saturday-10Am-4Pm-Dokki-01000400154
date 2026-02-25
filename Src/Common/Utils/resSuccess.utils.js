export function success(res, status, data={}) {
  return res.status(status).json(data);
}
