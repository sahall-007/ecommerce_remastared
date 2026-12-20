import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  getAdminBrands,
  createAdminBrand,
  updateAdminBrand,
  deleteAdminBrand,
} from '../../api/admin';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import ConfirmModal from '../../components/common/ConfirmModal';
import { PageLoader } from '../../components/common/Loader';
import toast from 'react-hot-toast';

const schema = yup.object({
  name: yup
    .string()
    .required('Brand name is required')
    .trim()
    .min(2, 'Name must be at least 2 characters'),
  description: yup.string().nullable(),
});

export default function AdminBrands() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    brand: null,
  });

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ resolver: yupResolver(schema) });

  const fetchBrandsList = (currentPage = page) => {
    setLoading(true);
    getAdminBrands({ page: currentPage, limit: 10 })
      .then((res) => {
        const data = res.data?.data;
        const list = data?.brands || (Array.isArray(data) ? data : []);
        setBrands(list);
        setTotalPages(data?.pagination?.totalPages || data?.totalPages || 1);
        setTotal(data?.pagination?.total || data?.total || list.length);
      })
      .catch((err) => toast.error(err.response?.data?.message || 'Failed to load brands'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBrandsList(page);
  }, [page]);

  const openAddModal = () => {
    setEditingBrand(null);
    reset({ name: '', description: '' });
    setModalOpen(true);
  };

  const openEditModal = (brand) => {
    setEditingBrand(brand);
    reset({ name: brand.name, description: brand.description || '' });
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    const trimmedName = data.name.trim();

    // Frontend Case-Insensitive Duplicate Check
    const isDuplicate = brands.some(
      (b) =>
        b.name.trim().toLowerCase() === trimmedName.toLowerCase() &&
        (!editingBrand || b._id !== editingBrand._id)
    );

    if (isDuplicate) {
      setError('name', {
        type: 'manual',
        message: `Brand "${trimmedName}" already exists!`,
      });
      return;
    }

    setSubmitting(true);
    try {
      if (editingBrand) {
        await updateAdminBrand(editingBrand._id, {
          name: trimmedName,
          description: data.description?.trim() || '',
        });
        toast.success('Brand updated successfully');
      } else {
        await createAdminBrand({
          name: trimmedName,
          description: data.description?.trim() || '',
        });
        toast.success('Brand created successfully');
      }
      setModalOpen(false);
      fetchBrandsList(page);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save brand';
      toast.error(msg);
      if (msg.toLowerCase().includes('exist') || msg.toLowerCase().includes('duplicate')) {
        setError('name', { type: 'manual', message: msg });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenDelete = (brand) => {
    setDeleteModal({
      isOpen: true,
      brand,
    });
  };

  const handleConfirmDelete = async () => {
    const brand = deleteModal.brand;
    if (!brand) return;

    setDeletingId(brand._id);
    try {
      await deleteAdminBrand(brand._id);
      toast.success(`Brand "${brand.name}" deleted successfully`);
      setDeleteModal({ isOpen: false, brand: null });
      fetchBrandsList(page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete brand');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Brands Management</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Manage manufacturer and partner brand entities. ({total} total)
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="btn-primary text-sm inline-flex items-center space-x-2 py-2 px-4 shadow-sm"
        >
          <span>+</span>
          <span>Add Brand</span>
        </button>
      </div>

      <div className="card overflow-hidden">
        {loading && brands.length === 0 ? (
          <div className="p-12"><PageLoader /></div>
        ) : brands.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            No brands found. Click "Add Brand" to create one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-800/60 border-b border-gray-800 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  <th className="py-3 px-6">Brand Name</th>
                  <th className="py-3 px-6">Description</th>
                  <th className="py-3 px-6">Products Count</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800 text-sm">
                {brands.map((b) => {
                  const isDeleting = deletingId === b._id;
                  const count = b.productCount ?? b.productsCount ?? 0;

                  return (
                    <tr key={b._id} className="hover:bg-gray-850 transition-colors">
                      <td className="py-3.5 px-6 font-semibold text-white">
                        {b.name}
                      </td>
                      <td className="py-3.5 px-6 text-gray-400 text-xs max-w-xs truncate">
                        {b.description || '—'}
                      </td>
                      <td className="py-3.5 px-6 font-medium text-blue-400">
                        <span className="badge bg-purple-950/70 text-purple-300 border border-purple-800/60 font-bold">
                          {count} products
                        </span>
                      </td>
                      <td className="py-3.5 px-6">
                        <span
                          className={`badge ${
                            b.isActive !== false
                              ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-800/60'
                              : 'bg-gray-800 text-gray-400 border border-gray-700'
                          }`}
                        >
                          {b.isActive !== false ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => openEditModal(b)}
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleOpenDelete(b)}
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
        onClose={() => setDeleteModal({ isOpen: false, brand: null })}
        onConfirm={handleConfirmDelete}
        loading={Boolean(deletingId)}
        type="danger"
        title="Delete Brand"
        message={`Are you sure you want to delete brand "${deleteModal.brand?.name}"? Products linked to this brand may need reassignment. This action cannot be undone.`}
        confirmText="Delete Brand"
      />

      {/* Add / Edit Brand Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingBrand ? 'Edit Brand' : 'Add New Brand'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Brand Name
            </label>
            <input
              type="text"
              placeholder="e.g. Sony, Asus, Dell"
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
              placeholder="Brief description of brand..."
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
              {submitting ? 'Saving...' : editingBrand ? 'Update' : 'Create Brand'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
