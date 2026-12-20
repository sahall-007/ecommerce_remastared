import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getWallet } from '../api/wallet';
import Pagination from '../components/common/Pagination';
import { PageLoader } from '../components/common/Loader';
import { formatPrice } from '../utils/formatPrice';
import { formatDateTime } from '../utils/formatDate';

export default function Wallet() {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    getWallet({ page, limit: 10 })
      .then((res) => {
        const data = res.data?.data;
        setBalance(data?.balance ?? 0);
        setTransactions(data?.transactions || []);
        setTotalPages(data?.pagination?.totalPages || data?.totalPages || 1);
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load wallet'))
      .finally(() => setLoading(false));
  }, [page]);

  if (loading && transactions.length === 0) return <PageLoader />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-white mb-6">My Wallet</h1>

      {/* Balance Card */}
      <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-950 border border-gray-800 rounded-2xl p-8 text-white shadow-xl mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-blue-200 text-sm font-medium uppercase tracking-wider">
              Available Wallet Balance
            </p>
            <p className="text-4xl sm:text-5xl font-extrabold mt-2 text-white">{formatPrice(balance)}</p>
          </div>
          <div className="bg-white/10 border border-white/10 backdrop-blur-sm rounded-xl p-4 text-xs text-blue-100 max-w-xs">
            Refunds for returned or cancelled prepaid orders are automatically credited to your wallet for instant checkout.
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-800">
          <h2 className="text-lg font-semibold text-white">Transaction History</h2>
        </div>

        {error ? (
          <div className="p-8 text-center text-red-400">{error}</div>
        ) : transactions.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <p className="text-base font-medium text-gray-300">No transactions yet</p>
            <p className="text-sm mt-1">Your wallet credits and debits will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-800/60 border-b border-gray-800 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  <th className="py-3 px-6">Date</th>
                  <th className="py-3 px-6">Description</th>
                  <th className="py-3 px-6">Order ID</th>
                  <th className="py-3 px-6">Type</th>
                  <th className="py-3 px-6 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800 text-sm">
                {transactions.map((tx) => {
                  const isCredit = tx.type === 'credit';
                  return (
                    <tr key={tx._id} className="hover:bg-gray-850 transition-colors">
                      <td className="py-3.5 px-6 text-gray-400 whitespace-nowrap">
                        {formatDateTime(tx.createdAt)}
                      </td>
                      <td className="py-3.5 px-6 text-white font-medium">
                        {tx.description}
                      </td>
                      <td className="py-3.5 px-6 text-gray-400">
                        {tx.orderId ? (
                          <Link
                            to={`/orders/${tx.orderId}`}
                            className="text-blue-400 hover:underline font-mono text-xs"
                          >
                            {String(tx.orderId).slice(-8)}
                          </Link>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-3.5 px-6">
                        <span
                          className={`badge capitalize ${
                            isCredit
                              ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-800/60'
                              : 'bg-red-950/70 text-red-300 border border-red-800/60'
                          }`}
                        >
                          {tx.type}
                        </span>
                      </td>
                      <td
                        className={`py-3.5 px-6 text-right font-bold whitespace-nowrap ${
                          isCredit ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {isCredit ? '+' : '-'}
                        {formatPrice(tx.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}
