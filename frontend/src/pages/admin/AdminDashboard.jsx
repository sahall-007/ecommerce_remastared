import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getUsers, getAdminProducts, getAdminCategories, getAdminBrands } from '../../api/admin';
import { PageLoader } from '../../components/common/Loader';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    usersCount: 0,
    productsCount: 0,
    categoriesCount: 0,
    brandsCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getUsers({ limit: 1 }).catch(() => ({ data: { data: { pagination: { total: 0 } } } })),
      getAdminProducts({ limit: 1 }).catch(() => ({ data: { data: { pagination: { total: 0 } } } })),
      getAdminCategories({ limit: 1 }).catch(() => ({ data: { data: { pagination: { total: 0 } } } })),
      getAdminBrands({ limit: 1 }).catch(() => ({ data: { data: { pagination: { total: 0 } } } })),
    ])
      .then(([uRes, pRes, cRes, bRes]) => {
        setStats({
          usersCount: uRes.data?.data?.pagination?.total ?? uRes.data?.data?.users?.length ?? 0,
          productsCount: pRes.data?.data?.pagination?.total ?? pRes.data?.data?.products?.length ?? 0,
          categoriesCount: cRes.data?.data?.pagination?.total ?? cRes.data?.data?.categories?.length ?? 0,
          brandsCount: bRes.data?.data?.pagination?.total ?? bRes.data?.data?.brands?.length ?? 0,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  const statCards = [
    {
      title: 'Total Users',
      value: stats.usersCount,
      link: '/admin/users',
      color: 'bg-blue-500',
      icon: (
        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
    {
      title: 'Products in Catalog',
      value: stats.productsCount,
      link: '/admin/products',
      color: 'bg-emerald-500',
      icon: (
        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
    },
    {
      title: 'Categories',
      value: stats.categoriesCount,
      link: '/admin/categories',
      color: 'bg-purple-500',
      icon: (
        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
      ),
    },
    {
      title: 'Brands',
      value: stats.brandsCount,
      link: '/admin/brands',
      color: 'bg-amber-500',
      icon: (
        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
        <p className="text-sm text-gray-400 mt-1">
          Monitor your ecommerce platform's metrics and inventory.
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => (
          <Link
            key={idx}
            to={card.link}
            className="card p-6 hover:border-gray-700 transition-all group flex items-center justify-between"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">
                {card.title}
              </p>
              <p className="text-3xl font-extrabold text-white">{card.value}</p>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.color} shadow-md group-hover:scale-105 transition-transform`}>
              {card.icon}
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Action Shortcuts */}
      <div className="card p-6">
        <h2 className="text-lg font-bold text-white mb-4">Quick Management Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            to="/admin/products/add"
            className="p-4 rounded-xl border border-blue-900/60 bg-blue-950/40 hover:bg-blue-950/60 transition-colors flex items-center space-x-3"
          >
            <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">
              +
            </div>
            <div>
              <p className="font-semibold text-blue-300 text-sm">Add New Product</p>
              <p className="text-xs text-blue-400/80">Upload photos & set variants</p>
            </div>
          </Link>

          <Link
            to="/admin/categories"
            className="p-4 rounded-xl border border-purple-900/60 bg-purple-950/40 hover:bg-purple-950/60 transition-colors flex items-center space-x-3"
          >
            <div className="w-10 h-10 rounded-lg bg-purple-600 text-white flex items-center justify-center font-bold">
              C
            </div>
            <div>
              <p className="font-semibold text-purple-300 text-sm">Manage Categories</p>
              <p className="text-xs text-purple-400/80">Add or edit product taxonomy</p>
            </div>
          </Link>

          <Link
            to="/admin/users"
            className="p-4 rounded-xl border border-emerald-900/60 bg-emerald-950/40 hover:bg-emerald-950/60 transition-colors flex items-center space-x-3"
          >
            <div className="w-10 h-10 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
              U
            </div>
            <div>
              <p className="font-semibold text-emerald-300 text-sm">Manage Users</p>
              <p className="text-xs text-emerald-400/80">View users & toggle block status</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
