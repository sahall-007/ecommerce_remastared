import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAdminProducts, deleteAdminProduct } from '../../api/admin';
import Pagination from '../../components/common/Pagination';
import { PageLoader } from '../../components/common/Loader';
import ConfirmModal from '../../components/common/ConfirmModal';
import { formatPrice } from '../../utils/formatPrice';
import { getImageUrl, handleImageError } from '../../utils/imageHelper';
import toast from 'react-hot-toast';

export default function AdminProducts() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    product: null,
  });

  const fetchProductsList = (currentPage = page) => {
    setLoading(true);
    getAdminProducts({ page: currentPage, limit: 10 })
      .then((res) => {
        const data = res.data?.data;
        const list = data?.products || (Array.isArray(data) ? data : []);
        setProducts(list);
        setTotalPages(data?.pagination?.totalPages || data?.totalPages || 1);
        setTotal(data?.pagination?.total || data?.total || list.length);
      })
      .catch((err) => toast.error(err.response?.data?.message || 'Failed to load products'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProductsList(page);
  }, [page]);

  const handleOpenDelete = (prod) => {
    setDeleteModal({
      isOpen: true,
      product: prod,
    });
  };

  const handleConfirmDelete = async () => {
    const prod = deleteModal.product;
    if (!prod) return;

    setDeletingId(prod._id);
    try {
      await deleteAdminProduct(prod._id);
      toast.success(`Product "${prod.name}" deleted successfully`);
      setDeleteModal({ isOpen: false, product: null });
      fetchProductsList(page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Products Catalog</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Manage inventory, stocks, and pricing. ({total} products)
          </p>
        </div>
        <Link
          to="/admin/products/add"
          className="btn-primary text-sm inline-flex items-center space-x-2 py-2 px-4 shadow-sm"
        >
          <span>+</span>
          <span>Add Product</span>
        </Link>
      </div>

      <div className="card overflow-hidden">
        {loading && products.length === 0 ? (
          <div className="p-12"><PageLoader /></div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            No products found in catalog. Click "Add Product" to create one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-800/60 border-b border-gray-800 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  <th className="py-3 px-6">Image</th>
                  <th className="py-3 px-6">Product Name</th>
                  <th className="py-3 px-6">Category</th>
                  <th className="py-3 px-6">Brand</th>
                  <th className="py-3 px-6">Price</th>
                  <th className="py-3 px-6">Stock Left</th>
                  <th className="py-3 px-6">Quantity Sold</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800 text-sm">
                {products.map((p) => {
                  const rawThumb = p.images?.[0] || p.variants?.[0]?.images?.[0] || p.image;
                  const thumb = getImageUrl(rawThumb);
                  const totalStock = p.stock ?? (p.variants?.reduce((sum, v) => sum + (v.stock || 0), 0) ?? 0);
                  const isDeleting = deletingId === p._id;

                  return (
                    <tr key={p._id} className="hover:bg-gray-850 transition-colors">
                      <td className="py-3 px-6">
                        <img
                          src={thumb}
                          alt={p.name}
                          className="w-12 h-12 object-contain p-0.5 rounded-lg border border-gray-800 bg-gray-950"
                          onError={handleImageError}
                        />
                      </td>
                      <td className="py-3.5 px-6 font-medium text-white max-w-xs truncate">
                        {p.name}
                      </td>
                      <td className="py-3.5 px-6">
                        <span className="badge bg-blue-950/70 text-blue-300 border border-blue-800/60 capitalize">
                          {typeof p.category === 'object' ? p.category?.name : p.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-gray-300 font-medium">
                        {typeof p.brand === 'object' ? p.brand?.name : p.brand}
                      </td>
                      <td className="py-3.5 px-6 font-semibold text-white whitespace-nowrap">
                        {formatPrice(p.basePrice)}
                      </td>
                      <td className="py-3.5 px-6">
                        <span
                          className={`badge font-bold ${
                            totalStock > 5
                              ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-800/60'
                              : totalStock > 0
                              ? 'bg-yellow-950/70 text-yellow-300 border border-yellow-800/60'
                              : 'bg-red-950/70 text-red-300 border border-red-800/60'
                          }`}
                        >
                          {totalStock > 0 ? totalStock : 'Out of Stock'}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 font-semibold text-blue-400">
                        {p.soldCount ?? 0}
                      </td>
                      <td className="py-3.5 px-6 text-right whitespace-nowrap space-x-2">
                        <button
                          onClick={() => navigate(`/admin/products/edit/${p._id}`)}
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleOpenDelete(p)}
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
        onClose={() => setDeleteModal({ isOpen: false, product: null })}
        onConfirm={handleConfirmDelete}
        loading={Boolean(deletingId)}
        type="danger"
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteModal.product?.name}"? All its variant inventory, images, and catalog details will be permanently removed. This cannot be undone.`}
        confirmText="Delete Product"
      />
    </div>
  );
}
