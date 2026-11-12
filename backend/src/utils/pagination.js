const getPagination = (page, limit, total) => {
  const currentPage = parseInt(page, 10) || 1;
  const perPage = parseInt(limit, 10) || 12;
  const totalPages = Math.ceil(total / perPage);
  return {
    page: currentPage,
    limit: perPage,
    total,
    totalPages,
  };
};

module.exports = { getPagination };
