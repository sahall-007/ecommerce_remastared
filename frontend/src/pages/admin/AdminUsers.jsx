import { useEffect, useState } from 'react';
import { getUsers, toggleBlockUser } from '../../api/admin';
import Pagination from '../../components/common/Pagination';
import { PageLoader } from '../../components/common/Loader';
import ConfirmModal from '../../components/common/ConfirmModal';
import { formatDate } from '../../utils/formatDate';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    user: null,
  });

  const fetchUsersList = (currentPage = page) => {
    setLoading(true);
    getUsers({ page: currentPage, limit: 10 })
      .then((res) => {
        const data = res.data?.data;
        const list = data?.users || (Array.isArray(data) ? data : []);
        setUsers(list);
        setTotalPages(data?.pagination?.totalPages || data?.totalPages || 1);
        setTotal(data?.pagination?.total || data?.total || list.length);
      })
      .catch((err) => toast.error(err.response?.data?.message || 'Failed to load users'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsersList(page);
  }, [page]);

  const handleOpenConfirm = (user) => {
    setConfirmModal({
      isOpen: true,
      user,
    });
  };

  const handleConfirmToggleBlock = async () => {
    const user = confirmModal.user;
    if (!user) return;

    const isCurrentlyBlocked = user.isBlocked;
    const actionLabel = isCurrentlyBlocked ? 'Unblock' : 'Block';

    setActionLoadingId(user._id);
    try {
      await toggleBlockUser(user._id);
      toast.success(`User "${user.name}" ${isCurrentlyBlocked ? 'unblocked' : 'blocked'} successfully`);
      setConfirmModal({ isOpen: false, user: null });
      fetchUsersList(page);
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to ${actionLabel.toLowerCase()} user`);
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            View registered users and manage active/blocked access. ({total} total)
          </p>
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading && users.length === 0 ? (
          <div className="p-12"><PageLoader /></div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-gray-500">No users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="py-3 px-6">Name</th>
                  <th className="py-3 px-6">Email</th>
                  <th className="py-3 px-6">Role</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6">Joined Date</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {users.map((u) => {
                  const isBlocked = !!u.isBlocked;
                  const isOperating = actionLoadingId === u._id;

                  return (
                    <tr key={u._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-3.5 px-6 font-medium text-gray-900 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                            {u.name?.[0]?.toUpperCase() || 'U'}
                          </div>
                          <span>{u.name}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-6 text-gray-600">{u.email}</td>
                      <td className="py-3.5 px-6">
                        <span
                          className={`badge uppercase text-[10px] font-bold ${
                            u.role === 'admin'
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {u.role || 'user'}
                        </span>
                      </td>
                      <td className="py-3.5 px-6">
                        <span
                          className={`badge font-medium ${
                            isBlocked
                              ? 'bg-red-100 text-red-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {isBlocked ? 'Blocked' : 'Active'}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-gray-500 text-xs">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        {u.role === 'admin' ? (
                          <span className="text-xs text-gray-400 italic">Protected</span>
                        ) : (
                          <button
                            onClick={() => handleOpenConfirm(u)}
                            disabled={isOperating}
                            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 ${
                              isBlocked
                                ? 'bg-green-500 hover:bg-green-600 text-white'
                                : 'bg-red-500 hover:bg-red-600 text-white'
                            }`}
                          >
                            {isOperating
                              ? 'Saving...'
                              : isBlocked
                              ? 'Unblock'
                              : 'Block'}
                          </button>
                        )}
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

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, user: null })}
        onConfirm={handleConfirmToggleBlock}
        loading={Boolean(actionLoadingId)}
        type={confirmModal.user?.isBlocked ? 'primary' : 'danger'}
        title={`${confirmModal.user?.isBlocked ? 'Unblock' : 'Block'} User`}
        message={
          confirmModal.user?.isBlocked
            ? `Are you sure you want to unblock "${confirmModal.user?.name}" (${confirmModal.user?.email})? They will be able to log in and use the store again.`
            : `Are you sure you want to block "${confirmModal.user?.name}" (${confirmModal.user?.email})? They will be immediately blocked from placing orders, and active sessions will be terminated.`
        }
        confirmText={confirmModal.user?.isBlocked ? 'Unblock User' : 'Block User'}
      />
    </div>
  );
}
