import { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { getProductById } from '../../api/products';
import { createAdminProduct, updateAdminProduct, getAdminCategories, getAdminBrands, uploadAdminImage } from '../../api/admin';
import { getCategories } from '../../api/categories';
import { getBrands } from '../../api/brands';
import ImageCropperModal from '../../components/admin/ImageCropperModal';
import { PageLoader } from '../../components/common/Loader';
import { formatPrice } from '../../utils/formatPrice';
import { getImageUrl, handleImageError } from '../../utils/imageHelper';
import toast from 'react-hot-toast';

const generalSchema = yup.object({
  name: yup.string().required('Product name is required').trim().min(2, 'Min 2 characters'),
  description: yup.string().required('Description is required').trim(),
  category: yup.string().required('Category is required'),
  brand: yup.string().required('Brand is required'),
});

const createEmptyVariant = (id = Date.now()) => ({
  id,
  color: '',
  storage: '',
  price: '',
  stock: 10,
  photos: [], // [{ id, url, file, isExisting }]
});

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  // Multi-variant state
  const [variants, setVariants] = useState([createEmptyVariant(1)]);

  // Cropper modal state
  const [cropperOpen, setCropperOpen] = useState(false);
  const [cropSourceUrl, setCropSourceUrl] = useState('');
  const [targetVariantIndex, setTargetVariantIndex] = useState(null);
  const [reCroppingPhotoIndex, setReCroppingPhotoIndex] = useState(null);

  // File input refs per variant
  const fileInputRefs = useRef({});

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(generalSchema),
    defaultValues: {
      name: '',
      description: '',
      category: '',
      brand: '',
    },
  });

  // Load Categories & Brands dynamically from database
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

        setCategories(catList);
        setBrands(brandList);
      })
      .catch(() => {
        setCategories([]);
        setBrands([]);
      });
  }, []);

  // Fetch product in edit mode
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

            if (prod.variants && prod.variants.length > 0) {
              setVariants(
                prod.variants.map((v, vIdx) => {
                  const varImages =
                    v.images && v.images.length > 0
                      ? v.images
                      : vIdx === 0 && prod.images && prod.images.length > 0
                      ? prod.images
                      : [];

                  return {
                    id: v._id || `v-${vIdx}-${Date.now()}`,
                    color: v.color || '',
                    storage: v.storage || (v.name && v.name !== 'Standard' ? v.name : ''),
                    price: v.price ?? prod.basePrice ?? '',
                    stock: v.stock ?? 10,
                    photos: varImages.map((img, pIdx) => ({
                      id: `img-${vIdx}-${pIdx}-${Date.now()}`,
                      url: getImageUrl(img),
                      originalUrl: img,
                      isExisting: true,
                    })),
                  };
                })
              );
            } else {
              setVariants([
                {
                  id: 1,
                  color: '',
                  storage: 'Standard',
                  price: prod.basePrice ?? '',
                  stock: prod.stock ?? 10,
                  photos: (prod.images || []).map((img, pIdx) => ({
                    id: `img-${pIdx}`,
                    url: getImageUrl(img),
                    originalUrl: img,
                    isExisting: true,
                  })),
                },
              ]);
            }
          }
        })
        .catch((err) => {
          toast.error(err.response?.data?.message || 'Failed to load product');
          navigate('/admin/products');
        })
        .finally(() => setLoading(false));
    }
  }, [id, isEdit, setValue, navigate]);

  // Variant field updates
  const handleVariantChange = (index, field, value) => {
    setVariants((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const handleAddVariant = () => {
    setVariants((prev) => [...prev, createEmptyVariant(Date.now())]);
    toast.success('New variant added below');
  };

  const handleRemoveVariant = (index) => {
    if (variants.length <= 1) {
      toast.error('Product must have at least one variant');
      return;
    }
    setVariants((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Image upload per variant
  const handleTriggerUpload = (vIndex) => {
    const v = variants[vIndex];
    if (v.photos.length >= 5) {
      toast.error('Maximum 5 photos allowed per variant');
      return;
    }
    if (fileInputRefs.current[vIndex]) {
      fileInputRefs.current[vIndex].click();
    }
  };

  const handleFileSelect = (e, vIndex) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (variants[vIndex].photos.length >= 5) {
      toast.error('Maximum 5 photos allowed per variant');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setCropSourceUrl(reader.result);
      setTargetVariantIndex(vIndex);
      setReCroppingPhotoIndex(null);
      setCropperOpen(true);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleReCrop = (vIndex, photoIndex) => {
    const photo = variants[vIndex].photos[photoIndex];
    setCropSourceUrl(photo.preview || getImageUrl(photo.url));
    setTargetVariantIndex(vIndex);
    setReCroppingPhotoIndex(photoIndex);
    setCropperOpen(true);
  };

  const handleCropComplete = async (croppedBlob, croppedDataUrl) => {
    if (targetVariantIndex === null) return;

    const toastId = toast.loading('Saving cropped photo...');
    try {
      let serverUrl = null;
      try {
        const res = await uploadAdminImage(croppedBlob);
        serverUrl = res.data?.url || res.data?.data?.url;
      } catch (uploadErr) {
        console.warn('Direct upload route returned error (server may need restart):', uploadErr);
      }

      setVariants((prev) => {
        const next = [...prev];
        const targetVar = { ...next[targetVariantIndex] };
        const currentPhotos = [...targetVar.photos];

        const photoObj = {
          id: Date.now(),
          url: serverUrl || croppedDataUrl,
          preview: croppedDataUrl,
          file: croppedBlob,
          isPendingUpload: !serverUrl,
        };

        if (reCroppingPhotoIndex !== null) {
          // Edit existing photo
          photoObj.id = currentPhotos[reCroppingPhotoIndex].id;
          currentPhotos[reCroppingPhotoIndex] = photoObj;
          toast.success(serverUrl ? 'Variant photo updated' : 'Photo updated (ready to save)', { id: toastId });
        } else {
          // Add new photo
          if (currentPhotos.length >= 5) {
            toast.error('Maximum 5 photos allowed per variant', { id: toastId });
            return prev;
          }
          currentPhotos.push(photoObj);
          toast.success(
            serverUrl
              ? 'Variant photo uploaded & added'
              : 'Photo cropped & ready! (Tip: restart backend terminal to store directly to disk)',
            { id: toastId, duration: 4000 }
          );
        }

        targetVar.photos = currentPhotos;
        next[targetVariantIndex] = targetVar;
        return next;
      });
    } catch (err) {
      toast.error('Failed to process image: ' + (err.message || 'Error'), { id: toastId });
    } finally {
      setCropperOpen(false);
      setCropSourceUrl('');
      setTargetVariantIndex(null);
      setReCroppingPhotoIndex(null);
    }
  };

  const handleRemovePhoto = (vIndex, photoIndex) => {
    setVariants((prev) => {
      const next = [...prev];
      const targetVar = { ...next[vIndex] };
      targetVar.photos = targetVar.photos.filter((_, idx) => idx !== photoIndex);
      next[vIndex] = targetVar;
      return next;
    });
  };

  // Form submit
  const onSubmit = async (data) => {
    // Validate variants
    if (!variants.length) {
      toast.error('At least one variant is required');
      return;
    }

    for (let i = 0; i < variants.length; i++) {
      const v = variants[i];
      const numPrice = Number(v.price);
      const numStock = Number(v.stock);

      if (isNaN(numPrice) || numPrice <= 0) {
        toast.error(`Variant #${i + 1}: Please enter a valid price greater than 0`);
        return;
      }
      if (isNaN(numStock) || numStock < 0) {
        toast.error(`Variant #${i + 1}: Please enter a valid stock quantity`);
        return;
      }
      if (!v.color?.trim() && !v.storage?.trim()) {
        toast.error(`Variant #${i + 1}: Please specify Color or Storage`);
        return;
      }
      if (v.photos.length > 5) {
        toast.error(`Variant #${i + 1}: Cannot exceed 5 photos`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const hasPendingFiles = variants.some((v) =>
        v.photos.some((p) => p.isPendingUpload && p.file)
      );

      if (hasPendingFiles) {
        // Send via multipart FormData directly to Multer!
        const formData = new FormData();
        formData.append('name', data.name.trim());
        formData.append('description', data.description.trim());
        formData.append('category', data.category);
        formData.append('brand', data.brand);

        const formattedVariants = variants.map((v, vIdx) => {
          const label =
            [v.color?.trim(), v.storage?.trim()].filter(Boolean).join(' - ') || 'Standard';

          // Retain existing/already uploaded URLs
          const existingUrls = v.photos
            .filter((p) => !p.isPendingUpload && p.url)
            .map((p) => p.url);

          // Append binary files for this variant
          v.photos.forEach((p, pIdx) => {
            if (p.isPendingUpload && p.file) {
              formData.append(
                `variant_${vIdx}_image_${pIdx}`,
                p.file,
                `variant-${vIdx}-${pIdx}.jpg`
              );
            }
          });

          return {
            name: label,
            color: v.color?.trim() || '',
            storage: v.storage?.trim() || '',
            price: Number(v.price),
            stock: Number(v.stock),
            images: existingUrls,
          };
        });

        formData.append('variants', JSON.stringify(formattedVariants));

        if (isEdit) {
          await updateAdminProduct(id, formData);
          toast.success('Product and variants updated successfully');
        } else {
          await createAdminProduct(formData);
          toast.success('Product created with variants successfully');
        }
      } else {
        // Pure JSON payload when photos are already uploaded URLs
        const formattedVariants = variants.map((v) => {
          const label =
            [v.color?.trim(), v.storage?.trim()].filter(Boolean).join(' - ') || 'Standard';
          return {
            name: label,
            color: v.color?.trim() || '',
            storage: v.storage?.trim() || '',
            price: Number(v.price),
            stock: Number(v.stock),
            images: v.photos.map((p) => p.url),
          };
        });

        const allImages = formattedVariants.flatMap((v) => v.images).filter(Boolean);
        const minPrice = Math.min(...formattedVariants.map((v) => v.price));
        const totalStock = formattedVariants.reduce((sum, v) => sum + v.stock, 0);

        const payload = {
          name: data.name.trim(),
          description: data.description.trim(),
          category: data.category,
          brand: data.brand,
          variants: formattedVariants,
          basePrice: minPrice,
          stock: totalStock,
          images: allImages,
        };

        if (isEdit) {
          await updateAdminProduct(id, payload);
          toast.success('Product and variants updated successfully');
        } else {
          await createAdminProduct(payload);
          toast.success('Product created with variants successfully');
        }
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
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <button
            onClick={() => navigate('/admin/products')}
            className="text-xs text-blue-400 hover:underline mb-1 inline-flex items-center"
          >
            ← Back to products catalog
          </button>
          <h1 className="text-2xl font-bold text-white">
            {isEdit ? 'Edit Product & Variants' : 'Add New Product'}
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Set general details once, then add one or multiple variants with colors, specs, stocks, and photos.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* ─── 1. General Information ────────────────────────────────────────── */}
        <div className="card p-6 space-y-4">
          <div className="border-b border-gray-800 pb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">1. General Information</h2>
            <span className="text-xs text-gray-400">Shared across all variants</span>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Product Name</label>
            <input
              type="text"
              placeholder="e.g. iPhone 15 Pro, Samsung Galaxy S24, Dell XPS 15"
              {...register('name')}
              className="input-field"
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
            <textarea
              rows={4}
              placeholder="Provide an overview of features, key specifications, camera setup, display details, warranty..."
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
                <label className="block text-sm font-medium text-gray-300">Category</label>
                <Link to="/admin/categories" className="text-xs text-blue-400 hover:underline">
                  + Manage Categories
                </Link>
              </div>
              <select {...register('category')} className="input-field bg-gray-900">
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
                <p className="text-xs text-amber-400 mt-1">
                  No categories created yet.{' '}
                  <Link to="/admin/categories" className="underline font-semibold hover:text-amber-300">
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
                <label className="block text-sm font-medium text-gray-300">Brand</label>
                <Link to="/admin/brands" className="text-xs text-blue-400 hover:underline">
                  + Manage Brands
                </Link>
              </div>
              <select {...register('brand')} className="input-field bg-gray-900">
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
                <p className="text-xs text-amber-400 mt-1">
                  No brands created yet.{' '}
                  <Link to="/admin/brands" className="underline font-semibold hover:text-amber-300">
                    + Create Brand
                  </Link>
                </p>
              ) : (
                errors.brand && <p className="text-xs text-red-500 mt-1">{errors.brand.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* ─── 2. Product Variants ───────────────────────────────────────────── */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">2. Product Variants ({variants.length})</h2>
              <p className="text-xs text-gray-400">
                Each variant can have its own Color, Storage, Price, Stock, and Photos (up to 5).
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddVariant}
              className="btn-primary text-xs py-2 px-3.5 flex items-center space-x-1.5 shadow-xs"
            >
              <span>+</span>
              <span>Add Another Variant</span>
            </button>
          </div>

          {variants.map((v, vIndex) => (
            <div
              key={v.id || vIndex}
              className="card p-6 border border-gray-800 hover:border-blue-500/60 transition-colors space-y-4"
            >
              <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                <div className="flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                    {vIndex + 1}
                  </span>
                  <h3 className="font-semibold text-white text-sm">
                    Variant #{vIndex + 1}{' '}
                    {v.color || v.storage ? (
                      <span className="text-gray-400 font-normal">
                        ({[v.color, v.storage].filter(Boolean).join(' / ')})
                      </span>
                    ) : null}
                  </h3>
                </div>

                {variants.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveVariant(vIndex)}
                    className="text-xs text-red-400 hover:text-red-300 hover:bg-red-950/60 px-2 py-1 rounded transition-colors font-medium"
                  >
                    🗑️ Remove Variant
                  </button>
                )}
              </div>

              {/* Variant Specs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">
                    Color <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={v.color}
                    onChange={(e) => handleVariantChange(vIndex, 'color', e.target.value)}
                    placeholder="e.g. Natural Titanium, Space Black"
                    className="input-field text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">
                    Storage / Spec <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={v.storage}
                    onChange={(e) => handleVariantChange(vIndex, 'storage', e.target.value)}
                    placeholder="e.g. 128GB, 256GB, 16GB RAM/512GB"
                    className="input-field text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">
                    Price (₹) <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="number"
                    value={v.price}
                    onChange={(e) => handleVariantChange(vIndex, 'price', e.target.value)}
                    placeholder="e.g. 79999"
                    className="input-field text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">
                    Stock Quantity <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="number"
                    value={v.stock}
                    onChange={(e) => handleVariantChange(vIndex, 'stock', e.target.value)}
                    placeholder="e.g. 15"
                    className="input-field text-sm"
                  />
                </div>
              </div>

              {/* Variant Photos with Cropper */}
              <div className="bg-gray-900/70 rounded-xl p-4 border border-gray-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-gray-200 uppercase tracking-wider">
                      Variant Photos ({v.photos.length}/5)
                    </h4>
                    <p className="text-[11px] text-gray-400">
                      Upload up to 5 photos for this variant. Photos will be cropped before saving.
                    </p>
                  </div>

                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      ref={(el) => (fileInputRefs.current[vIndex] = el)}
                      onChange={(e) => handleFileSelect(e, vIndex)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={v.photos.length >= 5}
                      onClick={() => handleTriggerUpload(vIndex)}
                      className="text-xs font-semibold py-1.5 px-3 rounded-lg border border-blue-500 text-blue-300 hover:bg-blue-950/60 bg-gray-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-2xs"
                    >
                      📸 Upload & Crop Photo
                    </button>
                  </div>
                </div>

                {/* Photos List */}
                {v.photos.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1">
                    {v.photos.map((photo, pIdx) => (
                      <div
                        key={photo.id || pIdx}
                        className="group relative rounded-lg border border-gray-700 overflow-hidden bg-gray-950 shadow-2xs"
                      >
                        <img
                          src={photo.preview || getImageUrl(photo.url)}
                          alt={`Variant ${vIndex + 1} photo ${pIdx + 1}`}
                          className="w-full h-24 object-contain p-1"
                          onError={handleImageError}
                        />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-1 p-1">
                          <button
                            type="button"
                            onClick={() => handleReCrop(vIndex, pIdx)}
                            className="bg-gray-800 text-white border border-gray-600 rounded p-1 text-[10px] font-bold hover:bg-gray-700 shadow-xs"
                            title="Crop again"
                          >
                            ✂️
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemovePhoto(vIndex, pIdx)}
                            className="bg-red-600 text-white rounded p-1 text-[10px] font-bold hover:bg-red-700 shadow-xs"
                            title="Delete photo"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 border-2 border-dashed border-gray-800 rounded-lg bg-gray-900/60">
                    <p className="text-xs text-gray-400">
                      No photos added for this variant yet. Click "Upload & Crop Photo" above.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}

          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={handleAddVariant}
              className="btn-secondary text-sm py-2 px-6 flex items-center space-x-2 border-dashed border-2 border-blue-700/70 text-blue-400 hover:border-blue-500 hover:bg-blue-950/50"
            >
              <span>+</span>
              <span>Add Another Variant</span>
            </button>
          </div>
        </div>

        {/* ─── Actions ───────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-end space-x-4 border-t border-gray-800 pt-6">
          <button
            type="button"
            onClick={() => navigate('/admin/products')}
            className="btn-secondary py-2.5 px-5 text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary py-2.5 px-8 text-sm font-semibold shadow-md disabled:opacity-50"
          >
            {submitting ? 'Saving Product...' : isEdit ? 'Update Product & Variants' : 'Create Product'}
          </button>
        </div>
      </form>

      {/* Image Cropper Modal */}
      <ImageCropperModal
        isOpen={cropperOpen}
        onClose={() => {
          setCropperOpen(false);
          setCropSourceUrl('');
          setTargetVariantIndex(null);
          setReCroppingPhotoIndex(null);
        }}
        imageSrc={cropSourceUrl}
        onCropComplete={handleCropComplete}
      />
    </div>
  );
}
