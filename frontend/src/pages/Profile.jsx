import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import {
  getProfile,
  updateProfile,
  addAddress,
  updateAddress,
  deleteAddress,
} from '../api/user';
import { updateUser } from '../store/slices/authSlice';
import Modal from '../components/common/Modal';
import { PageLoader } from '../components/common/Loader';
import ImageCropperModal from '../components/admin/ImageCropperModal';

const addressSchema = yup.object({
  label: yup.string().required('Label is required'),
  street: yup.string().required('Street is required'),
  city: yup.string().required('City is required'),
  state: yup.string().required('State is required'),
  pincode: yup
    .string()
    .required('Pincode is required')
    .matches(/^\d{6}$/, 'Pincode must be 6 digits'),
});

export default function Profile() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [savingName, setSavingName] = useState(false);

  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddr, setEditingAddr] = useState(null);
  const [cropperOpen, setCropperOpen] = useState(false);
  const [cropSourceUrl, setCropSourceUrl] = useState('');
  const [isEditingExistingPhoto, setIsEditingExistingPhoto] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imgLoadError, setImgLoadError] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: yupResolver(addressSchema) });

  const loadProfile = () => {
    setLoading(true);
    getProfile()
      .then((res) => {
        const u = res.data?.data?.user;
        setUser(u);
        setNameInput(u?.name || '');
        if (u) dispatch(updateUser(u));
      })
      .catch((err) => toast.error(err.response?.data?.message || 'Failed to load profile'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const getProfileImageUrl = (img) => {
    if (!img) return '';
    if (img.startsWith('http') || img.startsWith('data:') || img.startsWith('/uploads')) {
      return img;
    }
    return `http://localhost:3000${img}`;
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setCropSourceUrl(reader.result);
      setIsEditingExistingPhoto(false);
      setCropperOpen(true);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleEditExistingPhoto = () => {
    if (!user?.profileImage) return;
    setCropSourceUrl(getProfileImageUrl(user.profileImage));
    setIsEditingExistingPhoto(true);
    setCropperOpen(true);
  };

  const handleRemoveProfilePhoto = async () => {
    setUploadingImage(true);
    const toastId = toast.loading('Removing profile photo...');
    try {
      const res = await updateProfile({ profileImage: null });
      const u = res.data?.data?.user;
      setUser(u);
      if (u) dispatch(updateUser(u));
      toast.success('Profile photo removed', { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove photo', { id: toastId });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCropComplete = async (croppedBlob) => {
    setUploadingImage(true);
    const toastId = toast.loading('Updating profile photo...');
    try {
      const formData = new FormData();
      formData.append('profileImage', croppedBlob, 'profile.jpg');
      const res = await updateProfile(formData);
      const u = res.data?.data?.user;
      setUser(u);
      setImgLoadError(false);
      if (u) dispatch(updateUser(u));
      toast.success('Profile photo updated', { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload image', { id: toastId });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveName = async () => {
    if (!nameInput.trim() || nameInput.trim().length < 2) {
      toast.error('Name must be at least 2 characters');
      return;
    }
    setSavingName(true);
    try {
      const res = await updateProfile({ name: nameInput.trim() });
      const u = res.data?.data?.user;
      setUser(u);
      dispatch(updateUser(u));
      setEditingName(false);
      toast.success('Name updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update name');
    } finally {
      setSavingName(false);
    }
  };

  const openAddModal = () => {
    setEditingAddr(null);
    reset({ label: '', street: '', city: '', state: '', pincode: '' });
    setAddressModalOpen(true);
  };

  const openEditModal = (addr) => {
    setEditingAddr(addr);
    reset({
      label: addr.label,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
    });
    setAddressModalOpen(true);
  };

  const handleSaveAddress = async (data) => {
    try {
      let res;
      if (editingAddr) {
        res = await updateAddress(editingAddr._id, data);
        toast.success('Address updated');
      } else {
        res = await addAddress(data);
        toast.success('Address added');
      }
      const u = res.data?.data?.user;
      setUser(u);
      setAddressModalOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save address');
    }
  };

  const handleDeleteAddress = async (addrId) => {
    try {
      const res = await deleteAddress(addrId);
      setUser(res.data?.data?.user);
      toast.success('Address deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete address');
    }
  };

  if (loading) return <PageLoader />;
  if (!user) return null;

  const addresses = user.addresses || [];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <h1 className="text-2xl font-bold text-white">My Profile</h1>

      {/* Profile Info Card */}
      <div className="card p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6">
        {/* Profile Avatar */}
        <div className="relative group flex-shrink-0">
          <div
            onClick={() => !uploadingImage && fileInputRef.current?.click()}
            className="w-24 h-24 rounded-full overflow-hidden bg-gray-900 flex items-center justify-center cursor-pointer border-2 border-blue-500 shadow-md"
          >
            {user.profileImage && !imgLoadError ? (
              <img
                src={getProfileImageUrl(user.profileImage)}
                alt={user.name}
                onError={() => setImgLoadError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-3xl font-bold text-blue-400">
                {user.name?.[0]?.toUpperCase() || 'U'}
              </span>
            )}
          </div>
          {user.profileImage ? (
            <button
              type="button"
              disabled={uploadingImage}
              onClick={handleEditExistingPhoto}
              className="absolute bottom-0 right-0 bg-blue-600 text-white p-1.5 rounded-full shadow hover:bg-blue-700 transition-colors disabled:opacity-50"
              title="Edit Profile Photo"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                />
              </svg>
            </button>
          ) : (
            <button
              type="button"
              disabled={uploadingImage}
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 bg-blue-600 text-white p-1.5 rounded-full shadow hover:bg-blue-700 transition-colors disabled:opacity-50"
              title="Upload Profile Photo"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
          />
        </div>

        {/* Name & Email */}
        <div className="flex-1 w-full text-center sm:text-left">
          {editingName ? (
            <div className="flex items-center space-x-2 max-w-sm mx-auto sm:mx-0">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="input-field py-1.5 text-sm"
              />
              <button
                onClick={handleSaveName}
                disabled={savingName}
                className="btn-primary text-xs py-2 px-3"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setEditingName(false);
                  setNameInput(user.name);
                }}
                className="btn-secondary text-xs py-2 px-3"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-center sm:justify-start space-x-2">
              <h2 className="text-xl font-bold text-white">{user.name}</h2>
              <button
                onClick={() => setEditingName(true)}
                className="text-xs text-blue-400 hover:underline font-medium"
              >
                Edit
              </button>
            </div>
          )}

          <p className="text-sm text-gray-400 mt-1">{user.email}</p>

          <div className="mt-4">
            <button
              onClick={() => navigate('/change-password')}
              className="btn-secondary text-sm py-1.5 px-4"
            >
              Change Password
            </button>
          </div>
        </div>
      </div>

      {/* Saved Addresses Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-white">Saved Addresses ({addresses.length}/3)</h2>
            <p className="text-xs text-gray-400">Manage delivery addresses for faster checkout</p>
          </div>
          {addresses.length < 3 && (
            <button onClick={openAddModal} className="btn-primary text-sm py-2 px-4">
              + Add Address
            </button>
          )}
        </div>

        {addresses.length === 0 ? (
          <div className="card p-8 text-center text-gray-400 text-sm">
            No addresses saved yet. Add up to 3 addresses.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {addresses.map((addr) => (
              <div key={addr._id} className="card p-5 flex flex-col justify-between">
                <div>
                  <span className="badge bg-blue-950/70 text-blue-300 border border-blue-800/60 font-semibold uppercase text-xs mb-2">
                    {addr.label}
                  </span>
                  <p className="text-sm font-medium text-white">{addr.street}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {addr.city}, {addr.state} - {addr.pincode}
                  </p>
                </div>
                <div className="flex space-x-3 mt-4 pt-3 border-t border-gray-800 text-xs font-medium">
                  <button
                    onClick={() => openEditModal(addr)}
                    className="text-blue-400 hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteAddress(addr._id)}
                    className="text-red-400 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Address Modal */}
      <Modal
        isOpen={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        title={editingAddr ? 'Edit Address' : 'Add Address'}
      >
        <form onSubmit={handleSubmit(handleSaveAddress)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Label</label>
            <input type="text" placeholder="Home, Work, etc." {...register('label')} className="input-field" />
            {errors.label && <p className="text-xs text-red-500 mt-1">{errors.label.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Street</label>
            <input type="text" placeholder="Street address" {...register('street')} className="input-field" />
            {errors.street && <p className="text-xs text-red-500 mt-1">{errors.street.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">City</label>
              <input type="text" placeholder="City" {...register('city')} className="input-field" />
              {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">State</label>
              <input type="text" placeholder="State" {...register('state')} className="input-field" />
              {errors.state && <p className="text-xs text-red-500 mt-1">{errors.state.message}</p>}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Pincode</label>
            <input type="text" maxLength={6} placeholder="6-digit pincode" {...register('pincode')} className="input-field" />
            {errors.pincode && <p className="text-xs text-red-500 mt-1">{errors.pincode.message}</p>}
          </div>
          <div className="flex space-x-3 pt-2">
            <button type="button" onClick={() => setAddressModalOpen(false)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1">
              Save
            </button>
          </div>
        </form>
      </Modal>

      <ImageCropperModal
        isOpen={cropperOpen}
        onClose={() => setCropperOpen(false)}
        imageSrc={cropSourceUrl}
        onCropComplete={handleCropComplete}
        onRemove={isEditingExistingPhoto ? handleRemoveProfilePhoto : undefined}
      />
    </div>
  );
}
