import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  getAdminCategories,
  createAdminCategory,
  updateAdminCategory,
  deleteAdminCategory,
} from '../../api/admin';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import ConfirmModal from '../../components/common/ConfirmModal';
import { PageLoader } from '../../components/common/Loader';
import toast from 'react-hot-toast';

const schema = yup.object({
  name: yup
    .string()
    .required('Category name is required')
    .trim()
    .min(2, 'Name must be at least 2 characters'),
  description: yup.string().nullable(),
});

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    category: null,
  });

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ resolver: yupResolver(schema) });

  const fetchCategoriesList = (currentPage = page) => {
    setLoading(true);
    getAdminCategories({ page: currentPage, limit: 10 })
      .then((res) => {
        const data = res.data?.data;
        const list = data?.categories || (Array.isArray(data) ? data : []);
        setCategories(list);
        setTotalPages(data?.pagination?.totalPages || data?.totalPages || 1);
        setTotal(data?.pagination?.total || data?.total || list.length);
      })
      .catch((err) => toast.error(err.response?.data?.message || 'Failed to load categories'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCategoriesList(page);
  }, [page]);

  const openAddModal = () => {
    setEditingCategory(null);
    reset({ name: '', description: '' });
    setModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    reset({ name: cat.name, description: cat.description || '' });
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    const trimmedName = data.name.trim();

    // Frontend Case-Insensitive Duplicate Check
    const isDuplicate = categories.some(
      (c) =>
        c.name.trim().toLowerCase() === trimmedName.toLowerCase() &&
        (!editingCategory || c._id !== editingCategory._id)
    );

    if (isDuplicate) {
      setError('name', {
        type: 'manual',
        message: `Category "${trimmedName}" already exists!`,
      });
      return;
    }

    setSubmitting(true);
    try {
      if (editingCategory) {
        await updateAdminCategory(editingCategory._id, {
          name: trimmedName,
          description: data.description?.trim() || '',
        });
        toast.success('Category updated successfully');
      } else {
        await createAdminCategory({
          name: trimmedName,
          description: data.description?.trim() || '',
        });
        toast.success('Category created successfully');
      }
      setModalOpen(false);
      fetchCategoriesList(page);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save category';
      toast.error(msg);
      if (msg.toLowerCase().includes('exist') || msg.toLowerCase().includes('duplicate')) {
        setError('name', { type: 'manual', message: msg });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenDelete = (cat) => {
    setDeleteModal({
      isOpen: true,
      category: cat,
    });
  };

  const handleConfirmDelete = async () => {
    const cat = deleteModal.category;
    if (!cat) return;

    setDeletingId(cat._id);
    try {
      await deleteAdminCategory(cat._id);
      toast.success(`Category "${cat.name}" deleted successfully`);
      setDeleteModal({ isOpen: false, category: null });
      fetchCategoriesList(page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete category');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Categories Management</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Organize products into distinct categories. ({total} total)
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="btn-primary text-sm inline-flex items-center space-x-2 py-2 px-4 shadow-sm"
        >
          <span>+</span>
          <span>Add Category</span>
        </button>
      </div>

      <div className="card overflow-hidden">
        {loading && categories.length === 0 ? (
          <div className="p-12"><PageLoader /></div>
        ) : categories.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            No categories found. Click "Add Category" to create one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-800/60 border-b border-gray-800 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  <th className="py-3 px-6">Category Name</th>
                  <th className="py-3 px-6">Description</th>
                  <th className="py-3 px-6">Products Count</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800 text-sm">
                {categories.map((c) => {
                  const isDeleting = deletingId === c._id;
                  const count = c.productCount ?? c.productsCount ?? 0;

                  return (
                    <tr key={c._id} className="hover:bg-gray-850 transition-colors">
                      <td className="py-3.5 px-6 font-semibold text-white capitalize">
                        {c.name}
                      </td>
                      <td className="py-3.5 px-6 text-gray-400 text-xs max-w-xs truncate">
                        {c.description || '—'}
                      </td>
                      <td className="py-3.5 px-6 font-medium text-blue-400">
                        <span className="badge bg-blue-950/70 text-blue-300 border border-blue-800/60 font-bold">
                          {count} products
                        </span>
                      </td>
                      <td className="py-3.5 px-6">
                        <span
                          className={`badge ${
                            c.isActive !== false
                              ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-800/60'
                              : 'bg-gray-800 text-gray-400 border border-gray-700'
                          }`}
                        >
                          {c.isActive !== false ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => openEditModal(c)}
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleOpenDelete(c)}
                          disabled={isDeleting}
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-red-950/60 hover:bg-red-900/60 text-red-300 border border-red-800/50 transition-colors disabled:opacity-50"
                        >
                          {isDeleting ? 'Deleting...' : 'Delete'}
                        </button>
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

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, category: null })}
        onConfirm={handleConfirmDelete}
        loading={Boolean(deletingId)}
        type="danger"
        title="Delete Category"
        message={`Are you sure you want to delete category "${deleteModal.category?.name}"? Products under this category may become uncategorized. This action cannot be undone.`}
        confirmText="Delete Category"
      />

      {/* Add / Edit Category Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCategory ? 'Edit Category' : 'Add New Category'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Category Name
            </label>
            <input
              type="text"
              placeholder="e.g. Tablets, Wearables, Mobile"
              {...register('name')}
              className="input-field"
            />
            {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Description (optional)
            </label>
            <textarea
              rows={3}
              placeholder="Brief description of products in this category..."
              {...register('description')}
              className="input-field resize-none"
            />
          </div>

          <div className="flex space-x-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary flex-1 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : editingCategory ? 'Update' : 'Create Category'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
