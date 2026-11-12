import { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { getProductById } from '../../api/products';
import { createAdminProduct, updateAdminProduct, getAdminCategories, getAdminBrands } from '../../api/admin';
import { getCategories } from '../../api/categories';
import { getBrands } from '../../api/brands';
import ImageCropperModal from '../../components/admin/ImageCropperModal';
import { PageLoader } from '../../components/common/Loader';
import toast from 'react-hot-toast';

const schema = yup.object({
  name: yup.string().required('Product name is required').trim().min(2, 'Min 2 characters'),
  description: yup.string().required('Description is required').trim(),
  category: yup.string().required('Category is required'),
  brand: yup.string().required('Brand is required'),
  basePrice: yup
    .number()
    .typeError('Price must be a valid number')
    .required('Price is required')
    .positive('Price must be greater than 0'),
  stock: yup
    .number()
    .typeError('Stock must be a valid number')
    .required('Stock is required')
    .min(0, 'Stock cannot be negative'),
});

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [photos, setPhotos] = useState([]); // [{ id, url, file, isExisting }]
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  // Cropper modal state
  const [cropperOpen, setCropperOpen] = useState(false);
  const [cropSourceUrl, setCropSourceUrl] = useState('');
  const [reCroppingIndex, setReCroppingIndex] = useState(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name: '',
      description: '',
      category: '',
      brand: '',
      basePrice: '',
      stock: 10,
    },
  });

  // Load Categories & Brands exclusively from database
  useEffect(() => {
    Promise.all([
      getCategories().catch(() => getAdminCategories({ limit: 100 })),
      getBrands().catch(() => getAdminBrands({ limit: 100 })),
    ])
      .then(([catRes, brandRes]) => {
        const catPayload = catRes?.data?.data || catRes?.data;
        const brandPayload = brandRes?.data?.data || brandRes?.data;
        const catList = catPayload?.categories || (Array.isArray(catPayload) ? catPayload : []);
        const brandList = brandPayload?.brands || (Array.isArray(brandPayload) ? brandPayload : []);

        // Purely reflect dynamic categories and brands from admin
        setCategories(catList);
        setBrands(brandList);
      })
      .catch(() => {
        setCategories([]);
        setBrands([]);
      });
  }, []);

  // If in Edit mode, fetch product details
  useEffect(() => {
    if (isEdit) {
      setLoading(true);
      getProductById(id)
        .then((res) => {
          const prod = res.data?.data?.product || res.data?.data;
          if (prod) {
            setValue('name', prod.name);
            setValue('description', prod.description);
            setValue('category', typeof prod.category === 'object' ? prod.category?.name : prod.category);
            setValue('brand', typeof prod.brand === 'object' ? prod.brand?.name : prod.brand);
            setValue('basePrice', prod.basePrice);
            setValue('stock', prod.stock ?? 10);

            if (prod.images && Array.isArray(prod.images)) {
              setPhotos(
                prod.images.map((img, idx) => ({
                  id: `existing-${idx}`,
                  url: img.startsWith('http') || img.startsWith('data:') ? img : `http://localhost:3000${img}`,
                  originalUrl: img,
                  isExisting: true,
                }))
              );
            }
          }
        })
        .catch((err) => {
          toast.error(err.response?.data?.message || 'Failed to load product details');
          navigate('/admin/products');
        })
        .finally(() => setLoading(false));
    }
  }, [id, isEdit, setValue, navigate]);

  // Handle Photo selection
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (photos.length >= 5) {
      toast.error('Maximum 5 photos allowed! Remove one to upload another.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setCropSourceUrl(reader.result);
      setReCroppingIndex(null);
      setCropperOpen(true);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Re-crop existing or new photo
  const handleReCrop = (index) => {
    const photo = photos[index];
    setCropSourceUrl(photo.url);
    setReCroppingIndex(index);
    setCropperOpen(true);
  };

  // On Crop Applied
  const handleCropComplete = (croppedBlob, croppedDataUrl) => {
    if (reCroppingIndex !== null) {
      // update existing photo at index
      setPhotos((prev) => {
        const next = [...prev];
        next[reCroppingIndex] = {
          ...next[reCroppingIndex],
          url: croppedDataUrl,
          file: croppedBlob,
          isExisting: false, // marked as new file
        };
        return next;
      });
      toast.success('Crop updated');
    } else {
      // Add new photo
      if (photos.length >= 5) {
        toast.error('Maximum 5 photos allowed!');
        return;
      }
      setPhotos((prev) => [
        ...prev,
        {
          id: Date.now(),
          url: croppedDataUrl,
          file: croppedBlob,
          isExisting: false,
        },
      ]);
      toast.success('Photo cropped and added');
    }
  };

  const handleRemovePhoto = (index) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== index));
  };

  const onSubmit = async (data) => {
    if (photos.length > 5) {
      toast.error('Maximum 5 photos allowed!');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', data.name);
      formData.append('description', data.description);
      formData.append('category', data.category);
      formData.append('brand', data.brand);
      formData.append('basePrice', Number(data.basePrice));
      formData.append('stock', Number(data.stock));

      // Append default variant matching basePrice & stock
      const variants = [
        {
          name: 'Standard',
          price: Number(data.basePrice),
          stock: Number(data.stock),
        },
      ];
      formData.append('variants', JSON.stringify(variants));

      // Existing images to retain
      const existingImages = photos
        .filter((p) => p.isExisting && p.originalUrl)
        .map((p) => p.originalUrl);
      formData.append('existingImages', JSON.stringify(existingImages));

      // New cropped image files
      photos.forEach((p, idx) => {
        if (p.file) {
          formData.append('images', p.file, `product-photo-${idx}.jpg`);
        }
      });

      if (isEdit) {
        await updateAdminProduct(id, formData);
        toast.success('Product updated successfully');
      } else {
        await createAdminProduct(formData);
        toast.success('Product created successfully');
      }

      navigate('/admin/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <button
            onClick={() => navigate('/admin/products')}
            className="text-xs text-blue-600 hover:underline mb-1 inline-flex items-center"
          >
            ← Back to products catalog
          </button>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEdit ? 'Edit Product' : 'Add New Product'}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Main Details Card */}
        <div className="card p-6 space-y-4">
          <h2 className="text-base font-semibold text-gray-900 border-b border-gray-100 pb-3">
            General Information
          </h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
            <input
              type="text"
              placeholder="e.g. iPhone 15 Pro, Dell XPS 15"
              {...register('name')}
              className="input-field"
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              rows={4}
              placeholder="Provide a detailed product description, technical specifications, and key highlights..."
              {...register('description')}
              className="input-field resize-none"
            />
            {errors.description && (
              <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-gray-700">Category</label>
                <Link to="/admin/categories" className="text-xs text-blue-600 hover:underline">
                  + Manage Categories
                </Link>
              </div>
              <select {...register('category')} className="input-field bg-white">
                <option value="">
                  {categories.length > 0 ? 'Select Category' : '-- No categories found (create first) --'}
                </option>
                {categories.map((c, i) => {
                  const val = typeof c === 'object' ? c.name : c;
                  return (
                    <option key={c._id || i} value={val} className="capitalize">
                      {val}
                    </option>
                  );
                })}
              </select>
              {categories.length === 0 ? (
                <p className="text-xs text-amber-600 mt-1">
                  No categories created yet.{' '}
                  <Link to="/admin/categories" className="underline font-semibold hover:text-amber-700">
                    + Create Category
                  </Link>
                </p>
              ) : (
                errors.category && (
                  <p className="text-xs text-red-500 mt-1">{errors.category.message}</p>
                )
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-gray-700">Brand</label>
                <Link to="/admin/brands" className="text-xs text-blue-600 hover:underline">
                  + Manage Brands
                </Link>
              </div>
              <select {...register('brand')} className="input-field bg-white">
                <option value="">
                  {brands.length > 0 ? 'Select Brand' : '-- No brands found (create first) --'}
                </option>
                {brands.map((b, i) => {
                  const val = typeof b === 'object' ? b.name : b;
                  return (
                    <option key={b._id || i} value={val}>
                      {val}
                    </option>
                  );
                })}
              </select>
              {brands.length === 0 ? (
                <p className="text-xs text-amber-600 mt-1">
                  No brands created yet.{' '}
                  <Link to="/admin/brands" className="underline font-semibold hover:text-amber-700">
                    + Create Brand
                  </Link>
                </p>
              ) : (
                errors.brand && <p className="text-xs text-red-500 mt-1">{errors.brand.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Base Price (₹)</label>
              <input
                type="number"
                placeholder="e.g. 79999"
                {...register('basePrice')}
                className="input-field"
              />
              {errors.basePrice && (
                <p className="text-xs text-red-500 mt-1">{errors.basePrice.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stock Quantity</label>
              <input
                type="number"
                placeholder="e.g. 25"
                {...register('stock')}
                className="input-field"
              />
              {errors.stock && (
                <p className="text-xs text-red-500 mt-1">{errors.stock.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Photos Management Card */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div>
              <h2 className="text-base font-semibold text-gray-900">
                Product Photos ({photos.length}/5)
              </h2>
              <p className="text-xs text-gray-500">
                Enforced max 5 photos. Upload and crop images to 1:1 square or custom ratio.
              </p>
            </div>
            {photos.length < 5 && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-primary text-xs py-1.5 px-3"
              >
                + Upload Photo
              </button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />

          {photos.length === 0 ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-blue-400 transition-colors"
            >
              <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <p className="text-sm font-medium text-gray-700">Click to upload product photo</p>
              <p className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP up to 5MB. Crop dialog will open.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {photos.map((photo, idx) => (
                <div
                  key={photo.id || idx}
                  className="relative group rounded-xl overflow-hidden border border-gray-200 bg-gray-50 aspect-square flex flex-col items-center justify-center"
                >
                  <img
                    src={photo.url}
                    alt={`Photo ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {idx === 0 && (
                    <span className="absolute top-1 left-1 badge bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5">
                      Main
                    </span>
                  )}
                  {/* Hover Overlay with Re-crop & Delete */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2 p-2">
                    <button
                      type="button"
                      onClick={() => handleReCrop(idx)}
                      className="p-1.5 bg-blue-600 text-white rounded-lg text-xs hover:bg-blue-700 transition-colors"
                      title="Re-crop photo"
                    >
                      ✂️ Crop
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(idx)}
                      className="p-1.5 bg-red-600 text-white rounded-lg text-xs hover:bg-red-700 transition-colors"
                      title="Delete photo"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Actions */}
        <div className="flex space-x-4">
          <button
            type="button"
            onClick={() => navigate('/admin/products')}
            className="btn-secondary flex-1 py-3"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary flex-1 py-3 disabled:opacity-50 font-semibold"
          >
            {submitting ? 'Saving Product...' : isEdit ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </form>

      {/* Image Cropper Modal */}
      <ImageCropperModal
        isOpen={cropperOpen}
        onClose={() => setCropperOpen(false)}
        imageSrc={cropSourceUrl}
        onCropComplete={handleCropComplete}
      />
    </div>
  );
}
