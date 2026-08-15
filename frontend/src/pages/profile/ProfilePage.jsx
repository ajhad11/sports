import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { authApi } from '../../services/api';
import { setUser } from '../../redux/slices/authSlice';
import { addToast } from '../../redux/slices/uiSlice';
import {
  User as UserIcon, MapPin, Key, Package, Plus,
  Edit2, Trash2, CheckCircle2, ShieldCheck, Phone, Mail
} from 'lucide-react';

export default function ProfilePage() {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const [activeTab, setActiveTab] = useState('info'); // 'info' | 'addresses' | 'security'

  // Personal Info Form
  const [profileData, setProfileData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone: user?.phone || '',
    bio: user?.profile?.bio || '',
    gender: user?.profile?.gender || 'MALE',
    birth_date: user?.profile?.birth_date || '',
  });
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Address State
  const [addresses, setAddresses] = useState([]);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [addressForm, setAddressForm] = useState({
    full_name: '',
    phone: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    pincode: '',
    country: 'United States',
    address_type: 'HOME',
    is_default: false,
  });

  // Password Form
  const [passwordForm, setPasswordForm] = useState({
    old_password: '',
    new_password: '',
    confirm_new_password: '',
  });
  const [updatingPassword, setUpdatingPassword] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      authApi.getProfile().then((res) => {
        setProfileData({
          first_name: res.data.first_name || '',
          last_name: res.data.last_name || '',
          phone: res.data.phone || '',
          bio: res.data.profile?.bio || '',
          gender: res.data.profile?.gender || 'MALE',
          birth_date: res.data.profile?.birth_date || '',
        });
        dispatch(setUser(res.data));
      }).catch(() => {});

      loadAddresses();
    }
  }, [isAuthenticated, dispatch]);

  const loadAddresses = () => {
    authApi.getAddresses().then((res) => setAddresses(res.data || [])).catch(() => {});
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      setUpdatingProfile(true);
      const res = await authApi.updateProfile(profileData);
      dispatch(setUser(res.data));
      dispatch(addToast({ type: 'success', message: 'Profile details updated successfully!' }));
    } catch (err) {
      dispatch(addToast({ type: 'error', message: 'Failed to update profile.' }));
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAddress) {
        await authApi.updateAddress(editingAddress.id, addressForm);
        dispatch(addToast({ type: 'success', message: 'Address updated.' }));
      } else {
        await authApi.addAddress(addressForm);
        dispatch(addToast({ type: 'success', message: 'New address added.' }));
      }
      setShowAddressModal(false);
      setEditingAddress(null);
      loadAddresses();
    } catch (err) {
      dispatch(addToast({ type: 'error', message: 'Failed to save address.' }));
    }
  };

  const handleOpenEditAddress = (addr) => {
    setEditingAddress(addr);
    setAddressForm({
      full_name: addr.full_name,
      phone: addr.phone,
      address_line1: addr.address_line1,
      address_line2: addr.address_line2 || '',
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
      country: addr.country,
      address_type: addr.address_type,
      is_default: addr.is_default,
    });
    setShowAddressModal(true);
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm('Delete this address?')) return;
    try {
      await authApi.deleteAddress(id);
      dispatch(addToast({ type: 'info', message: 'Address removed.' }));
      loadAddresses();
    } catch (err) {
      dispatch(addToast({ type: 'error', message: 'Failed to delete address.' }));
    }
  };

  const handleSetDefaultAddress = async (id) => {
    try {
      await authApi.setDefaultAddress(id);
      dispatch(addToast({ type: 'success', message: 'Default address updated.' }));
      loadAddresses();
    } catch (err) {
      dispatch(addToast({ type: 'error', message: 'Failed to set default address.' }));
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.new_password !== passwordForm.confirm_new_password) {
      dispatch(addToast({ type: 'error', message: 'New passwords do not match.' }));
      return;
    }
    try {
      setUpdatingPassword(true);
      await authApi.changePassword(passwordForm);
      dispatch(addToast({ type: 'success', message: 'Password changed successfully!' }));
      setPasswordForm({ old_password: '', new_password: '', confirm_new_password: '' });
    } catch (err) {
      const msg = err.response?.data?.old_password?.[0] || 'Failed to change password.';
      dispatch(addToast({ type: 'error', message: msg }));
    } finally {
      setUpdatingPassword(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem', minHeight: '80vh' }}>
      {/* Header Profile Greeting */}
      <div style={{
        background: 'linear-gradient(135deg, var(--bg-card) 0%, var(--bg-surface) 100%)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border-color)',
        padding: '2rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1.5rem',
        marginBottom: '2.5rem'
      }}>
        <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), #0284C7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1.6rem', color: '#0B0F19' }}>
          {user?.first_name ? user.first_name[0].toUpperCase() : 'U'}
        </div>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 900 }}>
            {user?.full_name || user?.username || 'Athlete Profile'}
          </h1>
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.88rem', color: 'var(--text-subtle)', marginTop: '4px' }}>
            <span>{user?.email}</span>
            {user?.phone && <span>• {user?.phone}</span>}
            <span className="badge badge-new" style={{ textTransform: 'uppercase' }}>{user?.role || 'Customer'}</span>
          </div>
        </div>
      </div>

      {/* Tabs Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '2rem' }} className="profile-layout">
        {/* Navigation Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button
            onClick={() => setActiveTab('info')}
            className={`btn ${activeTab === 'info' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', padding: '12px 16px' }}
          >
            <UserIcon size={18} />
            <span>Personal Info</span>
          </button>

          <button
            onClick={() => setActiveTab('addresses')}
            className={`btn ${activeTab === 'addresses' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', padding: '12px 16px' }}
          >
            <MapPin size={18} />
            <span>Address Book ({addresses.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('security')}
            className={`btn ${activeTab === 'security' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', padding: '12px 16px' }}
          >
            <Key size={18} />
            <span>Security & Password</span>
          </button>
        </div>

        {/* Content Pane */}
        <div>
          {/* TAB 1: PERSONAL INFO */}
          {activeTab === 'info' && (
            <div className="card" style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '1.5rem' }}>Personal Information</h3>

              <form onSubmit={handleProfileSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                  <div className="form-group">
                    <label className="form-label">First Name</label>
                    <input
                      type="text"
                      value={profileData.first_name}
                      onChange={(e) => setProfileData({ ...profileData, first_name: e.target.value })}
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Last Name</label>
                    <input
                      type="text"
                      value={profileData.last_name}
                      onChange={(e) => setProfileData({ ...profileData, last_name: e.target.value })}
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Contact Phone</label>
                    <input
                      type="text"
                      value={profileData.phone}
                      onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Gender</label>
                    <select
                      value={profileData.gender}
                      onChange={(e) => setProfileData({ ...profileData, gender: e.target.value })}
                      className="form-select"
                    >
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Athlete Bio & Sporting Interests</label>
                  <textarea
                    rows="3"
                    value={profileData.bio}
                    onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                    className="form-textarea"
                    placeholder="e.g. Marathon runner, weekend tennis competitor..."
                  />
                </div>

                <button type="submit" disabled={updatingProfile} className="btn btn-primary">
                  {updatingProfile ? 'Saving...' : 'Save Profile Changes'}
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: ADDRESS BOOK */}
          {activeTab === 'addresses' && (
            <div className="card" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Saved Shipping Addresses</h3>
                <button
                  onClick={() => {
                    setEditingAddress(null);
                    setAddressForm({
                      full_name: user?.full_name || '',
                      phone: user?.phone || '',
                      address_line1: '',
                      address_line2: '',
                      city: '',
                      state: '',
                      pincode: '',
                      country: 'United States',
                      address_type: 'HOME',
                      is_default: false,
                    });
                    setShowAddressModal(true);
                  }}
                  className="btn btn-primary btn-sm"
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Plus size={16} />
                  <span>Add New Address</span>
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    style={{
                      padding: '1.25rem',
                      background: 'var(--bg-surface)',
                      borderRadius: 'var(--radius-md)',
                      border: addr.is_default ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 800, color: '#fff', fontSize: '1rem' }}>{addr.full_name}</span>
                      <span className="badge badge-new" style={{ fontSize: '0.65rem' }}>{addr.address_type}</span>
                    </div>

                    <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: '1.5', marginBottom: '1rem', flex: 1 }}>
                      {addr.address_line1}{addr.address_line2 ? `, ${addr.address_line2}` : ''}<br />
                      {addr.city}, {addr.state} {addr.pincode}<br />
                      {addr.country} • Phone: {addr.phone}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                      {addr.is_default ? (
                        <span style={{ fontSize: '0.75rem', color: 'var(--accent-green)', fontWeight: 700 }}>
                          Default Address
                        </span>
                      ) : (
                        <button
                          onClick={() => handleSetDefaultAddress(addr.id)}
                          style={{ background: 'transparent', border: 'none', color: 'var(--primary)', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}
                        >
                          Set Default
                        </button>
                      )}

                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          onClick={() => handleOpenEditAddress(addr)}
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '4px 8px' }}
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteAddress(addr.id)}
                          className="btn btn-danger btn-sm"
                          style={{ padding: '4px 8px' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: SECURITY */}
          {activeTab === 'security' && (
            <div className="card" style={{ padding: '2rem', maxWidth: '500px' }}>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '1.5rem' }}>Change Account Password</h3>

              <form onSubmit={handlePasswordSubmit}>
                <div className="form-group">
                  <label className="form-label">Current Password</label>
                  <input
                    type="password"
                    required
                    value={passwordForm.old_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, old_password: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input
                    type="password"
                    required
                    value={passwordForm.new_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <input
                    type="password"
                    required
                    value={passwordForm.confirm_new_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirm_new_password: e.target.value })}
                    className="form-input"
                  />
                </div>

                <button type="submit" disabled={updatingPassword} className="btn btn-primary">
                  {updatingPassword ? 'Updating...' : 'Change Password'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Address Edit/Create Modal */}
      {showAddressModal && (
        <div className="modal-overlay" onClick={() => setShowAddressModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '560px', padding: '2rem' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '1.5rem' }}>
              {editingAddress ? 'Edit Address' : 'Add New Address'}
            </h3>

            <form onSubmit={handleAddressSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Recipient Name *</label>
                  <input
                    type="text"
                    required
                    value={addressForm.full_name}
                    onChange={(e) => setAddressForm({ ...addressForm, full_name: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone *</label>
                  <input
                    type="text"
                    required
                    value={addressForm.phone}
                    onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Address Line 1 *</label>
                <input
                  type="text"
                  required
                  value={addressForm.address_line1}
                  onChange={(e) => setAddressForm({ ...addressForm, address_line1: e.target.value })}
                  className="form-input"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">City *</label>
                  <input
                    type="text"
                    required
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">State *</label>
                  <input
                    type="text"
                    required
                    value={addressForm.state}
                    onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Postal / Zip Code *</label>
                  <input
                    type="text"
                    required
                    value={addressForm.pincode}
                    onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Address Type</label>
                  <select
                    value={addressForm.address_type}
                    onChange={(e) => setAddressForm({ ...addressForm, address_type: e.target.value })}
                    className="form-select"
                  >
                    <option value="HOME">Home</option>
                    <option value="WORK">Work / Office</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setShowAddressModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Save Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .profile-layout {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
