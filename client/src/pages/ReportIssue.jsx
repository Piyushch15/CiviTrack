import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  MapPinIcon, CameraIcon, AlertCircleIcon, CheckCircle2Icon,
  LocateIcon, UploadIcon, XIcon, SendIcon,
} from 'lucide-react';

const CATEGORIES = [
  { value: 'ROADS', label: 'Road / Pothole', emoji: '🛣️', desc: 'Damaged roads, potholes, broken pavements' },
  { value: 'SEWAGE', label: 'Sewage / Drainage', emoji: '🚰', desc: 'Blocked drains, overflow, waterlogging' },
  { value: 'GARBAGE', label: 'Garbage / Waste', emoji: '🗑️', desc: 'Uncollected garbage, illegal dumping' },
  { value: 'OTHER', label: 'Other', emoji: '🔎', desc: 'Any other civic or municipal concern' },
];

const ReportIssue = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [gps, setGps] = useState(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const uploadInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const openUploadPicker = () => uploadInputRef.current?.click();
  const openCameraPicker = () => cameraInputRef.current?.click();

  const captureGPS = useCallback(() => {
    setGpsLoading(true);
    setGpsError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGps({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsLoading(false);
      },
      (err) => {
        setGpsError('Could not capture location. Please enable GPS and try again.');
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  useEffect(() => { captureGPS(); }, [captureGPS]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be under 5MB.');
      return;
    }
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!category) { setError('Please select an issue category.'); return; }
    if (!description.trim()) { setError('Please describe the issue.'); return; }
    if (!gps) { setError('GPS location is required. Please allow location access.'); return; }
    setError('');
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('category', category);
      formData.append('description', description);
      formData.append('latitude', gps.lat);
      formData.append('longitude', gps.lng);
      if (image) formData.append('image', image);

      const res = await api.post('/complaints', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // === Success state ===
  if (result) {
    const c = result.complaint;
    return (
      <div className="page-wrapper">
        <div className="page-content max-w-2xl mx-auto">
          <div className="card p-10 text-center animate-slide-up">
            <div className="w-16 h-16 rounded-full bg-secondary-container flex items-center justify-center mx-auto mb-6">
              <CheckCircle2Icon className="w-9 h-9 text-secondary" />
            </div>
            <h1 className="font-display text-3xl font-bold text-on-surface mb-2">Complaint Submitted!</h1>
            <p className="text-on-surface-variant mb-6">Your civic complaint has been processed and logged.</p>

            <div className="bg-surface-container-low rounded-xl p-6 text-left mb-6 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant">Tracking ID</span>
                <span className="font-display font-bold text-primary">{c.trackingId}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant">Authority</span>
                <span className="font-semibold text-on-surface">{c.authorityName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant">Address</span>
                <span className="font-medium text-on-surface text-right max-w-xs">{c.address}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant">Email Sent</span>
                <span className={`font-semibold ${result.emailSent ? 'text-secondary' : 'text-tertiary'}`}>
                  {result.emailSent ? '✅ Yes' : '⚠️ Pending (SMTP not configured)'}
                </span>
              </div>
            </div>

            {c.mapsLink && (
              <a href={c.mapsLink} target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-primary-fixed text-primary font-semibold hover:bg-primary-fixed-dim transition-colors mb-3">
                <MapPinIcon className="w-4 h-4" /> View on Google Maps
              </a>
            )}

            <div className="flex gap-3 mt-2">
              <button onClick={() => navigate('/track')} className="btn-primary flex-1">Track Complaint</button>
              <button onClick={() => { setResult(null); setCategory(''); setDescription(''); setImage(null); setImagePreview(''); }} className="btn-secondary flex-1">
                Report Another
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="page-content max-w-2xl mx-auto">
        <div className="mb-8 animate-fade-in">
          <h1 className="font-display text-3xl font-bold text-on-surface">Report a Civic Issue</h1>
          <p className="text-on-surface-variant mt-2">Fill the form below. We'll identify the authority and submit the complaint.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 animate-slide-up">
          {/* GPS Status */}
          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm ${gps ? 'bg-secondary-container/30 text-secondary' : gpsError ? 'bg-red-50 text-error' : 'bg-tertiary-fixed text-tertiary'}`}>
            {gpsLoading ? (
              <><span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" /> Capturing your location…</>
            ) : gps ? (
              <><MapPinIcon className="w-4 h-4 shrink-0" /> Location captured: {gps.lat.toFixed(5)}, {gps.lng.toFixed(5)}</>
            ) : (
              <>
                <AlertCircleIcon className="w-4 h-4 shrink-0" />
                <span>{gpsError || 'Location required'}</span>
                <button type="button" onClick={captureGPS} className="ml-auto underline font-semibold flex items-center gap-1">
                  <LocateIcon className="w-3.5 h-3.5" /> Retry
                </button>
              </>
            )}
          </div>

          {/* Category selection */}
          <div>
            <label className="label">Issue Category <span className="text-error">*</span></label>
            <div className="grid gap-3">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setCategory(cat.value)}
                  className={`flex items-center gap-4 p-4 rounded-xl text-left w-full transition-all duration-200 border-2 ${
                    category === cat.value
                      ? 'border-primary bg-primary-fixed/40 shadow-ambient'
                      : 'border-transparent bg-surface-container hover:bg-surface-container-high'
                  }`}
                >
                  <span className="text-3xl">{cat.emoji}</span>
                  <div>
                    <p className="font-display font-semibold text-on-surface">{cat.label}</p>
                    <p className="text-xs text-on-surface-variant mt-0.5">{cat.desc}</p>
                  </div>
                  {category === cat.value && <CheckCircle2Icon className="w-5 h-5 text-primary ml-auto" />}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="label">Describe the Issue <span className="text-error">*</span></label>
            <textarea
              className="input min-h-[120px] resize-none"
              placeholder="e.g., Large pothole near Koramangala 5th Block junction causing accidents. Approximately 1.5 ft wide and 8 inches deep..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              required
            />
            <p className="text-xs text-outline mt-1">{description.length}/500 characters (min 20)</p>
          </div>

          {/* Image upload */}
          <div>
            <label className="label">Attach Photo (optional)</label>
            <div className="space-y-4">
              {imagePreview ? (
                <div className="relative rounded-3xl overflow-hidden border border-surface-border bg-white shadow-sm">
                  <img src={imagePreview} alt="Issue preview" className="w-full h-56 object-cover" />
                  <button
                    type="button"
                    onClick={() => { setImage(null); setImagePreview(''); }}
                    className="absolute top-3 right-3 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full transition-colors"
                  >
                    <XIcon className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="rounded-3xl border border-dashed border-outline-variant bg-surface-container p-6 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <UploadIcon className="w-10 h-10 text-primary" />
                    <div>
                      <p className="text-sm font-display font-semibold text-on-surface">Upload a photo or take one now</p>
                      <p className="text-xs text-on-surface-variant mt-1">JPG, PNG up to 5MB</p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3 mt-4 w-full justify-center">
                      <button type="button" onClick={openCameraPicker} className="btn-secondary w-full sm:w-auto flex items-center justify-center gap-2">
                        <CameraIcon className="w-4 h-4" /> Take Photo
                      </button>
                      <button type="button" onClick={openUploadPicker} className="btn-ghost w-full sm:w-auto">Upload Photo</button>
                    </div>
                  </div>
                </div>
              )}

              <input
                ref={uploadInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleImageChange}
              />
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 bg-red-50 text-error text-sm px-4 py-3 rounded-xl">
              <AlertCircleIcon className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}

          <button type="submit" className="btn-primary w-full text-base py-4" disabled={submitting || !gps}>
            {submitting ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Processing your complaint…
              </span>
            ) : (
              <><SendIcon className="w-5 h-5" /> Submit Complaint</>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ReportIssue;
