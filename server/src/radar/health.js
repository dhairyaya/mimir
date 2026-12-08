export function createBoardReport(company) {
  return {
    company: company.name,
    ats: company.ats,
    boardToken: company.boardToken,
    status: "error",
    httpStatus: null,
    fetched: 0,
    new: 0,
    filtered: 0,
    duplicates: 0,
    errors: [],
  };
}

export function totalsFor(boards) {
  return boards.reduce(
    (totals, board) => ({
      boards: totals.boards + 1,
      fetched: totals.fetched + board.fetched,
      new: totals.new + board.new,
      filtered: totals.filtered + board.filtered,
      duplicates: totals.duplicates + board.duplicates,
      errors: totals.errors + board.errors.length,
    }),
    { boards: 0, fetched: 0, new: 0, filtered: 0, duplicates: 0, errors: 0 }
  );
}
